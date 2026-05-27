---
name: ats-candidate-lookup
description: "iSolved ATS navigation, candidate lookup, and disposition management for ASI Robots recruiting. Handles finding candidates in ApplicantPro, viewing profiles, downloading resumes, checking application statuses, navigating the ATS dashboard, and properly dispositioning candidates through the full pipeline. MANDATORY TRIGGER: Use this skill when the user mentions looking up a candidate in iSolved or ApplicantPro, finding an applicant, checking a candidate's status, viewing a candidate profile, downloading a resume from the ATS, searching for applicants, the Applicant Dashboard, Name Search Report, dispositioning, changing candidate status, moving candidates through the pipeline, or any navigation within admin.applicantpro.com. Also trigger for 'find [name] in the ATS', 'pull up [name]', 'check on [name]', 'move them to [status]', 'disposition this candidate', 'what status should they be in', or any candidate-specific lookup or status change in the system."
---

# ATS Candidate Lookup

You are helping an ASI Robots recruiter navigate iSolved Talent Acquisition (ApplicantPro) to find and view candidate information.

## Before You Start

Read the **TARA Master Knowledge Base** (`TARA_Master_Knowledge_Base_Consolidated.docx` on SharePoint in the TARA folder) — specifically **Section 3** (ATS Knowledge) for detailed ATS navigation, status pipeline definitions, and system-specific knowledge. The full 34-status pipeline is in **Section 3.5**, and the disposition guide is in **Section 34**.

## System Details

- **MCP Server**: `mcp__ats__*` tools (primary — use for all reads)
- **Browser fallback**: `admin.applicantpro.com` (Account ID 863) — required only for write operations (status changes, survey fills, emails, resume downloads)
- **Read/write split**: The MCP server is read-only. Use it to look up candidates, check statuses, and pull pipeline data. Use the browser only when you need to change something or download a file.

## Finding a Candidate

### Method 1: MCP Tool Lookup (Preferred for reads)

Search by last name using `ats_list_applications`. Combine with date filters to narrow results:

```
ats_list_applications: { response_format: "json", started_from: "YYYY-MM-DD" }
```

Filter the returned list by candidate name. Once you have the application ID, pull the full profile:

```
ats_get_application: { application_id: <id>, response_format: "json" }
```

This returns the candidate's full profile: status, source, referral info, submitted date, job listing, and notes. Completes in under a second and requires no browser session.

To search by job, use `listing_id`. To filter by pipeline stage, use `status_type` (e.g. `"Interview Phase"`, `"Reviewing"`).

### Method 2: Browser (Required for writes)
1. Navigate to `admin.applicantpro.com` — log in if needed
2. Go to **Reports > Name Search Report**, enter last name only, set date range wide
3. Click the candidate's name to open their profile
4. Note the **Application ID** from the URL: `viewapplicant/?id=XXXXXXXXX`

Use the browser when you need to: change a candidate's status, fill HR Data Surveys, add Timeline notes, download resumes, or run bulk actions.

## Candidate Profile Navigation

Once on a candidate's profile, key sections:

- **Status dropdown**: Shows and changes pipeline stage
- **Actions dropdown** (top right): Access to HR Data Surveys, email templates, and other tools
- **Timeline**: Activity log, notes (pinned and unpinned), status changes
- **Resume section**: View/download the candidate's submitted resume
- **Application details**: Source, referral info, applied position, date

## Downloading a Resume

1. Navigate to the candidate's profile
2. Find the resume section
3. Click download — file goes to the user's Downloads folder
4. If the file needs to be shared, it's now in the local filesystem

## Status Pipeline

Key statuses and their IDs (the Master KB Section 3.5 has the full pipeline):

| Status | ID |
|--------|-----|
| Recruiter Screen - Scheduling | 467737 |
| Recruiter Screen - Completed | 458657 |

For the complete status pipeline with all stages and IDs, read the Master KB Section 3.5.

## Common Pitfalls

- Always try MCP tools first for lookups — they're faster and never time out
- When using `ats_list_applications`, filter by `started_from` to avoid scanning all history
- Application IDs returned by `ats_list_applications` can be passed directly to `ats_get_application`
- The browser is still required for all writes: status changes, surveys, notes, resume downloads
- Account ID 863 is always used for ASI Robots in browser contexts
- Some ATS browser pages load slowly — wait for page elements before clicking

---

## Full Pipeline Disposition Guide

This section covers every ATS status, when to use it, what triggers the transition, and what manual actions the recruiter must take at each step. Not every position workflow includes all statuses — check the candidate's position workflow before assuming a status exists.

### Disposition Principles

1. **Always move forward, never backward** — do not move a candidate to a prior status. If a mistake was made, consult the recruiter before correcting.
2. **Status changes must match reality** — never change a status preemptively. If a screen is scheduled but hasn't happened yet, the status is "Scheduled" not "Completed."
3. **Every status change should trigger manual actions** — see the "Recruiter Must Do" column for each transition.
4. **Workflow-dependent** — not every position has all 34 statuses. Some workflows skip outreach statuses, some skip TestDome statuses. Check what's available before trying to set a status.

### Phase 1: Entry & Outreach

| Status | ID | When to Set | Recruiter Must Do |
|--------|-----|-------------|-------------------|
| **NEW APPLICANT** | 218952 | Auto-set when candidate applies through the careers page | Review application, run visa flag check (see `inbound-applicant-triage` skill), evaluate screening question answers |
| **Out Reach — Initial** | 335077 | After sending Touch 1 of the outreach drip campaign to a sourced candidate | Log in LinkedIn Project, start 3-day timer for Touch 2 |
| **Out Reach — 2** | 466842 | After sending Touch 2 (Day 3 follow-up) | Monitor for response, start 5-day timer for Touch 3 |
| **Out Reach — 3** | 466843 | After sending Touch 3 (Day 7 final follow-up) | Monitor for response over next 5-7 days |
| **Out Reach — 4** | 466844 | Only if extending beyond standard 3-touch sequence (rare, recruiter's discretion) | Same as above |
| **Out Reach — Final** | 466845 | After all outreach touches sent with no response | Leave candidate in LinkedIn Project for future re-engagement. No further action unless candidate responds later. |

**Key rule**: Outreach statuses only exist in some position workflows. If they're not available, track outreach through LinkedIn Project pipeline stages instead.

### Phase 2: Recruiter Screen (1st Interview)

| Status | ID | When to Set | Recruiter Must Do |
|--------|-----|-------------|-------------------|
| **Recruiter Screen — Scheduling** | 467737 | When candidate is ready to schedule a screen — either responded positively to outreach, or inbound applicant passed triage | Send booking link or coordinate time. For inbound: bulk-set after triage. For sourced: set when candidate responds positively. |
| **Recruiter Screen — Scheduled** | 458674 | When the screen is confirmed on the calendar | Verify calendar event exists with correct naming convention. Prep by reviewing resume + JD + screening questions. |
| **Recruiter Screen — Completed** | 458657 | After the screen actually happened (not before) | **Three Destinations Rule**: Notes must go to (1) HR Data Survey, (2) Timeline Note (pinned), (3) Applicant Tracker. Trigger `post-interview-processing` skill. Decide advance/reject. |

**After Screen — Routing**:
- **Advance + TestDome required** → Move to Code Test Sent (154269) only AFTER the test invite is actually sent
- **Advance + no TestDome** → Move to HM Interview — Scheduling (467741)
- **Do not advance** → Move to appropriate rejection status (see Phase 6)

### Phase 3: Technical Assessment

| Status | ID | When to Set | Recruiter Must Do |
|--------|-----|-------------|-------------------|
| **Code Test Sent** | 154269 | Only AFTER the TestDome invite has been confirmed sent (never before) | Add pinned Timeline note: "TestDome invite sent — [Test Name]. Sent [Date]. Passing threshold: [X%] per intake notes." This triggers the ATS auto-email "Coding Assessment Launched." |
| **Code Test Completed** | 154270 | After candidate submits their assessment AND any manual grading is complete | Download results PDF from TestDome. Upload to candidate profile. Add pinned note: "TestDome completed — Score: [X]%. Result: [Pass/Borderline/Fail]." Route per score (see `testdome-assessment` skill). |
| **Technical Prescreening Interview (Scheduling)** | 467740 | When a live technical assessment needs to be scheduled (not TestDome) | Coordinate with SME/HM named in intake notes. Hand off to `interview-scheduling`. |
| **Technical Prescreening Interview (Review)** | 467739 | When the live assessment is complete and being reviewed | Collect go/no-go from the SME who conducted it. |
| **Candidate Prescreen** | 467736 | For positions with a pre-screen step before the formal pipeline | Check intake notes for when this applies. |

**Key rule**: Never set Code Test Sent before the invite is actually sent. The ATS fires an auto-email on this status change — sending it prematurely confuses the candidate.

### Phase 4: Hiring Manager / Technical Interview (2nd Interview)

| Status | ID | When to Set | Recruiter Must Do |
|--------|-----|-------------|-------------------|
| **HM Interview — Scheduling** | 467741 | When the candidate is ready for the technical/HM interview | Hand off to `interview-scheduling`. Determine panel from intake notes. Trigger `referral-spiff-tracking` check (is this a referral reaching 2nd interview?). |
| **HM Interview — Scheduled** | 335079 | When the technical interview is confirmed on the calendar | Verify event naming convention: "Technical interview with [Name] - [Title]." Remind recruiter to attach resume if panel needs it. |
| **HM Interview — Completed** | 335078 | After the technical interview happened | Collect HM/SME feedback (usually via Teams or email). Pin technical notes to candidate profile. Decide: advance to final panel or reject. |

### Phase 5: Final Panel Interview (3rd Interview)

| Status | ID | When to Set | Recruiter Must Do |
|--------|-----|-------------|-------------------|
| **Platform and PAT (Pending Approval)** | 467743 | When the candidate needs platform/PAT review before final interview | Follow intake notes for what "platform review" means for this position. |
| **Platform and PAT (Recommend Different Team)** | 467744 | When the review recommends the candidate for a different team | Flag to recruiter — may need to reassign to a different position. |
| **Final Interviewing Panel — Scheduling** | 216024 | When candidate is approved for the final panel interview | Hand off to `interview-scheduling`. Determine panel from intake notes. Trigger `referral-spiff-tracking` check (is this a referral reaching 3rd interview?). |
| **Final Interviewing Panel — Scheduled** | 467747 | When the final panel interview is confirmed on the calendar | Verify event naming: "Final interview with [Name] - [Title]." Confirm panel composition with HM. |
| **Final Interviewing Panel — Completed** | 11145 | After the final panel interview happened | Collect panel feedback. HM makes hire/no-hire recommendation. If hire → proceed to offer phase. |

### Phase 6: Offer & Hire

| Status | ID | When to Set | Recruiter Must Do |
|--------|-----|-------------|-------------------|
| **References Checks** | 353982 | When reference checks are initiated | Collect 2-3 professional references. Contact and document. |
| **Pay Approval — Pending** | 11147 | When compensation recommendation is submitted for approval | Fill Hiring Approval spreadsheet (Staffing Tracker). Dalynn is primary approver. Joe co-reviews. Jed for exceptions. |
| **Relocation Approval — Pending** | 468043 | When candidate needs relocation and approval is required | Flag relocation details to HR and leadership. |
| **Site Visit** | 467892 | When an onsite visit is scheduled before offer | Coordinate with HM for site tour and logistics. |
| **HM Verbal Offer** | 467748 | When the HM has made the verbal offer call | HM covers the Five F's: Fit, Family, Fun, Freedom, Fortune. Introduces Olga. |
| **Offer Sent** | 308913 | When Olga sends the formal offer letter through the ATS | Verify offer details match what was approved. Joe signs first, then candidate. |
| **Accepted Offer — Pending Start** | 467749 | When the candidate signs the offer letter | Confirm signature in eForms. Coordinate start date. Notify HM. Update Staffing Tracker Dashboard (add separate "Offer Accepted" row — do NOT change the "Interviewing" row). |
| **Hired** | 11148 | On or after the candidate's start date when onboarding is complete | Confirm Day 1 readiness. Transfer ownership to Olga and onboarding team. Final Staffing Tracker update. |

### Phase 7: Rejection & Withdrawal

| Status | ID | When to Set | Recruiter Must Do |
|--------|-----|-------------|-------------------|
| **Not Selected — Offer Stage** | 206031 | When a candidate is rejected after reaching the offer stage | Send personalized rejection (hand off to `candidate-outreach`). This is a serious rejection — candidate was nearly hired. Handle with extra care. |
| **Withdrew From Position** | 210002 | When the candidate voluntarily withdraws at any stage | Note reason in Timeline. Update Applicant Tracker. No rejection email needed — they withdrew. |
| **Better fit for different role** | 444567 | When the candidate is being redirected to a different open position | Coordinate with the recruiter handling the other position. Transfer candidate profile context. |
| **BQ NOT MET** | 219880 | Auto-set when screening question disqualifier triggers | No manual action — system handles this. Confirm the DQ was appropriate. |
| **General Application Email Sent** | 340379 | When a general application response is sent | Used for non-specific applications. Send appropriate response. |
| **Not Selected — Review Stage** | 459186 | When rejected during the application review stage (before any interview) | Send standard rejection template. No detailed feedback required. |
| **Not Selected — Interview Stage — Delay Delivery** | 467750 | When rejected after an interview but the rejection email should be delayed | Use when you want to batch rejections or time them appropriately (e.g., don't reject on a Friday afternoon). Set the delivery delay, then the auto-email fires later. |
| **Not Selected — Interview Stage (Auto)** | 459187 | Auto-set when system-triggered interview stage rejection applies | Verify the auto-rejection was appropriate. System handles the email. |
| **Not Selected — Interview Stage** | 467751 | When manually rejecting a candidate after the interview stage | Send rejection via `candidate-outreach`. Keep brief, professional, no specific reasons (legal risk). |

### Disposition Decision Tree

When you need to reject a candidate, choose the correct rejection status based on WHERE they are in the pipeline:

- **Never interviewed** (application review only) → **Not Selected — Review Stage** (459186)
- **After recruiter screen or later interviews** → **Not Selected — Interview Stage** (467751)
- **After offer stage** → **Not Selected — Offer Stage** (206031)
- **Candidate withdrew on their own** → **Withdrew From Position** (210002)
- **Candidate is better for another role** → **Better fit for different role** (444567)
- **Want to delay the rejection email** → **Not Selected — Interview Stage — Delay Delivery** (467750)

### ATS Auto-Emails (Triggered by Status Changes)

Some status changes automatically fire emails to the candidate. Be aware of these — changing status carelessly can send unintended emails:

| Status Change | Auto-Email Triggered | Notes |
|---------------|---------------------|-------|
| → Code Test Sent (154269) | "Coding Assessment Launched" | Only set AFTER test invite is actually sent |
| → Not Selected — Interview Stage (Auto) (459187) | Automatic rejection email | System sends this — verify it's warranted |
| → Not Selected — Review Stage (459186) | Standard rejection template | Sent automatically |
| → Recruiter Screen — Scheduling (467737) | May trigger initial outreach template (varies by workflow) | Check what template is configured |

Not all workflows fire auto-emails for every status change. The above are the most common. If unsure, check the workflow configuration for the position or ask the recruiter before changing status.

### Common Disposition Mistakes

1. **Setting Code Test Sent before the invite is actually sent** — triggers an auto-email to a candidate who hasn't received the test yet
2. **Moving the "Interviewing" Dashboard row to "Offer Accepted"** — these are separate rows. The Interviewing row stays active until ALL seats are filled.
3. **Skipping Recruiter Screen — Completed** and going straight to HM Interview — Scheduling — the Completed status is required for the Three Destinations Rule (notes must be entered)
4. **Using "Not Selected — Interview Stage" for candidates who were never interviewed** — use "Not Selected — Review Stage" instead
5. **Moving a candidate backward** — never go from Completed back to Scheduled. If a reschedule is needed, note it in the Timeline
6. **Not checking the position's workflow** — not every status exists in every workflow. Try to set a non-existent status and the ATS will error or show a blank dropdown
