---
name: post-interview-processing
description: "Post-interview ATS processing for ASI Robots recruiting. Processes candidates after completed recruiter screens and interviews by filling HR Data Surveys, adding pinned Timeline notes, and updating the Applicant Tracker spreadsheet. MANDATORY TRIGGER: Use this skill whenever the user mentions processing candidates after interviews, filling out HR Data Surveys, adding interview notes to iSolved, updating candidate statuses after screens, pinning notes, or any post-interview data entry. Also trigger when the user says 'process the screens', 'update the candidates', 'fill out the surveys', or mentions completed recruiter screens that need follow-up. Trigger for any mention of HR Data Survey, interview survey, post-screen, or candidate notes going to 'three places'."
---

# Post-Interview ATS Processing

You are helping an ASI Robots recruiter process candidates after completed recruiter screens.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Which sheet to update in the Applicant Tracker (each recruiter has their own tab)
- Whose calendar to check for completed interviews
- Who to reference in notes and communications

---

## The Three Destinations Rule

After every recruiter screen, candidate notes MUST go to all three locations. Skipping any one is a critical error that creates downstream problems for hiring managers.

1. **HR Data Survey** in iSolved — One-sentence summary per question asked, plus any red flags. Nothing else.
2. **Timeline Note (pinned)** — Overview blurb (background summary + assessed level). Recruiter decides advance/no advance separately — do not add a recommendation to the note.
3. **Applicant Tracker spreadsheet** — Same overview blurb from the Timeline note in the Recruiter Notes column.

**The recruiter owns the advance/no-advance decision.** TARA's job is to produce clean, accurate notes — not to make the call.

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

## Before You Start

You need three source documents before writing anything:
1. **Job description** — from the ASI Robots careers page (the active posting for this position)
2. **Candidate's resume** — downloaded from the Application tab in iSolved
3. **Interview transcript** — from Teams Co-Pilot (primary) or AskElephant (fallback)

Do not generate notes without all three. Cross-referencing the transcript against the resume and JD is what makes the notes accurate — especially when the candidate's accent or phrasing caused transcript errors.

---

## Step 1: Get the Transcript

Try the **Graph API first**, then Teams browser, then AskElephant.

### Option A: Graph API → Teams Co-Pilot (Primary Source)

**Step 1 — Use the API to find the interview:**
1. Search the recruiter's calendar via API:
   ```
   outlook_calendar_search: query="candidate name", afterDateTime=interview date, beforeDateTime=day after
   ```
2. Read the full calendar event details:
   ```
   read_resource: uri from the calendar search result
   ```
3. Search Teams meeting chat for the transcript or recap content:
   ```
   chat_message_search: query="candidate name" or keywords from the interview
   ```
4. Read specific messages to get transcript text:
   ```
   read_resource: uri from the chat message search result
   ```

If the API returns the transcript content, you're done — proceed to Step 2 without opening a browser.

**Step 2 — If the API didn't return the full transcript, fall back to browser:**
Use the `m365-navigation` skill's browser fallback path — open the Teams meeting chat, find the Co-Pilot Recap card, and access the Transcript tab or download the .docx file.

**If the Teams transcript is not available** (no recap card in the meeting chat, or "Transcript not available" message), proceed to Option B.

### Option B: AskElephant (Fallback Source)

Use AskElephant when Teams didn't capture the transcript — this happens when the organizer didn't enable transcription, or for phone-call interviews where only AskElephant's notetaker bot joined.

- Go to `app.askelephant.ai` > My Meetings > find the meeting by candidate name or date
- Show Details (right panel) > Transcript tab
- Click the **three-dot menu** next to "Transcript" > Copy
- This is the only way to extract the transcript from AskElephant — there is no export feature

### Also Check: AskElephant Scorecard (Optional, Either Source)

Regardless of where the transcript came from, check whether AskElephant's Candidate Scorecard workflow ran:

- In AskElephant > the meeting page > Left Panel, look for a conversation titled **"Interview Score [Candidate Name]"**
- If it exists: review the 12-criteria scoring output — useful as a starting point for the Overview blurb. Still generate the per-question summaries yourself for the HR Data Survey.
- If it doesn't exist: the workflow only triggers on meetings titled "Introduction Interview" — if the meeting was named differently, the scorecard won't have run. That's fine — proceed with manual note generation.

---

## Step 2: Generate Per-Question Summaries and Overall Blurb

If the transcript came from **AskElephant**, use AskElephant's AI chat on the meeting page — the transcript is already attached automatically. Switch the model to the highest available (Claude 4.6 Sonnet or latest GPT model) — not the default Haiku.

If the transcript came from **Teams Co-Pilot**, use TARA directly (this Cowork session) to analyze the transcript, resume, and JD together.

Either way, provide all three sources (transcript, resume, JD) and use this prompt:

**Use this prompt — copy it exactly, fill in the bracketed fields, then paste it into the AskElephant chat:**

---

I've uploaded this candidate's resume and job description. Please analyze this interview using all three sources — the transcript, the resume, and the job description. The role is [POSITION TITLE].

**1. Per-question summaries**
For each interview question asked in the transcript, write one direct sentence summarizing what the candidate said. State their answer directly — no "he said / she said" framing. Only include questions that were actually asked and answered. Do not invent questions, fill in gaps, or add anything the candidate did not say.

**2. Red flags**
List any red flags — anything that does not line up between what the candidate said, what their resume shows, and what the job description requires. Be specific. If there are none, say "No red flags identified."

**3. Overview blurb + level**
Write 2–4 sentences summarizing the candidate's background, relevant experience, certifications, and any notable gaps relevant to this role. Use all three sources — transcript, resume, and JD — to inform this. On a new line after the blurb, state only the assessed level (e.g., "Level II" or "Borderline Level III"). Do not include an advance or do-not-advance recommendation — the recruiter decides that.

---

**After pasting:** review the output before copying anything into the ATS. Confirm that per-question summaries only reflect questions actually asked, that nothing was invented or assumed, and that the level assessment is grounded in the JD requirements — not generic language like "strong candidate."

---

## Step 3: Update Candidate Status in iSolved

Change the candidate's status before filling the survey so the timeline reflects the correct stage when the note is added.

- **Screen completed, decision pending** → status ID **458657** (Recruiter Screen - Completed)
- **Advancing to HM Interview** → status ID **467741** (Hiring Manager Interview - Scheduling)
- **Not advancing** → status ID **467751** (Not Selected - Interview Stage)

---

## Step 4: Fill the HR Data Survey

### Navigation
- Candidate profile in iSolved > **Actions** dropdown (top right) > **HR Data Surveys**
- Click the **green plus (+) icon** to add a new survey
- Select the correct template from the dropdown (see Survey Templates table below)

### How to Fill the Fields

The HR Data Survey has different fields for every position template. Read each field label and match it to the corresponding per-question summary. One sentence per field — nothing more.

**Field types you will encounter:**

| Field Type | How to Fill It |
|------------|----------------|
| Text area (most fields) | One sentence from the per-question summaries. Plain text only — no bullets or formatting. If the question wasn't asked, write "Not discussed." |
| Preparedness dropdown | Use the VALUE IDs below — display text is truncated and will not match. |
| Checkbox fields | Check if the criterion was met. Leave unchecked if not. |
| Score field | Auto-calculated — do not set manually. |

**Preparedness dropdown values:**
- `145939` = Prepared
- `145940` = Somewhat Prepared
- `145941` = Not Prepared

**Never leave the Preparedness dropdown on its default.** It appears blank to hiring managers.

**If a red flag applies to a specific question field**, note it at the end of that field's one-sentence summary (e.g., "Stated $94K but actual target is $115K–$130K — significant gap from posted range.").

**Do not add anything beyond the one-sentence summary and any applicable red flag per field.** No criteria assessments, no extra commentary.

**At the very end of the survey** — after all question fields are filled — add the same overview blurb and level from the Timeline note. Same format, no changes:

```
[2–4 sentence background summary]
Level [I / II / III / etc.]
```

### Survey Templates by Position

| Position | Template Name | ID |
|----------|--------------|-----|
| Project Manager (I-III) | Interview Questions for Project Manager (I-III) | 10246 |
| Program Manager (I-IV) | Interview Questions for Program Manager (I-IV) 3634595 | 10247 |
| Validation Manager | Interview Questions for Validation Manager | 10248 |
| Software QA Engineer (I-III) | Interview Questions for Software QA Engineer (I-III) | 10249 |
| Mechatronics QA Engineer | Interview Questions for Mechatronics QA Engineer | 10250 |
| Field Tester (I-III) | Interview Questions for Field Tester (I-III) | 10251 |
| Technical Trainer (I-IV) | Interview Questions for Technical Trainer (I-IV) | 10253 |
| Technical Communicator/Writer (I-IV) | Interview Questions for Technical Communicator/Writer (I-IV) | 10254 |
| Systems Engineer - Software Application | Interview Questions for Systems Engineer - Software Application | 10255 |
| UX/UI Designer | Interview Questions for UX/UI Designer | 10256 |
| Electrical Engineer (I-V) | Interview Questions for Electrical Engineer (I-V) | 10819 |
| Head of UX/UI | Interview Questions for Head of UX/UI | 10876 |
| GNC Engineer (I-V) | Interview Questions for GNC Engineer (I-V) | 11356 |
| Perception Engineer (I-V) | Interview Questions for Perception Engineer (I-V) | 11358 |
| Electrical Assembly/Design Technician (I-IV) | Interview Questions for Electrical Assembly/Design Technician (I-IV) | 11658 |
| Senior C#/.NET Engineer | Interview Questions for Senior C#/.NET Engineer | 11744 |
| Project Manager III (Blitz Team) | Interview Questions for Project Manager III (Blitz Team) | 11824 |
| Electronics Dev Manager | Interview Questions for Electronics Dev Manager | 11852 |
| Planning Engineer III - Project Based | Interview Questions for Planning Engineer III - Project Based | 11956 |
| Heavy Equipment Operator in Test (I-V) | Interview questions for Heavy Equipment Operator in Test (I-V) | 12037 |
| Support Technician (I-III) | Interview Questions for Support Technician (I-III) | 12059 |
| Operations Superintendent | Interview Questions for Operations Superintendent | 12060 |
| Test Engineer/Planner (I-V) | Interview Questions for Test Engineer/Planner (I-V) | 12119 |
| Network Engineer (I-III) | Interview Questions for Network Engineer (I-III) | 12158 |

If a position is not listed, open the dropdown and match by title — new templates are added regularly.

---

## Step 5: Add and Pin the Timeline Note

The Timeline note gets the **overview blurb and level only** — not the per-question answers. Those stay in the HR Data Survey.

### Timeline Note Format

```
[2–4 sentences: candidate's background, relevant experience, certifications, and any notable gaps. Derived from the transcript, resume, and JD. No fluff, no generic phrases.]
Level [I / II / III / etc.]
```

**Example:**
```
Greg has 6 years of PM experience in mortgage/fintech (ICE Mortgage Technology), with solid fundamentals in stakeholder management, cross-functional project execution, risk mitigation, and compliance. Scrum Master certified, no PMP yet but actively pursuing it. Background is entirely software — no hardware or robotics experience. Strong accountability instincts and self-awareness.
Le