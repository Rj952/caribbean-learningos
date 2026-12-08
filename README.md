# Caribbean LearningOS™

**One Caribbean. Every classroom. Every learner.**

A free, research-based education platform for the Caribbean, from early childhood to TVET, tertiary, adult and teacher education. Educators decide; the platform supports. Created by **Dr. Rohan Jowallah**.

**Use it:** https://rj952.github.io/caribbean-learningos/

## What's inside
- **Levels of education**: a section for each of nine levels, linking curriculum, exams, strategies, misconceptions, tools and resources.
- **Curriculum Explorer and Atlas**: 1,318 objectives from official documents (Jamaica early childhood and Grades 1–9; Trinidad and Tobago early childhood to lower secondary; CSEC and CAPE samples), each with source and page; your own verified objectives; official frameworks, assessments and reforms for 14 jurisdictions.
- **Plan & Teach**: lesson plans that draw on researched strategies and misconceptions and cite their sources.
- **Assessment Centre**: nine item types including misconception-linked diagnostic questions; item and distractor analysis.
- **Intervention Centre**: evidence → recommendation → teacher approval → reassessment.
- **TVET Hub**: qualification frameworks (NVQ-J, CVQ, TTNVQ, BVQ), 70 qualifications, competency-based assessment tools.
- **Exams Hub**: PEP, SEA, BSSEE, CPEA, CSEC, CAPE, CVQ structures, examiner findings and official past-paper sources (links only).
- **Evidence Hub, Caribbean Library, Teacher Tools** (20 tools, all usable offline).
- **Education Briefing** and **Scholarships & Funding**: refreshed every 48 hours, with expired items removed; RSS and email subscription.

## Principles
No accounts, no tracking, no cost. Work stays on the teacher's device. Optional AI uses the teacher's own key and never receives learner names or scores. Every claim shows its source; nothing expired is shown.

## Develop
```bash
node tests/engine.test.mjs && node tests/tools.test.mjs && node tests/update.test.mjs
python3 tools/build_data.py research   # rebuild data modules from research JSON
node scripts/update.mjs                # news, opportunities, feed (runs every 48 h on GitHub)
python3 -m http.server 8000
```
See [STATUS.md](STATUS.md), [docs/IP-REGISTER.md](docs/IP-REGISTER.md) and [SECURITY.md](SECURITY.md).

## Licence
© 2026 Dr. Rohan Jowallah. All rights reserved; source visible for evaluation. See [LICENSE](LICENSE).
