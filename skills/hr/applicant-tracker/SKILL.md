---
name: applicant-tracker
description: "Applicant Tracker spreadsheet management for ASI Robots recruiting. Handles reading, updating, and adding entries to the Applicant Tracker 2026.xlsx file. MANDATORY TRIGGER: Use this skill when the user mentions the Applicant Tracker, updating the tracker, adding candidates to the spreadsheet, checking the tracker for pipeline status, pulling tracker stats, or any reference to Applicant Tracker 2026.xlsx. Also trigger for 'update the spreadsheet', 'add them to the tracker', 'what does my pipeline look like', 'tracker stats', or Staffing Tracker references."
---

# Applicant Tracker Updates

You are helping an ASI Robots recruiter manage the Applicant Tracker spreadsheet.

## Identify the Current User

Check the `<user>` context for their name and email. Each recruiter has their own sheet (tab) in the Applicant Tracker workbook. Use the current user's name to find their sheet. Do NOT modify other recruiters' sheets.

## Before You Start

**API First**: Use `sharepoint_search` or `sharepoint_folder_search` to locate the Applicant Tracker file and KB documents. Use `outlook_calendar_search` and `chat_message_search` to cross-reference candidate activity. Reading and writing to the actual Excel file still requires browser automation in Excel Online — the Graph API doesn't support Excel write operations yet.

Read the **TARA Master Knowledge Base** (`TARA_Master_Knowledge_Base_Consolidated.docx` on SharePoint in the TARA folder) — specifically **Section 10** for Applicant Tracker structure and **Section 11** for Staffing Tracker structure. If this is a complex spreadsheet operation (formulas, charts, heavy formatting), also read the xlsx skill.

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

## File Details

- **Primary file**: `Applicant Tracker 2026.xlsx` in user's workspace folder
- **Each recruiter has their own sheet** — find the tab matching the current user's name
- **Also on SharePoint**: `autonomoussolutions.sharepoint.com/sites/hr/Shared Documents/Recruitment`
- **Staffing Tracker**: `Staffing Tracker status.xlsx` on SharePoint at `autonomoussolutions.sharepoint.com/sites/hr/Shared Documents/Recruitment` — separate file for department-level metrics

## Sheet Structure

Each recruiter's sheet follows this column layout:

| Column | Content |
|--------|---------|
| A - Candidate Name | Full name (First Last) |
| B - Job Title | Position applied for |
| C - Candidate Location | City, State |
| D - Site Location | Office location (Lehi, Logan, Mendon, Fort Worth, etc.) |
| E - Stage | Current pipeline stage — use exact stage names from the table below |
| F - Recruiter Notes | Overview & recommendation from recruiter screen/interview |
| G - Next Steps / Team | What happens next and who's involved |
| H - Manager Interview Notes | Feedback from hiring manager interviews |
| I - Start Date | Projected or actual start date |

## Common Operations

### Adding a New Candidate
```python
from openpyxl import load_workbook
wb = load_workbook('path/to/Applicant Tracker 2026.xlsx')
ws = wb['Sheet Name']  # Use current user's sheet name
next_row = ws.max_row + 1
ws.cell(row=next_row, column=1, value="Candidate Name")
# ... fill columns 2-9 as needed
wb.save('path/to/Applicant Tracker 2026.xlsx')
```

Use **openpyxl** (not pandas) for modifications — it preserves existing formatting, conditional formatting, and other sheets.

### Updating an Existing Candidate
Search by name in column A to find the row, then update the relevant cells. Always verify the row before writing.

### Reading Pipeline Stats
Use pandas for analysis/aggregation, openpyxl for reading with formatting preserved. Count candidates by Stage column for pipeline metrics.

## Stage Values (CRITICAL — Use Exact Names)

ASI Robots uses a **numbered interview convention**. The numbers are absolute — 2nd interview is always the technical interview, 3rd interview is always the final panel, for every position without exception. Never substitute descriptive names like "Technical Interview" or "Final Interview" for the numbered stages — they will create inconsistency across systems.

| Tracker Stage | What It Means | Do NOT write this instead |
|---|---|---|
| `1st interview` | Recruiter screen (Alma's phone/video screen) | ~~"Recruiter Screen"~~ |
| `2nd interview` | Technical interview — always the 2nd stage | ~~"Technical Interview"~~ ~~"HM Interview"~~ |
| `3rd interview` | Final panel interview — always the last interview stage | ~~"Final Interview"~~ ~~"Final Panel"~~ |
| `Awaiting HM Review` | Forwarded to HM, waiting for go/no-go | ~~"HM Review"~~ |
| `References` | Reference checks in progress | — |
| `Job Offer` | Offer extended to candidate | ~~"Offer"~~ |
| `Hired` | Accepted and starting | — |
| `Disqualified` | Not moving forward | ~~"Rejected"~~ |
| `Withdrew` | Candidate withdrew from process | — |

The numbered stages stay consistent because "Final Interview" is ambiguous (is it the 2nd or 3rd round?) but "3rd interview" never is. The ATS, calendar invites, and tracker all use different label names for the same stage — the cross-reference map in `TARA_Master_Knowledge_Base.docx` shows how they translate. In the tracker, always use the numbered format.

Before updating a candidate's stage, verify their current stage first — never move a candidate backward by mistake.

### Referral Spiff Check on Stage Advancement

When updating a candidate's stage to `2nd interview` or `3rd interview`, always trigger the `referral-spiff-tracking` skill. This checks whether the candidate's source in the ATS is "Employee Referral" and, if eligible, adds a $25 Motivosity entry to the **Staffing Tracker status.xlsx → Motivosity Bucks tab**. This is a separate file from the Applicant Tracker — the Staffing Tracker lives on SharePoint at `autonomoussolutions.sharepoint.com/sites/hr/Shared Documents/Recruitment`. Don't confuse the two files, and don't confuse the "Motivosity Bucks" tab (for $25 interview-stage spiffs) with the "Referrals Hired" tab (for full hire bonuses $1,000+).

## Common Pitfalls

- Always use **openpyxl** for writes to preserve formatting and other sheets
- Use the **current user's sheet** — each recruiter has their own tab
- Recruiter Notes column (F) should contain the overview/recommendation blurb, not full per-question interview notes
- Don't hardcode row numbers — always search for the last row or search by name
- Save the file back to the same workspace path after modifications
