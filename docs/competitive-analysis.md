# Competitive Intelligence: Caribbean LearningOS and Twelve Reference Platforms

Prepared for Caribbean LearningOS, conceptualised by Dr. Rohan Jowallah. Research date: 8 December 2026.

**Scope and rules.** This report covers only public web pages fetched on that date, which are paraphrased here. No platform account was used, and nothing here describes restricted functionality. It builds on `platform_scan.md` and does not repeat it: MagicSchool, Khanmigo tools, Brisk, Diffit, TeacherMatic pricing and Caribbean ministry platforms are covered there. LearningOS status comes from the working copy of the repository (`/home/claude/clos`: `STATUS.md`, `assets/js/*.js`) and the live site, https://rj952.github.io/caribbean-learningos/.

**Evidence labels (used in Section 2).**
- **V (Verified):** seen directly. For LearningOS, that means in the source code or the running app. For competitors, it means visible on a public, non-login page.
- **D (Documented):** the vendor's own public page or help article says so.
- **I (Inferred):** indirect evidence only, such as a link, a testimonial or a third-party review.
- **N (Not found):** nothing found on the public pages fetched. This does not mean the feature is absent.

---

## 1. Platform summaries

**CENTURY Tech (UK; principal reference).** Its audience is broad: primary, secondary, post-16, FE, international schools, tutoring businesses and home educators. CENTURY says it is used in more than 70 countries ([century.tech](https://www.century.tech/)). It describes itself as combining learning science, AI and neuroscience to personalise learning. Core subjects are English, maths and science, with geography, PE, the English national curriculum, IB, 11+, GCSE and Functional Skills content, delivered as videos and self-marking questions ([century.tech](https://www.century.tech/)).

- **Assessment.** The Assessment Suite runs baseline and end-of-year tests for Years 2–9 and a GCSE Readiness test. Results come as standardised scores and stanines, and each gap links to a CENTURY lesson. Post-16 has 20–30 minute adaptive initial assessments that give a level and sub-level. There is also a wellbeing survey in 16 languages that flags low safety scores ([assessments](https://www.century.tech/assessments/)).
- **Teacher dashboard.** Sections are Class Overview, Assignments, Courses, a Markbook down to each question response, and Nugget-level question analysis. An Interventions view compares average score with time spent to flag students who need support or praise. TeacherGENie uses generative AI to build five-question worksheets from CENTURY "nuggets" ([teacher dashboard](https://knowledge.century.tech/introduction-to-the-teacher-dashboard)).
- **Intelligent Revision.** An adaptive pathway that serves as a revision plan, with the AI suggesting the next topics from knowledge gaps. No spaced-repetition claim was found ([intelligent revision](https://www.century.tech/intelligent-revision/)).
- **Pricing.** Home plans start at £8.33/month annually and entrance-exam plans at £20.66/month. School pricing is by demo ([century.tech](https://www.century.tech/)).
- **Not found.** No misconception analysis was found on the assessments page ([assessments](https://www.century.tech/assessments/)), and no accessibility statement was found on the homepage ([century.tech](https://www.century.tech/)).
- **Strengths:** end-to-end diagnostic-to-lesson loop, plus wellbeing data.
- **Limitations:** UK curriculum, paid and cloud-only, and the adaptation method is not public.

**Oak National Academy and Aila (England; principal reference).** Oak is free and openly available. Its curriculum is organised from EYFS to KS4 as programmes, then units, then lessons, with exam-board options at KS4. It offers downloadable slides, worksheets and quizzes, separate teacher and pupil areas, and says it is used by more than 200,000 teachers ([thenational.academy](https://www.thenational.academy/)).

Aila, its AI lesson assistant, works as follows ([UK transparency record](https://www.gov.uk/algorithmic-transparency-records/oak-national-academy-aila-oaks-ai-lesson-assistant)):
- **Grounding.** One-shot retrieval over a vectorised corpus of about 10,000 Oak lessons, reranked by Cohere Rerank. The teacher can pick one result to anchor the lesson ("content anchoring").
- **Generation.** It runs on GPT-4o and returns the plan as JSON. Later edits are patched into the plan as JSON updates.
- **Moderation.** A separate, context-free LLM classifies each output as safe, guidance-required or toxic. Toxic lessons are stopped, and teachers can appeal.
- **Teacher control.** The tool is deliberately not "one-click". It asks for teacher input at each stage.
- **Exports.** Lesson plan, slides, worksheet, and starter and exit quizzes, all editable.

The record does not cover accessibility. The prior scan covers Aila's EEF workload result.
- **Strengths:** transparency, grounding and an open corpus.
- **Limitation:** England-only content.

**Eedi.** A maths-only diagnostic platform for teachers, students, governments and edtech partners ([eedi.com](https://eedi.com/)).
- **Diagnostic questions.** Multiple-choice items in which every wrong option is written to match a specific misconception ([Educators Technology review](https://www.educatorstechnology.com/2026/10/eedi-review.html)). A Learning Design team maintains the misconception library, including distractors and explanations ([eedi.com](https://eedi.com/)).
- **DQR.** A low-tech quiz tool that turns a single smartphone into a whole-class diagnostic ([eedi.com](https://eedi.com/)).
- **Eedi Tutor.** An AI tutor that starts only after a student makes an error and uses Socratic dialogue grounded in the diagnosed misconception. The Diagnostic Engine is also offered to developers through an API or MCP ([eedi.com](https://eedi.com/)).
- **Teacher reports.** Reports show difficult questions, common misconceptions, misconceptions that appear resolved, and students needing help ([review](https://www.educatorstechnology.com/2026/10/eedi-review.html)).
- **Model.** The core platform is free, and Eedi Plus tutoring is paid ([review](https://www.educatorstechnology.com/2026/10/eedi-review.html)).
- **Evidence.** An EEF trial in 175 schools could not measure attainment because of COVID. It recorded a 28-minute weekly cut in teacher workload, far lower quiz dosage than planned, student guessing, a rarely used reasoning box, and lower take-up among pupils eligible for free school meals and their parents ([EEF](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/diagnostic-questions)).
- **Strength:** misconception-linked distractors.
- **Limitations:** maths only, multiple-choice only, and guessing undermines the diagnosis.

**Sparx Maths (UK).** Personalised weekly homework.
- **Personalisation.** Each student has a homework level, tuned from speed, accuracy and video use. It takes about 100 questions to settle ([Sparx support](https://support.sparxmaths.com/en/articles/342349-key-concepts-of-a-sparx-maths-homework)).
- **Spaced retrieval.** The optional XP Boost revisits topics from about 3 and 10 weeks earlier ([Sparx support](https://support.sparxmaths.com/en/articles/342349-key-concepts-of-a-sparx-maths-homework)).
- **Bookwork checks.** Students must write down their working, and the system checks it ([Sparx parents](https://sparxmaths.com/parents/)).
- **Independent Learning.** A self-study area that teachers can monitor by time, XP and questions answered ([Sparx support](https://support.sparxmaths.com/en/articles/342347-independent-learning)).
- **Parents.** A Parent Portal with due-date emails ([Sparx parents](https://sparxmaths.com/parents/)).
- **Not found.** No pricing or outcome evidence on the parent page.
- **Strengths:** concrete retrieval intervals, and bookwork checks that reduce guessing.

**Seneca Learning (UK).** Free, unlimited revision and homework from KS2 to A Level, IB and BTEC ([senecalearning.com](https://senecalearning.com/en-GB/)).
- **Content.** More than 1,500 exam-board-specific courses ([senecalearning.com](https://senecalearning.com/en-GB/)).
- **Learning science.** Cites research on retrieval, interleaving and spacing ([senecalearning.com](https://senecalearning.com/en-GB/)).
- **AI.** AI marking of exam answers and an AI tutor that accepts photo uploads ([senecalearning.com](https://senecalearning.com/en-GB/)).
- **Engagement.** Gamification ([senecalearning.com](https://senecalearning.com/en-GB/)).
- **Teachers and parents.** Teachers can set homework, and there is a parent login. Premium prices were not shown ([senecalearning.com](https://senecalearning.com/en-GB/)).
- **Strength:** a free-at-scale model.
- **Limitation:** UK exam boards only.

**Twinkl.** A very large resource library for teachers: more than 700,000 resources from birth to 16, 500+ interactive items on Twinkl Go, a phonics scheme, and a Parents Hub. Membership comes in Core, Extra and Ultimate tiers, with prices not shown on the fetched page ([Twinkl blog](https://www.twinkl.com/blog/what-is-the-value-of-a-twinkl-subscription)).
- **AI.** Twinkl AI Generate turns any topic into editable slides and activities ([Twinkl AI](https://www.twinkl.com/campaign/ai-generate)).
- **Caribbean presence.** Twinkl publishes Saint Lucia and British Virgin Islands membership guides ([St Lucia guide](https://www.twinkl.com/resource/free-saint-lucia-membership-guide-t-1638274211); [BVI guide](https://www.twinkl.com/resource/free-british-virgin-islands-membership-guide-t-1637929655)). However, the visible standards navigation is US-based (Common Core, Florida, TEKS), and no Caribbean curriculum mapping was found ([twinkl.com](https://www.twinkl.com/)).
- **Strength:** breadth.
- **Limitation:** no Caribbean curriculum alignment found.

**TeacherMatic (UK).** Says it has more than 100 (elsewhere 150+) AI generators for colleges, schools, ELT and teacher education. Its "ethical safeguards" claims are not detailed ([teachermatic.com](https://www.teachermatic.com/)). The prior scan covers pricing and Jisc.
- **Strength:** an FE and TVET focus relevant to CVQ work.

**Moodle.** An LMS reporting more than 147,000 sites in 234+ countries ([moodle.org](https://moodle.org/)).
- **Offline.** The mobile app supports most activities offline, with sync about every 10 minutes ([Moodle app offline](https://docs.moodle.org/en/Moodle_app_offline_features)).
- **AI.** The AI subsystem (from version 4.5) links providers such as OpenAI, Azure and local Ollama to placements and actions ([Moodle AI subsystem](https://docs.moodle.org/en/AI_subsystem)).
- **GIFT import.** The plain-text GIFT format imports multiple-choice, true/false, short-answer, matching, numerical and essay questions, with feedback on each answer ([GIFT format](https://docs.moodle.org/30/en/GIFT_format)).
- **Relevance:** Moodle-style sites are used by Caribbean ministries (prior scan, Trinidad and Tobago), so GIFT export is a cheap bridge.

**H5P.** Free and MIT-licensed interactive content with plugins for Moodle, WordPress and Drupal and LTI integrations. Premium adds AI Smart Import ([h5p.org](https://h5p.org/)). The homepage makes no offline or accessibility claims ([h5p.org](https://h5p.org/)).
- **Strength:** reusable interactive formats.
- **Limitation:** needs a host platform.

**Khan Academy.** Free mastery learning. Skills move through Attempted, Familiar, Proficient and Mastered, and can go down as well as up. Course Mastery is the share of skills at Proficient or above ([Khan support](https://support.khanacademy.org/hc/en-us/articles/115002552631)). Khanmigo's teacher tools are free (prior scan).
- **Strength:** a transparent, reversible mastery model.
- **Limitation:** US-centric content.

**MagicSchool AI.** Says it has 80+ teacher tools and 50+ student tools, claims SOC 2 and FERPA/COPPA compliance, offers "student learning insights" and district dashboards, and has a free teacher tier ([magicschool.ai](https://www.magicschool.ai/)). The prior scan covers pricing and reviews.

**Caribbean LearningOS (Teacher Edition 0.1).** A free, static, offline-capable app (service worker and manifest in the repo).

What it already has (V):
- Verified and unverified objectives with source and page.
- A lesson planner with Word export.
- Item analysis (difficulty, discrimination, alpha), plus a "what the wrong answers reveal" panel.
- An intervention loop gated by teacher approval.
- A Learning Coach with assistance levels 0–5.
- A bundled misconception bank (95 entries) and strategy cards.
- A Teacher Tools set: leveller with Flesch-Kincaid, vocabulary, questions from text, exit ticket, rubric, report comments, TaRL grouping, family letter, CXC-style AI disclosure, and TVET assessor tools.
- Bring-your-own-key AI with structured-output validation.

Its roadmap lists accounts, parent portal, leadership dashboards and LMS integrations as needing a server ([STATUS.md](https://rj952.github.io/caribbean-learningos/), repo `STATUS.md`).
- **Strengths:** provenance, privacy (no accounts or tracking), zero cost, and Caribbean scope.
- **Limitations:** single device; no per-learner mastery, spaced retrieval, LMS export or AI-output moderation yet.

---

## 2. Feature comparison matrix

Key: V = Verified, D = Documented, I = Inferred, N = Not found. Cell notes are brief, and sources are listed under the table.

| Feature | CENTURY | Oak/Aila | Eedi | Sparx | Seneca | Twinkl | TeacherMatic | Moodle | H5P | Khan | MagicSchool | **LearningOS** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Curriculum alignment | D (England NC, IB) | V (KS1–4, exam boards) | I (UK maths) | I (UK maths) | D (UK boards) | V (US standards; no Caribbean) | N | N (host-defined) | N | D (US) | D (Enterprise only) | **V** (Caribbean objectives with provenance; few verified) |
| Diagnostic assessment | D (baseline, stanines) | D (starter quiz) | D | D (level-setting) | I | N | I (generators) | D (quiz engine) | D (question sets) | D (unit tests) | D (quiz tools) | **V** (item analysis) |
| Misconception-linked distractors | N | D (plausible distractors) | **D** (core design) | N | N | N | N | N | N | N | N | **V** (bank and prompts; not auto-scored per option) |
| Adaptive pathways | D (not specified) | N | D (lesson after error) | D (homework level) | I ("smart learning") | N | N | N (rules only) | N | D (mastery levels) | N | N (roadmap) |
| Spaced retrieval | N | N | N | **D** (3 and 10 weeks) | I (cites spacing) | N | N | N | N | N | N | N |
| Teacher dashboard | D | N | D (reports) | D | I | N | N | D | N | I | D (insights) | Partial V (per-assessment only) |
| Intervention recommendations | D (score vs time flag) | N | D (follow-up lessons) | N | N | N | N | N | N | D (recommends lessons) | N | **V** (teacher-approved loop) |
| AI lesson or resource generation | D (TeacherGENie) | D (Aila) | N | N | N | D (AI Generate) | D | D (AI subsystem) | D (Premium Smart Import) | D (Khanmigo, prior scan) | D | **V** (templates plus BYO key) |
| AI moderation and safety | N | **D** (separate moderation LLM, appeals) | I | N | N | N | I ("safeguards") | D (AI principles) | N | I | I (claims, no detail) | Partial V (schema validation; no content moderation) |
| Offline use | N | N | I (DQR low-tech) | N | N | I (printables) | N | **D** (app sync) | N | N | N | **V** (service worker) |
| Accessibility | N | I (statement link) | N | N | N | I (SPED section) | N | I (statement link) | N | N | I (page link) | **V** (WCAG 2.2 AA target; not independently tested) |
| Parent reporting | D (home plans) | N | D (parent updates; low uptake) | D (portal, emails) | I (parent login) | D (Parents Hub) | N | N | N | N | N | Partial V (family letter; no portal) |
| Pricing | D (£8.33+/mo home; schools by demo) | D (free) | D (core free; Plus paid) | N | D (free core; Premium price N) | D (tiers; price N) | D (prior scan) | N on page | D (MIT free; SaaS paid) | D (free) | D (free tier) | **V** (free, no server) |
| Open export (GIFT, H5P, LTI) | D (Excel results) | D (editable exports) | N | N | N | N | D (prior scan) | **D** (GIFT) | D (LTI) | N | I | Partial V (DOCX, MD, PDF; no GIFT) |

**Sources by column.**
- CENTURY: [1](https://www.century.tech/), [2](https://www.century.tech/assessments/), [3](https://knowledge.century.tech/introduction-to-the-teacher-dashboard), [4](https://www.century.tech/intelligent-revision/)
- Oak/Aila: [5](https://www.thenational.academy/), [6](https://www.gov.uk/algorithmic-transparency-records/oak-national-academy-aila-oaks-ai-lesson-assistant)
- Eedi: [7](https://eedi.com/), [8](https://www.educatorstechnology.com/2026/10/eedi-review.html), [9](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/diagnostic-questions)
- Sparx: [10](https://support.sparxmaths.com/en/articles/342349-key-concepts-of-a-sparx-maths-homework), [11](https://sparxmaths.com/parents/)
- Seneca: [12](https://senecalearning.com/en-GB/)
- Twinkl: [13](https://www.twinkl.com/blog/what-is-the-value-of-a-twinkl-subscription), [14](https://www.twinkl.com/campaign/ai-generate), [15](https://www.twinkl.com/)
- TeacherMatic: [16](https://www.teachermatic.com/)
- Moodle: [17](https://docs.moodle.org/en/Moodle_app_offline_features), [18](https://docs.moodle.org/en/AI_subsystem), [19](https://docs.moodle.org/30/en/GIFT_format)
- H5P: [20](https://h5p.org/)
- Khan: [21](https://support.khanacademy.org/hc/en-us/articles/115002552631)
- MagicSchool: [22](https://www.magicschool.ai/)
- LearningOS: repo `STATUS.md` and `assets/js/`, and the [live site](https://rj952.github.io/caribbean-learningos/)

**Reading the matrix.** Two capabilities are rare across the field: misconception-linked distractors (Eedi) and documented spaced-retrieval intervals (Sparx). Both are almost entirely client-side logic plus content. So is the transparent mastery model (Khan). LearningOS can match all three without a server. Dashboards, parent portals and adaptive pathways are where the paid platforms lead, and those need accounts.

---

## 3. Caribbean adaptation opportunities

1. **Nobody aligns to Caribbean curricula.** Twinkl publishes Caribbean membership guides but navigates by US standards ([Twinkl](https://www.twinkl.com/); [St Lucia guide](https://www.twinkl.com/resource/free-saint-lucia-membership-guide-t-1638274211)). CENTURY and Oak serve English curricula ([CENTURY](https://www.century.tech/); [Oak](https://www.thenational.academy/)). LearningOS's verified-objective model is the moat, but only once objectives are actually loaded.
2. **Low-device classrooms.** Eedi's DQR shows that one phone can diagnose a whole class ([Eedi](https://eedi.com/)). This matches Caribbean schools where students lack devices: the diagnosis is collected on paper or by show of cards, and the analysis runs on the teacher's phone.
3. **Guessing and equity.** Eedi's trial found guessing and lower take-up among disadvantaged pupils and their parents ([EEF](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/diagnostic-questions)). Sparx counters guessing with written working ([Sparx](https://sparxmaths.com/parents/)). A Caribbean design should capture reasoning or confidence cheaply and should not rely on parent logins.
4. **Account-free family engagement.** Parent portals (Sparx, Seneca) need accounts. Shareable text and audio summaries suit Caribbean families who communicate by phone messaging. This is an inference, and a pilot should confirm it.
5. **LMS bridge.** Moodle's GIFT format ([Moodle](https://docs.moodle.org/30/en/GIFT_format)) and its offline app ([Moodle](https://docs.moodle.org/en/Moodle_app_offline_features)) let LearningOS-authored items reach ministry Moodle sites without a LearningOS server.
6. **Disruption resilience.** Hurricanes and other closures make "what did we miss and what matters most" a core planning need. The Modified NSC essential objectives (prior scan) give that need an official anchor.
7. **Transparent AI governance.** Aila's public record of moderation categories and appeals ([gov.uk](https://www.gov.uk/algorithmic-transparency-records/oak-national-academy-aila-oaks-ai-lesson-assistant)) is a model LearningOS can adapt as a short, plain-language Caribbean AI transparency note.

---

## 4. Ten original implementations for LearningOS (ranked)

Ranking weighs classroom impact, fit with a static, no-cost app, and reuse of what is already built (the misconception bank, item analysis, the TaRL tool, objectives). "Now" means it can be built entirely client-side with localStorage, a service worker and bundled JSON. "Backend later" names the parts that need a server.

**1. Misconception Fingerprint (paper-first diagnostic).**
- **Now:** Teachers build four-option items where each wrong option is tagged to a misconception from the bank. Students answer on paper or with A–D cards. The teacher types or taps a letter per student, or pastes a column. The app produces a class misconception heatmap and auto-groups students by misconception, with each group linked to the bank's "address" move and a strategy card.
- **Model:** Eedi-style distractors ([review](https://www.educatorstechnology.com/2026/10/eedi-review.html)) and DQR's low-tech workflow ([Eedi](https://eedi.com/)). Analysis is per option, not just right or wrong, which extends existing item analysis.
- **Backend later:** pooled, anonymised misconception rates across schools.

**2. Confidence-weighted responses.**
- **Now:** Each answer also records "sure / unsure". The app separates *confident errors* (entrenched misconceptions, so reteach first) from *unsure errors* (fragile knowledge, so retrieval practice) and *unsure correct answers* (lucky guesses).
- **Why:** this responds directly to the guessing problem in Eedi's EEF trial ([EEF](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/diagnostic-questions)), and costs only one extra column.
- **Backend:** none needed.

**3. Retrieval Rhythm planner.**
- **Now:** When a teacher marks an objective as taught, the app schedules it for retrieval at about 3 and 10 weeks, the intervals Sparx documents ([Sparx](https://support.sparxmaths.com/en/articles/342349-key-concepts-of-a-sparx-maths-homework)). Each week it generates a printable five-question mixed starter drawn from objectives due, using bundled items and misconception distractors.
- **Teacher control:** intervals are editable, and objectives flagged weak in #1 or #2 move earlier.
- **Backend later:** per-student schedules once there are student accounts.

**4. Class Mastery Ledger, plus a Class Pulse dashboard.**
- **Now:** A teacher-held, on-device roster (pseudonyms allowed) with Khan-style, reversible levels per objective ([Khan](https://support.khanacademy.org/hc/en-us/articles/115002552631)). Each level change must cite evidence, such as an assessment, an observation or a TaRL check, and there are no risk scores. One screen combines objectives below threshold, retrieval items due, open interventions and misconception groups. This is CENTURY's dashboard idea ([dashboard](https://knowledge.century.tech/introduction-to-the-teacher-dashboard)) rebuilt without surveillance.
- **Sharing:** export and import an encrypted JSON file to pass a class to a colleague.
- **Backend later:** multi-device sync, and school leadership views with disclosure controls.

**5. Disruption Recovery Planner.**
- **Now:** The teacher enters days lost and the objectives not yet taught. The app ranks catch-up priorities by (a) essential-objective status in the Modified NSC (prior scan), (b) whether it is a prerequisite for later objectives (Curriculum Atlas links), and (c) diagnostic weakness. It outputs a compressed term plan and a home-learning pack per week.
- **Why original:** no reference platform documents a closure-recovery workflow.
- **Backend:** none needed.

**6. Offline AI Output Checker, with a Caribbean localisation linter.**
- **Now:** Before AI output is accepted, rule-based checks run locally:
  - personal-data patterns;
  - readability against the target grade, using the existing Flesch-Kincaid;
  - keyword overlap with the selected objective;
  - a list of non-Caribbean defaults (Fahrenheit, US spellings or holidays, US currency assumptions);
  - sensitive-topic terms.
- **Result:** safe, review or hold, in the spirit of Aila's three moderation categories ([gov.uk](https://www.gov.uk/algorithmic-transparency-records/oak-national-academy-aila-oaks-ai-lesson-assistant)). The teacher can override, and every override is logged locally.
- **Backend later:** an optional hosted moderation model.

**7. Open export: GIFT, with misconception feedback.**
- **Now:** Export any quiz to Moodle GIFT. The feedback on each wrong option carries that misconception's "why" and "next step", so diagnostic teaching travels into ministry LMSs ([GIFT](https://docs.moodle.org/30/en/GIFT_format); [Moodle offline app](https://docs.moodle.org/en/Moodle_app_offline_features)). Add CSV for spreadsheets.
- **Later:** H5P Question Set packaging ([h5p.org](https://h5p.org/)) and LTI or QTI, which already sit on the roadmap.

**8. Multigrade Strand Weaver.**
- **Now:** Choose one strand (for example, measurement) and two or three grades. The app pulls each grade's objectives from the Atlas and produces a single lesson with a shared hook and discussion, plus grade-specific tasks and exit tickets.
- **Why original:** no reference platform documents multigrade planning, yet multigrade schools are common in the region (prior scan cites the MoEY Multigrade Manual).
- **Backend:** none needed.

**9. Talk-at-Home cards.**
- **Now:** Generates a short message per week: what we learned, three questions to ask at home, one common mistake to watch for (drawn from the misconception bank), and a no-cost activity. The card is plain text for phone messaging, printable, and read aloud with the browser's speech synthesis. No parent account is needed.
- **Why:** an alternative to portal-based parent features (Sparx, Seneca), avoiding the low parent uptake seen in the Eedi trial ([EEF](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/diagnostic-questions)).
- **Backend later:** an opt-in parent portal.

**10. Community Pack Exchange.**
- **Now:** Teachers export their objectives, items, misconceptions and lessons as a versioned "pack" file that carries author, source, licence and verified or unverified status. Others import it, and provenance is kept and shown. This applies Oak's openness ([Oak](https://www.thenational.academy/)) in a decentralised way.
- **Backend later:** a moderated registry, ratings, and reviewer sign-off for "verified" status.

**Needs a backend later (summary):** cross-school misconception analytics (#1), per-student adaptive pathways and schedules (#3), multi-device sync and leadership dashboards (#4), hosted moderation (#6), LTI/QTI (#7), parent portal (#9), pack registry (#10). Everything in the "Now" scope works free and offline.

---

## 5. Caveats
- Vendor pages are marketing. "Documented" means claimed, not independently confirmed. Several fetched pages were stored copies, and some were truncated (Twinkl).
- Matrix "N" cells reflect only the public pages fetched. Features may exist behind logins.
- LearningOS cells reflect the repository working copy on 8 Dec 2026. The live site may lag behind it.
- Proprietary methods (CENTURY's adaptation, Eedi's Diagnostic Engine, Sparx's levelling) are not public. None are described beyond what the vendors state.
