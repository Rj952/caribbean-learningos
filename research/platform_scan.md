# Platform Scan: What Leading Teacher Platforms Offer, and What Caribbean LearningOS Should Learn

Prepared for Dr. Rohan Jowallah's Caribbean LearningOS project. Research date: 8 December 2026.
Method: public web pages fetched on that date. Platform claims are paraphrased, and each comes with a source URL. Where a fetched page did not say something (a price, for example), the report says so rather than filling the gap from memory.

---

## 1. Executive summary

LearningOS's architecture is already **more principled** than most commercial tools. It has objective provenance (verified/unverified), item analysis (difficulty, discrimination, alpha), a teacher-approval gate on interventions, explicit AI assistance levels, and ethics scenarios. Most US "AI teacher assistants" offer none of these. What feels "too basic" is the **breadth and depth of built-in content**:

1. **Breadth of tools.** Market leaders present 25–100+ named, single-purpose tools (text leveller, exit ticket, report-card comments, parent newsletter, IEP helper, vocabulary list, question generator). LearningOS presents a handful of large workflows.
2. **Built-in pedagogical content.** Oak/Aila's value comes from a structured lesson model (prior knowledge, keywords, misconceptions, learning cycles, starter/exit quizzes) plus a large open curriculum corpus. LearningOS has the objectives but not the misconceptions, keywords, exemplars, or model answers attached to them.
3. **Local alignment.** Nobody in the market aligns to Caribbean curricula: Jamaica's NSC, the post-Melissa *Modified* NSC "essential objectives", CXC CSEC/CAPE/CPEA syllabuses, or the OECS harmonised curriculum. Teachy explicitly aligns to Brazil and not elsewhere. This is LearningOS's opening.

A static, no-cost app can close most of this gap. It needs (a) bundled JSON content packs (misconceptions, exemplars, strategy cards, vocabulary, passages) and (b) a large catalogue of template-driven tools that work offline, with the optional bring-your-own AI key raising the quality.

---

## 2. Commercial and global AI teacher platforms

### 2.1 MagicSchool AI
- **Offer.** 80+ teacher tools and 50+ student tools. Free plan includes the teacher tools, the Raina chatbot, quizzes and class writing feedback. Plus costs about US$8.33/month billed annually, adding unlimited generations, history and editing. Enterprise pricing is by quote and adds district alignment, SSO/LMS and moderation dashboards. ([pricing](https://magicschool.ai/pricing))
- **Tools teachers value.** Text Leveler, Rubric Generator, IEP and BIP generators, Report Card Comments, Lesson Plan, MCQ Quiz, Text-Dependent Questions, Vocabulary Scaffolder, Worksheet, Text Summarizer/Scaffolder, and newsletter/email templates. ([Educators Technology review](https://www.educatorstechnology.com/2026/02/magicschool-ai-review.html); [product page](https://www.magicschool.ai/magicschool))
- **Curriculum alignment.** The pricing page names no specific standards. "District alignment" and custom tools aligned to school documents are Enterprise features. ([pricing](https://magicschool.ai/pricing))
- **AI safety.** Claims SOC 2, FERPA/COPPA and GDPR compliance, Common Sense privacy certification, "smart alerts" for PII, bias and factual errors, and no training on teacher or student data. ([pricing](https://magicschool.ai/pricing); [product page](https://www.magicschool.ai/magicschool))
- **Gaps.** Reviewers report that the Text Leveler does not always hit the target grade, that the tool-template model can feel restrictive, that the free tier lacks export, and that IEP output needs careful review. ([Educators Technology review](https://www.educatorstechnology.com/2026/02/magicschool-ai-review.html)) Its standards are US-centric, and it is cloud-only.
- **Lesson for LearningOS.** A **named, searchable tool catalogue** is the feature teachers recognise as value. Leveller accuracy is a known weakness, so LearningOS can differentiate by computing a readability score locally to *verify* the levelled output.

### 2.2 Khanmigo for Teachers (Khan Academy)
- **Offer.** Free for teachers, made possible by Microsoft's support. ([Khan blog](https://blog.khanacademy.org/empowering-teachers-with-ai-tools-now-free-forever/)) It has 25+ tools grouped as **Plan / Create / Differentiate / Support / Learn**, with favourites and a saved-documents area. ([Khan support](https://support.khanacademy.org/hc/en-us/articles/14799047733645-What-teacher-tools-are-available-on-Khanmigo))
- **Tool list** ([Khan blog: features](https://blog.khanacademy.org/khanmigo-features/)):
  - **Plan:** Lesson Plan, Discussion Prompts, Recommend Assignments, Exit Ticket, Lesson Hook, Learning Objectives, Class Snapshot.
  - **Create:** Clear Directions, Informational Text, Class Newsletter, MCQ Assessment, Report Card Comments, Letter of Recommendation, Questions Generator, Rubric Generator.
  - **Differentiate:** Leveler, Make it Relevant!, Chunk Text, Text Rewriter, Real World Context Generator.
  - **Support:** SMART Goal Writer, IEP Assistant.
  - **Learn:** Refresh My Knowledge.
- **Curriculum alignment and safety.** The pages fetched did not specify these. Some tools (chat summaries) are limited to partner districts. ([Khan blog: features](https://blog.khanacademy.org/khanmigo-features/))
- **Lesson for LearningOS.** Khanmigo's **five-verb taxonomy** is a clean, teacher-friendly information architecture, and LearningOS could adopt it directly. "Make it Relevant" and "Real World Context" map naturally to **Caribbean contextualisation**. "Refresh My Knowledge" (teacher subject-knowledge refresher) is a cheap, high-value addition.

### 2.3 Oak National Academy and Aila (England)
- **Pedagogical model.** Aila builds a lesson in this sequence: learning outcome, prior knowledge (turned into a starter quiz), keywords, key learning points, **common misconceptions**, then 2–3 **learning cycles** (explanation, check-for-understanding, practice), then an exit quiz with plausible distractors and model answers/success criteria. Teachers edit between stages. Aila is free, its code is open source, and it ran on GPT-4o at the time of writing. ([Oak blog](https://www.thenational.academy/blog/the-pedagogical-thinking-behind-aila-our-ai-lesson-planning-tool))
- **Alignment.** Aila retrieves similar Oak lessons from a vector index and reranks them. The teacher can pick one to anchor the new lesson ("content anchoring"). It searches Oak's quality-assured, national-curriculum-aligned content before the wider web. ([UK algorithmic transparency record](https://www.gov.uk/algorithmic-transparency-records/oak-national-academy-aila-oaks-ai-lesson-assistant); [New America](https://www.newamerica.org/education-policy/edcentral/how-oak-national-academy-is-transforming-classrooms-with-ai-and-oer/))
- **AI safety.** A separate moderation agent classifies each lesson as safe, guidance-required or toxic. Toxic output is blocked with an explanation, and teachers can appeal. The record also lists bias auto-evaluation and prompt-injection protections. Exports include the lesson plan, slides, worksheet, and starter and exit quizzes. ([transparency record](https://www.gov.uk/algorithmic-transparency-records/oak-national-academy-aila-oaks-ai-lesson-assistant))
- **Open data.** The Oak Curriculum API and bulk download expose units, "why this, why now" rationales, prior-knowledge requirements, national-curriculum links, slides, transcripts, worksheets, and starter/exit quizzes. ([Oak API content coverage](https://open-api.thenational.academy/docs/about-oaks-data/content-coverage); [bulk download](https://open-api.thenational.academy/bulk-download))
- **Evidence.** In the EEF randomised trial (86 schools, Years 3–6, autumn 2025), Aila users spent about 2.5 versus 3.3 hours/week on preparation, roughly 49 minutes saved, with no loss of resource quality. Benefits were largest for newer and less-confident teachers. Usage declined over time, and fewer than 1 in 5 said it changed their practice meaningfully. ([EEF](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/aila-teacher-choices-trial))
- **Lesson for LearningOS.** This is the **closest model** to LearningOS's values: provenance, teacher-in-the-loop, and an open curriculum. LearningOS's 12-section planner should adopt Oak's **misconceptions, keywords, prior-knowledge starter quiz and learning-cycle** structure, and should anchor plans to a bundled library of exemplar lessons. The EEF result also argues for targeting **early-career and out-of-field teachers**.

### 2.4 Brisk Teaching
- **Offer.** A Chrome/Edge extension that works *inside* Google Docs, web pages and YouTube. The free plan covers core tools. Premium and "Intelligence" district tiers are priced by quote and add standards-aligned output, curriculum-grounded content and scope-and-sequence pacing. ([Brisk plans](https://briskteaching.com/plans))
- **Valued features.** Feedback modes (glow-and-grow, next steps, rubric-criteria) with batch feedback and feedback insights. ([plans](https://briskteaching.com/plans)) **Change Reading Level** detects a text's current grade level, rewrites it for grades 1–12, and translates into 58+ languages. ([Brisk reading-level page](https://www.briskteaching.com/reading-level-conversion))
- **Gaps.** Standards and curriculum grounding sit behind paid district tiers. It depends on a browser extension and the cloud.
- **Lesson for LearningOS.** "**Detect level, then re-level**" is a strong pattern that a static app can do partly offline, by computing a readability estimate in JS. Feedback structured as **glow / grow / next step against rubric criteria** can link directly to LearningOS's existing rubrics.

### 2.5 Diffit
- **Offer.** Generates differentiated activities, station rotations, sub plans and intervention materials from a request or existing content. Teachers can set MTSS tier, challenge level, language, scaffolds and standards, then export to Google, Microsoft or print. ([Diffit home](https://web.diffit.me/)) The free tier keeps 90 days of history. School plans are flat-rate by enrolment and add standards/DOK alignment, graphic-organiser templates and admin dashboards. ([Diffit pricing](https://web.diffit.me/pricing))
- **Lesson for LearningOS.** Two ideas carry over: **MTSS tier plus DOK level as explicit generation parameters**, and a **library of print-ready graphic organisers**. Both map onto LearningOS's differentiation tiers.

### 2.6 Eduaide.AI
- **Offer.** 100+ resource types, including lesson plans, worksheets, escape rooms, role-plays, vocabulary lists, problem sets and report-card comments. Also a feedback bot (built-in or custom rubrics), six assessment question types at varied difficulty, and 15+ languages. Free plan: 15 generations/month. Pro: US$5.99/month. ([TechLearning how-to](https://www.techlearning.com/how-to/eduaideai-how-to-use-it-to-teach))
- **Lesson for LearningOS.** Breadth of **activity formats** (escape room, role-play, gallery walk, jigsaw) is a cheap way to make output feel rich. These can be templates.

### 2.7 SchoolAI
- **Offer.** Student-facing AI "Spaces" with teacher **Mission Control**: live session insights, smart grouping, always-on safety alerts to the teacher, chat drill-down, and 200,000+ premade Spaces. The free trial allows 5 Space launches a year. Pro and Scale are priced by quote and add custom standards upload, audit logs and LLM audit traces. ([SchoolAI pricing](https://schoolai.com/pricing))
- **Lesson for LearningOS.** Teacher **visibility and audit trails** are what make student-facing AI acceptable. LearningOS's Learning Coach (levels 0–5) should keep a **local transcript and log** the teacher can review, which suits a static app with localStorage.

### 2.8 Curipod
- **Offer.** AI-generated interactive slide lessons with polls, word clouds, drawings and open responses. Students join by code. Free plan: 5 lessons. Premium: about US$7.50/month. School licences start around US$2,000/year. ([TechLearning](https://www.techlearning.com/how-to/what-is-curipod-and-how-can-it-be-used-for-teaching-tips-and-tricks))
- **Lesson for LearningOS.** Teachers value **classroom-ready engagement routines** (think-pair-share prompts, polls, word-wall). A static app cannot run live polls without a server, but it can generate **printable or projectable slide-style lesson runs** with built-in engagement prompts.

### 2.9 TeacherMatic (UK, Jisc partnership)
- **Offer.** A generator-based tool with General and Language Teaching editions. Free: 5 generations/day after the first week. Professional: £6.99/month. Organisational licences are available. Exports to PDF, DOCX and Google Docs. ([TeacherMatic pricing](https://teachermatic.com/pricing)) It is partnered with Jisc to expand access across UK education. ([TeacherMatic/Jisc](https://teachermatic.com/2025/07/08/teachermatic-and-jisc-announce-strategic-partnership-to-expand-ai-access-in-uk-education/))
- **Lesson for LearningOS.** Further-education and vocational teachers are an under-served audience. **TVET/CVQ** contexts matter in the Caribbean too.

### 2.10 Twee (language teaching)
- **Offer.** 40+ tools leveled by **CEFR A1–C2**: texts with your own vocabulary, dialogues, vocabulary lists, matching and gap-fill, discussion questions, and more. ([Twee](https://twee.com/)) An **Audio & Video Question Creator** takes YouTube/Vimeo links or audio files, transcribes them, and writes open, MCQ and true/false/not-given questions. ([Twee A/V tool](https://twee.com/tools/audio-video-questions)) Trial: 5 runs. Basic: US$6.50/month. Pro: US$10.50/month. ([Twee price](https://twee.com/price))
- **Lesson for LearningOS.** In Caribbean contexts, **Creole/Patwa-to-Standard-English bridging**, plus Spanish/French as foreign languages, needs a levelled-language toolset like this. Video-to-quiz needs an AI key and a transcript; a static app can accept a **pasted transcript** instead.

### 2.11 Teachy (Brazil; Global South "Education Copilot" peer)
- **Offer.** 60+ tools for lesson plans, tests, slides, activities and grading. Plans are matched against a curated list of Brazil-centred competencies, and the platform explicitly does *not* align to US or English standards. Basic is free with daily credits. Premium pricing varies by country. Schools get a shared library and a family bulletin board. ([Pillitteri guide](https://pasqualepillitteri.it/en/news/28554/teachy-ai-for-teachers-guide))
- **Lesson for LearningOS.** This is the closest Global South analogue. **National-curriculum competency matching is the moat**, and country-varied pricing shows affordability matters. LearningOS can go further by being free and offline.

### 2.12 Google: Gemini for Education, Gemini in Classroom, NotebookLM
- **Offer.** Gemini in Classroom is free for all Google Workspace for Education editions, with 30+ tools. ([Google ISTE 2025](https://blog.google/outreach-initiatives/education/gemini-iste-2025/)) Teachers can draft lesson plans from grade and topic, draft quizzes from objectives (exported to Forms), generate hooks, suggest videos and create rubrics. **Standards tagging** of coursework (e.g. NGSS, ISTE) with analytics and standards-specific rubrics was announced. ([Google Classroom AI](https://blog.google/outreach-initiatives/education/classroom-ai-features)) NotebookLM offers Audio and Video Overviews, plus notebooks grounded in teacher-uploaded materials that can be assigned to students. ([Google ISTE 2025](https://blog.google/outreach-initiatives/education/gemini-iste-2025/))
- **AI safety.** No training on education chat data, stricter policies for under-18s, a Search double-check, admin controls and a Common Sense privacy seal. ([Google ISTE 2025](https://blog.google/outreach-initiatives/education/gemini-iste-2025/))
- **Lesson for LearningOS.** "**Grounded only in teacher-supplied sources**" is the safety pattern to copy. When a key is used, prompts should include only the bundled objective, exemplars and teacher text, plus an instruction not to add outside facts. Standards tagging of every artefact also matters, and LearningOS already has objective IDs.

### 2.13 Microsoft: Learning Zone and Teach in Microsoft 365 Copilot
- **Learning Zone.** Free with M365 Education A1/A3/A5. It generates interactive lessons from a description or teacher files (outline first, then generate), with adaptive exercises and analytics on the hardest items. Ready-made lessons come from trusted partners. Generation is limited on non-Copilot+ PCs. ([Microsoft support](https://support.microsoft.com/en-us/education/getting-started-with-microsoft-learning-zone))
- **Teach module.** Lesson plans, rubrics and quizzes grounded in standards, plus flashcards. "Modify content" can align to standards, differentiate, **adjust reading level** and add examples. No paid Copilot licence is needed. ([Microsoft support: Teach](https://support.microsoft.com/en-us/education/teach-in-the-microsoft-365-copilot-app))
- **Lesson for LearningOS.** Two patterns carry over: **outline first, then generate**, and **hardest-item analytics**. LearningOS already has item analysis and should surface "hardest items, likely misconception" prominently.

---

## 3. Caribbean and Global South platforms

### 3.1 Jamaica (MoEY)
- **LearningHub.** A digital platform run in partnership with MoEY. It offers a digital library, live classes, independent activities, educator resources and textbooks/workbooks. Access was complimentary for Grade 4 students in 2024. ([MoEY Bulletin 46/2024](https://pep.moey.gov.jm/wp-content/uploads/2024/03/GENERAL-BULLETIN-46-2024-COMPLIMENTARY-ACCESS-TO-LEARNINGHUB-FOR-GRADE-4-STUDENTS.pdf))
- **Learning Passport Jamaica (UNICEF + MoEY).** Works online and offline and is aligned to the national curriculum, focused on Grades 1–3 literacy and numeracy. It includes read-alongs, video stories, interactive worksheets, games and songs. Teachers get lesson plans, quizzes and assessments, and parents get guidance. ([UNICEF LAC](https://www.unicef.org/lac/en/learning-passport-jamaica))
- **Modified National Standards Curriculum (Nov 2025).** After Hurricane Melissa, MoEY identified **essential objectives** for Grades 1–9, issued in three documents (Grades 1–3, 4–6 and 7–9). Schools must use these for 2025–26, and national assessments are aligned to them. They were distributed as appended PDFs and print copies, with no digital tool mentioned. ([MoEY Bulletin 141/2025](https://pep.moey.gov.jm/wp-content/uploads/2026/01/GENERAL-BULLETIN-141-2025-THE-USE-OF-MODIFIED-NATIONAL-STANDARDS-CURRICULUM-FOR-THE-2025-2026-ACADEMIC-YEAR-GRADES-1-–-9.pdf))
- **NSC source documents** are published as PDFs, for example the Grade 1 and Grade 2 documents. ([NSC Grade 1 PDF](https://moey.gov.jm/wp-content/uploads/2020/08/MOE-NSC-GRADE-1-Int.-Studies-Language-Math-FINAL.pdf)) MoEY also publishes a **Multigrade Manual**. ([Multigrade Manual](https://pep.moey.gov.jm/wp-content/uploads/2024/08/Multigrade-Manual-Sept2020-3.pdf))
- **Gap and opportunity.** No tool lets a Jamaican teacher **browse the Modified NSC essential objectives** and plan against them. This is a high-relevance, time-sensitive content pack for LearningOS. Each objective should be marked verified only where it is transcribed from the bulletin PDFs. Multigrade classrooms are also under-served by every commercial tool.

### 3.2 CXC (Caribbean Examinations Council)
- **CXC Learning Hub.** A single web entry point to teaching, learning and assessment resources across CPEA, CCSLC, CSEC, CVQ and CAPE. ([CXC support FAQ](https://cxcsupport.freshdesk.com/support/solutions/articles/6000205250-what-is-the-cxc-learning-hub-))
- **Downloads.** Syllabuses and subject guides for CAPE, CSEC and CCSLC, **subject reports**, FAQs on AI use in assessments, and the **SBA AI Disclosure Form**. ([CXC downloads](https://www.cxc.org/download-materials))
- **E-testing.** The January 2026 CSEC sitting ran over 10,000 candidates on digital and hybrid systems. CXC aims for fully on-screen exams within 3–5 years. The article also notes new literacy and numeracy standards for the first three years of secondary school and revised CPEA targets. ([Guyana Chronicle](https://guyanachronicle.com/2026/01/08/cxc-moves-toward-full-digital-exams/))
- **AI policy.** AI detectors are "one input, not the verdict." Brainstorming and concept explanation are permitted. Any AI use needs citation, a disclosure form and an originality report. Substantially AI-generated work counts as an irregularity. Teachers remain central to moderation. ([Jamaica Observer, May 2026](https://www.jamaicaobserver.com/2026/05/11/cxc-reaffirms-stance-responsible-use-ai-school-based-assessments/))
- **Opportunity.** LearningOS can add (a) **CSEC/CAPE syllabus objectives** as an objective pack (from the public syllabuses, with provenance), (b) **SBA support aligned with CXC's AI rules**, such as an AI-use disclosure helper, a drafts/process log and a teacher conversation guide, and (c) **"examiner says" misconception cards** paraphrased from CXC subject reports, which are the Caribbean's richest public misconception source.

### 3.3 Trinidad and Tobago MoE
- **School Learning Management System.** Supports livestreamed classes, a teacher-contributed content repository across ECCE, primary and secondary levels, self-paced learning, and MoE email with Office accounts. The 2022 document described it as being implemented. ([MoE SLMS PDF](https://storage.moe.gov.tt/corporate/2022/09/School-Learning-Management-System.pdf)) A Moodle-style course site exists at [learn.moe.gov.tt](https://learn.moe.gov.tt/course/view.php?id=17003).
- **Lesson.** Caribbean ministry systems are **repositories plus delivery**, not planning intelligence. LearningOS is complementary and should **export to formats these LMSs accept**, such as DOCX/HTML and, ideally, a Moodle-importable quiz format like GIFT or Moodle XML.

### 3.4 OECS
- **OECS Digital Learning Ecosystem (2026).** Six systems: Learning Hub (teaching resources and collaboration), Learn Board (teacher PD with AI-supported pathways and credentials), an **Offline Learning Hub with AI tools that work without internet**, a Content Creator, Insights analytics and a Statistical Digest. It covers nine member states and was reportedly built in-house for about US$67,000 on open-source technology. ([Jamaica Observer, Mar 2026](https://www.jamaicaobserver.com/2026/03/22/oecs-pilots-ai-powered-learning-ecosystem-cbean/))
- Training on the **digital OECS Harmonised Primary Curriculum** has been delivered, for example in the BVI. ([Gov.vg](https://www.gov.vg/news/educators-virgin-islands-complete-training-digital-oecs-harmonised-primary-curriculum))
- **Lesson.** Offline AI and open source are now the regional norm, so LearningOS's offline, static design is well positioned. An **OECS Harmonised Curriculum objective pack** would extend its reach to nine states.

### 3.5 India: DIKSHA
- **Offer.** **Energised textbooks**: QR codes printed in textbooks open linked digital lessons. Also teacher PD (NISHTHA), question banks, quizzes, content authoring and a chatbot. It supports 36 languages, is built on the open-source **Sunbird** stack (MIT-licensed), and uses CC licences for content. ([DIKSHA about](https://diksha.gov.in/about-us/); [QR help](https://diksha.gov.in/help/energised-textbooks/consumption/access-qr-code.html))
- **Lesson for LearningOS.** **QR codes on printed outputs** (worksheets, lesson plans) can link back to the LearningOS objective page. This is static-friendly and bridges paper classrooms and devices.

### 3.6 Kenya: KICD Elimika and Kenya Education Cloud
- **Elimika** is KICD's teacher-development portal, with CBC orientation, ICT-integration and inclusive-education courses. It has been **zero-rated** on Airtel since October 2025. Learners use the separate Kenya Education Cloud. ([Tech-ish](https://tech-ish.com/2025/10/06/airtel-kenya-kicd-education-elimika/); [KEC LMS](https://lms.kec.ac.ke/))
- **Lesson.** Pair the tool with **short teacher PD micro-modules** tied to curriculum reform. Data cost is a real barrier, so a small download size and offline caching matter.

### 3.7 South Africa: Siyavula and DBE
- **Siyavula.** Curriculum-aligned maths and physical science, with a question bank, step-by-step solutions and adaptive **Mastery Practice**. Teacher reports cover questions, mastery, assessments and school activity. Free for verified teachers, with paid tiers per teacher per subject. ([Siyavula pricing](https://www.siyavula.com/pricing)) Open textbooks have long been distributed through OER Africa. ([OER Africa](https://oerafrica.org/content/siyavula-open-textbooks))
- **DBECloud.** A standardised content-development, assessment and collaboration platform. DBE stresses CAPS-aligned digital content and CAPS-aligned AI adoption. ([DBE news](https://www.education.gov.za/ArchivedDocuments/ArchivedArticles/DBECloudeLearning.aspx))
- **Lesson.** **Worked solutions** and **mastery-by-objective** reporting are valued. LearningOS already computes mastery by objective and should add worked-example banks.

### 3.8 Teaching at the Right Level (TaRL: Pratham / J-PAL)
- **Approach.** A simple oral assessment, then regrouping children **by learning level, not grade**. Low-cost activities run in whole-group, small-group and individual formats, with frequent re-assessment and a focus on foundational reading and maths. Six RCTs found large effects. Training or materials alone did not work. Success depended on clear goals, data use and mentoring. ([J-PAL](https://www.povertyactionlab.org/tarl)) It has been implemented in 20 countries. ([TaRL Africa](https://www.teachingattherightlevel.org/)) A UNICEF Nigeria how-to guide is available. ([UNICEF Nigeria TaRL guide](https://unicef.org/nigeria/media/7771/file/UNICEF%20Nigeria%20How-to-Guide:%20Teaching%20at%20the%20Right%20Level%20(TaRL).pdf))
- **Lesson for LearningOS.** Add a **TaRL-style foundational literacy and numeracy level check** (letter, word, paragraph, story; number recognition and operations), **auto-grouping by level**, and level-specific activity cards. This fits the Caribbean's post-hurricane and post-COVID learning-loss context and multigrade schools, and it needs no AI.

### 3.9 UNESCO
- **Global Education Coalition.** A multi-stakeholder SDG 4 platform of roughly 200+ partners, with flagships on teachers, connectivity and gender. Its **Global Teacher Campus** reports 39 courses. ([UNESCO GEC](https://www.unesco.org/en/global-education-coalition))
- **AI Competency Framework for Teachers.** 15 competencies across five dimensions (human-centred mindset, ethics of AI, AI foundations and applications, AI pedagogy, AI for professional learning), at three levels: Acquire, Deepen, Create. ([INEE listing](https://inee.org/es/node/13027707))
- **Lesson.** Map JudgementLab and the Learning Coach levels to the **UNESCO teacher AI competencies**. This gives LearningOS's ethics content an internationally recognised spine and enables a self-assessment and micro-credential path.

---

## 4. Cross-platform patterns (what "not basic" looks like)

| Pattern | Who shows it | LearningOS status |
|---|---|---|
| Large named tool catalogue (25–100+) grouped by verb | MagicSchool, Khanmigo, Eduaide, Teachy, Gemini | Few large workflows |
| Lesson model with prior knowledge, keywords, misconceptions, learning cycles, starter/exit quiz | Oak/Aila | 12 sections, no misconception or keyword data |
| Detect then re-level text; translation | Brisk, MagicSchool, Microsoft Teach | Missing |
| Vocabulary lists with definitions and examples | Gemini in Classroom, Twee, MagicSchool | Missing |
| Questions from text, video or transcript | Khanmigo, Twee, MagicSchool | Partial (item frames) |
| Report-card comments, newsletters, parent letters | Khanmigo, MagicSchool, Eduaide | Missing |
| IEP / SMART goal helper | Khanmigo, MagicSchool | Intervention workflow (could extend) |
| Feedback against rubric criteria (glow/grow/next step) | Brisk, Eduaide | Rubric exists, no feedback writer |
| Standards tagging and browsing | Gemini, Diffit, Microsoft Teach, Teachy | Objective library exists, but browsing is thin and there are no Caribbean packs |
| Grounding in trusted content (RAG / anchoring) | Oak/Aila, NotebookLM, Learning Zone | Template engine, so grounding is possible with bundled packs |
| Teacher visibility and safety logs | SchoolAI, MagicSchool | Teacher approval exists, no log |
| Offline, low-data | Learning Passport, OECS Offline Hub, DIKSHA | Strength |
| Level-based grouping (foundational) | TaRL | Missing |
| AI-use disclosure for assessment | CXC | Missing |

---

## 5. Prioritised 15 upgrades (static, no-server, no-cost)

Effort: **S** is under about 2 days, **M** is about 3–7 days, **L** is 1–3 weeks plus content curation.
Every tool should work offline through templates and bundled data, with the optional bring-your-own AI key improving the prose. AI prompts should be grounded only in the bundled objective, exemplars and teacher-pasted text, following the NotebookLM/Aila grounding pattern.

1. **Caribbean curriculum packs with a standards browser** (L). Add Jamaica's **Modified NSC essential objectives (Grades 1–9, 2025–26)**, plus CSEC/CAPE syllabus objectives, CPEA, and the OECS Harmonised Primary Curriculum. Include a browse-by-country/grade/subject/strand tree, search, and "plan from this objective". Each objective carries its source PDF and page, with verified/unverified status. *Why:* Teachy shows national-curriculum matching is the moat ([Teachy guide](https://pasqualepillitteri.it/en/news/28554/teachy-ai-for-teachers-guide)), Gemini and Microsoft are adding standards tagging ([Google](https://blog.google/outreach-initiatives/education/classroom-ai-features)), and MoEY's essential objectives exist only as PDFs ([Bulletin 141](https://pep.moey.gov.jm/wp-content/uploads/2026/01/GENERAL-BULLETIN-141-2025-THE-USE-OF-MODIFIED-NATIONAL-STANDARDS-CURRICULUM-FOR-THE-2025-2026-ACADEMIC-YEAR-GRADES-1-–-9.pdf)).

2. **Tool catalogue: "Plan / Create / Differentiate / Assess / Support / Communicate", 30+ named tools** (M for the shell, then S per tool). Add a searchable gallery with favourites. Each tool is a form, a template, optional AI, and DOCX/print/copy output. *Why:* Khanmigo's verb taxonomy ([Khan](https://blog.khanacademy.org/khanmigo-features/)) and MagicSchool's 80+ tools ([MagicSchool](https://magicschool.ai/pricing)) are what teachers recognise as "rich".

3. **Misconception and keyword bank attached to objectives** (L for content, S for UI). Give each objective common misconceptions, a teacher "how to address" move, diagnostic MCQ distractors, and key vocabulary. Feed these into the planner, the item frames and the item-analysis interpretation ("distractor B chosen by 40%, which indicates misconception X"). *Why:* Oak/Aila's lesson model centres on misconceptions and keywords ([Oak](https://www.thenational.academy/blog/the-pedagogical-thinking-behind-aila-our-ai-lesson-planning-tool)). CXC subject reports are a Caribbean source ([CXC downloads](https://www.cxc.org/download-materials)).

4. **Restructure the lesson planner around learning cycles** (M). Use this sequence: outcome, prior-knowledge starter quiz, keywords, misconceptions, 2–3 cycles (explain, check, practise), then exit quiz, with pause-and-edit between stages. Add "anchor to an exemplar lesson". *Why:* Aila's structure and anchoring saved about 49 minutes a week with no quality loss in an RCT ([EEF](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/aila-teacher-choices-trial); [transparency record](https://www.gov.uk/algorithmic-transparency-records/oak-national-academy-aila-oaks-ai-lesson-assistant)).

5. **Text leveller with built-in readability check** (M). A local JS readability estimate (Flesch-Kincaid, sentence and word length, rare-word share) shows the *current* level. The template path chunks text and adds a glossary and sentence frames. The AI path rewrites to the target level, and the app **re-scores the output and warns if it misses the target**. *Why:* Brisk detects then re-levels ([Brisk](https://www.briskteaching.com/reading-level-conversion)), and MagicSchool's leveller is criticised for missing targets ([review](https://www.educatorstechnology.com/2026/02/magicschool-ai-review.html)).

6. **Bundled Caribbean reading-passage library with question sets** (L). Provide 40–80 short, original, levelled passages on Caribbean themes (history, hurricanes and climate, cricket, Anansi, foods, CARICOM, ecology), each with literal, inferential and evaluative questions, vocabulary and answer keys. This also populates the empty Caribbean Library. *Why:* Learning Passport Jamaica centres read-alongs and stories ([UNICEF](https://www.unicef.org/lac/en/learning-passport-jamaica)). Diffit and Khanmigo's Informational Text are core value ([Diffit](https://web.diffit.me/); [Khan](https://blog.khanacademy.org/khanmigo-features/)), and no platform has Caribbean texts.

7. **Question generator from pasted text or transcript** (M). Teachers paste a passage or a video transcript and get MCQ, true/false/not-given, short-answer and Bloom/DOK-tagged questions. Template mode does cloze and vocabulary questions; AI mode does inferential ones. Output feeds the assessment bank, so item analysis works. *Why:* Twee's A/V question creator ([Twee](https://twee.com/tools/audio-video-questions)) and Khanmigo's Questions Generator ([Khan](https://blog.khanacademy.org/khanmigo-features/)).

8. **Vocabulary list builder** (S). Pull candidate Tier 2/3 words from a text or objective, then add student-friendly definition, example sentence, Caribbean-context sentence, morphology and a **Creole/Standard English bridge note**. Export as word wall cards or a Frayer model. *Why:* Gemini lists vocabulary-with-examples as a headline tool ([Google](https://blog.google/outreach-initiatives/education/gemini-iste-2025/)), and Twee and MagicSchool offer vocabulary scaffolders ([Twee](https://twee.com/); [review](https://www.educatorstechnology.com/2026/02/magicschool-ai-review.html)).

9. **TaRL-style foundational level check and auto-grouping** (M). An oral reading level check (beginner, letter, word, paragraph, story) and a number check, with quick entry per child. The app auto-groups children by level, recommends activity cards per level, and supports re-checks every few weeks, which suits multigrade classes. *Why:* TaRL's large RCT effects ([J-PAL](https://www.povertyactionlab.org/tarl)), plus MoEY's multigrade guidance ([Multigrade Manual](https://pep.moey.gov.jm/wp-content/uploads/2024/08/Multigrade-Manual-Sept2020-3.pdf)) and post-Melissa recovery.

10. **Research-backed strategy cards library** (M). Provide 40–60 cards (retrieval practice, worked examples, think-aloud, reciprocal teaching, think-pair-share, graphic organisers, TaRL group activities, and so on), each with what, when, steps, a Caribbean example, evidence strength and source. The planner and intervention workflow should *suggest* cards from the objective type and the item-analysis pattern. *Why:* Oak codifies pedagogy in its prompt ([Oak](https://www.thenational.academy/blog/the-pedagogical-thinking-behind-aila-our-ai-lesson-planning-tool)), Eduaide/Curipod's breadth of activity formats ([Eduaide](https://www.techlearning.com/how-to/eduaideai-how-to-use-it-to-teach); [Curipod](https://www.techlearning.com/how-to/what-is-curipod-and-how-can-it-be-used-for-teaching-tips-and-tricks)), and TaRL's activity model ([J-PAL](https://www.povertyactionlab.org/tarl)).

11. **Exemplars: model answers at each rubric level, plus worked examples** (L). For key objectives and SBA-type tasks, provide annotated exemplar responses at the beginning, developing, proficient and excellent levels, and step-by-step worked solutions for maths. Use them for rubric calibration and student self-assessment. *Why:* Aila outputs model answers and success criteria ([Oak](https://www.thenational.academy/blog/the-pedagogical-thinking-behind-aila-our-ai-lesson-planning-tool)), and Siyavula is valued for step-by-step solutions ([Siyavula](https://www.siyavula.com/pricing)).

12. **Feedback and report-comment writer linked to rubrics** (S–M). Select rubric levels per criterion to produce glow, grow and next-step feedback, then report-card comments in a chosen tone and length. A comment bank works offline, and AI polishes when a key is present. Add a bulk mode from the gradebook or item-analysis data. *Why:* Brisk's rubric-criteria and batch feedback ([Brisk](https://briskteaching.com/plans)), Khanmigo and MagicSchool's report-card comments ([Khan](https://blog.khanacademy.org/khanmigo-features/)).

13. **Family communication pack: parent letter, newsletter, home-learning activity** (S). Templates with a reading-level check and optional translation (Spanish/French for regional families), and tips for supporting learning at home tied to the week's objectives. *Why:* Khanmigo Class Newsletter ([Khan](https://blog.khanacademy.org/khanmigo-features/)), Teachy's family bulletin ([Teachy](https://pasqualepillitteri.it/en/news/28554/teachy-ai-for-teachers-guide)), and Learning Passport's parent guidance ([UNICEF](https://www.unicef.org/lac/en/learning-passport-jamaica)).

14. **CXC-aligned AI-use and SBA integrity kit, plus UNESCO competency mapping for JudgementLab** (S–M). Includes an AI-use disclosure helper that mirrors CXC's required disclosure and citation, a student process/drafts log, a teacher "honest conversation" script, and permitted-versus-not-permitted examples. Expand JudgementLab from 4 to 12–15 scenarios, each mapped to a UNESCO AI CFT competency and level, with a self-assessment profile. *Why:* CXC's 2026 AI rules ([Observer](https://www.jamaicaobserver.com/2026/05/11/cxc-reaffirms-stance-responsible-use-ai-school-based-assessments/); [CXC downloads](https://www.cxc.org/download-materials)) and UNESCO's framework ([INEE](https://inee.org/es/node/13027707)).

15. **Exports, QR links and local audit log** (M). Exports to DOCX/print, **Moodle GIFT/XML** for quizzes (T&T and OECS LMSs), and Google Forms-friendly CSV. **QR codes** on printed worksheets link back to the objective page or answer key (the DIKSHA energised-textbook pattern). A **local activity and AI log** records each generation: prompt summary, sources used, whether the teacher edited or approved it, and AI on or off. *Why:* DIKSHA QR ([DIKSHA](https://diksha.gov.in/help/energised-textbooks/consumption/access-qr-code.html)), SchoolAI audit and visibility ([SchoolAI](https://schoolai.com/pricing)), the T&T SLMS ([MoE](https://storage.moe.gov.tt/corporate/2022/09/School-Learning-Management-System.pdf)), and Oak's teacher-in-the-loop design ([transparency record](https://www.gov.uk/algorithmic-transparency-records/oak-national-academy-aila-oaks-ai-lesson-assistant)).

**Honourable mentions** (outside the 15): exit-ticket generator (an S-sized addition to #2/#7); lesson hook and "Make it Caribbean" relevance tool; "Refresh my subject knowledge" explainers for out-of-field teachers; IEP and SMART-goal helper extending the intervention workflow; escape room and role-play activity templates; CEFR-levelled Spanish/French tools; and outline-first slide-run export.

---

## 6. Suggested sequencing

- **Sprint 1 (quick wins, S):** tool catalogue shell (#2) with the vocabulary builder (#8), exit ticket, feedback and report-comments (#12), family pack (#13) and the CXC AI-use kit (#14).
- **Sprint 2 (M):** text leveller with readability check (#5), question generator (#7), planner restructure (#4), TaRL check (#9), exports, QR codes and log (#15).
- **Sprint 3 (L, content-heavy):** Modified NSC and CXC packs (#1), misconception bank (#3), passage library (#6), strategy cards (#10), exemplars (#11). These are the upgrades that most directly fix "too basic". Use AI to draft and **human review to verify**, and keep LearningOS's verified/unverified provenance flags.

## 7. Caveats
- Prices and features change often. Figures are as shown on the cited pages on 8 Dec 2026, and some pages are stored copies.
- Several fetched pages did not state licences, prices or country availability. Where so, this report says so.
- Bundled curriculum content should be transcribed from official MoEY, CXC and OECS documents and checked against them. Ministry documents may carry copyright: paraphrase objectives and cite the source, or seek permission, before redistributing full text.
