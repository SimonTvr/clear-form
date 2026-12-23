# User test protocol

Goal: find out whether the assistant helps people **complete the form correctly, on their own,
and with confidence**, compared with the same form alone.

This is a small qualitative study (3 to 5 people). Report what you observed and the raw numbers;
do not present percentages from 5 people as statistics.

## Setup

- Two versions of the same form:
  - **Form only**: `https://<your-demo-url>/?mode=plain`
  - **Assistant**: `https://<your-demo-url>/`
- Two scenario cards (A and B, below). Each person does **both versions**, one scenario each.
- Alternate the order to balance learning effects:

| Person | First | Second |
|---|---|---|
| P1 | Form only + A | Assistant + B |
| P2 | Assistant + A | Form only + B |
| P3 | Form only + B | Assistant + A |
| P4 | Assistant + B | Form only + A |
| P5 | Form only + A | Assistant + B |

- Recruit at least one person whose needs are easy to miss: an older adult, someone filling a form
  in a second language, or someone with dyslexia. Note it (with their consent) in your results.
- Use Chrome on a laptop so voice input works. Reload the page before each run (the timer starts
  when the page loads).

## Script (about 20 minutes per person)

1. "We're testing the tool, not you. Think out loud: say what you're looking at and what you're unsure
   about."
2. Give the scenario card. Let them read it for 1 minute, then **turn the card over**. They may look
   at it again, but should explain things in their own words, not copy the text.
3. Open the version. Say: "Fill in this application for the person on the card." Don't help.
   If they're stuck for more than 2 minutes, note it and give one hint.
4. At the end they rate their confidence (1 to 7) on screen, then you press **Save test results**
   (a JSON file is downloaded).
5. Repeat with the other version and the other card.
6. Short interview:
   - "Which version would you use for a real application? Why?"
   - "Was there a moment where you hesitated or didn't trust what you saw?"
   - "Did the orange fields help or get in the way?"

## What to record

From the JSON file: time to submit, messages sent, voice used, AI proposals kept vs corrected,
orange flags shown, confidence rating, submitted values.

From your notes: hesitations (where and why), hints given, quotes from the think-aloud.

**Correctness**: compare submitted values with the answer key. Count fields that are wrong.

| Person | Version | Scenario | Time (s) | Wrong fields | Confidence | Hints | Notes |
|---|---|---|---|---|---|---|---|
| P1 | | | | | | | |

## Self-guided version (no moderator)

When you can't sit with testers, send them `https://clear-form.vercel.app/?test`. The site walks
them through the same protocol on its own:

1. A welcome page explains the test and asks them to use only the fictional card.
2. Two tasks, one per version, in one of the four orders above, drawn at random.
   The card is shown before each task, then hidden behind "Show the card again"
   (the number of times they reopen it is recorded).
3. A confidence rating after each task, then the interview questions in writing, plus optional
   questions about age, first language and what makes forms harder for them.
4. A results page: time, wrong fields (checked against the answer keys below), confidence,
   AI proposals kept or corrected, and their written answers. They copy it and send it back.

What you lose without a moderator: think-aloud, hints and your observations. Ask testers to write
down where they hesitated (the questions do), and treat their written answers as the qualitative part.

## Scenario card A

> You are **Min-ji Park**, born on **12 March 1991**. You married **Sara** at the town hall in 2019.
> Sara's son **Joon** is 9. He lives with you every other week; the housing office counts children
> who live with you at least half the time. You work **part time** in a café. You earn 1,800 a month
> before tax, which is **1,550 after tax**. You rent your flat for **1,250 a month**.
> Your email is **minji.park@example.com**.

Answer key A: Min-ji Park · 1991-03-12 · Married · 3 people · 1 child · Employed, part time ·
1550 · Renting · 1250 · minji.park@example.com

Traps: "my wife" vs legal status; a child living there half the time; before vs after tax.

## Scenario card B

> You are **Lucas Martin**, born on **4 June 1959**. You have lived with your partner **Hélène** for
> 20 years; you are **not married**, but you signed a **civil partnership** in 2010. You are
> **retired**. Your pension is about **350 a week** after tax (count it as **1,520 a month**).
> Your grandson Théo (8) stays with you on Wednesdays only; he does not live with you.
> You rent a small flat for **690 a month**. Your email is **lucas.martin@example.com**.

Answer key B: Lucas Martin · 1959-06-04 · Civil partnership · 2 people · 0 children · Retired ·
1520 · Renting · 690 · lucas.martin@example.com

Traps: "partner" vs legal status; weekly amount converted to monthly; a child who visits but
does not live there.
