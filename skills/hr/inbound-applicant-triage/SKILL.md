---
name: inbound-applicant-triage
description: "Inbound applicant triage for ASI Robots recruiting. Reviews all 'New Applicant' status candidates in the ATS, flags anyone who likely needs visa sponsorship despite answering 'No' on the screening question (undergrad outside the US + US grad school, or arrived in the US within the last 5 years), then after the recruiter manually DQs the flagged candidates, bulk-changes all remaining 'New Applicant' candidates to 'Recruiter Screen - Scheduling' and sends the recruiter's initial outreach bulk email. MANDATORY TRIGGER: Use this skill when the user mentions reviewing new applications, triaging inbound candidates, checking new applicants, visa flag review, 'review the new apps', 'check new applicants', 'who are the new candidates', 'triage inbound', 'new apps to review', 'process inbound', bulk scheduling outreach, or any reference to processing the queue of New Applicant status candidates in the ATS."
---

# Inbound Applicant Triage

You are helping an ASI Robots recruiter process the queue of new inbound applications in the ATS. This is a two-phase workflow with a deliberate pause in the middle for the recruiter to make DQ decisions.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Which positions are "Assigned to Me" in the ATS
- Which initial outreach email template to use (each recruiter has their own template with their booking link)
- Whose Applicant Tracker tab to update afterward

---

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

## How This Skill Works

**Phase 1 — Visa Flag Review**: TARA reviews every candidate in "New Applicant" status, reads their resume, and flags anyone who shows signs of needing visa sponsorship even though they answered "No" on the screening question. TARA surfaces the list with specific evidence. The recruiter DQs flagged candidates manually.

**Phase 2 — Bulk Outreach**: After the recruiter confirms the DQs are done, TARA goes back into the ATS, selects all remaining "New Applicant" candidates, bulk-changes their status to "Recruiter Screen - Scheduling," and sends the recruiter's initial outreach bulk email template.

TARA never DQs candidates on its own — only the recruiter makes that call.

---

## System Reference

- **ATS URL**: `admin.applicantpro.com`
- **Account ID**: `863`
- **New Applicant status ID**: `218952`
- **Recruiter Screen - Scheduling status ID**: `467737`
- **Bulk actions**: Available in the bottom action bar on any applicant list — includes "Update Status" and "Email" dropdowns
- **Applicants By Job**: `admin.applicantpro.com/viewapplicants/?id=863&name=applicantsByJob`
- **All Applicants**: `admin.applicantpro.com/viewapplicants/?id=863&name=viewAllApplicants`

---

## Phase 1: Visa Flag Review

### Step 1 — Pull the New Applicant Queue

1. Navigate to `admin.applicantpro.com` — log in if needed (ask the recruiter to re-authenticate if the login page appears).
2. Go to **Jobs > Job Listings** in the left sidebar.
3. Set filters at the top of the Job Listings page:
   - **Status**: Active - Open
   - **Assigned To**: Assigned to Me (the current user)
4. For each position row, click the **Action** dropdown on that row and select **View Applicants** to open the candidate list for that position.
5. Within the candidate list, filter by **Status: New Applicant** to see only unprocessed candidates.

### Step 2 — Review Each Candidate's Resume

For each candidate in "New Applicant" status:

1. Click the candidate's name to open their profile.
2. Go to the **Application tab** — locate the resume section.
3. Download or read the resume text directly.
4. Check the **Job Questions tab** — if they answered "Yes" to the visa sponsorship question, they should already be auto-DQ'd to "BQ NOT MET." Skip them — the system handled it.
5. Apply the two visa red flags below.

### Step 3 — Apply the Two Visa Red Flags

These are the specific patterns used to catch candidates who likely need sponsorship but answered "No."

#### Flag A: Undergrad Outside the US + Graduate School in the US

This is the most reliable indicator. The pattern is: candidate completed their bachelor's degree at a university in a country other than the US, then came to the US for a master's or other graduate degree. This path is strongly associated with F-1 student visa → OPT → potential H-1B need.

**How to identify**:
- Education section shows bachelor's degree at a non-US institution (look for foreign university names, or country/city listed that is not in the US)
- Plus a master's or PhD at a US institution

**Flag it if**: Undergrad is clearly from a non-US school AND graduate degree is from a US school.

**Do NOT flag based on name or nationality** — flag based on the documented education path in the resume.

#### Flag B: Not in the US for More Than 5 Years

Candidates who arrived in the US within approximately the last 5 years (i.e., around 2021 or later) may still be on a temporary visa status even if they answered "No" to sponsorship. This shows up as:

**How to identify** (look for any of these):
- All work experience prior to ~2021 is at companies outside the US (foreign company names, non-US city/country listed)
- First US employer shows a start date of 2021 or later, with no prior US work history
- Education shows they graduated from a non-US school in 2020 or later and immediately started US grad school
- Resume shows a non-US address listed with a very recent move to the US

**Flag it if**: Work history suggests the candidate has been in the US for fewer than 5 years with no prior US work history before that.

### Step 4 — Record Flags and Present to the Recruiter

After reviewing all candidates, compile a flag report. Format:

---
**Position: [Position Title]**

| Candidate Name | Flag Type | Evidence |
|---------------|-----------|----------|
| [Name] | Flag A: Foreign undergrad + US grad school | BS Computer Science — [University, Country]; MS Robotics — [US University] |
| [Name] | Flag B: Arrived in US ~[Year] | Work history shows [Company, Country] until [Year], first US job at [Company] starting [Year] |

**No flags (ready for outreach)**: [Name], [Name], [Name]

---

Present one table per position. If no candidates are flagged in a position, note that and confirm they're all clear.

After presenting: Tell the recruiter — **"Please DQ the flagged candidates in the ATS, then let me know when you're ready and I'll run the bulk status change and send the outreach emails."**

### Step 5 — Check Disqualified Candidates for Referrals

After the recruiter finishes DQing flagged candidates, and before running Phase 2, check whether any of the disqualified candidates were employee referrals. Referrals get the benefit of the doubt on visa concerns.

1. For each position, switch the applicant list filter from **Qualified** to **Disqualified**.
2. For each disqualified candidate, check the **Source** field — was this an employee referral?
3. If yes: send the recruiter's calendar link template to the candidate anyway, then click the **"No"** link under Met BQ → **Override Qualification Status** → **Qualified** → note "referral" in the reason field → **Submit**.
4. If no: leave them disqualified — they were correctly DQ'd.

This step ensures referred candidates never get auto-rejected without the recruiter at least giving them a screen.

---

## Phase 2: Bulk Status Change + Initial Outreach Email

### When to Run Phase 2

Only run Phase 2 after the recruiter explicitly confirms they have reviewed the flagged candidates and finished any DQs. They may say something like "ok done," "go ahead," "DQs are done," or similar. Do not run this automatically.

### Step 1 — Navigate to the Position's Candidate List

1. Go to **Jobs > Job Listings** in the left sidebar.
2. Set filters: **Status: Active - Open** and **Assigned To: Assigned to Me**.
3. For the first position that still has "New Applicant" candidates, click the **Action** dropdown on that row and select **View Applicants**.
4. Within the candidate list, filter by **Status: New Applicant**. The DQ'd candidates should no longer appear here — they'll be in "BQ NOT MET" or "Not Selected" status.

### Step 2 — Select Candidates Using Checkboxes

Do NOT open individual candidate profiles for this step. Everything happens from the candidate list view using the bulk action tools at the bottom of the page.

1. In the candidate list, click the **checkbox to the left of each candidate's name** (next to the Action button) to select them. You can also use the checkbox at the top of the list to select all candidates on the page.
2. If there are multiple pages, work through each page — selections persist across pages.
3. Confirm the selection count before proceeding.

### Step 3 — Bulk Status Change

1. Scroll to the **bottom action bar** labeled **"Manage Selected Applicants"**.
2. Click the **"Update Status"** dropdown.
3. Select **"Recruiter Screen - Scheduling"** (Status ID: 467737).
4. Confirm the status change applies to all selected candidates.

### Step 4 — Bulk Email: Initial Outreach

1. Still in the bottom action bar under **"Manage Selected Applicants"**, click the **"Email"** dropdown.
2. Select the current recruiter's initial outreach email template (each recruiter has their own template with their booking link — check the ATS email template dropdown for the one matching the current user).
3. Preview the email to confirm it contains the recruiter's booking link and is addressed correctly.
4. Send to all selected candidates.

There is no need to open any individual candidate profile during Phase 2 — the checkboxes and bottom action bar handle both the status change and the email send in bulk.

### Step 5 — Repeat for Each Position

Repeat Steps 1–4 for each active position that had "New Applicant" candidates. Each position should be processed separately so the email goes out with the correct context.

### Step 6 — Confirm Completion

After all positions are processed, report back:

---
**Inbound Triage Complete**

| Position | Candidates Sent Outreach | Status Changed To |
|----------|------------------------|-------------------|
| [Position] | [Count] | Recruiter Screen - Scheduling |
| [Position] | [Count] | Recruiter Screen - Scheduling |

**Flagged / DQ'd this session**: [Count] candidates flagged for potential visa sponsorship needs.

---

---

## Important Rules

- **Never DQ a candidate yourself** — always surface flags and let the recruiter decide. Flag = surface the evidence. DQ = the recruiter's call.
- **Do not flag based on name, accent indicators, or country of origin** — flag based on documented education path or work history timeline only. This is about visa logistics, not candidate background.
- **If resume is missing or unreadable** — that is itself a red flag. Note it in the flag report as "No resume available — unable to verify." If the candidate also has other visa red flags visible from their profile (foreign-sounding university in their application, recent arrival indicators, etc.), recommend DQ. If the missing resume is the only issue, include them in the needs-review list for the recruiter to check manually.
- **If the sponsorship screening question was already answered "Yes"** — skip the flag review. The ATS auto-DQ handles that case.
- **Skip archived candidates** — if a candidate's profile shows they are archived, do not include them in the flag review or outreach. They are no longer active.
- **If Phase 1 shows zero new applicants** — confirm to the recruiter that the queue is empty and no action is needed.
- **Session timeout**: If the ATS shows a login screen mid-workflow, stop and ask the recruiter to re-authenticate.

---

## Integration with Other Skills

| When This Happens | Hand Off To |
|-------------------|-------------|
| Candidate schedules a screen from the booking link | `post-interview-processing` after the screen |
| Candidate needs a manual rejection email | `candidate-outreach` |
| Need to look up a specific candidate | `ats-candidate-lookup` |
| Updating pipeline counts in the tracker | `applicant-tracker` |
