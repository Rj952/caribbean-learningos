/* =====================================================================
   AI Literacy, Pedagogy & Leadership — course content
   Created by Dr. Rohan Jowallah, Ed.D., FHEA. All rights reserved.
   Edit this file to change course text. Each week is one "port" on the
   voyage chart. Add a YouTube video ID to `video.youtube` when ready.
   ===================================================================== */

window.COURSE = {
  title: "AI Literacy, Pedagogy & Leadership",
  strap: "An eight-week voyage from first prompt to leading AI in your institution",
  author: "Dr. Rohan Jowallah, Ed.D., FHEA",
  consultantEmail: "rohanjowallah@gmail.com",
  /* SHA-256 of "alpl:" + code. Code n is given at check-in n and opens week n+1
     (code 8 opens the completion record). Regenerate with scripts/make_codes.py */
  checkpointHashes: {
    1: "a0c6dfcb5ab868dbefc029bd588f8ef01ebf441956cb6379e920fc021e8fd244",
    2: "c61559ade68daa6008983b23611924c12811a273b101937444de78313e13a277",
    3: "0566fb127b3fec9c07cb610cc879f8de80bdc3397badd940e0f403e1d7cc63b6",
    4: "e4a720c4265f3b5c0b21a7599fcdc065b5fd8082d64fd6a00e061c24baaed1ed",
    5: "a7ba4ae0ab9284d837262a0e732e562e066406defe7dcd8eaaa2b3e598bd0a54",
    6: "9103b8e4e0ac1787af7f26121e36cc710dc157cf976d543bda798ef28dac6455",
    7: "d61c34ec332589f5987e451eaf7b9615ae6579bb11d648dfe94a614ec102d92a",
    8: "6c92ea6621d39a5aab29c9f194ebc584ab82fe8dd7ce6c04d6929790df7d7be0"
  },

  frameworks: [
    { key: "CRAFT", name: "Context · Role · Action · Format · Threshold", q: "How do I ask AI for what I actually need?", when: "Before you prompt", owner: "Dr. Jowallah" },
    { key: "ACRE", name: "Accuracy · Completeness · Relevance · Equity", q: "Is this output good enough for my students?", when: "After AI responds", owner: "Dr. Jowallah" },
    { key: "CARE", name: "Consider · Analyse · Reflect · Evaluate", q: "Should I use AI here at all — and how responsibly?", when: "Before you adopt a practice", owner: "Dr. Jowallah" },
    { key: "SAMR", name: "Substitution · Augmentation · Modification · Redefinition", q: "How deeply is AI changing the learning?", when: "When you design", owner: "Ruben Puentedura" }
  ],

  domains: [
    { name: "Functional", text: "Using AI tools well, and choosing the right one." },
    { name: "Ethical", text: "Seeing bias, privacy, integrity, equity, environmental and labour issues — and acting on them." },
    { name: "Rhetorical", text: "Reading AI output as persuasive text, and knowing how prompts and audiences shape it." },
    { name: "Pedagogical", text: "Designing learning, assessment and students' own AI literacy with AI in mind." }
  ],

  weeks: [
    /* ------------------------------------------------------------- 1 */
    {
      n: 1, module: "Module 1 · AI Foundations for Educators",
      title: "What AI is — and what it is not",
      port: "Port of First Light",
      hook: "Before you can teach with AI, you need a working picture of how it thinks — and where it bluffs.",
      tags: ["general", "literacy"],
      video: { youtube: "", title: "Welcome aboard: how a language model really works" },
      objectives: [
        "Distinguish AI, machine learning and generative AI.",
        "Explain in your own words how a large language model produces text.",
        "Name three things generative AI does well and three it does badly.",
        "Record your baseline AI confidence."
      ],
      learn: [
        { h: "Prediction, not lookup", p: "A large language model learns which pieces of text tend to follow which, in which contexts. When you prompt it, it writes one small piece at a time, each time choosing a likely next piece. Unless it is connected to search or to documents you supply, it is not checking a source. That is why it can invent a reference that looks perfectly real." },
        { h: "It inherits its training data", p: "Text on the internet over-represents some languages, countries and viewpoints. Models carry those imbalances — including a lean towards US and English-language contexts — into classrooms in the Caribbean, Africa, Asia and Latin America." },
        { h: "It is exquisitely sensitive to the prompt", p: "Ask the same question two ways and you can get two very different answers. Week 2 turns that sensitivity into a professional skill." },
        { h: "AI literacy is more than tool skill", p: "This course works across four domains of AI literacy — functional, ethical, rhetorical and pedagogical — and treats your confidence and self-reflection as part of competence. That is why you will rate your confidence in Weeks 1, 4 and 8." },
        { h: "Choosing a tool", p: "Test any tool on three fronts. Function: what can it do, how reliably, at what cost to students? Ethics: who holds your data, does it train on your inputs, does it work with a screen reader? Pedagogy: which learning outcome does it serve, and what would students lose by using it?" }
      ],
      vocab: [
        ["Prompt", "The instruction or question you give the AI"],
        ["Hallucination", "A confident but false output, such as an invented fact or citation"],
        ["Training data", "The text or images a model learned from"],
        ["Context window", "How much text the model can consider at once"],
        ["Multimodal", "Works with more than one kind of input or output"],
        ["Grounding", "Connecting the AI to trusted sources, such as your own documents"]
      ],
      tools: ["sorter", "confidence"],
      task: "Tool exploration: ask your approved AI tool to explain a core concept from your course to a first-year student, then to a graduate student. Ask it for three peer-reviewed sources and check each one in your library. Ask about something that happened locally last month. Log what you find.",
      discuss: "Share one thing that impressed you, one thing that concerned you, and how many of the three sources were real.",
      reflect: "Before this week, what did you believe AI could and could not do? What did your exploration confirm — and what surprised you?",
      readings: [
        { t: "What are artificial intelligence literacy and competency? A comprehensive framework", a: "Chiu et al., 2024 · Computers and Education Open", u: "https://doi.org/10.1016/j.caeo.2024.100171" },
        { t: "ChatGPT for good? Opportunities and challenges of large language models for education", a: "Kasneci et al., 2023 · Learning and Individual Differences", u: "https://doi.org/10.1016/j.lindif.2023.102274" }
      ],
      checkin: "Bring your Tool Exploration Log and baseline confidence scores. We will set your personal focus for the voyage."
    },
    /* ------------------------------------------------------------- 2 */
    {
      n: 2, module: "Module 1 · AI Foundations for Educators",
      title: "Prompting with CRAFT",
      port: "CRAFT Cove",
      hook: "A vague prompt gets a generic answer. A CRAFT prompt gets your classroom.",
      tags: ["prompting", "general"],
      video: { youtube: "", title: "CRAFT in action: one prompt, three rewrites" },
      live: "Facilitated Workshop 1 · From Prompt to Practice (60 minutes)",
      objectives: [
        "Apply all five CRAFT elements to a teaching task.",
        "Improve a weak prompt through at least two rounds of iteration.",
        "Use AI for at least one multimodal task.",
        "Draft a personal AI toolkit plan."
      ],
      learn: [
        { h: "The five elements", p: "Context — your learners, level and setting. Role — the expertise you want drawn on. Action — the specific task, with a verb. Format — the shape of the output. Threshold — your standards and limits: reading level, cultural context, accessibility, no invented facts, flag uncertainty." },
        { h: "The Threshold is where you write in your profession", p: "Most prompts stop at the Action. The Threshold is what separates an educator's prompt from anyone else's: it carries your judgement about what good looks like for these learners." },
        { h: "Prompting is a conversation", p: "The first answer is a draft. Read it, name what is wrong, and ask again with more context or a tighter threshold. Keep each round — the iteration history is part of your Prompt Library." },
        { h: "Five moves that improve almost any prompt", p: "Give it your material (outcomes, rubric, reading — never student data). Show one example of what you want. Ask it to ask you three questions first. Ask for options and a recommendation. Make it check its answer against your threshold." },
        { h: "Multimodal AI", p: "Many tools now read images, PDFs and audio: turn a whiteboard photo into notes, draft alt text, describe a chart for a learner with low vision. Every multimodal output still goes through ACRE." }
      ],
      tools: ["craft"],
      task: "Prompt transformation: take a real task from your course. Write the prompt you would naturally use and save the output. Rebuild it in the CRAFT Builder, run it, then iterate once more using one of the five moves. Compare all three outputs.",
      discuss: "Post your before-and-after prompts. Which CRAFT element made the biggest difference?",
      reflect: "Which CRAFT element was hardest to write, and what does that reveal about your own teaching assumptions?",
      readings: [
        { t: "Generative AI literacy: twelve defining competencies", a: "Annapureddy, Fornaroli & Gatica-Perez, 2025 · Digital Government: Research and Practice", u: "https://doi.org/10.1145/3685680" }
      ],
      checkin: "Bring three CRAFT prompts with their iteration histories. We will sharpen your thresholds together before the Prompt Library is due."
    },
    /* ------------------------------------------------------------- 3 */
    {
      n: 3, module: "Module 2 · Critical AI Awareness & Ethics",
      title: "Bias, evaluation and data protection",
      port: "The ACRE Reef",
      hook: "Fluent is not the same as true. This week you learn to look hard before anything reaches a student.",
      tags: ["bias", "privacy", "evaluation"],
      due: "Personal Prompt Library (15%)",
      video: { youtube: "", title: "Spot the reef: bias in AI-generated teaching material" },
      objectives: [
        "Explain where bias enters AI systems used in education.",
        "Apply ACRE to decide whether to use, revise or discard an output.",
        "Identify what student information must never enter an AI tool."
      ],
      learn: [
        { h: "Bias enters at every stage", p: "Training data, labelling, tuning and the way a school or vendor deploys a tool can each introduce bias. Studies of current models show explanations shifting in content and difficulty with a student's implied income or disability, and essay scores shifting when race is implied rather than stated. Never let AI grade or profile students without human review." },
        { h: "ACRE, in order", p: "Accuracy first — a false claim cannot be rescued by good formatting. Then Completeness and Relevance. Equity last, with a fresh and deliberate look: who is centred, who is missing, who is stereotyped? Score each lens 1–4. A 1 or 2 on Accuracy or Equity means revise or discard." },
        { h: "Data protection is not optional", p: "FERPA in the United States, the GDPR in Europe, the UK GDPR, Jamaica's Data Protection Act 2020 and many other laws protect learners. Whatever your jurisdiction: no names, IDs, grades, health or disability information, or identifiable work in public AI tools; use only approved tools; anonymise properly; tell students how AI is used; keep a human responsible for every decision." }
      ],
      tools: ["acre", "spotbias"],
      task: "ACRE workshop: ask AI for three items for your course — an explanation, a set of scenarios and a short reading list. Score each with the ACRE Evaluator, verify every claim and reference, then re-prompt the weakest and score it again.",
      discuss: "What did the Equity lens catch that you would have missed?",
      reflect: "What would it take for you to trust AI output more — or less?",
      readings: [
        { t: "The life cycle of large language models in education: sources of bias", a: "Lee et al., 2024 · British Journal of Educational Technology", u: "https://doi.org/10.1111/bjet.13505" },
        { t: "Implicit bias in large language models: experimental proof and implications for education", a: "Warr, Oster & Isaac, 2024 · Journal of Research on Technology in Education", u: "https://doi.org/10.1080/15391523.2024.2395295" },
        { t: "LLMs are biased teachers: evaluating LLM bias in personalised education", a: "Weissburg et al., 2025 · Findings of NAACL", u: "https://doi.org/10.18653/v1/2025.findings-naacl.314" }
      ],
      checkin: "Your Personal Prompt Library is reviewed with you here, one prompt at a time."
    },
    /* ------------------------------------------------------------- 4 */
    {
      n: 4, module: "Module 2 · Critical AI Awareness & Ethics",
      title: "Ethical reasoning with CARE",
      port: "CARE Lighthouse",
      hook: "Most AI decisions in teaching are not right or wrong. They are trade-offs. CARE makes them visible.",
      tags: ["ethics", "policy", "integrity"],
      video: { youtube: "", title: "Four voices, one dilemma: CARE in a fishbowl" },
      objectives: [
        "Apply the four CARE stages to a realistic dilemma.",
        "Weigh environmental and labour costs alongside benefits.",
        "Separate appropriate from inappropriate AI uses in assessment and support.",
        "Draft the core of a course AI policy."
      ],
      learn: [
        { h: "Consider · Analyse · Reflect · Evaluate", p: "Consider the situation and everyone affected. Analyse benefits, risks, law and policy — and who has least power to object. Reflect on your values, discipline and assumptions, and on whose voices you have not heard. Evaluate at least two options, decide, and set a date to review." },
        { h: "Principles behind CARE", p: "Adapted from the Belmont Report: respect for persons (students know when AI touches their work), beneficence (AI must serve learning, and harms are actively sought), justice (no group carries more risk or gets less benefit). Your institution's own principles slot into the Reflect stage." },
        { h: "The hidden costs", p: "Training and running large models uses a great deal of electricity and water. Much data labelling and moderation is done by low-paid workers, often in the Global South. Ask whether a task needs AI at all, prefer lighter tools where they serve, and talk about these costs with students." },
        { h: "On AI detectors", p: "Error rates are high and false positives fall unevenly — multilingual writers are especially exposed. This course recommends that a detector score is never the sole evidence in an integrity case." }
      ],
      tools: ["care", "confidence"],
      task: "Run one case through the CARE Decision Lab and export your decision record. Then draft three statements for your course AI policy: what is allowed, how to disclose, and why.",
      discuss: "Ethical fishbowl: take a stakeholder role (student, lecturer, head of department, data protection officer) and argue one case. Observers post what the discussion missed.",
      reflect: "Which stakeholder did you find hardest to argue for? What does that say about the perspectives your course policies might be missing?",
      readings: [
        { t: "Strategies for integrating generative AI into higher education", a: "Kurtz et al., 2024 · Education Sciences", u: "https://doi.org/10.3390/educsci14050503" },
        { t: "Transformations in academic work and faculty perceptions of AI in higher education", a: "Buele & Llerena-Aguirre, 2025 · Frontiers in Education", u: "https://doi.org/10.3389/feduc.2025.1603763" }
      ],
      checkin: "Bring your CARE decision record and mid-point confidence scores. We will choose the scenario for your Ethical Analysis Essay."
    },
    /* ------------------------------------------------------------- 5 */
    {
      n: 5, module: "Module 3 · Pedagogical Integration",
      title: "Designing learning and assessment for the AI era",
      port: "Redesign Bay",
      hook: "If AI can complete your assignment, what was the assignment really measuring?",
      tags: ["assessment", "integrity", "pedagogy"],
      due: "Ethical Analysis Essay (20%)",
      video: { youtube: "", title: "Five levels, one assignment: redesign in real time" },
      objectives: [
        "Place AI uses on the SAMR model.",
        "Design an activity where AI is a learning partner, not a shortcut.",
        "Choose and justify a level of permitted AI use for an assessment.",
        "Redesign one assessment for the generative AI era."
      ],
      learn: [
        { h: "AI as a learning partner", p: "The strongest uses make students think harder: AI as tutor (quiz me, then explain my wrong answers), critic (give me the best counter-argument), flawed expert (find the errors with ACRE), simulator (rehearse a difficult conversation) and accessibility aid (audio, glossaries, simpler summaries)." },
        { h: "Why redesign, not detect", p: "Reviews of the research agree: take-home tasks that AI can complete no longer prove individual learning on their own, and surveillance does not fix that. Assessment has to be redesigned around process, self-regulation and integrity." },
        { h: "Levels of permitted use", p: "Levelled scales such as the AI Assessment Scale give everyone a shared language: 1 No AI · 2 AI for planning · 3 AI collaboration with disclosure · 4 Full AI, assessed on direction and critique · 5 AI exploration. Choose the level from the learning outcome, not from fear." },
        { h: "AI-resistant or AI-integrated?", p: "Both have a place. Resistant designs make thinking visible: in-class writing, oral defence, observed practice, local data, process portfolios. Integrated designs assess critical AI use itself: critique an AI answer, document a prompt-and-revise process, compare AI output with primary sources." },
        { h: "Integrity as literacy", p: "Teach disclosure, explain why limits exist, and reward honest process. Students learn integrity; they do not simply submit to it." }
      ],
      tools: ["samr", "aias"],
      task: "Assessment redesign sprint: ask AI to complete one of your assessments. Note how well it did. Use the Level Finder to choose the right level for the outcome, redesign the task, and place your redesign on SAMR.",
      discuss: "Share your assessment's before-and-after. What did the AI's attempt reveal?",
      reflect: "When AI attempted your assessment, what did its success or failure tell you about what that assessment really measures?",
      readings: [
        { t: "The Artificial Intelligence Assessment Scale (AIAS)", a: "Perkins, Furze, Roe & MacVaugh, 2024 · Journal of University Teaching and Learning Practice", u: "https://doi.org/10.53761/q3azde36" },
        { t: "A scoping review on how generative AI transforms assessment in higher education", a: "Xia et al., 2024 · International Journal of Educational Technology in Higher Education", u: "https://doi.org/10.1186/s41239-024-00468-z" },
        { t: "Redesigning assessments for AI-enhanced learning", a: "Khlaif et al., 2025 · Education Sciences", u: "https://doi.org/10.3390/educsci15020174" }
      ],
      checkin: "Bring your redesigned assessment. This becomes the heart of your Classroom Integration Plan."
    },
    /* ------------------------------------------------------------- 6 */
    {
      n: 6, module: "Module 3 · Pedagogical Integration",
      title: "Inclusive design and student AI literacy",
      port: "Many Harbours",
      hook: "AI can open the door wider — or quietly lock some students out. Design decides which.",
      tags: ["udl", "inclusion", "accessibility"],
      video: { youtube: "", title: "Every learner aboard: UDL meets AI" },
      objectives: [
        "Plan AI-supported options for engagement, representation, and action and expression.",
        "Spot the access barriers AI removes — and the ones it creates.",
        "Write AI expectations and a student AI-literacy activity into your syllabus.",
        "Give and receive structured peer feedback."
      ],
      learn: [
        { h: "UDL and AI", p: "Universal Design for Learning plans for variability from the start: multiple means of engagement, representation, and action and expression — with UDL 3.0 adding identity, belonging and joy. AI makes these options practical: alternative formats, glossaries, worked examples, translation support and varied ways to show learning." },
        { h: "AI can also build walls", p: "Paid tiers, weak internet, old devices, interfaces that fail with screen readers, and models that stumble on local languages and Creoles all exclude. Never require a tool that every student cannot use on equal terms." },
        { h: "Teach students the four domains", p: "Short, embedded moments work best: a first-week ACRE check on an AI answer; a disclosure line on every AI-permitted task ('I used… I checked… I changed…'); a CRAFT mini-lesson before collaboration tasks; a discipline-specific CARE case." },
        { h: "Put it in the syllabus", p: "Plain-language AI policy; the permitted level for each assessment; how to disclose; approved tools and how to get access; and a safe place to ask questions without fear of accusation." }
      ],
      tools: ["udl"],
      task: "Pair review: share your AI-enhanced activity and redesigned assessment with a partner. They test it with three questions — is the AI use justified (SAMR)? Is it accessible to every student (UDL)? Would a first-year student understand the policy?",
      discuss: "Post one access barrier you found in your own design and how you will remove it.",
      reflect: "Which student in your course would find your AI integration hardest to access — and what will you change for them?",
      readings: [
        { t: "Harnessing the power of generative AI to support ALL learners", a: "Evmenova, Borup & Shin, 2024 · TechTrends", u: "https://doi.org/10.1007/s11528-024-00966-x" },
        { t: "Generative AI for university students with disabilities: challenges and opportunities", a: "Anselimus, 2026 · Educational Research", u: "https://doi.org/10.1080/00131881.2026.2632852" },
        { t: "UDL Guidelines 3.0", a: "CAST, 2024", u: "https://udlguidelines.cast.org/" }
      ],
      checkin: "Bring your pair-review notes and syllabus draft. We will stress-test it for access and clarity."
    },
    /* ------------------------------------------------------------- 7 */
    {
      n: 7, module: "Module 4 · Implementation & Leadership",
      title: "Leading AI adoption",
      port: "Navigator's Deck",
      hook: "One good course is a start. A department that learns together is a change.",
      tags: ["policy", "leadership", "legislation"],
      due: "Classroom Integration Plan (30%)",
      video: { youtube: "", title: "Steering the ship: leading colleagues through AI change" },
      objectives: [
        "Write an implementation plan with milestones and measures.",
        "Describe the governance an institution needs for responsible AI.",
        "Apply a change model to lead colleagues.",
        "Choose impact measures beyond satisfaction surveys."
      ],
      learn: [
        { h: "Policy in three layers", p: "Course (the educator: what students may do and how to disclose) · Programme or department (consistency and disciplinary norms) · Institution (approved tools, procurement, data protection, integrity procedures, staff development). When the layers contradict, students are confused and staff exposed." },
        { h: "Governance that works", p: "A cross-functional AI group including students, IT, library, data protection and disability services; a register of approved tools and uses; a clear integrity procedure; an annual review, because tools change faster than policy; and funded professional development." },
        { h: "Why training alone is not enough", p: "Faculty adopt AI through trust and through what colleagues do, and they differ — optimistic, critical, critically reflective, neutral. Research also finds that investment in training only weakly predicts changed teaching unless the wider system changes too. Build champions, communities, time and recognition." },
        { h: "Leading change", p: "Urgency grounded in students, not fear · a coalition that includes sceptics · a shared vision · plain, frequent communication · barriers removed · early wins shared · gains consolidated · new practice anchored in policy, workload and promotion. Treat resistance as information." },
        { h: "Measure what matters", p: "Learning on redesigned assessments · equity of outcomes and access · nature of integrity cases · change in educator confidence and practice · student voice on usefulness and fairness." }
      ],
      tools: ["kotter", "canvas"],
      task: "Complete the Implementation Canvas for your course: goal, actions and timeline, resources, allies and sceptics, risks, measures and a review date.",
      discuss: "Who is your strongest ally and your most important sceptic? What would each need from you?",
      reflect: "What would have to be true in your department for AI adoption to last beyond the enthusiasm of a few?",
      readings: [
        { t: "Faculty perceptions and the adoption of generative AI", a: "Shata & Hartley, 2025 · International Journal of Educational Technology in Higher Education", u: "https://doi.org/10.1186/s41239-025-00511-7" },
        { t: "AI in higher education: faculty use, self-efficacy, profiles and development needs", a: "Mah & Groß, 2024 · International Journal of Educational Technology in Higher Education", u: "https://doi.org/10.1186/s41239-024-00490-1" }
      ],
      checkin: "Your Classroom Integration Plan is reviewed here, and we rehearse your showcase."
    },
    /* ------------------------------------------------------------- 8 */
    {
      n: 8, module: "Module 4 · Implementation & Leadership",
      title: "Showcase and the voyage ahead",
      port: "Sunrise Harbour",
      hook: "Tools will change many times this year. The habits you built here will not.",
      tags: ["practice", "leadership", "general"],
      due: "Showcase Presentation (25%) + Portfolio (10%)",
      live: "Facilitated Workshop 2 · Leading AI in Your Context (60 minutes) + Showcase review (60 minutes)",
      video: { youtube: "", title: "The voyage ahead: staying future-ready" },
      objectives: [
        "Present your AI integration journey with evidence.",
        "Give structured, useful feedback to peers.",
        "Write a 12-month personal AI integration plan.",
        "Join or form a community of practice."
      ],
      learn: [
        { h: "Future-ready teaching", p: "What lasts is not tool knowledge but four habits: prompt with intent (CRAFT), check before you trust (ACRE), decide with care (CARE) and design on purpose (SAMR and UDL). Keep a small, regular practice of testing new tools against those habits." },
        { h: "Communities of practice", p: "A steady rhythm (say, 45 minutes a month); a simple format (one person shares, the group runs it through ACRE or CARE, everyone leaves with one thing to try); a shared space for prompts and policies; a convenor with recognised time; and a line to leadership." },
        { h: "Your 12-month plan", p: "Three goals · the courses and assessments affected · how you will build students' AI literacy · success measures · expected challenges and supports · your own development commitments." }
      ],
      tools: ["plan", "confidence"],
      task: "Prepare a 5–7 minute showcase: where you started (your Week 1 confidence), what you designed, evidence of impact or readiness, what you would change, and your next step as a leader.",
      discuss: "Give two colleagues 'one strength, one question, one suggestion' on their showcase.",
      reflect: "Look back at your Week 1 reflection. What has changed in how you think about AI, about your students, and about your own role as an educator?",
      readings: [
        { t: "Enhancing AI literacy for educators: where to start and to what end?", a: "Pei et al., 2026 · Computers and Education: Artificial Intelligence", u: "https://doi.org/10.1016/j.caeai.2026.100550" },
        { t: "An integrated AI literacy framework for higher-education teachers", a: "Williams, 2026 · Cogent Education", u: "https://doi.org/10.1080/2331186x.2026.2698137" }
      ],
      checkin: "Final check-in: your showcase, portfolio and 12-month plan. Your completion record is released here."
    }
  ]
};
