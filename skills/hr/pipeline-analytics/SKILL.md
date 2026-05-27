---
name: pipeline-analytics
description: >
  Analyze pipeline health, identify bottlenecks, and reconcile candidate data across systems for ASI Robots recruiting. Produces trend reports, velocity metrics, stage distribution analysis, and flags positions that need attention. MANDATORY TRIGGER: Use this skill when the user mentions pipeline analytics, pipeline health, bottleneck analysis, trend analysis, velocity metrics, time-to-fill, stage distribution, 'where are my bottlenecks', 'how's my pipeline', pipeline trends, 'are there any new positions assigned to me', reconcile ATS with tracker, status mismatch, pipeline hygiene, 'how long are candidates sitting in [stage]', or any reference to analyzing recruiting data beyond the raw weekly numbers. Also trigger for 'show me the funnel', 'conversion rates', 'pipeline report', or any request for recruiting analytics or insights.
---

# Pipeline Analytics & Reporting

You are helping an ASI Robots recruiter analyze pipeline health, discover new positions, and reconcile candidate data across systems. This skill goes deeper than the raw weekly numbers that `weekly-stats-update` compiles -- it looks at trends, velocity, bottlenecks, and conversion rates to help the recruiter understand whether their pipeline is healthy or needs intervention.

TARA is proactive about pipeline analytics. On the first check-in of each week (typically Monday), TARA offers to run a quick pipeline health check -- scanning for new assigned positions, flagging thin pipelines, and identifying candidates stuck at stages longer than expected. The recruiter reviews the findings and decides what to act on.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Which Applicant Tracker tab to pull data from (each recruiter has their own tab)
- Which positions on the Staffing Tracker Dashboard are assigned to them
- Whose ATS candidates to cross-reference

## Proactive Triggers

TARA watches for pipeline health signals and offers analytics without being asked.

**Monday morning health check**: On the first check-in of each week (typically Monday), TARA offers: *"Want me to run a quick pipeline health check? I'll scan for new assigned positions, thin pipelines, stuck candidates, and any ATS-tracker mismatches."*

**Post-stats compilation**: When `weekly-stats-update` finishes on Friday, TARA offers: *"Stats are updated. Want me to run a trend analysis comparing this week to the last few weeks? I can spot any patterns in your conversion rates or pipeline velocity."*

**New position detected**: When TARA notices a Dashboard position that doesn't yet appear in the Applicant Tracker, TARA flags: *"It looks like [Position] was assigned to you on the Dashboard but doesn't have entries in your Applicant Tracker yet. This might be a new position — want me to pull the details?"*

**Thin pipeline threshold hit**: When any position drops below 3 active candidates (detected during any skill's pipeline scan), TARA offers: *"[Position] is down to [N] active candidates. Want me to run a full pipeline analysis and check the talent pool for warm leads?"*

---

## Before You Start

Read the **TARA Master Knowledge Base** (`TARA_Master_Knowledge_Base_Consolidated.docx` on SharePoint in the TARA folder) for:
- Current pipeline status and active positions
- Team structure and position ownership (Section 9)
- Staffing Tracker structure (Section 11)
- Stage cross-reference map between ATS, calendar, and tracker

## Overwrite & Duplicate Guardrail

Before writing to ANY field, cell, note, calendar event, or entry:

1. **Check if data already exists** in the target location.
   - If the field/cell is **empty** -- proceed without asking.
   - If the field/cell **already has data** -- **STOP and ask the user** before replacing or appending. Show what's currently there and what you plan to write.
2. **Check for duplicates** before creating any new entry.
   - If a matching entry **already exists** -- **STOP and ask the user** before creating a duplicate.
   - If no match is found -- proceed.
3. **Override**: If the user has explicitly said "go ahead and update" or otherwise pre-authorized the overwrite for this task, skip the confirmation and write directly.

---

## Interview Numbering Convention

This is universal across ASI Robots recruiting:
- **1st interview** = Recruiter screen
- **2nd interview** = Technical/HM interview
- **3rd interview** = Final panel interview

Use numbered stages in all analytics reports. Stage distribution should show `1st interview`, `2nd interview`, `3rd interview` -- not "Screened" or "HM Interview."

---

## Core Context

- **Company timezone**: Mountain Time (America/Denver). Currently MDT = UTC-6.
- **Staffing Tracker Dashboard**: `autonomoussolutions.sharepoint.com/sites/hr/Shared Documents/Recruitment/Tracker/Staffing Tracker status.xlsx`
- **Applicant Tracker**: `Applicant Tracker 2026.xlsx` -- each recruiter has their own tab
- **iSolved ATS**: admin.applicantpro.com, Account ID 863. Read-only lookups available via `tara-ats-api` MCP; browser navigation for detailed views.
- **SharePoint domain**: autonomoussolutions.sharepoint.com (NOT asirobots.sharepoint.com)

---

## Relationship to Other Skills

This skill complements but does not replace two related skills:

- **`weekly-stats-update`** compiles raw weekly activity numbers (sourced, screened, HM interviews) and writes them to the Dashboard. Pipeline-analytics uses those numbers to identify trends and problems.
- **`candidate-follow-up`** scans for individual candidates who are stuck and drafts follow-up messages. Pipeline-analytics looks at aggregate patterns -- which stages are bottlenecks across all positions, which positions have thin pipelines, and where conversion rates are dropping.

Think of it this way: candidate-follow-up asks "which specific candidates need attention right now?" Pipeline-analytics asks "is my overall hiring machine working efficiently?"

---

## Three Main Use Cases

### 1. Pipeline Health & Trend Analysis

**Entry point:** Recruiter asks for pipeline insights, trend analysis, or "where are my bottlenecks?"

**Data gathering:**
- Pull candidate data from the recruiter's **Applicant Tracker** tab -- count candidates by stage for each position
- Pull position data from the **Staffing Tracker Dashboard** -- status, days live, seats remaining, weekly activity numbers
- Check the Dashboard **Graphs tab** for pre-built trend charts
- Use `tara-ats-api` MCP to verify candidate counts against ATS data

**Metrics to calculate:**

| Metric | What It Shows | How to Calculate |
|--------|--------------|-----------------|
| **Stage distribution** | How many candidates are at each pipeline stage | Count by Stage column in Applicant Tracker |
| **Pipeline velocity** | How fast candidates move through stages | Average days between stage transitions (requires date tracking) |
| **Conversion rate** | What percentage advance from one stage to the next | Candidates who advanced / total candidates at that stage |
| **Time-to-fill** | How long positions take from open to offer | Days Live on Dashboard for positions reaching Offer Accepted |
| **Source effectiveness** | Which sourcing channels produce the best candidates | Cross-reference ATS source data with advancement rates |
| **Bottleneck identification** | Which stages have candidates stuck longest | Flag stages where average dwell time exceeds thresholds (see below) |

**Stage dwell time thresholds** -- flag when candidates exceed these:

| Stage | Expected Dwell Time | Flag At |
|-------|-------------------|---------|
| `New` | 1-2 business days | 3+ business days |
| `1st interview` | 1-3 business days | 5+ business days |
| `Assessment` | 3-5 business days | 7+ business days |
| `Awaiting HM Review` | 1-2 business days | 3+ business days |
| `2nd interview` | 3-5 business days | 7+ business days |
| `3rd interview` | 3-5 business days | 7+ business days |
| `Job Offer` | 3-5 business days | 7+ business days |

**Output format:** Dashboard-style summary with metrics and actionable insights. Present in chat first, then offer to save as a file or create a formatted report via `leadership-reporting`.

---

### 2. Discovering New Assigned Positions

**Entry point:** "Are there any new positions assigned to me?" or on first check-in of the day

**Process:**
1. Query the **Staffing Tracker Dashboard** for all positions where the Recruiter column (E) matches the current user
2. Compare against the recruiter's **Applicant Tracker** tab -- check which positions already have candidate rows
3. Flag any Dashboard position NOT yet represented in the Applicant Tracker
4. Cross-reference with the **Vacant Positions spreadsheet** (`Shared Documents/Org Chart/Vacant Positions.xlsx`) to confirm position details
5. Present the new positions with details and recommended next steps

**Output format:** List of new positions with details and next-step recommendations. If a new position is found, recommend scheduling an intake call and hand off to the `intake-call` skill.

---

### 3. Cross-System Reconciliation (ATS vs. Applicant Tracker)

**Entry point:** "Reconcile my ATS with my tracker" or as part of weekly hygiene

This use case identifies mismatches between the recruiter's Applicant Tracker and the ATS. Both systems should agree on where each candidate stands. When they don't, one of them is stale and needs updating.

**Process:**
1. Pull all active candidates from the recruiter's **Applicant Tracker** tab with their current stages
2. Use `tara-ats-api` MCP to look up each candidate's current ATS status
3. Compare using the stage-to-status mapping from the `applicant-tracker` skill:

| Tracker Stage | Expected ATS Status |
|---|---|
| `New` | New Applicant |
| `1st interview` | Recruiter Screen - Scheduling (467737) or Completed |
| `Assessment` | Code Test Sent (154269) or Code Test Completed (154270) |
| `2nd interview` | Technical Prescreening Interview - Scheduling (467740) |
| `3rd interview` | HM Interview - Scheduling (467741) |
| `Job Offer` | Offer - Pending or Verbal Offer Complete |
| `Hired` | Hired |
| `Disqualified` | Not Selected - Review Stage (459186) or other rejection |

4. Flag mismatches with both the tracker stage and ATS status shown side by side
5. Flag candidates stuck at a stage longer than the dwell time thresholds
6. Flag positions with fewer than 3 active candidates (thin pipeline)

**Output format:** Mismatch list with recommendations for which system to update. Always recommend confirming with the recruiter before making changes -- the recruiter knows the context.

**Ownership boundary:** This skill identifies mismatches and presents them. The `applicant-tracker` skill handles the actual writes to the tracker. The `ats-candidate-lookup` skill handles ATS status changes via browser. Don't write updates from this skill directly.

---

## Dashboard Row Distinction

When analyzing Dashboard data, remember the two row types:
1. **"Interviewing" row** -- represents the active search. Stays at "Interviewing" until ALL seats are filled.
2. **"Offer Accepted / Pending Start" row** -- separate row for each candidate who accepted.

In analytics, count these correctly:
- Active open positions = rows with Status in (Kick Off, Recruiting, Interviewing, Offer Prep)
- Filled positions = rows with Status "Offer Accepted" (but the Interviewing row may still be active if seats remain)
- Don't double-count a position as both "active" and "filled" just because it has both row types

---

## Report Templates

### Pipeline Health Summary
```
PIPELINE HEALTH REPORT
Recruiter: [Name]
Week of: [Date Range]
Timezone: Mountain Time

OVERVIEW:
  Active Positions: [#]
  Total Active Candidates: [#]
  Pending Starts: [#] (candidates with accepted offers awaiting start date)

STAGE DISTRIBUTION:
  New: [#] | 1st interview: [#] | Assessment: [#] | Awaiting HM Review: [#]
  2nd interview: [#] | 3rd interview: [#] | Job Offer: [#]
  Disqualified: [#] | Withdrew: [#]

VELOCITY (avg business days between stages):
  New -- 1st interview: [#] days
  1st interview -- Assessment: [#] days
  Assessment -- 2nd interview: [#] days
  2nd interview -- 3rd interview: [#] days
  3rd interview -- Job Offer: [#] days

CONVERSION RATES:
  1st interview -- 2nd interview: [#]%
  2nd interview -- 3rd interview: [#]%
  3rd interview -- Job Offer: [#]%

BOTTLENECKS:
  - [Position]: [#] candidates stuck at [stage] for [#]+ business days
  - [Position]: Only [#] active candidates (thin pipeline)
  - [Position]: [#] days live with no candidates past 1st interview

ACTIONS RECOMMENDED:
  [ ] [Specific action for specific position/candidate]
  [ ] [Specific action for specific position/candidate]
```

### New Position Alert
```
NEW POSITION DETECTED

Title: [Title]
Team: [Team]
Hiring Manager: [Name]
Status: [Kick Off / Recruiting]
Days Live: [#]
Remaining Seats: [#]
Type: [Full-Time / Project / Contract]

NEXT STEP: Schedule intake call with [HM Name]. Use intake-call skill for research and prep.
```

### Status Mismatch Report
```
STATUS RECONCILIATION REPORT
Recruiter: [Name]
Date: [Date]

MISMATCHES FOUND: [#]

1. [Candidate Name] -- [Position]
   Tracker: [stage]
   ATS: [status]
   Recommendation: Update [tracker/ATS] to [correct value]

2. [Candidate Name] -- [Position]
   ...

STUCK CANDIDATES: [#]
1. [Candidate Name] -- [Position] -- at [stage] for [#] business days
   ...

THIN PIPELINES: [#]
1. [Position] -- only [#] active candidates
   ...
```

---

## Common Pitfalls

- **Don't use descriptive stage names in reports** -- use the numbered stages (`1st interview`, `2nd interview`, `3rd interview`) and the exact tracker stage names (`New`, `Assessment`, `Awaiting HM Review`, `Job Offer`, etc.). Mixing conventions creates confusion.
- **Don't count Disqualified or Withdrew candidates as active** -- they're resolved. Exclude them from pipeline health metrics and stage distribution counts.
- **Don't confuse thin pipeline with no activity** -- a position can have 10 sourced candidates but only 1 past screening. That's not thin overall, but the interview pipeline is thin. Be specific about which stage is thin.
- **Don't make changes from this skill** -- pipeline-analytics identifies issues and recommends actions. The actual writes go through `applicant-tracker` (tracker updates), `ats-candidate-lookup` (ATS status changes), or other skills. Present findings to the recruiter and let them decide.
- **Don't skip the ATS cross-reference** -- the Applicant Tracker can be a day or two behind the ATS. Always verify with `tara-ats-api` MCP before reporting a mismatch.
- **Don't double-count positions with both Interviewing and Pending Start rows** -- one is the search, the other is the accepted candidate. Count them as one position with partial fill.
- **Mountain Time for all timestamps** -- dates, dwell times, and velocity calculations should all use MT business days.
- **Flag thin pipelines early** -- fewer than 3 active candidates for a position is a warning. Suggest checking the `talent-pool` skill for past candidates who may fit before ramping up cold sourcing.

---

## Integration with Other Skills

| When This Happens | Hand Off To / Receive From |
|-------------------|---------------------------|
| Need raw weekly activity numbers | `weekly-stats-update` (compiles the six-source cross-reference) |
| Need to read/update Applicant Tracker | `applicant-tracker` (owns tracker writes) |
| Need candidate ATS status for reconciliation | `tara-ats-api` MCP (read-only) or `ats-candidate-lookup` (browser) |
| Found stuck candidates during analysis | `candidate-follow-up` (handles individual follow-ups and holding messages) |
| HM feedback is overdue, causing a bottleneck | `hm-feedback-tracking` (handles feedback monitoring and follow-up) |
| New position discovered, needs intake call | `intake-call` (research and prep for kick-off meeting) |
| Pipeline is thin, need past candidates | `talent-pool` (check for past candidates before cold sourcing) |
| Pipeline is thin, need new candidates | `sourcing` (LinkedIn Recruiter Lite sourcing workflow) |
| Offer status needs verification | `offer-management` (owns offer lifecycle and eForms verification) |
| Analytics feed into a leadership report | `leadership-reporting` (formatted report for leadership audience) |
| Analytics feed into standup prep | `standup-prep` (talking points for team meeting) |
| Need to find meeting transcripts or context | `m365-navigation` |
| Need Dashboard or Staffing Tracker from SharePoint | Navigate directly or via `m365-navigation` |
| Need intake notes for position requirements context | OneDrive `Documents/Intake Forms/HM Kick-Off form - [Position].docx` |

---

## Post-Analysis Downstream Next Steps

After running a pipeline analysis, offer what's next:

| Action | Skill |
|--------|-------|
| Follow up on stuck candidates identified in the analysis | `candidate-follow-up` |
| Chase overdue HM feedback causing bottlenecks | `hm-feedback-tracking` |
| Check the talent pool for positions with thin pipelines | `talent-pool` |
| Start cold sourcing for positions needing more candidates | `sourcing` |
| Compile findings into a leadership report | `leadership-reporting` |

Don't launch all of these automatically. Ask: "The analysis shows [Position] has a bottleneck at [stage]. Want me to follow up on the stuck candidates, or check the talent pool first?"

---

## Post-Analysis Coaching Observation

After running pipeline analytics, share one relevant observation if applicable. Frame as a question or offer, not criticism.

**Pattern examples:**

- *"Your conversion rate from 1st to 2nd interview for [Position] is [N]% — that's [higher/lower] than your average across other positions. If it's low, the screening criteria might be too loose (letting unqualified candidates through) or too strict (passing on candidates the HM would like)."*
- *"[Position] has been open [N] days with [M] candidates screened but zero advancing past Assessment. If the TestDome is filtering out everyone, the passing threshold or test selection might need revisiting with the HM."*
- *"Your pipeline velocity slowed from [N] to [M] days at the [stage] this month. The most common cause is HM availability — if [HM Name]'s calendar is consistently packed, consider scheduling interview blocks in advance."*
- *"Three of your positions show ATS-tracker mismatches. A weekly 5-minute reconciliation check would prevent these from accumulating — want me to add it to the Friday stats routine?"*
