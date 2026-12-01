# Data Plan

## Context provenance
- `Please build an interactive, fully developed WET protocol for my own personal edification and in furtherance of my "citizen scientist" research.` (verbatim build request; defines educational / citizen-science framing, never a replacement for professional care)
- `Do not record narrative content.` (DATA-SHEET.md header, user-supplied; drives the ephemeral writing surface rule — narrative is never saved, stored, or exported; only process metrics persist)
- `No study has tested WET in people diagnosed with ICD-11 CPTSD, in partner-violence survivors, or against a credible active/placebo-like control. WET-for-CPTSD is UNPROVEN, extrapolation only.` (accuracy rule from the Evidence Review handoff; shown verbatim on home, in Knowledge Base, and at protocol start)
- `Self-administered/unguided WET has NO trial support; the manual says WET is not a self-help resource` (Evidence Review B9/B10; frames the entire app as tracking alongside professional care)
- `The original protocol has NO homework and NO separate stabilization or consolidation phase.` (Evidence Review B3; drives honest Phase A / Phase C labeling as citizen-science adaptations, not original WET)
- Legal outline hierarchy and digits-only house rules from standing user context (Roman numerals, capital letters, Arabic numerals, parenthesized lowercase; Arabic numerals only, never spelled-out numbers) applied to all app content lists.

## Tested sources
### User-supplied DATA-SHEET.md
**Used by**: participant, session log, follow-up, outcome summary, CSV export actions and UI
**Test command**: `muse.read ~/workspace/user/files/DATA-SHEET.md`
**Sample output**: Participant fields (Anonymous ID, age band 18-25/26-40/41-60/60+, childhood maltreatment Y/N, baseline ITQ PTSD, baseline ITQ DSO, baseline DES-II mean optional, Phase A completed Y/N/Skip, Phase C completed Y/N/NA); per-session columns session_id B1-B5 C1-C2, date, min_written, distress_pre, distress_post, stop_rule, des_post optional, notes_process_only; follow-up Week 0/6/12 with date, ITQ PTSD, ITQ DSO, global distress 0-10; outcome summary fields including ITQ change W12 minus W0
**Processing**: Implemented exactly as the data model. No narrative column exists anywhere. CSV export reproduces these columns byte-for-column in the same order.

### User-supplied Evidence Review — Complex PTSD and Written Exposure Therapy, Evidence Current to November 30, 2026
**Used by**: Knowledge Base (Parts A/B/C), protocol instructions B3, ITQ scorer A3, safety and accuracy banners
**Test command**: `muse.read ~/workspace/user/files/Complex_PTSD_and_Written_Exposure_Therapy__Evidence_Review_Through_November_2026.md (full file, 2 reads)`
**Sample output**: A1-A15, B1-B14, C1-C7 structure; ITQ algorithm (endorsed at 2 or higher; PTSD needs 1+ in each of Re-experiencing, Avoidance, Sense of Threat plus impairment; CPTSD adds 1+ in each DSO cluster plus DSO impairment; dimensional PTSD 0-24 and DSO 0-24); WET protocol (5 sessions, 30 minutes writing each, Sessions 1-2 event plus thoughts/feelings, Sessions 3-4 effect on life, Session 5 learning/carry-forward, no homework); trial dropout Sloan 2018 6% vs 39% CPT, Sloan 2022 24% vs 45%, Sloan 2023 12.5% vs 35.6% PE; noninferiority margin 10 CAPS-5 points; guidelines VA/DoD 2023 weak-for, APA 2025 no recommendation; weighted nonresponse 39.2%; glossary and 4 contradictions
**Processing**: Knowledge Base entries are authored at build time from this review only — summary, Established/Disputed/Unknown, grade (Strong/Moderate/Weak/Unproven/Shown not to work), and inline named sources per entry. No runtime fetch, no invented citations. Search and filters (by Part, by grade) run client-side over this static corpus.

## Web-search sources
None. All core content comes from the 2 user-supplied files above. No live or dated external data is fetched at open.

## Agent-task sources
None.

## Long-term data behavior
- **Refresh policy**: None. No schedule. Knowledge Base is fixed to the November 2026 review the user supplied; user records change only when the user saves them.
- **Growth**: 1 participant profile (singleton, editable), up to 7 session logs (B1-B5, C1-C2, unique per session), ITQ assessments (baseline plus follow-ups), 3 follow-up rows (Week 0, Week 6, Week 12). Small, bounded, user-owned.
- **Ordering**: Sessions in protocol order B1, B2, B3, B4, B5, C1, C2. Follow-ups Week 0, Week 6, Week 12. Knowledge Base in review order A1-A15, B1-B14, C1-C7.
- **Time semantics**: Session and follow-up dates are user-entered calendar dates (no timezone conversion). Distress and DES are point-in-time self-ratings saved with the session. Writing text has no time semantics because it is never persisted — held in component state only and discarded on session end, navigation, or timer stop.

Imagery not needed: this is a clinical protocol and tracking tool with no visual subjects; the design uses typography, charts from the user's own saved metrics, and structured tables instead of photos, per the sober archival direction and the do-not-record-narrative privacy posture.

## Rejected approaches
- **Tried**: Storing the writing itself for later review or export
  **Why rejected**: Directly violates the data sheet rule and the review's privacy posture; would also misrepresent WET check-ins, which address the writing experience, not the narrative. Writing surface is ephemeral by design.
- **Tried**: Presenting Phase A preparation and Phase C consolidation as parts of standard WET
  **Why rejected**: The review states the original protocol has no stabilization or consolidation phase and no homework. Phases A and C ship only as explicitly labeled citizen-science adaptations.
- **Tried**: Fetching WET or CPTSD content live from the web at runtime
  **Why rejected**: The user supplied a complete, graded evidence review as the knowledge base; live fetching would drift from that vetted source and add unverified claims.
