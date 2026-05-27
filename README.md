# ASI ATS Integration

Claude-powered tools for pulling actionable recruiting data from the ApplicantPro ATS. Built for Autonomous Solutions, Inc.

---

## What's in here

| File / Folder | Purpose |
|---|---|
| `ats-mcp-server/` | MCP server that exposes ATS data to Claude via tool calls |
| `refresh_referral_tracker.py` | Script that pulls all Employee Referral applications and writes a local cache |
| `.env.example` | Template for required environment variables |

---

## First-time setup

### 1. Set your API key

Copy `.env.example` to `.env` and fill in your ApplicantPro API key:

```
ATS_API_KEY=your_applicantpro_api_key_here
```

Your API key can be found in ApplicantPro under **Settings > API**.

### 2. Build the MCP server

```powershell
cd ats-mcp-server
npm install
npm run build
```

### 3. Start the MCP server

```powershell
cd ats-mcp-server
.\start-ats-mcp.ps1
```

The server starts on port `8010` by default. Keep this running in the background while using Claude.

---

## Refreshing referral data

The referral tracker reads from a local cache (`referral_data.json`). Refresh it by running:

```powershell
python refresh_referral_tracker.py
```

This pulls all Employee Referral applications from the last 18 months, writes `referral_data.json` (consumed by the MCP server), and `referral_data.xlsx` (human-readable export).

**Recommended cadence:** run once a day, or any time you want up-to-date pipeline data.

---

## Using with Claude

Once the MCP server is running, open Claude (Cowork) and ask:

> "Search referrals for Jane Doe"
> "What's the status on John Smith?"

Claude will search the local cache and return the candidate's current pipeline stage, days since last activity, and a stale flag if a recruiter hasn't touched the application in 3+ days.

---

## MCP server tools

The server exposes the following tools to Claude:

| Tool | Description |
|---|---|
| `ats_search_referrals` | Search Employee Referral applications by candidate name |
| `ats_list_applications` | List applications with filtering by job, status, date range |
| `ats_get_application` | Full detail for a single application |
| `ats_list_jobs` | Active job listings |
| `ats_get_job` | Detail for a single job listing |
| `ats_list_users` | ATS users (recruiters, hiring managers) |
| `ats_get_user` | Detail for a single user |
| `ats_list_applicant_messages` | Messages sent to applicants |
| `ats_list_org_units` | Organizational units / departments |
| `ats_list_requisitions` | Open requisitions |

---

## Deployment

This project is designed to run locally or on a central server. For company-wide deployment, host the MCP server on a shared machine and point the team's Claude plugin configuration to that URL. The `.env` file on the host machine supplies the API key — no key is ever stored in code.

---

## Security notes

- `referral_data.json` and `referral_data.xlsx` contain candidate PII and are excluded from git via `.gitignore`
- The API key must be stored in `.env` only — never committed to the repository
- The MCP server binds to `127.0.0.1` by default; update `start-ats-mcp.ps1` if hosting on a network-accessible server
- **Central deployment**: the HTTP endpoint (via supergateway) has no built-in authentication. When moving to a shared server, add an auth layer (e.g. a reverse proxy with token validation) before exposing it to the network
- **Message body PII**: the PII redaction layer operates on field names. Free-text content inside applicant message bodies (e.g. a phone number typed into a message) is not redacted. Keep this in mind when using `ats_get_applicant_message` outputs
