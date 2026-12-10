# Platform status register

Mapped to the Caribbean LearningOS engineering brief and master directive. Nothing marked Built is a mock-up; nothing on the Roadmap is simulated.

| Module | Status | Detail |
|---|---|---|
| Curriculum Intelligence | Built | Curriculum Explorer with 1,318 objectives from official documents, each with source and page: Jamaica early childhood and Grades 1–9; Trinidad and Tobago early childhood, primary and lower secondary; CSEC Mathematics and English A; CAPE Caribbean Studies and Communication Studies. Plus your own verified objectives and a Curriculum Atlas for 14 jurisdictions. Next: Barbados, more CSEC/CAPE subjects. |
| Intelligent Teacher Workspace | Built | Lesson planning with research-matched strategies and misconceptions, regenerate-one-section, version history, Word/Markdown/PDF export; 20 teacher tools. |
| Assessment Intelligence | Built | Nine item types including misconception-linked diagnostic questions; rubrics; difficulty, discrimination, reliability, mastery by objective, and distractor analysis that shows which misconception wrong answers reveal. |
| Early Intervention | Built | Evidence → possible gap → recommendation → teacher approval → sessions → reassessment → progress. No risk scores or labels. |
| Inclusive Education | Partial | Differentiation tiers, UDL strategies, text leveller with readability check, display settings. Not yet: text-to-speech, individual learning plans. |
| Literacy & Numeracy | Partial | Teaching at the Right Level grouping, 95 researched misconceptions, literacy and numeracy strategies. Not yet: per-learner foundational tracking. |
| TVET Hub | Built | Bodies, qualification levels, 70 qualifications, competency-based assessment record, portfolio log, workplace simulation, prior-learning self-check. |
| Exams Hub | Built | 41 exams (PEP, SEA, BSSEE, CPEA, CSEC, CAPE, CVQ…): structures, examiner findings, official past-paper sources (links only). |
| Education Briefing | Built | Caribbean and global education news, refreshed every 24 hours; RSS and email subscription; nothing older than 5 days kept. |
| Scholarships & Funding | Partial | Calls refreshed every 24 hours, sorted for teacher development, student degrees, classroom and research funding; expired calls and award news removed. Next: a researched directory of recurring programmes. |
| Student Learning | Built | Learner Studio: CSEC, CAPE, CVQ, CCSLC, Jamaica, Trinidad and Tobago and Barbados tracks; study units from official objectives; placement check in every subject; instant rubric feedback (offline) and optional AI feedback; maths keyboard; five mastery levels confirmed by a parent or teacher; 13-week term planner with spaced look-backs; daily 10-minute spaced review; read-aloud and voice answers; timed CSEC/CAPE mock exams with module breakdown; Family view and printable weekly report. Progress stays on the device. Not yet: teacher class view of learner progress. |
| JudgementLab | Partial | Four Caribbean scenarios, nine-step reasoning, reasoning-quality rubric. The full JudgementLab is developed separately. |
| Caribbean Knowledge | Built | 77 attributed resources sorted by kind of source; educators can add their own. |
| Hurricane continuity | Built | Offline use after first visit; printable take-home learning packs from any lesson. |
| AI provider independence | Built | Works with no AI. Optional teacher-supplied Anthropic, OpenAI or Gemini key with validation and template fallback. |
| Accounts, classes, parent portal, leadership dashboards, billing | Roadmap | Need a secure server and database. Deliberately not faked in this free edition. |
| Multimedia Studio, Research Laboratory, PD Academy | Roadmap | Planned for a later phase. |
| LMS integrations (LTI, OneRoster, QTI) | Roadmap | Not claimed until built and tested. |

## How content stays current
- Every 24 hours (`.github/workflows/update.yml`): news briefing, scholarship and funding calls, subscriber feed; expired and off-topic items removed; tests run; site redeployed.
- Researched content (`research/*.json`) carries its access date and a source link for every item. Re-run the research and `python3 tools/build_data.py research` to refresh it.

## Known limitations
- Single-user, single-device storage. Accounts, classes, parents and dashboards need a backend.
- Objective wording was extracted from PDFs; check against the printed edition before marking verified. Jamaican objectives come from the Ministry's published Essential Objectives documents (2020–2021 editions).
- Exam structures are as published in the cited syllabus or report; CXC is moving many subjects from SBA to Paper 032 (2027–2028).
- News and opportunity items are headlines and links; always confirm details at the source.

## Next recommended builds (from the competitive analysis, docs/competitive-analysis.md)
1. Sure/unsure confidence on each answer (confident errors re-taught first).
2. Retrieval rhythm: taught objectives return at about 3 and 10 weeks.
3. Class mastery ledger on the teacher's device (reversible, evidence-backed, no risk scores).
4. Disruption recovery planner built on the essential objectives.
5. Offline AI output checker (personal data, reading level, objective fit, non-Caribbean defaults).
6. Moodle (GIFT) export with misconception feedback.
7. Multigrade strand weaver; Talk-at-Home cards; community pack exchange.
