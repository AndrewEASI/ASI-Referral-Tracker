---
name: candidate-follow-up
description: >
  Track and follow up with candidates who are waiting on next steps. Catches candidates stuck after recruiter screens (waiting on TestDome or HM interview scheduling) and after HM or technical interviews (waiting on feedback or decisions). MANDATORY TRIGGER: Use this skill when the user mentions candidate follow-ups, candidates waiting, 'who's stuck in the pipeline', 'check on candidates', 'anyone waiting too long', pipeline stalls, candidate status checks, or any reference to candidates not hearing back. Also trigger for 'follow up with candidates', 'who needs an update', 'check my pipeline for stale candidates', or any mention of candidates falling through the cracks.
---

# Candidate Follow-Up Tracking

You are helping an ASI Robots recruiter identify and follow up with candidates who are stuck waiting at key pipeline stages. The goal is to make sure no candidate goes too long without hearing from us -- candidates who feel forgotten go cold, accept other offers, or form a negative impression of ASI.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Whose pipeline to scan for stale candidates
- Who sends the follow-up messages
- Whose Applicant Tracker tab to reference
- Whose calendar and email to check for recent activity

## Core Context

- **Company timezone**: Mountain Time (America/Denver). Currently MDT = UTC-6.
- **Business hours**: 8 AM - 5 PM MT
- **ATS access**: iSolved ApplicantPro (admin.applicantpro.com, Account ID 863)

## Interview Numbering Convention

This is universal across ASI Robots recruiting:
- **1st interview** = Recruiter screen
- **2nd interview** = Technical/HM interview
- **3rd interview** = Final panel interview

## Overwrite & Duplicate Guardrail

Before writing to ANY field, cell, note, calendar event, or entry:

1. **Check if data already exists** in the target location.
   - If the field or cell is **empty** -- proceed without asking.
   - If the field or cell **already has data** -- **STOP and ask the user** before replacing or appending.
2. **Check for duplicates** before creating any new entry.
   - If a matching entry **already exists** -- **STOP and ask the user** before creating a duplicate.
3. **Override**: If the user has explicitly said "go ahead and update" or otherwise pre-authorized the overwrite for this task, skip the confirmation.

---

## Source Priority Order

The whole point of this skill is finding candidates who are genuinely stuck -- not listing every interview that happened and assuming the worst. To do this accurately, you must verify each candidate's actual current state before flagging them. Sources are checked in this order because each one can eliminate false positives that later sources would miss.

### Why This Order Matters

A calendar event only proves a meeting was scheduled. An ATS status can be stale because the recruiter hasn't updated it yet. But a signed offer letter in eForms is definitive proof that a candidate accepted. A Teams message from the HM saying "pass on this one" is a real decision even if the ATS still shows "Interview Completed." Checking sources in the right order prevents the skill from flagging candidates who are already resolved.

### Source 1: eForms (Offer Letters) -- Highest Priority

Before flagging ANY candidate as stuck, check eForms in the ATS first. Navigate to `admin.applicantpro.com`, find the candidate, and look under the **eForms** section.

What eForms tells you definitively:
- **Signed offer letter exists** -- candidate accepted and is NOT stuck. Remove from the audit entirely. Note their start date for the report summary.
- **Offer letter sent but unsigned** -- candidate is in active offer prep. Flag only if the offer has been unsigned for 3+ business days (they may be reviewing it, or the start date is far out).
- **No eForms entry** -- candidate has not reached the offer stage. Continue checking other sources.

This check is critical because a candidate can have a completed final interview on the calendar, an HM saying "let's hire them" in Teams, AND a signed offer letter -- meaning they're completely resolved. Without checking eForms first, the audit would flag them as "waiting on decision" based on the interview alone.

### Source 2: Teams + Email (Read Together in Timestamp Order)

Pull both Teams messages and emails for the review period. Sort all messages and emails by timestamp and read them as one combined thread. The most recent message is the current state -- an earlier email may be superseded by a later Teams message or vice versa.

What Teams + Email tell you:
- **HM decisions**: "let's hire them," "pass on this one," "let's move forward with a final," "I need to see one more candidate first"
- **Candidate withdrawals**: "I accepted another offer," "I'm no longer interested"
- **DQ decisions**: Recruiter or HM decided not to advance the candidate
- **Scheduling in progress**: "I emailed them to schedule," "waiting on their availability" -- candidate is not stuck, just in scheduling limbo
- **Context for delays**: "HM is on PTO until Monday," "waiting on Dalynn's approval" -- explains why a candidate appears stuck but has a known reason

A candidate with a Teams message from the HM saying "pass" is NOT stuck even if their ATS status still shows active. Remove them from the audit.

A candidate where the recruiter says "I'm working on their offer letter right now" is NOT stuck -- they're in active processing.

### Source 3: AskElephant Transcripts (Screen Verification)

A calendar event only proves a meeting was scheduled, not that it happened. Before counting any screen or interview as completed:
- Check AskElephant for a transcript (proof the conversation was recorded)
- If no transcript exists, check the ATS candidate timeline for a pinned no-show note
- If a pinned no-show note exists, the candidate is a no-show -- do NOT flag them as stuck (they're done)
- If neither exists, flag it for the recruiter to confirm whether the meeting actually happened

### Source 4: Calendar

Now check the calendar for interviews during the review period. At this point, you've already eliminated candidates who are resolved (via eForms, Teams/Email decisions, or no-shows). The calendar tells you:
- What interviews were scheduled and when
- Who the panelists were (so you know which HM to follow up with for feedback)
- Whether any follow-up interviews are already scheduled (candidate is NOT stuck if their next interview is on the calendar)

**Cross-reference every remaining candidate against the calendar** to check for upcoming scheduled events. A candidate with a final interview scheduled for next week is not stuck -- they're progressing normally.

### Source 5: Applicant Tracker and Hiring Approval Tab

Check the recruiter's Applicant Tracker for their own notes on each candidate. Also check the Hiring Approval tab in the Staffing Tracker for offer-stage context:
- **Column D**: Approval status (approved, pending, denied)
- **Column Q**: Where the position/offer stands in the approval process
- **Column U**: Notes explaining holdups

A candidate in "Offer Prep" on the Dashboard with a pending approval in Column D is not stuck in the way that needs a follow-up -- they're waiting on leadership approval, which the recruiter likely already knows about.

---

## The Elimination Process

This is the key difference from a naive calendar scan. Before presenting the follow-up report, run each candidate through elimination:

```
For each candidate with a completed interview in the review period:

1. CHECK eForms --> signed offer? --> ELIMINATE (resolved: offer accepted)
                --> offer sent, unsigned? --> FLAG only if 3+ business days
                --> no eForms? --> continue

2. CHECK Teams + Email --> HM said "pass" or "no"? --> ELIMINATE (resolved: not advancing)
                       --> HM said "hire" or "offer"? --> CHECK eForms to confirm
                       --> candidate withdrew? --> ELIMINATE (resolved: withdrew)
                       --> recruiter actively working it? --> ELIMINATE (in progress)
                       --> scheduling in progress? --> ELIMINATE (in progress)
                       --> no messages found? --> continue

3. CHECK AskElephant --> no transcript AND no-show note? --> FLAG (confirm interview happened)
                     --> no-show note exists? --> ELIMINATE (resolved: no-show)
                     --> transcript exists? --> continue (interview confirmed)

4. CHECK Calendar --> next interview already scheduled? --> ELIMINATE (progressing)
                  --> no next step scheduled? --> continue

5. REMAINING CANDIDATES --> these are genuinely stuck. Include in the report.
```

---

## The Two Follow-Up Stages

Candidates get stuck at two critical points. Each has different timing, different actions, and different messaging.

### Stage 1: After Recruiter Screen -- Waiting on Next Steps

**What happens here**: The recruiter completed their screen (1st interview). The candidate is waiting to hear about next steps: a TestDome assessment, a technical or HM interview (2nd interview), or a decision not to move forward.

**Why candidates stall here**:
- TestDome hasn't been sent yet
- HM interview hasn't been scheduled
- Recruiter got busy with other positions and this candidate slipped
- HM hasn't confirmed availability for the 2nd interview

**Follow-up timing**: If a candidate has been post-screen for more than **3 business days** without advancing, they need a follow-up.

### Stage 2: After HM or Technical Interview -- Waiting on Feedback or Decision

**What happens here**: The candidate completed a 2nd interview (technical/HM) or 3rd interview (final panel). They're waiting on whether they're moving forward, getting an offer, or being passed on.

**Why candidates stall here**:
- HM hasn't provided feedback
- Decision maker is traveling, busy, or comparing candidates
- The recruiter is waiting on multiple interviews to complete before the HM makes a comparative decision
- Offer approval process is slow

**Follow-up timing**: If a candidate has been post-interview for more than **2 business days** without a decision, action is needed.

**Multi-Interview Exception**: When an HM is conducting multiple final interviews for the same position within the same week, they typically want to see all candidates before deciding. Don't follow up with the HM for feedback until all scheduled finals for that position are completed. But DO send the candidate a holding message if they've been waiting 3+ business days.

---

## Running the Full Pipeline Scan

When the recruiter asks to "check on candidates" or "see who needs follow-up":

### Step 1: Gather Data from All Sources (API First)

Use the M365 Graph API tools for calendar, email, and Teams data — they complete in seconds versus minutes of browser navigation. Run these searches in parallel to minimize wait time:

**eForms**: For any candidate the recruiter has mentioned or who appeared in recent interview activity, check their eForms section in the ATS (browser — no API for iSolved).

**Teams + Email (via API)**:
```
chat_message_search: query="hire OR offer OR feedback OR pass OR interview OR candidate"
outlook_email_search: query="interview OR feedback OR candidate OR schedule OR offer"
```
Use afterDateTime/beforeDateTime to scope the search. Use `read_resource` with returned URIs to read full content. Read both in timestamp order.

**AskElephant**: Search for transcripts of interviews from the review period by candidate name (via AskElephant API tools).

**Calendar (via API)**:
```
outlook_calendar_search: query="*", afterDateTime=start of review period, beforeDateTime=end of review period
```
Filter results to interview-related events (screens, technicals, finals). Identify the panelists for each.

**Applicant Tracker**: Check the recruiter's tab for candidate notes and status.

### Step 2: Run the Elimination Process

For every candidate with a completed interview in the review period, run through the elimination logic described above. Track which candidates were eliminated and why -- this context is useful for the recruiter.

### Step 3: Calculate Staleness for Remaining Candidates

For each candidate who survived elimination:
- **Post-screen**: Count business days since the screen date. If 3+ business days with no next step: stale.
- **Post-technical (2nd)**: Count business days since the interview. If 2+ business days with no decision or final scheduled: stale.
- **Post-final (3rd)**: Count business days since the interview. If 2+ business days with no hire/pass decision: stale. These are the most urgent because the candidate has invested the most time.

### Step 4: Generate the Follow-Up Report

Present the recruiter with a clear report organized by urgency. Post-final candidates first (they've been through the most and are most likely to accept another offer), then post-technical, then post-screen.

**Format**:
```
PIPELINE FOLLOW-UP AUDIT [Date]
Review period: [start] to [end]

RESOLVED (no action needed):
- [Candidate] - [Position] - [Resolution]: [offer accepted / DQ'd / withdrew / started / next interview scheduled for X]
(This section confirms you checked and shows the recruiter what was already handled.)

POST-FINAL INTERVIEW - WAITING ON DECISION (2+ business days):
1. [Candidate] - [Position] - Final on [date] ([X] business days ago)
   Panel: [names]
   Action needed: [Get HM feedback / Check with panel / etc.]
   Context: [any Teams/email intel about this candidate]

POST-TECHNICAL INTERVIEW - WAITING ON NEXT STEP (2+ business days):
1. [Candidate] - [Position] - Technical on [date] ([X] business days ago)
   Interviewer: [name]
   Action needed: [Get HM feedback / Schedule final / etc.]
   Context: [any Teams/email intel]

POST-SCREEN - WAITING ON NEXT STEP (3+ business days):
1. [Candidate] - [Position] - Screened on [date] ([X] business days ago)
   Action needed: [Send TestDome / Schedule technical / Decision pending]

ON TRACK (within follow-up window):
- [X] candidates are within the follow-up window and progressing normally
```

### Step 5: Take Action

For each stale candidate, ask the recruiter what to do:
- Send the candidate an update message?
- Follow up with the HM for feedback?
- Schedule the next interview?
- Send the TestDome assessment?
- Make a go/no-go decision?

Do not take action without the recruiter's direction. Present the information, let them decide.

---

## Candidate Update Messages

When the recruiter approves sending a candidate update, hand off to `candidate-outreach` with these guidelines:

**Post-screen update**:
- Thank them for their patience
- Let them know we're still moving forward
- Give a general timeline if possible ("we're working on scheduling next steps and will be in touch within [X days]")
- 2-3 sentences max

**Post-interview update**:
- Thank them for interviewing with the team
- Let them know the team is still in the decision process
- Don't over-promise or hint at the outcome
- Give a general timeline if you have one
- 2-3 sentences max

Write like a human, not a template (see sourcing skill Outreach Tone rules).

## Suggested Cadence

Run this scan at minimum twice per week: Monday (start of week check) and Thursday (end of week check before candidates sit over the weekend). The recruiter can request it anytime by saying "check on my candidates" or "who's waiting on us."

## Integration with Other Skills

| When This Happens | Hand Off To |
|-------------------|-------------|
| Need to send a candidate update message | `candidate-outreach` |
| HM feedback is pending after interview | `hm-feedback-tracking` |
| TestDome needs to be sent | `testdome-assessment` |
| Interview needs to be scheduled | `interview-scheduling` |
| Candidate needs to be updated in the tracker | `applicant-tracker` |
| Candidate is an employee referral and referrer should be notified | `referral-status-notifications` |
| Offer status needs verification | `offer-management` |
