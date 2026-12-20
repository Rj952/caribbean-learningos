/* =====================================================================
   AI Literacy, Pedagogy & Leadership — PUBLIC course data
   Created by Dr. Rohan Jowallah, Ed.D., FHEA. All rights reserved.

   This file holds only what the public may see: titles, objectives and a
   short Week 1 preview. The full weekly content is stored in the course
   database and is served only to registered, approved participants, one
   week at a time, after each consultant check-in.
   ===================================================================== */

window.COURSE = {
  title: "AI Literacy, Pedagogy & Leadership",
  strap: "An eight-week voyage from first prompt to leading AI in your institution",
  author: "Dr. Rohan Jowallah, Ed.D., FHEA",
  consultantEmail: "rohanjowallah@gmail.com",

  /* Course database (public anon key: safe to be public; access is enforced by row-level security) */
  supabase: {
    url: "https://yjtahynkggizwtuuuvuw.supabase.co",
    key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlqdGFoeW5rZ2dpend0dXV1dnV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwMDIyNTAsImV4cCI6MjA4OTU3ODI1MH0.iGI4pn4-uHVgABGxmbN0vUzja8fNBRRpmiqunp3dt0E"
  },

  /* Introduction video on the home page: paste the YouTube video ID when it is uploaded */
  introVideo: { youtube: "", title: "From First Prompt to Leading" },

  /* Fees and payment. Leave a link empty to hide that option. */
  pricing: {
    individual: "Not offered: the course is for institutional cohorts",
    institution: "Cohort licence quoted per pathway (minimum 2 participants)",
    note: "Fees cover all eight weeks, seven one-to-one or cohort check-ins, two facilitated workshops, the showcase review and a completion record."
  },
  payment: {
    cardLink: "",      // e.g. a Stripe Payment Link
    paypalLink: "",    // e.g. a PayPal.Me or PayPal checkout link
    invoice: true      // institutions and bank transfer: invoice issued by the consultant
  },

  /* The books behind the course (all by Dr. Rohan Jowallah). Add a "u" link to each when you want buyers sent to a store. */
  books: [
    { title: "AI Literacy, Pedagogy and Leadership: Faculty Development for Intelligent Learning Spaces", year: 2026, role: "This course is the companion to the book.", main: true, u: "" },
    { title: "AI, Pedagogy and Inclusion: Shaping Pedagogy in a Changing World", year: 2025, role: "The foundation on inclusion and equity that this course builds on.", u: "" },
    { title: "AI-Ready: A Complete Workforce Guide", year: 2026, role: "AI readiness for staff and the wider workforce.", u: "" },
    { title: "Sovereign AI Governance for Education and Policy in the Global South", year: null, editor: true, role: "AI governance and policy for education in the Global South.", u: "" }
  ],

  /* Institution pathways: each institution chooses its level of improvement and its goals */
  levels: [
    { id: "foundations", name: "Foundations", weeks: [1, 2, 3], blurb: "Safe, confident everyday use: how AI works, CRAFT prompting and ACRE evaluation.", workshops: 1 },
    { id: "practice", name: "Practice", weeks: [1, 2, 3, 4, 5, 6], blurb: "Ethical decisions, redesigned activities and assessments, inclusive design.", workshops: 1 },
    { id: "leadership", name: "Leadership & Transformation", weeks: [1, 2, 3, 4, 5, 6, 7, 8], blurb: "The full voyage: implementation, governance, change leadership and a showcase.", workshops: 2 },
    { id: "custom", name: "Custom pathway", weeks: [], blurb: "Choose the ports your institution needs. Dr. Jowallah will confirm the sequence.", workshops: 1 }
  ],
  goals: [
    "Every participant can explain how generative AI works and where it fails",
    "Every participant builds a tested CRAFT prompt library",
    "AI-generated material is checked with ACRE before it reaches students",
    "A department or programme AI use policy is drafted",
    "At least one assessment per course is redesigned for the AI era",
    "AI-supported activities meet Universal Design for Learning principles",
    "Staff complete a documented AI literacy programme (e.g. for EU AI Act Article 4)",
    "An institutional AI implementation plan with measures is in place",
    "A community of practice continues after the course"
  ],

  updateCycle: "Course content is reviewed and updated every week. The Live Pulse of news, research, policy and practice refreshes every 24 hours.",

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

  /* International alignment. Alignment means the course maps to these frameworks; it is not an endorsement by them. */
  standards: [
    { body: "EDUCAUSE", item: "AI Literacy in Teaching and Learning: A Durable Framework for Higher Education (2024)", what: "Four areas for faculty: technical understanding, evaluative skills, practical application and ethical considerations.", course: "Technical: Weeks 1–2 · Evaluative: Week 3 (ACRE) · Practical: Weeks 2, 5–6 · Ethical: Weeks 3–4 (CARE)", u: "https://www.educause.edu/content/2024/ai-literacy-in-teaching-and-learning/executive-summary" },
    { body: "AAC&U", item: "Institute on AI, Pedagogy, and the Curriculum", what: "A team-based national institute helping campuses build AI action plans for courses and curricula.", course: "Week 7 implementation canvas and Week 8 12-month plan follow the same team action-plan logic, sized for one department.", u: "https://www.aacu.org/event/institute-ai-pedagogy-curriculum" },
    { body: "Online Learning Consortium (OLC)", item: "Course Review Scorecard; Teaching and Learning with AI microcredential; Emerging Technologies Disruption Framework (2026)", what: "Course-level quality review for online and blended learning, AI professional development, and a framework for AI disruption across domains including teaching, governance and workforce.", course: "Course designed against online quality principles; Weeks 5–7 cover AI-era course design, governance and leadership.", u: "https://onlinelearningconsortium.org/" },
    { body: "UNESCO", item: "AI Competency Framework for Teachers (Miao & Cukurova, 2024)", what: "15 competencies across five dimensions — human-centred mindset, ethics of AI, AI foundations and applications, AI pedagogy, and AI for professional learning — at three levels: acquire, deepen, create.", course: "Every week; especially Weeks 3–4 (ethics), 5–6 (pedagogy) and 8 (professional growth).", u: "https://doi.org/10.54675/ZJTE2084" },
    { body: "European Union", item: "AI Act, Article 4 (AI literacy), in application since 2 February 2025", what: "Organisations that provide or deploy AI systems must take measures to ensure sufficient AI literacy among their staff.", course: "The course gives institutions a documented AI literacy programme with records of completion, which supports Article 4 obligations for EU-linked institutions.", u: "https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers" },
    { body: "Stanford Teaching Commons", item: "AI literacy framework (2024)", what: "Functional, ethical, rhetorical and pedagogical domains of AI literacy.", course: "The four domains organise the whole course.", u: "https://teachingcommons.stanford.edu/teaching-guides/artificial-intelligence-teaching-guide/understanding-ai-literacy" },
    { body: "U.S. Department of Labor", item: "AI Literacy Framework (2026)", what: "Understand AI principles, explore AI uses, direct AI effectively, evaluate AI outputs, use AI responsibly.", course: "Direct (CRAFT, Week 2), evaluate (ACRE, Week 3), use responsibly (CARE, Week 4).", u: "https://www.dol.gov/" },
    { body: "OECD and European Commission", item: "Empowering Learners for the Age of AI (2026)", what: "A learner AI literacy pathway across four domains: engage with, create with, manage and shape AI.", course: "Week 6 student AI-literacy activities prepare educators to teach these learner domains.", u: "" },
    { body: "CAST", item: "Universal Design for Learning Guidelines 3.0 (2024)", what: "Multiple means of engagement, representation, and action and expression.", course: "Week 6 UDL × AI Planner and barrier scan.", u: "https://udlguidelines.cast.org/" }
  ],

  weeks: [
 {
  "n": 1,
  "module": "Module 1 · AI Foundations for Educators",
  "title": "What AI is — and what it is not",
  "port": "Port of First Light",
  "hook": "Before you can teach with AI, you need a working picture of how it thinks — and where it bluffs.",
  "tags": [
   "general",
   "literacy"
  ],
  "video": {
   "youtube": "",
   "title": "Welcome aboard: how a language model really works"
  },
  "objectives": [
   "Distinguish AI, machine learning and generative AI.",
   "Explain in your own words how a large language model produces text.",
   "Name three things generative AI does well and three it does badly.",
   "Record your baseline AI confidence."
  ],
  "preview": [
   {
    "h": "Prediction, not lookup",
    "p": "A large language model learns which pieces of text tend to follow which, in which contexts. When you prompt it, it writes one small piece at a time, each time choosing a likely next piece. Unless it is connected to search or to documents you supply, it is not checking a source. That is why it can invent a reference that looks perfectly real."
   },
   {
    "h": "It inherits its training data",
    "p": "Text on the internet over-represents some languages, countries and viewpoints. Models carry those imbalances — including a lean towards US and English-language contexts — into classrooms in the Caribbean, Africa, Asia and Latin America."
   }
  ]
 },
 {
  "n": 2,
  "module": "Module 1 · AI Foundations for Educators",
  "title": "Prompting with CRAFT",
  "port": "CRAFT Cove",
  "hook": "A vague prompt gets a generic answer. A CRAFT prompt gets your classroom.",
  "tags": [
   "prompting",
   "general"
  ],
  "video": {
   "youtube": "",
   "title": "CRAFT in action: one prompt, three rewrites"
  },
  "objectives": [
   "Apply all five CRAFT elements to a teaching task.",
   "Improve a weak prompt through at least two rounds of iteration.",
   "Use AI for at least one multimodal task.",
   "Draft a personal AI toolkit plan."
  ],
  "live": "Facilitated Workshop 1 · From Prompt to Practice (60 minutes)"
 },
 {
  "n": 3,
  "module": "Module 2 · Critical AI Awareness & Ethics",
  "title": "Bias, evaluation and data protection",
  "port": "The ACRE Reef",
  "hook": "Fluent is not the same as true. This week you learn to look hard before anything reaches a student.",
  "tags": [
   "bias",
   "privacy",
   "evaluation"
  ],
  "video": {
   "youtube": "",
   "title": "Spot the reef: bias in AI-generated teaching material"
  },
  "objectives": [
   "Explain where bias enters AI systems used in education.",
   "Apply ACRE to decide whether to use, revise or discard an output.",
   "Identify what student information must never enter an AI tool."
  ],
  "due": "Personal Prompt Library (15%)"
 },
 {
  "n": 4,
  "module": "Module 2 · Critical AI Awareness & Ethics",
  "title": "Ethical reasoning with CARE",
  "port": "CARE Lighthouse",
  "hook": "Most AI decisions in teaching are not right or wrong. They are trade-offs. CARE makes them visible.",
  "tags": [
   "ethics",
   "policy",
   "integrity"
  ],
  "video": {
   "youtube": "",
   "title": "Four voices, one dilemma: CARE in a fishbowl"
  },
  "objectives": [
   "Apply the four CARE stages to a realistic dilemma.",
   "Weigh environmental and labour costs alongside benefits.",
   "Separate appropriate from inappropriate AI uses in assessment and support.",
   "Draft the core of a course AI policy."
  ]
 },
 {
  "n": 5,
  "module": "Module 3 · Pedagogical Integration",
  "title": "Designing learning and assessment for the AI era",
  "port": "Redesign Bay",
  "hook": "If AI can complete your assignment, what was the assignment really measuring?",
  "tags": [
   "assessment",
   "integrity",
   "pedagogy"
  ],
  "video": {
   "youtube": "",
   "title": "Five levels, one assignment: redesign in real time"
  },
  "objectives": [
   "Place AI uses on the SAMR model.",
   "Design an activity where AI is a learning partner, not a shortcut.",
   "Choose and justify a level of permitted AI use for an assessment.",
   "Redesign one assessment for the generative AI era."
  ],
  "due": "Ethical Analysis Essay (20%)"
 },
 {
  "n": 6,
  "module": "Module 3 · Pedagogical Integration",
  "title": "Inclusive design and student AI literacy",
  "port": "Many Harbours",
  "hook": "AI can open the door wider — or quietly lock some students out. Design decides which.",
  "tags": [
   "udl",
   "inclusion",
   "accessibility"
  ],
  "video": {
   "youtube": "",
   "title": "Every learner aboard: UDL meets AI"
  },
  "objectives": [
   "Plan AI-supported options for engagement, representation, and action and expression.",
   "Spot the access barriers AI removes — and the ones it creates.",
   "Write AI expectations and a student AI-literacy activity into your syllabus.",
   "Give and receive structured peer feedback."
  ]
 },
 {
  "n": 7,
  "module": "Module 4 · Implementation & Leadership",
  "title": "Leading AI adoption",
  "port": "Navigator's Deck",
  "hook": "One good course is a start. A department that learns together is a change.",
  "tags": [
   "policy",
   "leadership",
   "legislation"
  ],
  "video": {
   "youtube": "",
   "title": "Steering the ship: leading colleagues through AI change"
  },
  "objectives": [
   "Write an implementation plan with milestones and measures.",
   "Describe the governance an institution needs for responsible AI.",
   "Apply a change model to lead colleagues.",
   "Choose impact measures beyond satisfaction surveys."
  ],
  "due": "Classroom Integration Plan (30%)"
 },
 {
  "n": 8,
  "module": "Module 4 · Implementation & Leadership",
  "title": "Showcase and the voyage ahead",
  "port": "Sunrise Harbour",
  "hook": "Tools will change many times this year. The habits you built here will not.",
  "tags": [
   "practice",
   "leadership",
   "general"
  ],
  "video": {
   "youtube": "",
   "title": "The voyage ahead: staying future-ready"
  },
  "objectives": [
   "Present your AI integration journey with evidence.",
   "Give structured, useful feedback to peers.",
   "Write a 12-month personal AI integration plan.",
   "Join or form a community of practice."
  ],
  "due": "Showcase Presentation (25%) + Portfolio (10%)",
  "live": "Facilitated Workshop 2 · Leading AI in Your Context (60 minutes) + Showcase review (60 minutes)"
 }
]
};
