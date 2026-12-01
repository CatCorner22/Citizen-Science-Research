# Citizen Science Research

Interactive Written Exposure Therapy (WET) protocol, knowledge base, and citizen-science data sheet — built for personal edification and citizen-scientist research.

> **Educational use only.** This project does not replace evaluation or treatment by a licensed clinician, and nothing in it diagnoses anyone. See "Critical accuracy limits" below before using the protocol flow.

## What is in this repository

I. **The app** — a full-stack web application (client + server + database) that runs the protocol, the knowledge base, and the data tracker
   A. `client/` — React + TypeScript front end
   B. `server/` — server actions and database schema
   C. `drizzle/` — database migrations
II. **The knowledge base** — `knowledge-base/`
   A. `Complex-PTSD-and-Written-Exposure-Therapy-Evidence-Review-Through-November-2026.md` — the full evidence review (Parts A, B, and C; 36 entries) that the in-app knowledge base is built from
   B. `DATA-SHEET.md` — the WET-CPTSD citizen-science data sheet; the app's data model implements it exactly
III. **Technical information** — `docs/`
   A. `TECHNICAL.md` — architecture, data model, ITQ scoring algorithm, safety design, and build/run notes
   B. `DATA-PLAN.md` — the data plan used during the build

## The protocol

I. **Phase A (optional, citizen-science adaptation — not part of original WET)**
   A. Baseline ITQ, index-event selection, safety and stop-rule plan, grounding skills, medical/cognitive screen prompt
II. **Phase B (core WET, sessions B1–B5)**
   A. 5 weekly sessions; Session 1 about 60 minutes, Sessions 2–5 about 40 minutes
   B. 30 minutes of writing per session, with session-specific instructions
      1. B1–B2: detailed account of the event, plus thoughts and feelings during and right after it
      2. B3–B4: how the event has affected your life
      3. B5: what you have learned and how it will carry forward
   C. No homework between sessions
   D. The writing surface is **ephemeral — narrative content is never saved, stored, or exported**. Only process metrics are recorded, exactly as the data sheet specifies
III. **Phase C (optional, citizen-science adaptation — not part of original WET)**
   A. Sessions C1–C2: review of change, and step-up options (CPT, PE, EMDR, or a CPTSD-adapted approach) if response is partial or absent

## Critical accuracy limits

I. **No study has tested WET in people diagnosed with ICD-11 complex PTSD (CPTSD)**, in partner-violence survivors, or against a credible active/placebo-like control. WET for CPTSD is unproven; any such use is extrapolation.
II. **WET is validated for PTSD** in developer-led randomized trials, mostly in veteran, military, or mixed samples. It was noninferior to CPT and PE within a 10-point CAPS-5 margin — that does not prove it is equal, better, or better than no treatment. Dropout was lower than the comparators (6% vs 39% vs CPT in 2018; 24% vs 45% vs CPT in 2022; 12.5% vs 35.6% vs PE in 2023).
III. **Guidelines differ.** VA/DoD 2023 "suggests" WET (weak for). APA 2025 makes no recommendation for or against it and found no difference in effect versus CPT and PE.
IV. **Self-administered or unguided WET has no trial support.** The treatment manual states WET is not a self-help resource and should be delivered by licensed, WET-trained clinicians or supervised trainees. This app is an educational and tracking companion to use alongside professional care.
V. **The original protocol has no homework and no separate stabilization or consolidation phase.** Phases A and C in this app are labeled citizen-science adaptations.

## Measurement

I. **ITQ (International Trauma Questionnaire)** — 18 items, each rated 0 (not at all) to 4 (extremely)
   A. An item is endorsed at 2 or higher
   B. PTSD pattern: at least 1 endorsed item in each of re-experiencing, avoidance, and sense of current threat, plus at least 1 PTSD functional-impairment item
   C. CPTSD pattern: PTSD pattern plus at least 1 endorsed item in each DSO cluster (affect dysregulation, negative self-concept, disturbances in relationships), plus at least 1 DSO functional-impairment item
   D. Dimensional scores: PTSD 0–24 (items P1–P6), DSO 0–24 (items C1–C6). Impairment items are not counted in the dimensional totals
   E. Any result the app shows is a **provisional self-report pattern, not a diagnosis**
II. **Follow-up schedule** — ITQ at Week 0, Week 6, and Week 12, with auto-computed change scores
III. **Export** — the completed data sheet exports as CSV in the exact data-sheet columns, for aggregation. No narrative content exists in the data, so none can appear in the export.

## Safety design

I. Pre-session readiness check gates the writing timer
II. A stop rule can be invoked at any point during writing and is logged
III. A post-session settling gate blocks saving a session at ceiling distress or high dissociation until the safety plan is acknowledged
IV. Crisis resources are shown on the home screen and in the safety plan (US: call or text 988; Crisis Text Line — text HOME to 741741; Veterans Crisis Line — 988, then press 1)

## Source

Built 2026-11-30 from the author's data sheet and evidence review, "Complex PTSD and Written Exposure Therapy: Evidence Review Through November 2026," both included in `knowledge-base/`.
