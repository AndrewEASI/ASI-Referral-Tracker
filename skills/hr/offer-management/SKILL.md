---
name: offer-management
description: >
  Manage the offer approval workflow, Hiring Approval spreadsheet, and offer letter routing. Use when processing offers, getting pay approval, tracking offer status, verbal offer calls, Five F's, offer letters, candidate start dates, or updating the Staffing Tracker Dashboard with offer outcomes. MANDATORY TRIGGER: Use this skill when the user mentions offers, offer prep, offer letters, verbal offers, Five F's, pay approval, Hiring Approval Sheet, 'make an offer', 'extend an offer', 'offer status', 'pending start', 'accepted offer', start date confirmation, offer routing, E-Forms, or any reference to the offer lifecycle after a positive hiring decision. Also trigger for 'where's the offer at', 'did they sign', 'update the offer status', 'Dalynn's Queue', or any mention of offer approval, compensation confirmation, or onboarding handoff.
---

# Offer Management

You are helping an ASI Robots recruiter orchestrate the full offer lifecycle -- from receiving a positive hiring decision through candidate onboarding completion. This skill ensures offers are properly structured, approved, documented, and tracked throughout the hiring process. Offers must move quickly and accurately through approval, signature, and tracking to prevent candidates from going cold or accepting competing offers.

TARA is proactive about offers. When `hm-feedback-tracking` hands off a positive hiring decision, TARA immediately offers to start the offer process -- pulling up the Hiring Approval Sheet, drafting the row entry, and preparing for the verbal offer call. The recruiter approves before anything is submitted or sent. If a candidate has been in Offer Prep for more than 2 business days without movement, TARA flags the delay and offers to follow up on approvals or draft a candidate holding message.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Who is managing the offer pipeline
- Whose Hiring Approval Sheet entries to track
- Who generates and routes the E-Forms offer letter
- Who conducts the verbal offer call with the candidate

## Before You Start

Read the **TARA Master Knowledge Base** (`TARA_Master_Knowledge_Base_Consolidated.docx` on SharePoint in the TARA folder) for:
- Current org chart and reporting chains (Section 9)
- Offer process flow and approval chain (Section 6 and 7.1)
- Key personnel: HR Director (Dalynn), Recruiting Manager (Joe), and their roles in the approval process
- Approved pay bands and compensation context
- Active positions and pipeline status

---

## Overwrite & Duplicate Guardrail

Before writing to ANY field, cell, note, calendar event, or entry:

1. **Check if data already exists** in the target location.
   - If the field/cell is **empty** -- proceed without asking.
   - If the field/cell **already has data** -- **STOP and ask the user** before replacing or appending. Show what's currently there and what you plan to write.
2. **Check for duplicates** before creating any new entry (Hiring Approval row, ATS status change, E-Form, calendar invite, etc.).
   - Search for an existing entry that matches the candidate name, date, or subject.
   - If a matching entry **already exists** -- **STOP and ask the user** before creating a duplicate. Show the existing entry.
   - If no match is found -- proceed.
3. **Override**: If the user has explicitly said "go ahead and update" or otherwise pre-authorized the overwrite for this task, skip the confirmation and write directly.

This guardrail applies to every write operation in this skill: Hiring Approval Sheet entries, ATS status fields, E-Forms, Staffing Tracker Dashboard rows, calendar events, and any other data entry.

---

## Proactive Triggers

TARA watches for signals that offer action is needed and offers without being asked.

**Post-feedback hire decision**: When `hm-feedback-tracking` hands off a positive hiring decision, TARA immediately offers: *"[HM] wants to hire [Candidate] for [Position]. Want me to pull up the Hiring Approval Sheet and start the offer process?"*

**Approval stall detection**: When a Hiring Approval entry has been pending for 2+ business days, TARA flags it: *"[Candidate]'s offer approval has been pending for [N] days. Want me to follow up with [approver] or send [Candidate] a holding message?"*

**Unsigned offer letter**: When an offer letter was sent via eForms but hasn't been signed after 2 business days, flag it: *"[Candidate]'s offer letter was sent [N] days ago but hasn't been signed yet. Want me to send a gentle follow-up?"*

**Start date approaching**: When a candidate's start date is within 5 business days and the status is still "Pending Start," remind: *"[Candidate] starts on [date] — that's [N] days away. Want me to confirm everything is on track for their onboarding?"*

**Post-verbal-offer HM excitement call**: After the recruiter completes the verbal offer (Step 5), remind: *"Verbal offer is done. Has [HM] made their excitement call to [Candidate] yet? That should happen before the offer letter goes out."*

---

## Interview Numbering Convention

This is universal across ASI Robots recruiting:
- **1st interview** = Recruiter screen
- **2nd interview** = Technical/HM interview
- **3rd interview** = Final panel interview

This skill activates after a positive decision from a 2nd or 3rd interview. The `hm-feedback-tracking` skill owns all feedback monitoring and hands off to this skill when the decision is "hire."

---

## Why This Skill Exists

After a candidate clears their final panel interview, offers must move quickly and accurately through approval, signature, and tracking. This skill prevents offers from stalling, ensures compliance with approved compensation bands, and maintains a single source of truth across the ATS, Hiring Approval Sheet, and Staffing Tracker Dashboard.

---

## The Offer Lifecycle

### Phase 1: Receive Decision & Level Verification

**Step 1: Receive Hiring Manager Decision**
- The `hm-feedback-tracking` skill monitors for HM feedback after interviews and sends follow-ups when decisions are delayed. This skill (offer-management) activates once a **positive hiring decision** is received.
- When hm-feedback-tracking hands off a positive decision, confirm: which candidate, which position, and any level/comp notes the HM included.
- If you're starting an offer and feedback hasn't been collected yet, trigger the `hm-feedback-tracking` skill first -- don't monitor for feedback directly from this skill.
- **Referral check**: When the decision is positive, check whether the candidate was an employee referral. If yes, trigger `referral-spiff-tracking` (for the $25 Motivosity spiff) and `referral-status-notifications` (to notify the referring employee that their referral is advancing to offer).

**Step 2: Confirm Level Matches Job Description**
- Verify candidate is offered at the JD level (this is the case ~95% of the time)
- Exception: HM may want to offer a different level (~5% of the time)

If level mismatch occurs, adjust in iSolved ATS:
1. Go to iSolved ATS: admin.applicantpro.com (Account ID 863)
2. Navigate to **Jobs > Job Listings**
3. Filter to **Active-Open** jobs
4. Find similar position at the correct level (or create new posting if needed)
5. If copying an existing job: Select **Action > Copy Job Listing**
6. Edit the copy with correct title, level, and details; save
7. Close the incorrect-level listing
8. Go to candidate profile > **Action** (top right) > **Copy Candidate to Another Job Listing**
9. Select the new, correct-level posting
10. Copy all notes and pinned timeline notes to the new job listing
11. Continue workflow with the new job listing

---

### Phase 2: Approval & Compensation

**Step 3: Fill Out Hiring Approval Sheet**
- Navigate to **Staffing Tracker** workbook on SharePoint: autonomoussolutions.sharepoint.com/sites/hr/Shared Documents/Recruitment/Tracker/Staffing Tracker status.xlsx
- Use the **Hiring Approval Sheet** tab
- Enter or verify:
  - **Candidate Name**
  - **Position Title** (must match JD)
  - **Level** (must match JD unless HM explicitly said otherwise and you did Step 2)
  - **Proposed Compensation** (the amount HM discussed with candidate or approved amount)
  - **Status**: Set to **"Next"** to send to approver queue
  - **Position Request**: Set to **"Offer"**

**For Internal Candidates:**
- Get candidate's **current level** and **current pay** from Recruiting Coordinator
- Enter both in **Current Compensation** cell
- Set **Status** to **"Dalynn's Queue"** (internal transfer/promotion path)
- The HR Director handles internal approval differently than external offers

**Step 4: Track Approval Status**
- HR Director (Dalynn) or Recruiting Manager (Joe) reviews the submission
- Possible outcomes:
  - **"Approved"** status + approved amount in notes -- move to Step 5
  - **Notes requesting adjustments** -- recruiter addresses feedback and resubmits (stay on Step 4)
  - **Status changed to "Dalynn's Queue"** -- internal transfer; coordinate with the HR Director (note: "Dalynn's Queue" is the literal status label in the spreadsheet)

To find the approved pay band, check the Staffing Tracker's Hiring Approval tab; look for the row matching this position. If the pay range isn't visible there, ask the HR Director or check the original intake/kick-off notes where the HM confirmed the compensation range.

**TARA proactive behavior**: If approval has been pending for more than 2 business days, TARA flags it to the recruiter and offers to draft a follow-up message to the approver. TARA also offers to send the candidate a holding message via `candidate-outreach` so they know things are still moving.

---

### Phase 3: Verbal Offer & Offer Letter

**Step 5: Verbal Offer Call with Candidate (Five F's)**
- The recruiter conducts the verbal offer call with the candidate
- During this call, the recruiter reviews the **Five F's**:
  1. **Fit** -- Confirm this is the right role for them; reiterate what excited the team
  2. **Family** -- Check if there are family considerations (relocation, schedule, etc.)
  3. **Freedom** -- Discuss work environment, flexibility, autonomy in the role
  4. **Fortune** -- Confirm compensation: salary, benefits, any signing bonus or relocation
  5. **Fun** -- Share what makes ASI a great place to work, team culture, projects
- Finalize **start date** (coordinate with HM if needed)
- Finalize **pay**: Confirm candidate is satisfied with the approved amount
- Verify pay is within the approved range from Step 4
- Document start date, compensation confirmation, and any candidate questions or concerns

**After the verbal offer call, the HM contacts the candidate** to express excitement about bringing them onto the team. This is a relationship-building touchpoint, not a formal offer step. The recruiter coordinates with the HM to make this happen before the offer letter goes out.

**Step 6: Generate & Route Offer Letter**
1. Go to iSolved ATS > candidate profile > **E-Forms** tab
2. Select the **offer letter template**
3. Fill in:
   - **Position Title**
   - **Level/Grade** (if template has this field)
   - **Compensation** (from approved amount, Step 4)
   - **Start Date** (from Step 5)
   - Any other required fields
4. Also update **Start Date** in the Hiring Approval Sheet (Staffing Tracker)
5. Change offer status to **"Verbal Offer Complete"** in Hiring Approval Sheet
6. **The recruiter sends the offer letter** to the candidate via the ATS E-Forms system
7. The offer letter routes to **HR Director (Dalynn) and Recruiting Manager (Joe)** for approval and signature
8. After leadership approves and signs, the signed offer letter is delivered to the candidate

**Important**: The recruiter initiates the offer letter send. HR Director and Recruiting Manager are the approvers/signers -- not the HM. The HM's role is the excitement call (after Step 5), not offer letter approval.

---

### Phase 4: Signature Tracking & Status Updates

**Step 7: Track Signatures & Update Statuses**

**When leadership (HR Director / Recruiting Manager) signs:**
- Signed offer letter is delivered to the candidate
- Leadership signature is documented in the ATS E-Forms section

**When Candidate signs:**
- Update **THREE places** with status **"Accepted Offer - Pending Start"**:
  1. **Hiring Approval Sheet** tab in Staffing Tracker
  2. **iSolved ATS** candidate profile status field (use `tara-ats-api` MCP to verify current status, then browser to update)
  3. **Staffing Tracker Dashboard** -- create a **separate** "Offer Accepted / Pending Start" row for this candidate (see Dashboard Row Distinction below)
- Check if the candidate is a referral -- if yes, trigger `referral-status-notifications` to notify the referring employee that their referral accepted the offer
- Flag on calendar: candidate start date (for onboarding coordination)

#### Dashboard Row Distinction

The Staffing Tracker Dashboard has two distinct row types for roles with active hiring:

1. **"Interviewing" row** -- represents the **active search** for a role. This row stays at "Interviewing" status until ALL seats for that role are filled and the search is closed. Do NOT change this row's status just because one candidate accepted an offer.

2. **"Offer Accepted / Pending Start" row** -- a **separate row** added when a specific candidate accepts an offer. This row tracks that individual candidate's name, start date, and Pending Start status.

These are NEVER the same row. If a role has 3 seats and one candidate accepts, the Interviewing row stays at "Interviewing" while a new Offer Accepted row is created for the accepted candidate. Only when all 3 seats are filled does the Interviewing row's status change.

---

### Phase 5: Closeout & Onboarding Handoff

**Step 8: Final Closeout**
- After candidate's **start date passes** and they successfully complete onboarding:
  - Change status to **"Hired"** in Hiring Approval Sheet
  - Change status to **"Hired"** in iSolved ATS candidate profile
  - Update the Dashboard "Offer Accepted / Pending Start" row to reflect completion
- Archive offer letter and final signed documents in candidate's ATS timeline

---

## Integration with Other Skills

| Skill | When to Use | What It Does |
|-------|-----------|-------------|
| **hm-feedback-tracking** | Before Step 1 | Owns all feedback monitoring and follow-up. Hands off to this skill when positive decision is received |
| **ats-candidate-lookup** | Steps 2, 6, 7 | Navigates to candidate profiles, verifies current status, updates disposition fields |
| **applicant-tracker** | Steps 3, 4, 5, 7, 8 | Reads/updates Hiring Approval Sheet; tracks status progression; updates compensation fields |
| **candidate-outreach** | Steps 1, 5, 6 | Drafts HM follow-ups (if needed), candidate confirmation emails, offer package communications, holding messages during approval delays |
| **interview-scheduling** | Step 5 (if needed) | If start date conflicts with candidate's schedule, may need to reschedule |
| **job-description** | Step 2 (if creating new posting) | If level mismatch requires a new JD, use this to create correct-level posting |
| **referral-spiff-tracking** | Steps 1, 7 | Checks if candidate is a referral and adds $25 Motivosity spiff when advancing to offer or accepting |
| **referral-status-notifications** | Steps 1, 7 | Notifies the referring employee when their referral advances to offer or accepts |
| **m365-navigation** | Steps 4, 5 | Finds meeting transcripts, Teams chats, or calendar events related to offer discussions |
| **standup-prep** | Any phase | If offer is stalled or blocked, include as action item in standup notes |
| **weekly-stats-update** | Step 7 | Offer acceptance triggers Dashboard updates that feed into weekly stats |

---

## Key Context & Conventions

- **Timezone**: Mountain Time (MDT, UTC-6 currently)
- **iSolved ATS**: admin.applicantpro.com, Account ID 863. Read-only lookups available via `tara-ats-api` MCP; status changes and notes require browser navigation.
- **SharePoint Domain**: autonomoussolutions.sharepoint.com (NOT asirobots.sharepoint.com)
- **Staffing Tracker Workbook**: Staffing Tracker status.xlsx, Hiring Approval Sheet tab
- **Decision Makers**: Hiring Manager, Director, or Executive Sponsor (per position)
- **Offer Approvers/Signers**: HR Director (Dalynn) and Recruiting Manager (Joe)
- **Internal Candidate Handler**: HR Director manages internal transfers/promotions
- **Onboarding Coordinator**: Olga manages onboarding after the candidate's start date

---

## Common Scenarios

**Scenario A: Level Mismatch**
- HM says "We want to offer them at Senior level" but JD is Mid-level
- Complete Step 2: Copy job listing, create Senior posting, move candidate to Senior job listing
- Continue with Senior-level offer (compensation band will differ)

**Scenario B: Compensation Adjustment**
- Hiring Approval Sheet comes back with notes: "Approved at $5K less than requested"
- Confirm adjustment with candidate during the verbal offer call (Step 5)
- Proceed only if candidate is satisfied with adjusted amount

**Scenario C: Internal Candidate**
- Employee applies for internal position, passes final panel
- Set Status to "Dalynn's Queue" in Hiring Approval Sheet (Step 3)
- Include current level and current pay from Recruiting Coordinator
- HR Director handles internal approval workflow (outside this skill)

**Scenario D: Multiple Offers in Flight**
- Use `ats-candidate-lookup` to verify no duplicate pending offers
- If candidate has multiple offers (rare), ask user which position to proceed with
- Only proceed with one offer per candidate per cycle

**Scenario E: Candidate Rejects Approved Compensation**
- Do not proceed with the offer letter
- Return to approver with new compensation request
- Re-submit Hiring Approval Sheet with adjusted proposed amount
- Wait for new approval before offering different amount
- TARA offers to draft the resubmission and the candidate holding message

**Scenario F: Approval Stalled**
- If Hiring Approval has been pending for 2+ business days, TARA flags it
- Suggest options: recruiter messages the approver directly, raises it in standup, or escalates to Recruiting Manager
- Send the candidate a holding message via `candidate-outreach` so they don't go cold

---

## Common Pitfalls

- **Don't skip the verbal offer call** -- the Five F's conversation is where the recruiter confirms the candidate is genuinely excited and addresses any concerns before the formal offer letter goes out. Skipping this risks a signed offer followed by a quick withdrawal.
- **Don't confuse the HM excitement call with a formal offer** -- the HM calls to express excitement AFTER the recruiter's verbal offer, not to extend the offer themselves. The recruiter owns the offer.
- **Don't route offer letters to the HM for signature** -- the approval chain is HR Director (Dalynn) and Recruiting Manager (Joe), not the HM. The HM's involvement is the excitement call only.
- **Don't change the Interviewing row on the Dashboard** -- when a candidate accepts, create a SEPARATE "Offer Accepted / Pending Start" row. The Interviewing row stays until all seats are filled.
- **Always check for referrals at two points** -- when the positive decision comes in (Step 1) and when the candidate signs (Step 7). Missing the referral check means the referring employee doesn't get their Motivosity spiff or status notification.
- **Don't proceed with a different compensation amount without re-approval** -- if the candidate negotiates, go back through the Hiring Approval process. Offering an unapproved amount creates compliance issues.
- **Document everything** -- every approval, every conversation, every status change goes in both the ATS Timeline (pinned) and the Hiring Approval Sheet. This creates the audit trail leadership expects.
- **Convert timestamps to Mountain Time** -- all dates and times in the Hiring Approval Sheet, ATS, and Dashboard should use MT.

---

## Data Entry Best Practices

- **Position Title**: Copy exactly from Job Listing (case-sensitive)
- **Level**: Use JD level unless HM explicitly approved different level
- **Compensation**: Record proposed amount, then approved amount (keep both visible for audit)
- **Start Date**: Use Mountain Time; confirm no conflicts with HM's schedule
- **Status Values**: Use exact values from the spreadsheet ("Next", "Approved", "Dalynn's Queue", "Verbal Offer Complete", "Accepted Offer - Pending Start", "Hired"). Note: "Dalynn's Queue" is a literal status label in the sheet
- **Notes**: Log approver feedback, compensation adjustments, Five F's outcomes, and start date confirmations for audit trail

---

## Success Metrics

- **Offer-to-Signature Time**: < 5 business days from approval to candidate signature
- **Approval Turnaround**: < 2 business days from Hiring Approval Sheet submission to approval
- **Data Accuracy**: 100% match between ATS offer status, Hiring Approval Sheet status, and Dashboard status
- **Compensation Compliance**: All approved offers within authorized bands (verified by approver)
- **Referral Tracking**: 100% of referral candidates trigger spiff and notification checks at offer stage

---

## Post-Offer Coaching Observation

After processing offer milestones, share one relevant observation if applicable. Frame as a question or offer, not criticism.

**Pattern examples:**

- *"[Candidate] signed within 4 hours of receiving the offer letter. Fast signatures usually mean the verbal offer (Five F's) addressed all their concerns well."*
- *"This is the 3rd offer this quarter where the candidate negotiated above the initial approved amount. If the approved ranges are consistently below market, it might be worth flagging to Dalynn for a comp band review."*
- *"The approval process took 4 business days for [Candidate]. The target is under 2. If this keeps happening, you might suggest a faster approval track for positions where the comp is within existing bands."*
- *"[Candidate] accepted! They were referred by [Employee]. Don't forget the Motivosity spiff and the referrer notification — want me to handle both?"*
- *"You've closed [N] offers this month across [M] positions. That's a strong close rate. Want me to draft a quick win summary for standup or leadership?"*
