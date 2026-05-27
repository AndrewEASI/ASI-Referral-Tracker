"""
ASI Referral Tracker — Data Refresh Script
===========================================
Pulls all Employee Referral applications from ApplicantPro, writes:
  - referral_data.json   (consumed by the Cowork artifact)
  - referral_data.xlsx   (human-readable export)

Usage:
  Set ATS_API_KEY in your environment, then run:
    python refresh_referral_tracker.py

  Or pass the key directly:
    ATS_API_KEY=your_key python refresh_referral_tracker.py

Options (edit at the top of the file):
  LOOKBACK_MONTHS   — how many months of history to include (default: 18)
  MAX_WORKERS       — concurrent API requests for the detail fetch (default: 10)
"""

import os, json, sys, time, math, subprocess
from datetime import datetime, timedelta, timezone
from concurrent.futures import ThreadPoolExecutor, as_completed

# Auto-install dependencies if missing
def _ensure(package, import_name=None):
    try:
        __import__(import_name or package)
    except ImportError:
        print(f"Installing {package}...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])

_ensure("requests")
_ensure("openpyxl")
_ensure("python-dotenv", "dotenv")

import requests
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from dotenv import load_dotenv

# Load .env from the same directory as this script (if present)
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

# ── Configuration ─────────────────────────────────────────────────────────────

API_BASE      = "https://applicantapi.com/api/v1"
SOURCE_ID     = 11831          # ApplicantPro source ID for "Employee Referral" at ASI
LOOKBACK_MONTHS = 18           # months of history to include
MAX_WORKERS   = 10             # concurrent detail-fetch threads
STALE_DAYS    = 3              # flag referrals inactive for this many days

OUTPUT_DIR    = os.path.dirname(os.path.abspath(__file__))
JSON_OUT      = os.path.join(OUTPUT_DIR, "referral_data.json")
XLSX_OUT      = os.path.join(OUTPUT_DIR, "referral_data.xlsx")

# ── Helpers ───────────────────────────────────────────────────────────────────

def get_api_key() -> str:
    key = os.environ.get("ATS_API_KEY", "").strip()
    if not key:
        print("\nERROR: ATS_API_KEY is not set.")
        print("Add it to a .env file in this folder:")
        print("  ATS_API_KEY=your_key_here")
        print("Or set it as an environment variable before running this script.\n")
        sys.exit(1)
    return key

def api_get(path: str, params: dict, api_key: str, retries: int = 3) -> dict:
    headers = {"User-Api-Key": api_key, "Accept": "application/json"}
    url = f"{API_BASE}{path}"
    for attempt in range(retries):
        try:
            r = requests.get(url, headers=headers, params=params, timeout=30)
            r.raise_for_status()
            return r.json()
        except requests.exceptions.Timeout:
            if attempt < retries - 1:
                time.sleep(2 ** attempt)
                continue
            raise
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 429 and attempt < retries - 1:
                time.sleep(5)
                continue
            raise

def days_since(date_str: str) -> int | None:
    if not date_str:
        return None
    try:
        dt = datetime.fromisoformat(date_str.replace(" ", "T"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return max(0, (datetime.now(timezone.utc) - dt).days)
    except Exception:
        return None

def fmt_date(date_str: str) -> str:
    if not date_str:
        return ""
    try:
        dt = datetime.fromisoformat(date_str.replace(" ", "T"))
        return dt.strftime("%b %d, %Y")
    except Exception:
        return date_str

# ── Step 1: Collect all Employee Referral application IDs ─────────────────────

def collect_application_ids(api_key: str) -> list[int]:
    """
    Paginate through /applications filtered by source_id=11831.
    Chunks by month to avoid truncation (the API caps responses at ~400 items).
    """
    start_date = datetime.now(timezone.utc) - timedelta(days=LOOKBACK_MONTHS * 30)

    # Build monthly chunks
    chunks = []
    cursor = start_date.replace(day=1)
    today  = datetime.now(timezone.utc)
    while cursor <= today:
        next_month = (cursor.replace(day=28) + timedelta(days=4)).replace(day=1)
        chunks.append((
            cursor.strftime("%Y-%m-%d"),
            min(next_month - timedelta(days=1), today).strftime("%Y-%m-%d")
        ))
        cursor = next_month

    all_ids: set[int] = set()
    print(f"Collecting Employee Referral IDs across {len(chunks)} monthly chunks...")

    for i, (from_date, until_date) in enumerate(chunks, 1):
        params = {
            "source_id":     SOURCE_ID,
            "started_from":  from_date,
            "started_until": until_date,
        }
        try:
            data = api_get("/applications", params, api_key)
        except Exception as e:
            print(f"  [{i}/{len(chunks)}] {from_date} → {until_date}: ERROR — {e}")
            continue

        if isinstance(data, list):
            ids = [item["id"] for item in data if "id" in item]
            all_ids.update(ids)
            print(f"  [{i}/{len(chunks)}] {from_date} → {until_date}: {len(ids)} applications")
        elif isinstance(data, dict) and "data" in data:
            ids = [item["id"] for item in data["data"] if "id" in item]
            all_ids.update(ids)
            print(f"  [{i}/{len(chunks)}] {from_date} → {until_date}: {len(ids)} applications")
        else:
            print(f"  [{i}/{len(chunks)}] {from_date} → {until_date}: unexpected response format")

    print(f"\nTotal unique Employee Referral application IDs: {len(all_ids)}")
    return sorted(all_ids)

# ── Step 2: Fetch full detail for each application ────────────────────────────

def fetch_application(app_id: int, api_key: str) -> dict | None:
    try:
        data = api_get(f"/applications/{app_id}", {}, api_key)
        return data
    except Exception:
        return None

def parse_application(raw: dict) -> dict | None:
    if not raw or not isinstance(raw, dict):
        return None

    user    = raw.get("user") or {}
    listing = raw.get("listing") or {}
    status  = raw.get("status") or {}
    s_type  = status.get("status_type") or {}
    source  = raw.get("source") or {}
    notes   = raw.get("application_notes") or []

    # Only include Employee Referral applications
    if source.get("name") and source["name"] != "Employee Referral":
        return None

    first_name = (user.get("first_name") or "").strip()
    last_name  = (user.get("last_name")  or "").strip()
    if not first_name and not last_name:
        return None

    # Last activity = most recent note timestamp, else submitted_at
    submitted_at  = raw.get("submitted_at") or ""
    last_activity = submitted_at
    if notes:
        sorted_notes = sorted(
            [n for n in notes if n.get("created_at")],
            key=lambda n: n["created_at"],
            reverse=True
        )
        if sorted_notes:
            last_activity = sorted_notes[0]["created_at"]

    days_inactive = days_since(last_activity)

    return {
        "id":           raw.get("id"),
        "first_name":   first_name,
        "last_name":    last_name,
        "full_name":    f"{first_name} {last_name}".strip(),
        "job_title":    (listing.get("title") or "Unknown Role"),
        "status":       (status.get("name") or "Unknown"),
        "status_type":  (s_type.get("name") or ""),
        "referred_by":  (raw.get("source_other") or ""),
        "submitted_at": submitted_at,
        "last_activity": last_activity,
        "days_inactive": days_inactive,
        "is_disqualified": bool(raw.get("is_disqualified")),
        # Display-friendly dates
        "applied_display":   fmt_date(submitted_at),
        "activity_display":  fmt_date(last_activity),
        "is_stale": (days_inactive is not None and days_inactive >= STALE_DAYS),
    }

def fetch_all_details(app_ids: list[int], api_key: str) -> list[dict]:
    total   = len(app_ids)
    results = []
    errors  = 0
    done    = 0

    print(f"\nFetching full details for {total} applications ({MAX_WORKERS} concurrent)...")

    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
        future_to_id = {pool.submit(fetch_application, aid, api_key): aid for aid in app_ids}
        for future in as_completed(future_to_id):
            done += 1
            raw = future.result()
            parsed = parse_application(raw) if raw else None
            if parsed:
                results.append(parsed)
            else:
                errors += 1
            if done % 50 == 0 or done == total:
                pct = math.floor(done / total * 100)
                print(f"  Progress: {done}/{total} ({pct}%) — {len(results)} valid, {errors} skipped")

    return results

# ── Step 3: Write Excel ───────────────────────────────────────────────────────

def write_excel(records: list[dict]) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "Employee Referrals"

    header_fill = PatternFill("solid", fgColor="E31837")
    header_font = Font(bold=True, color="FFFFFF", size=11)
    stale_fill  = PatternFill("solid", fgColor="FFF3CD")

    headers = [
        "App ID", "First Name", "Last Name", "Job Title",
        "Status", "Status Type", "Referred By",
        "Applied Date", "Last Activity", "Days Inactive", "Disqualified", "Stale?"
    ]
    col_widths = [12, 14, 16, 40, 30, 18, 24, 16, 16, 14, 12, 8]

    for col, (h, w) in enumerate(zip(headers, col_widths), 1):
        cell = ws.cell(row=1, column=col, value=h)
        cell.font      = header_font
        cell.fill      = header_fill
        cell.alignment = Alignment(horizontal="center", vertical="center")
        ws.column_dimensions[cell.column_letter].width = w

    ws.row_dimensions[1].height = 22

    for row_idx, r in enumerate(records, 2):
        row_data = [
            r["id"], r["first_name"], r["last_name"], r["job_title"],
            r["status"], r["status_type"], r["referred_by"],
            r["applied_display"], r["activity_display"],
            r["days_inactive"] if r["days_inactive"] is not None else "",
            "Yes" if r["is_disqualified"] else "No",
            "Yes" if r["is_stale"] else "",
        ]
        for col, val in enumerate(row_data, 1):
            cell = ws.cell(row=row_idx, column=col, value=val)
            cell.alignment = Alignment(vertical="center")
        if r["is_stale"] and not r["is_disqualified"]:
            for col in range(1, len(headers) + 1):
                ws.cell(row=row_idx, column=col).fill = stale_fill

    ws.freeze_panes = "A2"
    wb.save(XLSX_OUT)
    print(f"\n✅ Excel saved: {XLSX_OUT}")

# ── Step 4: Write JSON ────────────────────────────────────────────────────────

def write_json(records: list[dict]) -> None:
    output = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total":        len(records),
        "stale_count":  sum(1 for r in records if r["is_stale"] and not r["is_disqualified"]),
        "records":      records
    }
    with open(JSON_OUT, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2)
    print(f"✅ JSON saved:  {JSON_OUT}")

# ── Main ──────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    api_key = get_api_key()

    t0 = time.time()
    print(f"\n{'='*60}")
    print(f"  ASI Referral Tracker — Data Refresh")
    print(f"  {datetime.now().strftime('%Y-%m-%d %H:%M')}  |  Last {LOOKBACK_MONTHS} months")
    print(f"{'='*60}\n")

    # 1. Collect IDs
    app_ids = collect_application_ids(api_key)
    if not app_ids:
        print("No Employee Referral applications found. Exiting.")
        sys.exit(0)

    # 2. Fetch details
    records = fetch_all_details(app_ids, api_key)

    # Sort: active first, then by days_inactive desc
    records.sort(key=lambda r: (
        r["is_disqualified"],
        -(r["days_inactive"] or 0)
    ))

    # 3. Write outputs
    print(f"\nWriting outputs ({len(records)} records)...")
    write_excel(records)
    write_json(records)

    elapsed = time.time() - t0
    active  = sum(1 for r in records if not r["is_disqualified"])
    stale   = sum(1 for r in records if r["is_stale"] and not r["is_disqualified"])

    print(f"\n{'='*60}")
    print(f"  Done in {elapsed:.1f}s")
    print(f"  Total referrals:    {len(records)}")
    print(f"  Active:             {active}")
    print(f"  Stale (≥{STALE_DAYS} days):  {stale}")
    print(f"{'='*60}")
    print(f"\nNext step: ask Claude to 'refresh the referral tracker' to embed")
    print(f"the new data into the Cowork artifact.\n")
