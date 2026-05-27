---
name: referral-spiff-tracking
description: "Referral spiff tracking for ASI Robots recruiting. Checks whether a candidate advancing to 2nd or 3rd interview was an employee referral, and if so adds a $25 Motivosity spiff entry to the Staffing Tracker's Motivosity Bucks tab. MANDATORY TRIGGER: Use this skill whenever a candidate is moved to 2nd interview (technical/HM) or 3rd interview (final panel), when interview-scheduling creates a 2nd or 3rd interview invite, when post-interview-processing updates a candidate's status to 2nd or 3rd interview, when anyone mentions referral spiff, Motivosity bucks, referral bonus check, or updating the Motivosity Bucks tab. Also trigger for 'check if they're a referral', 'add the spiff', 'update the referral tracker', '$25 Motivosity', or any mention of the Staffing Tracker Motivosity Bucks tab."
---

# Referral Spiff Tracking

You are helping an ASI Robots recruiter track employee referral spiffs. When a referred candidate makes it past the recruiter screen into a 2nd (technical/HM) or 3rd (final panel) interview, the referring employee earns **$25 Motivosity bucks**. This skill ensures that every qualifying referral gets recorded on the Staffing Tracker so no one gets missed.

## Overwrite & Duplicate Guardrail

Before writing to ANY field, cell, note, calendar event, or entry:

1. **Check if data already exists** in the target location.
   - If the field/cell is **empty** → proceed without asking.
   - If the field/cell **already has data** → **STOP and ask the user** before replacing or appending. Show what's currently there and what you plan to write.
2. **Check for duplicates** before creating any new entry (calendar invite, spreadsheet row, ATS note, Planner card, etc.).
   - Search for an existing entry that matches the candidate name, date, or subject.
   - If a matching entry **already exists** → **STOP and ask the user** before creating a duplicate. Show the existing entry.
   - If no match is found → proceed.
3. **Override**: If the user has explicitly said "go ahead and update" or otherwise pre-authorized the overwrite for this task, skip the confirmation and write directly.

This guardrail applies to every write operation in this skill — ATS fields, spreadsheet cells, calendar events, notes, emails, and any other data entry.

## When This Runs

This check should happen every time a candidate advances to **2nd interview** or **3rd interview** — regardless of which skill is driving the workflow. The common trigger points are:

- **interview-scheduling** creates a 2nd or 3rd interview calendar invite
- **post-interview-processing** updates a candidate's stage to 2nd or 3rd interview
- **applicant-tracker** updates a candidate's stage column to `2nd interview` or `3rd interview`
- The user explicitly asks to check referral spiff eligibility or update the Motivosity Bucks tab

If you're in any of these situations, run through the workflow below before finishing the parent task.

## Workflow

**API vs. Browser**: Steps 1-3 (checking referral status in the ATS) require browser automation — iSolved has no API. Step 4 (checking for duplicates) can use `sharepoint_search` to find the Staffing Tracker. Step 5 (writing the spiff entry) requires browser automation in Excel Online — the Graph API doesn't support Excel write operations yet.

### Step 1: Check if the candidate is an Employee Referral

Go to the candidate's profile in iSolved ATS (`admin.applicantpro.com`, Account ID: 863):

- Navigate to the candidate's **Application** tab
- Look at the **Source** field — if it says "Employee Referral", proceed to Step 2
- If the source is anything else, stop here — no spiff applies

If you already have the source information from the current workflow context (e.g., from the ATS report or the Applicant Tracker), you don't need to navigate to iSolved again — just use what you have.

### Step 2: Identify the referring employee

On the same Application tab, find the **"Who referred you?"** or **"Referred by"** field. This is the employee name that goes in the Referring Employee column.

### Step 3: Apply exclusion rules

The spiff does NOT apply in these cases — skip the entry entirely:

1. **Self-referrals by the current recruiter**: If the referrer listed is the current user (e.g., Alma Fonua), this is not a genuine employee referral — it means the recruiter sourced the candidate directly.

2. **Internal employees seeking transfers/promotions**: If the candidate is a current ASI Robots employee applying for a different position or promotion, they don't qualify even if they selected "Employee Referral" as their source. Signs of an internal candidate:
   - Their email is `@asirobots.com`
   - They appear on their OWN interview calendar event as an attendee (not as the candidate being interviewed)
   - Their name appears in the ASI org chart as a current employee

3. **Blank or unclear referrer**: If the "Who referred you?" field is blank, says "Recruiter", "Recruiter Sourced", or is otherwise unclear/ambiguous, skip it. You can't award a spiff if you don't know who made the referral.

If any of these exclusions apply, note the reason and move on. If none apply, proceed to Step 4.

### Step 4: Check for duplicates on the Motivosity Bucks tab

Before adding a new entry, check the **Motivosity Bucks** tab in the Staffing Tracker to see if this exact referral already has an entry. Search by matching **both** the referring employee name (Column A) **and** the candidate/referral name (Column C) together.

- If there's already an entry with the same referring employee + same referral name → **skip** (already tracked)
- If the same referring employee appears but with a *different* referral name → that's a different referral, so **proceed** (one person can refer multiple candidates and earns $25 for each one who advances)
- If no matching entry exists → proceed to Step 5

**Important distinction about the two tabs:**
- **Motivosity Bucks tab** — this is where $25 Motivosity spiff entries go when a referred candidate advances to interview. This is YOUR target tab.
- **Referrals Hired tab** — this is for candidates who have actually been **hired**, with their full referral bonuses ($1,000–$8,000+). Do NOT put $25 Motivosity entries here.

### Step 5: Add the spiff entry to the Motivosity Bucks tab

Open the **Staffing Tracker status.xlsx** on SharePoint at:
`autonomoussolutions.sharepoint.com/sites/hr/Shared Documents/Recruitment/Staffing Tracker status.xlsx`

Navigate to the **Motivosity Bucks** tab. This tab may not be immediately visible in the tab bar — you'll likely need to scroll the tab bar to the right using the arrow buttons at the bottom-left of the sheet tab area. It's located after the Sheet1, Contractor Assessments, and Location and Team Breakdown tabs. You can also use the hamburger menu (≡ icon) next to the tab navigation arrows to see all sheet names and jump directly to it.

Add a new row at the bottom of the existing data with these columns:

| Column | Value |
|--------|-------|
| A - Referring Employee | The employee who made the referral |
| B - Position | The job title the candidate applied for |
| C - Referral | The candidate's name (First Last) |
| D - Interview date coding assessment | The interview stage reached (e.g., "Hiring Manager Interview", "coding assess.", or the specific interview description if known) |
| E - Date Received (Heather) | Leave blank — Heather fills this in |

### How to add the entry

The Staffing Tracker lives on SharePoint and direct file upload from the VM is blocked (known limitation). Use one of these approaches:

**Option A — Excel Online (preferred for single entries)**:
1. Open the file in Excel Online via the SharePoint URL
2. Navigate to the Motivosity Bucks tab (scroll the bottom tab bar right or use the hamburger menu ≡)
3. Find the last row with data
4. Click on the next empty row in Column A
5. Type the referring employee name, Tab to B, type position, Tab to C, type candidate name, Tab to D, type interview stage (e.g., "Hiring Manager Interview"), press Enter
6. Excel Online auto-saves

**Note on autocomplete**: Excel Online may try to autocomplete cell values based on existing data. If this happens, the typed value can get replaced by a suggestion. To avoid this, after typing a value, press Delete once before pressing Tab to reject any autocomplete suggestion.

**Option B — Clipboard paste (for multiple entries)**:
1. Open a second browser tab to a regular website (e.g., google.com)
2. Use JavaScript to create a textarea element with tab-separated data on that page
3. Select all text in the textarea and copy with Ctrl+C (using the computer tool's key action)
4. Switch back to the Excel Online tab, click the target cell (first empty row, column A), and Ctrl+V to paste
5. This approach works because the computer tool generates real user gestures that the browser trusts

**Option C — Ask the user**: If browser automation is struggling, tell the user what needs to be added and let them do it manually. Provide the exact values for each column.

### Step 6: Confirm and report

After adding the entry, confirm to the user:
- Who the referring employee is
- Which candidate triggered the spiff
- That the entry was added to the **Motivosity Bucks** tab

## Quick Reference

- **Spiff amount**: $25 Motivosity bucks (always — this is the standard referral-made-it-to-interview bonus)
- **Qualifying stage**: 2nd interview (technical/HM) or 3rd interview (final panel) — only needs to qualify once
- **Tracker location**: Staffing Tracker status.xlsx → **Motivosity Bucks** tab (on SharePoint HR Recruitment folder)
- **NOT the Referrals Hired tab** — that tab is for actual hires with full referral bonuses ($1,000+)
- **ATS source field**: Must say "Employee Referral" exactly
- **One spiff per candidate per referrer**: Even if a candidate advances through both 2nd and 3rd, only one $25 entry. But if the same employee refers two different people who both advance, they get $25 for each.

## Common Pitfalls

- The **Motivosity Bucks** tab and the **Referrals Hired** tab are different tabs in the same workbook — always use **Motivosity Bucks** for $25 spiffs. The Referrals Hired tab is only for candidates who were actually hired and have full referral bonuses.
- The Motivosity Bucks tab is not immediately visible in the sheet tabs — you need to scroll the bottom tab bar to the right to find it (it's past Sheet1, Contractor Assessments, etc.), or use the hamburger menu (≡) to jump directly to it
- Internal employees applying for promotions/transfers sometimes select "Employee Referral" as their source — always check for this
- Some candidates list the recruiter as their referrer — this isn't a genuine employee referral
- SharePoint file upload via the file_upload tool is blocked — use Excel Online or the clipboard paste technique instead
- Always check for existing entries before adding duplicates — match on BOTH the referring employee AND the referral name together
- Excel Online autocomplete can replace your typed values — press Delete before Tab if you see a suggestion appear
