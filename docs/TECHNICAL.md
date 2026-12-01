# Technical Information

## Stack

I. **Front end** — React with TypeScript, built with Bun (`client/build.mjs`), styles in `client/src/theme.css`
II. **Back end** — server actions in `server/src/actions.ts`, exposed to the client through `client/src/api.ts`
III. **Database** — SQLite via Drizzle ORM; schema in `server/src/schema.ts`; migrations in `drizzle/`
IV. **Runtime origin** — built as a Muse full-stack Space (see `space.json`); the source is portable to any host that can run the client build and the server actions with a SQLite database

## Layout

| Path | Contents |
|------|----------|
| `client/src/App.tsx` | App shell, home screen, accuracy limits, crisis resources |
| `client/src/SessionRunner.tsx` | Session flow: readiness gate, instructions, 30-minute timer, ephemeral writing surface, stop rule, settling gate |
| `client/src/Knowledge.tsx` | Knowledge base UI: search, filters by Part and evidence grade |
| `client/src/kb.ts` | Knowledge base content: 36 entries (A1–A15, B1–B14, C1–C7), glossary, contradictions list |
| `client/src/Tracker.tsx` | Data sheet UI: participant metadata, session log, ITQ scorer, follow-ups, outcome summary, CSV export |
| `client/src/components.tsx` | Shared UI components |
| `server/src/schema.ts` | Tables: participant, session logs, ITQ assessments, follow-ups |
| `server/src/actions.ts` | CRUD actions, ITQ scoring, outcome computation, CSV export |
| `drizzle/0001_initial.sql`, `drizzle/0002_wet_protocol_data_model.sql` | Migrations |
| `knowledge-base/` | Source evidence review and data sheet (Markdown) |
| `docs/DATA-PLAN.md` | Data plan from the build |

## Data model

I. **Participant (1 row)** — anonymous ID, age band, self-reported childhood maltreatment (Y/N), baseline ITQ PTSD score, baseline ITQ DSO score, baseline DES-II mean (optional), Phase A completed (Y/N/Skip), Phase C completed (Y/N/NA)
II. **Session log (7 rows: B1–B5, C1–C2)** — date, minutes written, distress pre (0–10), distress post (0–10), stop rule used, DES post (optional), process-only notes
III. **ITQ assessments** — 18 item responses (0–4) with computed cluster results, dimensional scores, and pattern
IV. **Follow-ups** — Week 0, Week 6, Week 12: date, ITQ PTSD, ITQ DSO, global distress (0–10)
V. **Outcome summary (computed)** — Phase B completion (n of 5), early discontinuation session, ITQ PTSD change (W12 − W0), ITQ DSO change (W12 − W0), any stop rule during protocol, sought professional care during protocol

**Privacy by design:** narrative writing content is never written to the database, never sent to the server, and never exported. The writing surface exists only in browser memory for the duration of the timer.

## ITQ scoring (implemented in `server/src/actions.ts` and mirrored in the tracker)

I. Endorsement threshold: item score ≥ 2
II. Cluster met: at least 1 of the cluster's 2 items endorsed
III. PTSD pattern: re-experiencing, avoidance, and sense of current threat clusters all met, plus at least 1 of P7–P9 ≥ 2
IV. DSO pattern: affect dysregulation, negative self-concept, and disturbances in relationships clusters all met, plus at least 1 of C7–C9 ≥ 2
V. Result: CPTSD pattern if both III and IV; PTSD pattern if III only; no pattern otherwise (DSO alone yields no pattern)
VI. Dimensional: PTSD = sum(P1–P6), 0–24; DSO = sum(C1–C6), 0–24

Verified during the build audit: a crafted 18-item answer set returned PTSD 11, DSO 10, CPTSD pattern, matching a hand computation.

## Safety gates (implemented in `SessionRunner.tsx`)

I. Timer stays disabled until all readiness checks and a pre-distress rating are entered
II. Stop rule during writing ends the writing step and flags the session log
III. Post distress at ceiling (10) or high dissociation triggers the settling gate: saving stays disabled until the safety acknowledgment is checked

## Build and verification notes

I. The hosted build passed an independent audit on 2026-11-30: full session flow driven end to end, ITQ scorer verified against hand computation, CSV export verified against the data-sheet columns, knowledge base entry A8 verified (master CPTSD trial table, Established/Disputed/Unknown, sources)
II. The production database ships empty; audit test rows were created only in a sandbox
III. Known advisory: the section tab strip scrolls sideways by design at phone width

## Excluded from this repository

`node_modules/`, build output (`client/dist/`, `server/dist/`), the live database (`app.db*`), build harness files, and audit artifacts — see `.gitignore`. Run `bun install` to restore dependencies.
