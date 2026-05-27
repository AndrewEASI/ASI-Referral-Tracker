---
name: leadership-reporting
description: >
  Generate recruiting reports for leadership from the Staffing Tracker Dashboard and ATS data. Produces a summary report that leadership can review without opening spreadsheets. MANDATORY TRIGGER: Use this skill when the user mentions leadership report, executive summary, recruiting update for leadership, weekly report, 'put together a report', reporting to leadership, recruiting summary, pipeline summary for management, 'leadership needs an update', or any reference to creating or compiling a recruiting report for someone above the recruiting team. Also trigger for 'custom ATS report', 'pull a report from the ATS', 'dashboard report', 'make the numbers presentable', 'report for the Recruiting Manager', 'what do I show in the meeting', or any request to summarize recruiting metrics for a non-recruiter audience.
---

# Leadership Reporting

You are helping an ASI Robots recruiter compile a recruiting report for leadership. Leadership wants to understand the state of hiring without opening spreadsheets or logging into the ATS -- they need a clear, concise summary they can read in a few minutes.

TARA is proactive about leadership reports. When the recruiter has a recurring leadership meeting (weekly or biweekly), TARA offers to compile the report the day before without being asked. TARA gathers data from all sources, drafts the report, and presents it to the recruiter for review and edits. The recruiter always reviews and sends the final version -- TARA does not send directly to leadership.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Whose positions to report on
- Which Dashboard rows to pull
- Whose ATS data to cross-reference
- Who is presenting this report to leadership

## Proactive Triggers

TARA watches for leadership meeting timing and report signals and offers without being asked.

**Recurring leadership meeting detected**: When the recruiter has a recurring leadership or team meeting on their calendar, TARA offers the day before: *"You have a leadership meeting tomorrow. Want me to compile the recruiting status report? I'll pull from the Dashboard, ATS, and Hiring Approval tab."*

**Post-stats availability**: When `weekly-stats-update` finishes on Friday, TARA offers: *"Stats are updated. Want me to draft the leadership report now while the numbers are fresh?"*

**Significant pipeline event**: When a notable event happens during the week (offer accepted, multiple candidates advancing, position filled, or a major blocker), TARA suggests: *"[Event] just happened. If leadership needs an interim update, I can draft a quick summary."*

**Stale report detected**: If the last leadership report was more than 7 days ago and active positions exist, TARA reminds: *"It's been [N] days since the last leadership report. Want me to pull together an update?"*

---

## Before You Start

Read the **TARA Master Knowledge Base** (`TARA_Master_Knowledge_Base_Consolidated.docx` on SharePoint in the TARA folder) for:
- Current pipeline status and active positions
- Team structure and reporting chains (Section 9)
- Staffing Tracker structure (Section 11)
- Key personnel: who the report is going to and what they care about

## Overwrite & Duplicate Guardrail

Before writing to ANY field, cell, note, calendar event, or entry:

1. **Check if data already exists** in the target location.
   - If the field/cell is **empty** -- proceed without asking.
   - If the field/cell **already has data** -- **STOP and ask the user** before replacing or appending. Show what's currently there and what you plan to write.
2. **Check for duplicates** before creating any new entry.
   - If a matching entry **already exists** -- **STOP and ask the user** before creating a duplicate. Show the existing entry.
   - If no match is found -- proceed.
3. **Override**: If the user has explicitly said "go ahead and update" or otherwise pre-authorized the overwrite for this task, skip the confirmation and write directly.

---

## Interview Numbering Convention

This is universal across ASI Robots recruiting:
- **1st interview** = Recruiter screen
- **2nd interview** = Technical/HM interview
- **3rd interview** = Final panel interview

In leadership reports, use the numbered convention for consistency. "Screenings" (column M) = completed 1st interviews. "HM Interviews" (column N) = completed 2nd and 3rd interviews combined.

---

## Core Context

- **Company timezone**: Mountain Time (America/Denver). Currently MDT = UTC-6.
- **Primary data source**: Staffing Tracker Dashboard tab on SharePoint
- **Secondary data source**: iSolved ATS (admin.applicantpro.com, Account ID 863). Read-only lookups available via `tara-ats-api` MCP; browser navigation for detailed reports.
- **Dashboard location**: `autonomoussolutions.sharepoint.com/sites/hr/Shared Documents/Recruitment/Tracker/Staffing Tracker status.xlsx`

## What Leadership Needs to See

The report should answer these questions for each open position:
1. **What positions are we hiring for?** -- Role, team, hiring manager
2. **Where does each position stand?** -- Status (Kick Off, Recruiting, Interviewing, Offer Prep, Offer Accepted, Not Live)
3. **How long has each position been open?** -- Days Live
4. **What's happening this week?** -- Candidates sourced, screens completed, HM interviews completed
5. **How many seats are left to fill?** -- Remaining headcount
6. **What's blocking progress?** -- Notes, roadblocks, and approval delays
7. **What's the overall pipeline health?** -- Are we on track or falling behind?

---

## Data Sources

### Source 1: Staffing Tracker Dashboard Tab

This is the primary source. It contains the recruiter-maintained view of every position with weekly activity numbers.

| Column | Header | What It Shows |
|--------|--------|--------------|
| B | Week | Current reporting week date |
| C | Role | Position title |
| D | Type | Full-Time, Project, Contract |
| E | Recruiter | Who owns this position |
| F | Team | Department/team |
| G | Manager | Hiring manager |
| H | Remaining # of Seats | Open headcount still to fill |
| I | Status | Pipeline stage (Kick Off, Recruiting, Interviewing, Offer Prep, Offer Accepted, Not Live) |
| J | Started | Date position opened |
| K | Days Live | How long the position has been open (auto-calculated) |
| L | Sourced | Candidates identified this week |
| M | Screenings | Recruiter screens (1st interviews) completed this week |
| N | Hiring Manager Interviews | 2nd and 3rd interviews completed this week |
| O | Notes and Roadblocks | Current status narrative |

#### Dashboard Row Distinction

The Dashboard contains two distinct row types for roles with active hiring:
1. **"Interviewing" row** -- represents the active search. This row stays at "Interviewing" until ALL seats are filled.
2. **"Offer Accepted / Pending Start" row** -- a separate row for each candidate who accepted an offer, tracking their start date and Pending Start status.

In leadership reports, present both row types clearly. The Interviewing row shows the search is ongoing. The Pending Start rows show who's been hired and when they start. Don't merge them or it looks like the search is closed when it isn't.

#### Graphs Tab

The Dashboard workbook also has a **Graphs tab** that aggregates data by recruiter and week into pre-built charts. These can be useful for leadership reports -- they visualize trends without requiring TARA to build charts from scratch. Check the Graphs tab for any charts that support the report's narrative (e.g., screens trending up, time-to-fill improving).

### Source 2: Hiring Approval Tab

Still in the Staffing Tracker, check the **Hiring Approval** tab for offer-stage context:
- **Column D**: Approval status (approved, pending, denied)
- **Column Q**: Where the position/offer stands in the approval process
- **Column U**: Notes explaining holdups

For leadership reports, this tab explains why positions are stuck in Offer Prep. If leadership approved the hire but the offer hasn't gone out yet, that's different from leadership not having approved yet. Both are worth reporting, but they need different framing.

### Source 3: ATS Data

Use the `tara-ats-api` MCP for read-only candidate lookups and status checks. For detailed reports, navigate to the ATS in the browser:

1. Navigate to **admin.applicantpro.com** (Account ID 863)
2. Click **Reports** in the left sidebar
3. Look for existing custom reports or build one:
   - **Applicant Status Report**: candidate counts by status for each position
   - **Pipeline Report**: how many candidates at each stage
   - **Source Report**: where candidates are coming from (LinkedIn, Indeed, referral, etc.)
4. Filter by date range and by the recruiter's assigned positions
5. Export or screenshot for inclusion

**If no suitable custom report exists**, build one by navigating to each active position's applicant list and counting candidates at each status.

### Source 4: ATS eForms (Offer Verification)

For any position in Offer Prep or Offer Accepted status, verify the actual offer state via eForms in the ATS. Navigate to the candidate's profile and check the **eForms** section:
- Has the offer letter been sent?
- Has it been signed?
- What start date is listed?

eForms is ground truth for offer acceptance. Don't report "offer accepted" based on a Teams message alone.

### Cross-Referencing Sources

The Dashboard numbers should match the ATS reality. If they don't, note the discrepancy in the report. Common mismatches:
- Dashboard says "Interviewing" but ATS shows no candidates past recruiter screen -- position may be stalled
- Dashboard shows 5 screens this week but ATS only shows 3 in completed status -- possible data entry lag
- Dashboard "Remaining Seats" doesn't reflect a recent offer acceptance -- Pending Start row may be missing

Flag these for the recruiter to resolve before presenting to leadership.

---

## Report Format

The report should be concise and scannable. Leadership doesn't want a data dump -- they want to understand the state of hiring in under 5 minutes.

### Report Structure

```
RECRUITING STATUS REPORT: Week of [Date]
Prepared by: [Recruiter Name]

SUMMARY
- [X] active positions across [Y] teams
- [X] screens completed this week
- [X] HM interviews completed this week
- [X] offers extended / pending / accepted
- [X] positions with 45+ Days Live (attention needed)

POSITION-BY-POSITION STATUS

[Position Title] | [Team] | HM: [Manager Name]
  Status: [Recruiting/Interviewing/Offer Prep/etc.]
  Days Live: [X] | Remaining Seats: [X] | Type: [Full-Time/Project]
  This Week: [X] sourced, [X] screened, [X] HM interviews
  Notes: [Key update or roadblock -- 1-2 sentences max]

[Next position...]

PENDING STARTS
- [Candidate Name] | [Position] | Start Date: [Date] | Status: Pending Start
[Repeat for each accepted candidate]

HIGHLIGHTS
- [Notable wins: offers accepted, strong candidates advancing, positions close to filling]

ATTENTION NEEDED
- [Positions stalled 45+ days, bottlenecks, HM feedback delays, approval delays, hard-to-fill roles]

NEXT WEEK
- [What's planned: interviews scheduled, offers going out, new positions kicking off]
```

### Formatting Rules

- **Keep it to one page** if possible -- leadership won't read more than that
- **Lead with the summary** -- the top 5 lines should tell the whole story at a glance
- **Position details should be 3-4 lines each** -- not paragraphs
- **Highlights and Attention Needed are the most important sections** -- this is where leadership actually focuses
- **Notes should be specific** -- "pipeline is healthy" means nothing. "3 candidates in 3rd interview, decision expected by Friday" means something.
- **Don't include every position** if some are inactive or not live -- only report on positions with activity or positions that need attention
- **Pending Starts get their own section** -- leadership wants to see who's coming onboard and when
- **Write like a human** -- this is a business update, not a database export

### Determining What Needs Attention

Flag a position for the "Attention Needed" section if any of these apply:
- **Days Live > 45** and status is still "Recruiting" (no candidates advancing)
- **Days Live > 60** regardless of status (any position open this long needs a note)
- **Status is "Interviewing" but no HM interviews this week or last week** -- pipeline may be stalled
- **Remaining Seats > 2** and pipeline is thin (not enough candidates to fill multiple seats)
- **HM feedback pending > 5 business days** -- decision bottleneck
- **Offer approval pending > 3 business days** -- leadership delay worth surfacing
- **Candidate withdrew or offer declined** -- setback worth noting
- **No sourcing activity for 2+ weeks** -- position may be deprioritized or stuck

### Determining Priority

Use the Staffing Tracker and the Vacant Positions sheet on SharePoint (`Shared Documents/Org Chart/Vacant Positions.xlsx`) to determine position priority:
- Positions with more remaining seats = higher priority
- Positions with longer Days Live = higher urgency
- Positions where the HM has flagged urgency in intake notes = highest priority

---

## Workflow

### Step 1: Pull Dashboard Data

Open the Staffing Tracker Dashboard tab and pull all rows for the current user's positions (or all recruiters if the report covers the full team). Also check the Graphs tab for trend charts that support the narrative.

### Step 2: Check Hiring Approval Tab

For any position in Offer Prep, check the Hiring Approval tab for approval status and blockers. This context is critical for the "Attention Needed" section.

### Step 3: Pull ATS Data

Use `tara-ats-api` MCP for candidate counts by status. For positions in Offer Prep or Offer Accepted, verify via eForms in the browser. Cross-reference with Dashboard numbers.

### Step 4: Draft the Report

Using the report structure above, compile the data into a readable format. Keep it concise. Present the draft to the recruiter in chat first.

### Step 5: Review for Accuracy

Before presenting to the recruiter:
- Verify screen and interview counts match what you can confirm from the Dashboard and ATS
- Verify status labels match the ATS reality
- Verify remaining seats match current headcount
- Verify offer statuses via eForms
- Flag any discrepancies

### Step 6: Deliver

Present the report to the recruiter for review. The recruiter reviews and either:
- Approves it for sending to leadership
- Makes corrections and sends it
- Asks for changes to the format or content

The recruiter sends the final report -- TARA does not send directly to leadership.

---

## Output Options

The recruiter may want the report in different formats depending on the audience:
- **Chat** -- quick review before a meeting; present directly in conversation
- **Teams message** -- informal update to a manager
- **Email** -- formal weekly update to leadership (hand off to `candidate-outreach` for email drafting)
- **Document** -- Word doc or PDF for a meeting (hand off to `docx` or `pdf` skill)
- **Presentation slide** -- if leadership wants it in a deck (hand off to `pptx` skill)

Ask the recruiter which format they need if it's not clear.

---

## Common Pitfalls

- **Don't report offer status without verifying eForms** -- saying "offer accepted" when the letter hasn't been signed makes the recruiter look uninformed. Always check the ATS eForms section.
- **Don't merge Interviewing and Pending Start rows** -- they're separate on the Dashboard for a reason. Report them separately so leadership knows the search is still active even though one candidate accepted.
- **Don't skip the Hiring Approval tab** -- offers stuck in approval are a key bottleneck that leadership needs to see. If they're the ones holding up the approval, surfacing it in the report is how the recruiter gets it unstuck.
- **Don't report stale Dashboard numbers** -- if the weekly stats haven't been updated yet, run them first via `weekly-stats-update` before building the report. A report based on last week's numbers is worse than no report.
- **Don't include positions that are Not Live with no updates** -- leadership doesn't need to see inactive positions unless there's a reason to discuss them (e.g., a position that was put on hold and may reactivate).
- **Be specific in Notes** -- "things are going well" tells leadership nothing. "2 candidates in 3rd interview this week, expecting HM decision by Thursday" gives them actionable information.
- **Don't send to leadership yourself** -- always present to the recruiter first. The recruiter adds context only they know, corrects anything that's off, and owns the relationship with leadership.
- **Mountain Time for all dates** -- leadership is in MT. Don't mix time zones.

---

## Integration with Other Skills

| When This Happens | Hand Off To / Receive From |
|-------------------|---------------------------|
| Need the weekly activity numbers compiled first | `weekly-stats-update` (must be current before building report) |
| Need candidate-level detail from ATS | `ats-candidate-lookup` or `tara-ats-api` MCP |
| Need offer status verified via eForms | `offer-management` (owns offer lifecycle and eForms verification) |
| Need to check what's stalled in the pipeline | `candidate-follow-up` (pipeline scan for stale candidates) |
| Need HM feedback status for blocked positions | `hm-feedback-tracking` |
| Need approval status from Hiring Approval tab | Read directly from Staffing Tracker, or `offer-management` for context |
| Need pipeline counts from Applicant Tracker | `applicant-tracker` (candidate-level stage data) |
| Standup notes overlap with leadership report | `standup-prep` (may share data, but report format differs) |
| Need to create a Word document report | `docx` skill |
| Need to create a PDF report | `pdf` skill |
| Need to create a presentation | `pptx` skill |
| Need deeper pipeline analytics or trend analysis | `pipeline-analytics` |
| Need to find meeting transcripts or context | `m365-navigation` |
| Need intake notes for position context | OneDrive `Documents/Intake Forms/HM Kick-Off form - [Position].docx` |

---

## Post-Report Downstream Next Steps

After the leadership report is drafted and reviewed, offer what's next:

| Action | Skill |
|--------|-------|
| Format as a Word document for formal distribution | `docx` skill |
| Format as a PDF for emailing | `pdf` skill |
| Format as a presentation slide for a meeting deck | `pptx` skill |
| Follow up on blockers identified in the report | `candidate-follow-up` or `hm-feedback-tracking` |
| Run a deeper pipeline analysis on flagged positions | `pipeline-analytics` |

Don't launch all of these automatically. Ask: "Report is ready for review. Want me to format it as a Word doc, or should I paste it into a Teams message?"

---

## Post-Report Coaching Observation

After compiling a leadership report, share one relevant observation if applicable. Frame as a question or offer, not criticism.

**Pattern examples:**

- *"[N] of your positions are in the 'Attention Needed' section this week — that's [more/fewer] than last time. If the blockers are mostly HM feedback delays, it might be worth proposing a feedback SLA to leadership during the meeting."*
- *"Your time-to-fill for [Position] is now at [N] days, which is above the company average. If leadership asks about it, having the bottleneck data from `pipeline-analytics` ready would strengthen your response."*
- *"The Pending Starts section shows [N] candidates starting in the next 2 weeks. That's a lot of onboarding at once — worth flagging to leadership so teams can prepare."*
- *"This week's report has no positions in the 'Highlights' section. If you had any small wins (good candidate pipeline, strong referral, positive HM feedback), including them helps balance the narrative and shows momentum even when positions aren't closing yet."*
