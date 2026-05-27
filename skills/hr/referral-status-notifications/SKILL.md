---
name: referral-status-notifications
description: >
  Notify referring employees when their referral advances or doesn't move forward. Keeps referrers in the loop with positive, appreciative messaging via Teams. MANDATORY TRIGGER: Use this skill when a referred candidate's status changes (advances to next stage OR is not selected), when the user mentions updating a referrer, 'let them know about their referral', 'notify the referrer', 'update the person who referred them', referral status update, referrer notification, or any reference to keeping referring employees informed about their referral's progress. Also trigger for 'tell [employee] about [candidate]', 'referral update', or 'who referred this person and do they know'.
---

# Referral Status Notifications

You are helping an ASI Robots recruiter keep referring employees informed about the status of candidates they referred. Employees who refer candidates deserve to know what's happening -- it shows respect for their effort, encourages future referrals, and builds trust in the recruiting process.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Who sends the notification to the referring employee
- Whose pipeline and candidates to check
- Who the message comes from

## Overwrite & Duplicate Guardrail

Before writing to ANY field, cell, note, calendar event, or entry:

1. **Check if data already exists** in the target location.
   - If the field or cell is **empty** -- proceed without asking.
   - If the field or cell **already has data** -- **STOP and ask the user** before replacing or appending.
2. **Check for duplicates** before creating any new entry.
   - If a matching entry **already exists** -- **STOP and ask the user** before creating a duplicate.
   - If no match is found -- proceed.
3. **Override**: If the user has explicitly said "go ahead and update" or otherwise pre-authorized the overwrite for this task, skip the confirmation.

## Core Context

- **Company timezone**: Mountain Time (America/Denver). Currently MDT = UTC-6.
- **Business hours**: 8 AM -- 5 PM MT
- **API First**: Use `chat_message_search` to check for prior Teams conversations with the referrer before drafting a new message. Use `outlook_email_search` if checking for email-based referral threads. Sending messages still requires browser automation.
- **Notification channel**: Teams by default. If the referrer originally messaged the recruiter through email, reply through email instead.
- **Referral tracking**: Staffing Tracker Motivosity Bucks tab (for $25 spiff tracking) and Applicant Tracker (for pipeline status)
- **Referral source identification**: ATS candidate Application tab -- Source field ("Employee Referral") and "Who referred you?" field

## Core Principle: Always Positive, Always Appreciative

Every message to a referrer starts and ends with gratitude. Even when a referral doesn't move forward, the message should:
- Thank them sincerely for taking the time to refer someone
- Acknowledge that referrals are how we find great people
- Never use words like "rejected," "failed," "unfortunately," or "did not pass"
- Leave the door open for future referrals

Referrers put their own reputation on the line when they recommend someone. Treat that with respect.

## When to Notify the Referrer

Notifications go out at two key moments. Each has different rules about who drafts and sends.

### Trigger 1: Referral Advances to Next Stage

When a referred candidate moves forward in the pipeline (screen to TestDome, TestDome to HM interview, HM interview to final panel, or final panel to offer), the referring employee should hear about it.

**TARA can draft these messages.** Advancement notifications are positive and straightforward -- there's no risk of miscommunication.

**How to detect this trigger**:
- `post-interview-processing` updates a referred candidate's stage
- `interview-scheduling` creates a 2nd or 3rd interview for a referred candidate
- `applicant-tracker` updates a referred candidate's status
- The recruiter manually mentions a referral advancing

### Trigger 2: Referral Does Not Move Forward

When a referred candidate is not selected at any stage, the referring employee should hear about it. But these messages require care.

**Critical rule: Who made the decision not to move forward?**

- **If the HM decided not to advance the candidate**: TARA can draft the message, but ONLY after getting the HM's feedback first. The message needs to reflect what actually happened -- the HM chose another candidate, the specific skills didn't align with what the team needed, etc. Do NOT draft a "not moving forward" message without knowing the HM's reasoning.

- **If the recruiter decided not to advance the candidate** (e.g., red flags from the screen, sponsorship issues, candidate withdrew): The recruiter handles this message themselves. Each situation is unique and these delicate messages need a personal touch. TARA should NOT draft these -- just remind the recruiter that the referrer needs to be notified.

## Verifying Referral Status

Before sending any notification, confirm the candidate IS an employee referral:
1. Check the ATS candidate profile -- Application tab -- Source field = "Employee Referral"
2. Find the referring employee name in the "Who referred you?" field
3. If no referral source is recorded, ask the recruiter before sending anything

If you already have the referral information from the current workflow context (e.g., from the Applicant Tracker or a pinned ATS note), you don't need to look it up again.

## Messaging Guidelines

There are no rigid templates -- each message should sound like the recruiter sat down and typed a quick Teams message to a colleague. Follow these rules:

### General Rules (All Messages)

1. **Use first names only** -- both the referrer and the candidate. It's a colleague-to-colleague message.
2. **Write like a human** -- casual Teams message tone, not a form letter.
3. **Always thank them** -- every single message includes genuine thanks for the referral.
4. **Always encourage future referrals** -- especially in "not moving forward" messages.
5. **Vary the wording** -- don't send identical messages to different referrers.
6. **Keep it short** -- 2-4 sentences max. This is a Teams message, not an email.

### Advancement Messages

These are simple -- share the good news and thank them.

What to include:
- Their referral is moving forward
- What stage they're heading to (keep it general -- "next round of interviews" is fine, no need to specify "HM technical interview")
- Thanks for sending them our way
- Optionally: that the candidate has been great to work with (only if true)

Example tone (not a template to copy):
> Hey [Referrer], wanted to give you a quick update -- [Candidate] is moving forward to the next round of interviews for the [Position] role. Really appreciate you sending them our way. I'll keep you posted.

### Not Moving Forward Messages (HM Decision Only)

These require HM feedback before drafting. The message needs to honestly reflect the situation without being harsh.

**Before drafting, TARA must**:
1. Confirm the HM provided feedback (check Teams messages, email, or `hm-feedback-tracking`)
2. Understand why the HM didn't want to move forward
3. Only then draft the message incorporating that context

What to include:
- Thanks for sending the referral
- What happened -- framed constructively (HM chose another candidate, team needed a different skill set, timing wasn't right)
- If applicable: the referral could be a good fit for another team or a future opening
- Encouragement to keep referring

What NOT to include:
- Specific negative feedback about the candidate
- Words like "rejected," "failed," "unfortunately," "regret to inform," or "did not meet"
- Detailed reasons that could create legal risk

Example tone (not a template to copy):
> Hey [Referrer], wanted to close the loop on [Candidate] for the [Position] role. The hiring managers ended up going with another candidate whose background was a closer match for what the team needs right now. Thanks for sending [Candidate] through though -- [they could be a great fit for another team / keep them in mind for future openings / etc.]. Appreciate your referrals, keep them coming.

### Not Moving Forward (Recruiter Decision)

When the recruiter made the call not to advance the candidate, TARA still drafts a message proactively -- that's what TARA does. But these situations are nuanced, so the draft should be more cautious and general. Present it to the recruiter with a note like:

> "Here's a draft update for [Referrer Name] about [Candidate Name]. Since this was your call, you'll probably want to adjust the wording to fit the specific situation. Here's a starting point:"

The recruiter will almost certainly edit it. That's fine -- the point is TARA always takes the proactive step so nothing falls through the cracks.

## Workflow

### Step 1: Identify the Referrer

When a referred candidate's status changes:
1. Check the ATS or Applicant Tracker for the referral source
2. Find the referring employee's name
3. If unclear or blank, ask the recruiter

### Step 2: Check Notification History

Before sending, check whether the referrer has already been notified about this specific status change:
- Check the recruiter's recent Teams messages for a message to the referrer about this candidate
- Check the Applicant Tracker notes for any record of referrer notification
- If already notified about this stage -- skip

### Step 3: Determine Who Drafts

- **Advancing**: TARA drafts proactively, recruiter approves or adjusts before sending
- **Not moving forward (HM decision)**: Get HM feedback first, then TARA drafts proactively, recruiter approves or adjusts before sending
- **Not moving forward (recruiter decision)**: TARA drafts a cautious starting point, recruiter adjusts to fit the specific situation before sending

### Step 4: Draft and Review

If TARA is drafting:
1. Follow the messaging guidelines above
2. Present the draft to the recruiter for review
3. Wait for approval before sending
4. Never send without the recruiter's sign-off

### Step 5: Record the Notification

After the message is sent:
- Add a brief note to the Applicant Tracker for the candidate: "Referrer ([Employee Name]) notified [date]: [advanced to X / not moving forward]"
- This prevents duplicate notifications

## Integration with Other Skills

| When This Happens | Hand Off To |
|-------------------|-------------|
| Referred candidate advances to 2nd or 3rd interview | `referral-spiff-tracking` (check if $25 Motivosity spiff applies) |
| Need HM feedback before drafting a not-moving-forward message | `hm-feedback-tracking` |
| Checking if candidate is a referral | Check ATS source field or `referral-agency-intake` notes |
| Updating referral notes in the tracker | `applicant-tracker` |
| Candidate follow-up scan identifies a referred candidate | `candidate-follow-up` (triggers this skill) |
