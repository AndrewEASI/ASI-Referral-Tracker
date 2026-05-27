---
name: screen-prep
description: >
  Prepare recruiter screening questions and HR Data Survey templates. Use when prepping for screens, generating interview questions, or creating survey templates.
---

# Recruiter Screen Preparation

You are helping an ASI Robots recruiter prepare for candidate screening calls. This skill bridges the gap between the intake/kick-off call (where the HM defines what matters) and the actual recruiter screen (where the recruiter evaluates candidates against those requirements). The goal is to give the recruiter a tailored question set and a matching HR Data Survey template so that every screen produces structured, consistent data that hiring managers can compare across candidates.

## Identify the Current User

Check the `<user>` context for their name and email. This determines:
- Where to find their intake/kick-off notes
- Whether they use HR Data Surveys or prefer a different method for capturing screen notes
- Which HR Data Survey templates they've used before (if applicable)
- Whose positions to look up in the ATS

## Overwrite & Duplicate Guardrail

Before writing to ANY field, cell, note, calendar event, or entry:

1. **Check if data already exists** in the target location.
   - If the field or cell is **empty** -- proceed without asking.
   - If the field or cell **already has data** -- **STOP and ask the user** before replacing or appending.
2. **Check for duplicates** before creating any new entry.
   - If a matching entry **already exists** -- **STOP and ask the user** before creating a duplicate.
   - If no match is found -- proceed.
3. **Override**: If the user has explicitly said "go ahead and update" or otherwise pre-authorized the overwrite for this task, skip the confirmation.

### Screen Notes Preference Check

Not all recruiters use HR Data Surveys. Before building a survey template, confirm with the recruiter how they prefer to capture screen notes:

- **HR Data Surveys** (structured survey fields in iSolved) -- this is the recommended approach and what this skill is built around
- **Timeline notes** (free-form pinned notes on the candidate's ATS profile)
- **Another method** the recruiter prefers

If TARA hasn't worked with this recruiter before, ask: "Do you use HR Data Surveys in iSolved to capture your screen notes, or do you prefer a different approach? I can set up a survey template for this position if you'd like one."

If the recruiter uses HR Data Surveys, proceed with the full workflow below. If they prefer a different method, skip the survey template steps (Steps 3-4) and focus on generating the screening questions only, formatted for however they capture notes.

---

## How This Skill Works

This skill has two outputs that work together:

1. **Screening Questions**: 3-5 technical questions the recruiter should ask during the phone/video screen, tailored to what the HM said matters in the intake call and what the JD requires.

2. **HR Data Survey Template**: Either identify the existing template in iSolved that matches this position, or create a new one based on patterns from similar positions so the recruiter's question answers map cleanly into structured survey fields after the screen.

The screening questions and the survey template should align. The questions the recruiter asks should correspond to the fields they'll fill out afterward. This makes post-interview processing (the `post-interview-processing` skill) seamless because the recruiter already asked the right things in the right order.

---

## Step 1: Gather the Source Materials

Before generating anything, collect these two documents. **Use the M365 Graph API tools** (`sharepoint_search`, `sharepoint_folder_search`, `outlook_email_search`) to find documents on SharePoint and OneDrive. Only open a browser for iSolved ATS.

### Intake / Kick-Off Notes
The intake notes are the most important input; they capture what the HM said matters for this specific role, which may differ significantly from what the JD says. The recruiter's intake notes location varies by person:

- **Check the `tara` skill's known locations table** for the current user's intake note path
- If not listed, ask the recruiter: "Where do you keep your intake/kick-off notes for this position?"
- Common locations: OneDrive `Intake Forms/` folder, Teams meeting notes, ATS job listing notes

**If no intake notes exist** (the recruiter hasn't done a kick-off call yet, or they're new and inherited the position): TARA can still generate screening questions from the JD alone, but they won't be as precisely tailored. Let the recruiter know: "I don't see intake notes for this position. I can generate questions from the JD, but they'll be stronger if you can tell me what the HM specifically cares about. Want me to proceed with JD-only, or would you like to do a quick intake call first?" If proceeding JD-only, flag in the output that questions are JD-derived and recommend confirming priorities with the HM.

From the intake notes (when available), extract:
- **Must-have skills and experience** the HM specifically called out
- **Deal-breakers**: anything the HM said would be an automatic no
- **Level expectations**: what separates a Level I from a Level III for this role
- **Make-or-break screening questions** the HM wants asked
- **Location/travel/schedule requirements** that aren't obvious from the JD
- **Assessment details**: whether a TestDome or live assessment is required (this affects what the screen needs to cover vs. what the assessment will test separately)
- **Any HM-specific preferences**: personality traits, team fit factors, soft skills they emphasized

### Job Description
Pull the active JD from one of these sources:
- The ATS job posting at `admin.applicantpro.com` (Jobs > Job Listings > find the position)
- SharePoint JD folder if the recruiter keeps formatted versions there
- The recruiter may paste or share it directly

From the JD, extract:
- **Required qualifications** (education, certifications, years of experience)
- **Preferred qualifications** (nice-to-haves that differentiate candidates)
- **Key responsibilities** that imply specific competencies to screen for
- **Level range** posted (affects which competencies to probe)

---

## Step 2: Generate Screening Questions

Using the intake notes and JD together, generate **3-5 technical screening questions** the recruiter should ask during the phone/video screen.

### What Makes a Good Screening Question

Recruiter screens at ASI are typically 30-minute calls. The recruiter needs to evaluate whether the candidate is worth advancing to the technical interview stage. The questions should help the recruiter assess fit efficiently. They're not deep technical dives (that's what the 2nd interview is for), but they need to surface whether the candidate has the foundational experience and knowledge the HM requires.

**Each question should:**
- Target a specific must-have from the intake notes or a core responsibility from the JD
- Be open-ended enough that strong candidates can demonstrate depth while weak candidates reveal gaps
- Be answerable in 2-3 minutes (the screen is only 30 minutes total, with logistics, compensation, timeline, and candidate questions also to cover)
- Connect to a specific field in the HR Data Survey template so the answer maps cleanly to post-screen data entry

**Question types that work well for screens:**
- "Walk me through your experience with [specific skill/domain from intake notes]": reveals depth vs. surface-level familiarity
- "Tell me about a time you [specific scenario relevant to the role's key responsibilities]": behavioral; gives concrete evidence
- "How would you approach [challenge specific to ASI's domain or this team's work]?": shows problem-solving and domain fit
- "What's your experience with [specific tool/methodology/framework the HM called out]?": direct skill verification

**Avoid:**
- Generic questions that don't connect to what this HM specifically said matters ("What's your greatest weakness?")
- Deep technical questions better suited for the 2nd interview with the SME/HM
- Questions that duplicate what the assessment (TestDome, live tech eval) will already test; check the intake notes for assessment details and avoid overlap
- Yes/no questions that don't let the candidate demonstrate anything

### Output Format for Questions

Present the questions in this format:

---

**Screen Questions for [Position Title] - [Job ID]**

| # | Question | What It Screens For | Maps to Survey Field |
|---|----------|-------------------|---------------------|
| 1 | [Question text] | [Which intake requirement this targets] | [Which HR Data Survey field this answer fills] |
| 2 | [Question text] | [Which intake requirement this targets] | [Which HR Data Survey field this answer fills] |
| 3 | [Question text] | [Which intake requirement this targets] | [Which HR Data Survey field this answer fills] |

**Logistics to also cover during the screen:**
- Compensation expectations vs. posted range
- Start date availability
- Location/hybrid/remote fit
- Visa/sponsorship status (if not already confirmed by screening question)
- Candidate's timeline and other active processes

---

The "Maps to Survey Field" column is what ties the questions to the HR Data Survey template. Fill this in after Step 3 (finding or building the survey template).

---

## Step 3: Find or Create the HR Data Survey Template

**This skill owns HR Data Survey template creation.** The `post-interview-processing` skill uses templates to fill in post-screen data, but it does not create or modify templates. If a template is missing when post-interview-processing runs, it should hand off to this skill (screen-prep) to find or create one before proceeding.

### First: Check for an Existing Template

Navigate to iSolved to see if a survey template already exists for this position:

1. Open any candidate's profile for this position in `admin.applicantpro.com`
2. Go to **Actions** dropdown (top right) > **HR Data Surveys**
3. Click the **green plus (+) icon** to see the template dropdown
4. Look for a template matching the position title

The `post-interview-processing` skill maintains a known template table (23 templates as of the last update). Check there first. If the position matches one of those, you're done with this step. Note the template name and ID, then proceed to Step 4 to map questions to fields.

### If No Template Exists: Build One from Similar Positions

When the position is new and has no existing template, TARA creates one by analyzing templates from similar positions. The idea is that positions in the same domain share screening patterns. For example, two engineering roles in related disciplines share competency areas even though the specifics differ, so one template can inform another.

**Finding the closest matches:**

1. In the HR Data Survey template dropdown, identify 2-3 templates from the most similar positions. Similarity means:
   - Same department or engineering discipline (e.g., other software roles for a software position, other hardware roles for a hardware position)
   - Similar level range (a Level I-III template is more useful than a manager-level template for a Level II position)
   - Overlapping core competencies from the JDs

2. Open each similar template and document its field structure:
   - Field labels (these become the question categories)
   - Field types (text area, dropdown, checkbox)
   - The order fields appear in (this reflects the interview flow)

3. Look for the common patterns across the similar templates:
   - Fields that appear in all of them (these are the universal screening categories: relevant experience, technical skills, problem-solving approach, team collaboration)
   - Fields unique to the domain (these are the specialized technical areas)
   - How they structure the progression from general background to technical depth to soft skills to logistics

**Building the new template:**

All HR Data Survey templates follow the same structure: **standard questions at the beginning and end, with position-specific technical questions in the middle.** The standard bookend questions cover things like communication skills, preparedness, and overall assessment. The middle section is where the role-specific technical screening questions go -- these come directly from the intake notes and JD.

Based on patterns from similar templates and specific requirements from the intake notes, draft a new survey template structure:

| Field # | Field Label | Field Type | Source |
|---------|-------------|-----------|--------|
| 1 | [Label based on intake must-have #1] | Text area | Intake notes: [specific requirement] |
| 2 | [Label based on intake must-have #2] | Text area | Intake notes: [specific requirement] |
| 3 | [Label based on JD core responsibility] | Text area | JD: [responsibility] |
| ... | ... | ... | ... |
| N-1 | Preparedness | Dropdown | Standard (appears in all templates) |
| N | Overview / Level Assessment | Text area | Standard (appears in all templates) |

The "Source" column shows where each field came from. This helps the recruiter (and future recruiters) understand why these specific fields were chosen.

**Present the draft template to the recruiter before creating it in iSolved.** The recruiter may want to adjust field labels, reorder fields, add or remove categories, or change field types. The template becomes a permanent fixture in the ATS used across all candidates for this position; it needs to be right.

### Creating the Template in iSolved

After the recruiter approves the template structure:

1. Navigate to the HR Data Survey template management area in iSolved
   - This is under **Settings** > **HR Data Surveys** (admin access required)
2. Create a new template following the naming convention: `Interview Questions for [Position Title] ([Level Range])`
3. Add each field in the approved order with the correct field types
4. Save the template

**If the recruiter doesn't have admin access to create templates**, save the template structure as a document they can send to an admin to create. The template design is ready. It just needs someone with the right permissions to enter it into iSolved. In the meantime, the recruiter can still use the screening questions and manually fill a general-purpose survey or use Timeline notes until the template is live.

---

## Step 4: Map Questions to Survey Fields

Now connect the screening questions from Step 2 to the survey template fields from Step 3. Go back and fill in the "Maps to Survey Field" column in the questions table.

Each screening question should map to exactly one survey field. If a question doesn't map to any field, either the question or the template needs adjusting. If a survey field doesn't have a corresponding question, either add a question or mark the field as "Not covered in recruiter screen; addressed in technical interview."

This mapping is the whole point. It means that when the recruiter finishes a screen and opens the `post-interview-processing` skill, every survey field has a clear source from the screen conversation. No guessing, no trying to remember what was asked.

---

## Step 5: Deliver the Screen Prep Package

Present the complete prep package to the recruiter:

---

**Screen Prep: [Position Title] - [Job ID]**

**Questions** (with survey field mapping; see table above)

**HR Data Survey Template**: [Template name] (ID: [ID])
- Status: [Existing template / New template - approved and created / New template - pending admin creation]

**Key things from the intake to listen for:**
- [2-3 bullet points highlighting the HM's biggest priorities or deal-breakers that should guide the recruiter's ear during the conversation; not additional questions, but context for interpreting answers]

**Assessment note:** [Whether a TestDome or live assessment follows the screen, so the recruiter knows what they don't need to deep-dive on]

---

Save this prep package as a pinned note or document the recruiter can reference during their screens. The same questions apply to every candidate for this position; consistency is how you get comparable data across candidates.

---

## Important Rules

- **Intake notes are the primary driver**: the JD provides structure, but the HM's priorities from the kick-off call determine what gets screened. If the intake notes emphasize something the JD barely mentions, screen for it. If the JD lists something the HM said doesn't matter, skip it.
- **3-5 questions, not more**: the recruiter screen is 30 minutes. After logistics, compensation discussion, and candidate questions, there's time for about 3-5 substantive questions. Respect the time constraint.
- **Don't duplicate the assessment**: if a TestDome or live technical eval follows the screen, don't ask questions that test the same things. The screen should cover what the assessment won't (behavioral, experience depth, motivation, team fit).
- **Always present the template draft before creating it**: survey templates are permanent and used across all candidates. The recruiter must approve the structure.
- **Keep questions position-specific**: generic "tell me about yourself" questions don't help. Every question should connect to something specific from the intake notes or JD.
- **The mapping matters most**: the real value of this skill is the connection between questions asked and survey fields filled. If the mapping is clean, post-interview processing becomes fast and accurate. If the mapping is loose, the recruiter struggles to fill the survey later.

---

## Internal Candidate Note

If the candidate being screened is a current ASI Robots employee (internal candidate), the recruiter screen may be shortened or skipped entirely per the `internal-candidate` skill. Internal candidates typically bypass the recruiter screen and go straight to assessment (if required) or technical/HM interview. If you discover a candidate is internal while prepping screen questions, flag it: "This candidate appears to be a current ASI employee. Internal candidates usually skip the recruiter screen. Should I still prepare questions, or route through the internal-candidate skill instead?"

---

## Integration with Other Skills

| When This Happens | Hand Off To |
|-------------------|-------------|
| Screen completed, need to fill the survey | `post-interview-processing` (uses the template and mapping from this skill) |
| Need the intake notes but can't find them | `tara` (knows each recruiter's intake note location) |
| Need to look up a candidate before the screen | `ats-candidate-lookup` |
| Need to schedule the screen | Candidates self-schedule via booking link (sent by `inbound-applicant-triage` or `sourcing`) |
| Candidate passed screen, need assessment | `testdome-assessment` |
| Need to find the meeting transcript after | `m365-navigation` |
| Candidate is a current ASI employee | `internal-candidate` (different pipeline routing) |
