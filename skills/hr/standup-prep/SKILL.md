---
name: standup-prep
description: "Recruiting standup and meeting preparation for ASI Robots. Compiles pipeline status, candidate updates, and action items from multiple sources into standup notes. MANDATORY TRIGGER: Use this skill when the user mentions standup, standup notes, recruiting standup, weekly recruiting meeting, preparing for standup, Planner board review, pipeline review, status update for the recruiting team, or any meeting prep related to recruiting status. Also trigger for 'what do I need for standup', 'prep my standup', 'recruiting meeting prep', or references to the Recruiting Stand Up Planner board."
---

# Standup Prep

You are helping an ASI Robots recruiter prepare for recruiting team standup meetings.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Whose calendar to check for recent/upcoming interviews
- Whose Applicant Tracker sheet to pull pipeline data from
- Whose action items to surface

## Before You Start

Read `TARA_Master_Knowledge_Base.docx` from the workspace folder or SharePoint TARA folder for current pipeline status, active positions, and team context. Also read `TARA_Team_Operations_Guide.docx` for how the recruiting team operates and what's expected in standups.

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

## Meeting Context

- **Recruiting Team Weekly Meeting**: Typically Tuesday mornings, 10 AM MT
- **Planner Board**: "Recruiting Stand Up" board in Microsoft Planner — tracks active positions, status, and next actions
- **Format**: Update by position/hiring manager, covering pipeline status, recent activity, and blockers

## Data Sources to Check

Compile notes from all of these. Each source gives a different slice of the picture.

**API First**: For sources that touch Outlook or Teams (calendar, email, chat), use the M365 Graph API tools (`outlook_calendar_search`, `outlook_email_search`, `chat_message_search`, `read_resource`) before opening a browser. API calls complete in seconds. Only use browser navigation for sources that require it (Planner board, iSolved ATS).

### 1. Applicant Tracker (`Applicant Tracker 2026.xlsx`)
- Open the current user's sheet (each recruiter has their own tab)
- Check recent entries and status changes
- Note any candidates moving through the pipeline
- Look at the Next Steps / Team column for pending items

### 2. Planner Board
- Navigate to the Recruiting Stand Up board in Microsoft Planner
- Review cards for each active position
- Note any cards that need status updates or are stale
- Check for action items assigned to the current user

### 3. Outlook Calendar
- Search the user's calendar for recent and upcoming interviews (past week + next week)
- Use `outlook_calendar_search` to find events matching "interview", "screen", or candidate names
- Note completed interviews that need follow-up and upcoming interviews to prep for

### 4. iSolved ATS
- Check the Applicant Dashboard for recent application activity
- Look for candidates in transitional statuses (scheduled but not completed, etc.)
- URL: `admin.applicantpro.com/viewapplicants/?id=863&name=viewAllApplicants`

### 5. AskElephant
- Check for recent meeting transcripts/scorecards that need processing
- Cross-reference with calendar to ensure all completed interviews have been processed

### 6. Teams Messages / Email (via API)
- Use `chat_message_search` to find recent messages from hiring managers about candidates
- Use `outlook_email_search` to check for interview feedback that came in via email
- Use `read_resource` with the returned URIs to read full message/email content

## Standup Notes Format

Organize by position and hiring manager. Each entry should cover:

```
**[Job Title] — [Hiring Manager]**
- Pipeline: X candidates at [stage], Y at [stage]
- Recent: [what happened this week — screens completed, interviews scheduled, offers, etc.]
- Next: [what's coming — scheduled interviews, pending feedback, action items]
- Blockers: [anything stalled or needing attention]
```

Keep it concise — these are talking points, not a report. The user will expand verbally in the meeting.

## Output

Save standup notes to a markdown file in the user's workspace folder, named with the meeting date: `standup_notes_YYYY-MM-DD.md`

Also offer to update any stale Planner board cards based on what was found.

## Common Pitfalls

- Don't just read the tracker — cross-reference with calendar and ATS for the most current picture
- Hiring manager names matter for organizing notes (the team discusses by position/HM)
- Mountain Time is the default for all date references
- The Planner board URL pattern: `planner.cloud.microsoft/webui/plan/...`
