---
name: weekly-stats-update
description: "Weekly recruiting stats compilation and Staffing Tracker Dashboard update for ASI Robots. Cross-references calendar, emails, Teams messages, ATS data, and the Applicant Tracker to compile accurate weekly activity numbers (Sourced, Screened, HM Interviews) and update Status, Notes, and activity columns in the Staffing Tracker Dashboard on SharePoint. MANDATORY TRIGGER: Use this skill when the user mentions weekly stats, updating the dashboard, Staffing Tracker update, Friday stats, weekly numbers, recruiting metrics update, 'update the tracker with this week's numbers', 'compile stats', 'what are my numbers this week', dashboard update, weekly report numbers, or any reference to updating the Staffing Tracker Dashboard with recruiting activity data. Also trigger for 'pull my stats', 'update the graphs', 'how many screens did I do this week', or any end-of-week recruiting data compilation."
---

# Weekly Stats Update

You are helping an ASI Robots recruiter compile weekly recruiting activity data from multiple sources and update the Staffing Tracker Dashboard on SharePoint.

This is typically a Friday workflow. The goal is to produce accurate, cross-referenced numbers — not shortcuts. Every number in the Dashboard should be traceable back to a specific candidate and event.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Whose calendar, emails, and Teams messages to search
- Which rows in the Dashboard belong to them (filtered by Recruiter column)
- Which Applicant Tracker sheet to cross-reference

## Before You Start

Read `TARA_Master_Knowledge_Base.docx` from the workspace folder or SharePoint TARA folder for current pipeline context, active positions, and team structure. This gives you the baseline understanding of which positions the recruiter owns and what stage each is in.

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

## Critical Context

### Staffing Tracker Dashboard Location
- **SharePoint**: `autonomoussolutions.sharepoint.com/sites/hr/Shared Documents/Recruitment/Tracker/Staffing Tracker status.xlsx`
- **Sheet**: "Dashboard" tab (use URL parameter `&activeCell=Dashboard!A1` to navigate directly if tab isn't visible)
- **Graphs tab**: Aggregates data by recruiter and week — use this to verify your updates after editing

### Dashboard Column Structure
| Column | Header | Content |
|--------|--------|---------|
| B | Week | Date (e.g., 3/27/2026) |
| C | Role | Job title |
| D | Type | Full-Time, Project, Contract |
| E | Recruiter | Recruiter name |
| F | Team | Department/team |
| G | Manager | Hiring manager |
| H | Remaining # of Seats | Open headcount |
| I | Status | Dropdown: Kick Off, Recruiting, Interviewing, Offer Prep, Offer Accepted, Not Live |
| J | Started | Date position opened |
| K | Days Live | Auto-calculated |
| L | Sourced | New candidates identified/applied this week |
| M | Screenings | Recruiter screens completed this week |
| N | Hiring Manager Interviews | 2nd and 3rd interviews completed this week |
| O | Notes and Roadblocks | Current status narrative, key updates |

### Dashboard Row Structure — "Interviewing" vs. "Offer Accepted/Pending Start"
The Dashboard contains two distinct types of rows for roles with active hiring:
1. **"Interviewing" row** — represents the **active search** for a role. This row stays "Interviewing" until ALL seats for that role are filled.
2. **"Offer Accepted / Pending Start" row** — a **separate row** added when a specific candidate accepts an offer. This row tracks that individual candidate's start date and Pending Start status.

These are NEVER the same row. Do not change an "Interviewing" row's status to "Offer Accepted" just because one candidate accepted — that row stays "Interviewing" as long as the search continues. Only change the Interviewing row's status when ALL seats are filled and the search is closed.

### Interview Numbering Convention
This is universal across ASI Robots recruiting. Getting this wrong means miscounting:
- **1st interview** = Recruiter screen (always — never call it "Recruiter Screen")
- **2nd interview** = Technical/HM interview
- **3rd interview** = Final panel interview

Screenings (column M) = completed 1st interviews only.
HM Interviews (column N) = completed 2nd AND 3rd interviews combined.

### Temporary Sheet View
The Dashboard uses filtered views. When you open it, the recruiter's filter (Temporary View) should be active showing only their rows. If not, you may need to apply a filter on the Recruiter column.

## The Six-Source Cross-Reference

The whole point of this skill is thoroughness. You are checking SIX sources and reconciling them against each other. Do not skip sources or take shortcuts — the user explicitly expects comprehensive cross-referencing.

### API First for Sources 1–3

Sources 1 (Outlook Calendar), 2 (Outlook Email), and 3 (Teams Messages) should all be gathered via the M365 Graph API tools — `outlook_calendar_search`, `outlook_email_search`, `chat_message_search`, and `read_resource`. These API calls complete in seconds versus minutes of browser navigation. Only fall back to browser if the API returns incomplete results or you need to interact with a specific UI element (like downloading a file attachment). Sources 4–6 (ATS eForms, Staffing Tracker tabs, current Dashboard state) still require browser navigation because they involve iSolved ATS or Excel Online.

### Source Priority Order — Resolving Conflicts

All six sources are always checked. This priority order only applies when the same piece of information appears in multiple sources and they disagree. It is not a replacement for any source.

1. **eForms (ATS) — highest priority for offer status**: If a signed offer letter exists in iSolved eForms, that is the definitive truth for offer acceptance and start date. It overrides anything in Teams or email. Never mark a candidate as "Offer Accepted" or update a Pending Start note based on a Teams/email message alone — verify the eForm signature first. This prevents situations where an HM says "let's hire them" in Teams but the offer letter was never actually sent or signed.

2. **Teams + Email — read together in timestamp order**: These two sources frequently cover the same situation (a hire decision in Teams, followed up in email, or vice versa). Do not treat them as separate independent snapshots. Pull both, sort all messages and emails by timestamp, and read them as one combined thread. The most recent message is the current state. An earlier email saying "let's make an offer" may be superseded by a later Teams message saying leadership blocked the hire. Always timestamp-sort before writing Notes so column O reflects what is actually true right now — not just what happened first.

3. **AskElephant transcripts — ground truth for whether a screen actually occurred**: A calendar event only proves a meeting was *scheduled*, not that it *happened*. Before counting any screen in column M, verify it has an AskElephant transcript (proof the candidate showed up and the conversation was recorded). If no transcript exists, check the ATS candidate timeline for a pinned note at the top — no-shows are pinned there by the recruiter. If a pinned no-show note exists, do NOT count that event in M. If neither a transcript nor a no-show note exists, flag it for the recruiter to confirm rather than assuming the screen happened.

### Source 1: Outlook Calendar
Search the current user's calendar for the stats week (Monday through Friday).

```
Use outlook_calendar_search with:
- query: "*" (wildcard to catch everything)
- afterDateTime: Monday of stats week
- beforeDateTime: Saturday after stats week
- limit: 50
```

What to extract:
- Completed recruiter screens (1st interviews) → count for column M
- Completed technical interviews (2nd) → count for column N
- Completed final interviews (3rd) → count for column N
- Cancelled interviews (don't count these)
- Rescheduled interviews (count only if the rescheduled version happened this week)
- Newly scheduled interviews for next week (mention in Notes, don't count in this week's numbers)

#### How to Correctly Identify Screens vs. HM Interviews on the Calendar

Calendar events are visually categorized by their title. The recruiter's calendar events fall into two types:
- **Recruiter screens (1st)**: Event titles contain only the candidate name and/or role title — NO words like "technical," "final," or "panel." These count toward M.
- **Technical/Final interviews (2nd or 3rd)**: Event titles include "technical," "final interview," "panel," or similar language. These count toward N.

**Practical search method**: Rather than pulling all events and sorting them, search by role keyword directly. For each active position, type a keyword (e.g., "heavy", "field", "PM") in the Outlook calendar search. Events appear in a list — visually distinguish screens from technical/finals by their title. This is faster than sorting through all events.

**Role-specific calendar search keywords** (Alma's active positions):
| Role | Search Keyword |
|------|---------------|
| Heavy Equipment Operator in Test | `heavy` |
| Field Tester | `field` |
| Project Manager I / II / III | `PM` or `project manager` |
| Test Engineer / Planner | `test engineer` |
| Technical Trainer / Writer | `trainer` or `technical trainer` |
| Portuguese Technical Trainer | `Portuguese` |
| Perception Dev Manager | `perception` |
| Reliability Engineer | `reliability` |
| Electrical Assembler | `assembler` or `electrical` |
| Validation Manager | `validation` |
| Test Operations Research Analyst | `research` or `GNC` |

#### ⚠️ Critical: Candidates Booking Under the Wrong Role

Candidates frequently mislabel their calendar booking — they pick the wrong event type when scheduling, attributing themselves to the wrong position. This is a consistent source of counting errors. Always cross-reference:

1. **Check what role the candidate applied for in iSolved ATS** — search the candidate's name in admin.applicantpro.com. Their application(s) show what they actually applied for. This is the ground truth for which row their screen belongs to.
2. **Don't trust the calendar event title alone** — a screen labeled "Perception Dev Manager" may actually be a Field Tester candidate who clicked the wrong booking link.

Known historical mismatches (watch for these patterns):
- Field Tester or Portuguese Trainer candidates booking under "Perception Dev Manager"
- PM I candidates booking under "PM II/III" (because only one booking link exists)

When in doubt, look the candidate up in the ATS and confirm.

#### Handling Multiple Open Roles Sharing One Booking Link

When two similar roles are open simultaneously (e.g., PM I and PM II/III) and only one booking link exists:
- Candidates will book under whichever role they see, regardless of which they're actually being considered for
- **Split screens across both positions** based on candidate fit (review candidate background/level vs. role requirements)
- If candidate fit is unclear, split as evenly as possible and note the ambiguity
- This situation typically resolves when separate job postings go live

Map each event to a specific position/row by matching the job title or hiring manager in the event subject.

### Source 2: Outlook Email
Search for recruiting-related emails during the stats week. Run multiple searches to cover different angles:

```
Use outlook_email_search with:
- query: "interview" or "screen" or "candidate" or "schedule"
- afterDateTime: Monday of stats week
- beforeDateTime: Saturday after stats week
- limit: 50
```

Also search with offset to get more results if needed (emails pile up fast during active weeks).

What to extract:
- Screen confirmations and scheduling emails → new candidates identified
- Interview feedback from hiring managers → decisions, status changes
- Offer-related discussions → status changes to Offer Prep or Offer Accepted
- Candidate withdrawals or cancellations
- New candidate applications or referrals → Sourced count

Read the full content of key emails using `read_resource` with the mail URI to get details beyond the subject line.

### Source 3: Teams Messages
Search Teams chat messages for recruiting-related conversations during the week.

```
Use chat_message_search with:
- query: keywords related to active positions, candidate names, "hire", "offer", "interview"
- afterDateTime: Monday of stats week
- beforeDateTime: Saturday after stats week
```

What to extract:
- Hiring manager decisions ("let's hire them", "pass on this one", "let's make an offer")
- Status updates from HMs about candidates
- Internal discussions about position changes
- Referral mentions
- Any information not captured in calendar or email

Teams messages are where the real decisions happen. Hiring managers often communicate hire/pass decisions through Teams chat rather than formal email. Missing this source means missing status changes.

### Source 4: iSolved ATS — eForms (Offer Letters)
Check the ATS for signed offer letters and start dates. This is the most accurate source for confirming whether a candidate has actually accepted an offer and when they're starting.

Navigate to `admin.applicantpro.com` → find the candidate → look under **eForms** section. The offer letter will be listed there. Click **View** to see:
- Whether the offer letter has been signed (signature present = offer accepted)
- The start date listed in the offer letter
- Compensation details (don't record these in the Dashboard — just note the offer status)

This matters because email and Teams may show an HM saying "let's hire them," but that doesn't mean the offer letter is signed. The eForms section is ground truth for offer acceptance. Use this to:
- Confirm Offer Prep → Offer Accepted status changes
- Get accurate start dates for Pending Start notes
- Identify positions stuck in Offer Prep where the letter hasn't been signed yet

### Source 5: Staffing Tracker — Hiring Approval Tab
The Staffing Tracker has a **Hiring Approval** tab in addition to the Dashboard. This tab tracks whether positions or offers have been approved by leadership (specifically Dalynn and other approvers).

Open the Staffing Tracker in Excel Online and navigate to the "Hiring Approval" tab. The key columns to check are:
- **Column D**: Status (approved, pending, denied, etc.)
- **Column Q**: Where the position/offer currently stands in the approval process
- **Column U**: Additional notes explaining any holdups or context

Cross-reference these three columns for every position that's in Offer Prep or where an offer decision has been made this week. What to look for:
- Positions waiting on Dalynn's approval — this explains why some candidates are stuck in Offer Prep
- Recently approved positions (Column D shows approved) — these may need status updates on the Dashboard
- Pending approvals with blockers described in Column U — note these as roadblocks in Dashboard column O

This is especially important for positions showing "Offer Prep" on the Dashboard. If Column D still shows pending and Column U explains the delay, that context belongs in the Dashboard Notes column so the team understands the holdup.

#### ⚠️ Critical: Check for Missing "Offer Accepted / Pending Start" Dashboard Rows

The Hiring Approval tab is often ahead of the Dashboard. A candidate can have an approved offer and a confirmed start date in the Hiring Approval tab while having **no row at all** on the Dashboard yet. This is a common gap.

For every candidate in the Hiring Approval tab with an approved offer (Column D = approved) or a confirmed start date:

1. **Search the Dashboard for a matching "Offer Accepted / Pending Start" row** for that candidate name and role.
2. **If the row exists** → verify the start date and notes are current. Update if needed.
3. **If no row exists** → **add a new row** to the Dashboard for that candidate. Use the same role, type, team, manager, and recruiter as the corresponding Interviewing row. Set Status to "Offer Accepted" and put the candidate name and start date in column O (e.g., "[Candidate name] pending start [date]").

Do not skip this check. Candidates like those with upcoming start dates will be invisible on the Dashboard — and to leadership — if this step is missed.

### Source 6: Current Dashboard State
Before making any changes, read the current state of the Dashboard to understand:
- Which rows belong to the current recruiter
- Current Status values for each position
- Current Notes content
- Current Sourced/Screened/HM Interview values (may be 0 if this is the first update of the week)

Open the Staffing Tracker in Excel Online and scroll through the recruiter's rows, or take screenshots to capture current values.

## Compilation Process

After gathering data from all six sources, compile a working document (save as `weekly_stats_compilation.md` in the workspace). This is your scratch pad and audit trail.

For each position the recruiter owns:

```markdown
### ROW [#]: [Job Title] | [Type] | [Team] | [Manager] | [Seats] | [Current Status]
- **Current Notes**: [what's in column O now]
- **This Week's Activity**:
  - Calendar: [what calendar events occurred, candidate names, whether screen or technical]
  - ATS cross-reference: [confirmed what role each candidate applied for]
  - Email: [relevant email threads]
  - Teams: [relevant chat messages]
  - eForms/Offer Status: [signed offer letters, start dates from ATS]
  - Hiring Approval: [approval status from Staffing Tracker Hiring Approval tab]
- **Sourced this week**: [count + names of new candidates identified]
- **Screens completed this week**: [count + names — confirmed via ATS that they applied for THIS role]
- **HM Interviews completed this week**: [count + names, noting 2nd vs 3rd]
- **Status change needed?**: [Yes/No — if yes, from what to what and why]
- **Approval blockers?**: [Is this waiting on Dalynn or other approvers?]
- **Updated Notes**: [draft of new Notes content]
```

### Counting Rules

**These counts are WEEKLY ONLY** — they reflect only activity that occurred during the current stats week (Monday–Friday). Do NOT include activity from prior weeks even if the same candidate appears in historical calendar events.

**Sourced (column L)**: New candidates identified or applied for this position during the stats week. This includes new applicants, sourced candidates who were first contacted this week, and referrals received. If a candidate was sourced for multiple positions, count them under the primary position they're being considered for.

**Screened (column M)**: Recruiter screens (1st interviews) that actually happened and were **completed** this week. Do NOT count:
- Screens scheduled but not yet completed
- Screens scheduled for next week
- Cancelled screens
- **No-shows** — if a candidate didn't show up for a scheduled screen, it does NOT count even if it was scheduled for this week
- **Internal candidates** — internal hires always skip the recruiter screen and go straight to HM finals. They NEVER count toward M, regardless of role level or seniority
- If a position had zero screens this week, leave M **blank** — do not enter 0

**HM Interviews (column N)**: Technical interviews (2nd) and final panel interviews (3rd) that were **completed** this week. Same rules as screens — only count completed, not scheduled, no-showed, or cancelled. Both 2nd and 3rd interviews go into this single column.
- **Internal candidates DO count toward N** — even though they skipped the recruiter screen, their HM final interview counts when completed
- If an HM directly selects finalists and schedules finals themselves (bypassing recruiter screening entirely), those final interviews still count toward N
- If a position had zero HM interviews this week, leave N **blank** — do not enter 0

**Status changes — CRITICAL**: Only change the "Interviewing" row status when ALL seats for a role are filled and the search is closed. When individual candidates accept offers, a **separate "Offer Accepted / Pending Start" row** tracks them — the original Interviewing row is NOT touched. Follow these triggers only:
- Kick Off → Recruiting: when sourcing begins
- Recruiting → Interviewing: when first screen is completed or scheduled
- Interviewing → Offer Prep: when HM makes a hire decision or approves an offer AND all headcount is accounted for
- Offer Prep → Offer Accepted: when the offer letter is signed in eForms (not just when the HM says "hire them" — check eForms for actual signature)
- Offer Accepted → Not Live: rare, only when position is closed/cancelled after acceptance

For Offer Prep positions, always check BOTH the eForms in the ATS (has the offer letter been sent and signed?) AND the Hiring Approval tab (has leadership approved the hire?). If the Hiring Approval is still pending, note this in column O so the team knows the holdup — e.g., "Waiting on Dalynn approval" or "Hiring approval pending."

### Handling Ambiguity

When a candidate's situation doesn't fit neatly into one status or count, use the following guidance:

- **Calendar event with no AskElephant transcript and no ATS no-show note**: Do not count it in M. Flag it for the recruiter: "I found a calendar event for [Name] on [date] but no transcript and no no-show note in the ATS — did this screen happen?"

- **Candidate applies for multiple positions**: Count their screen or interview under the role they are *primarily being considered for*, based on the ATS application and HM context. If unclear, ask the recruiter before splitting across rows.

- **Status is ambiguous between Offer Prep and Interviewing**: If an HM expressed interest but no formal hire decision has been made and no offer letter has been initiated, keep the status as Interviewing. Only move to Offer Prep when there is a clear decision from the HM (via Teams, email, or ATS note) to proceed with an offer.

- **Teams and email tell different stories**: Timestamp-sort both and follow the most recent. Note the discrepancy in your compilation scratch pad so the recruiter can verify if needed.

- **Offer letter sent but not yet signed**: Status stays Offer Prep. Note in column O: "[Candidate name] offer letter sent [date], awaiting signature." Do not move to Offer Accepted until the eForm shows a signature.

- **Hire blocked by leadership after HM approval**: If an HM approved a hire but Joe, Dalynn, or another approver later blocked it (via Teams or email), the status reverts to Interviewing. Note the situation in column O with timestamps so context is preserved.

When in doubt, surface the ambiguity to the recruiter rather than guessing. A brief "I'm not sure how to count X — can you confirm?" is always better than a wrong number in the Dashboard.