/* Learning Support (special educational needs) — reference content and pure builders. No DOM.
 * Organised by AREAS OF NEED rather than diagnoses, so teachers can act on what they see in class.
 * Nothing here diagnoses a child; the checklist only suggests when to seek a professional assessment. */

export const DISCLAIMER = "Reference only. This guidance supports, but does not replace, the professional judgement of teachers, school leaders, special educators and qualified health or psychological professionals. It is not a diagnosis, a clinical assessment, medical or legal advice, or an official policy of any ministry or examination body. Always follow your Ministry of Education's policies, your school's procedures and any professional reports on the learner. Caribbean LearningOS and Dr. Rohan Jowallah accept no liability for decisions made using this material.";

export const AREAS = [
  { id: "comm", name: "Communication and interaction", short: "Communication",
    signs: ["Finds it hard to follow spoken instructions with several steps", "Has difficulty expressing ideas in words, or uses very few words for their age", "Struggles with turn-taking, eye contact or reading others' feelings", "Speech is hard for others to understand", "Prefers fixed routines and becomes upset by sudden changes"],
    adjust: ["Give one instruction at a time; check understanding by asking the learner to show or say it back", "Use visual supports: picture cards, a visual timetable, written steps on the board", "Pre-teach key vocabulary with pictures and real objects", "Allow extra thinking time before expecting an answer (count to 10)", "Warn the learner before changes to routine and explain what will happen next", "Offer other ways to answer: pointing, drawing, choosing from options"],
    strategies: ["Visual schedules and first–then boards", "Structured turn-taking games in pairs", "Social stories that explain a new situation step by step", "Sentence starters and talk frames", "A calm, predictable classroom routine"] },
  { id: "cog", name: "Cognition and learning", short: "Learning",
    signs: ["Reading, spelling or number work is well below classmates despite good teaching", "Forgets new learning quickly and needs many repeats", "Takes much longer to finish written work", "Has difficulty organising work, materials or time", "Understands well when talking but struggles to show it in writing"],
    adjust: ["Break tasks into small steps with a checklist the learner can tick", "Teach in short chunks with frequent review and practice", "Use concrete materials and worked examples before abstract work", "Reduce copying from the board: give printed notes or a partly filled sheet", "Accept answers in different forms (oral, drawn, typed, recorded)", "Allow extra time and keep quality, not quantity, as the goal"],
    strategies: ["Explicit, systematic phonics and reading fluency practice", "Concrete–pictorial–abstract sequence in maths", "Graphic organisers and writing frames", "Spaced retrieval practice (short quizzes over days)", "Small-group or one-to-one catch-up sessions (Teaching at the Right Level)"] },
  { id: "sem", name: "Social, emotional and mental health", short: "Social-emotional",
    signs: ["Often withdrawn, anxious or tearful", "Frequent outbursts, difficulty calming down", "Finds it hard to make or keep friendships", "Attendance or punctuality is dropping", "Attention drifts, or the learner seems unable to sit still for long"],
    adjust: ["Greet the learner warmly and give a predictable start to each lesson", "Agree a calm-down space and a signal the learner can use to ask for a break", "Praise specific effort and behaviour quietly and often", "Seat the learner near a supportive peer and away from distractions", "Give short tasks with movement breaks", "Keep in regular, positive contact with the family"],
    strategies: ["Clear routines and a few positively stated class rules", "Check-in/check-out with a trusted adult", "Restorative conversations after incidents", "Teaching emotional vocabulary and calming strategies", "Referral to the guidance counsellor or school social worker when concerns persist"] },
  { id: "sens", name: "Sensory and physical", short: "Sensory / physical",
    signs: ["Squints, holds books very close, or cannot see the board", "Often asks for things to be repeated or does not respond when called", "Has difficulty with handwriting, scissors or moving around the room", "Tires quickly or has a medical condition affecting learning", "Is very sensitive to noise, light or touch"],
    adjust: ["Seat the learner where they can see and hear clearly (front, away from noise)", "Face the class when speaking; write key points on the board as well", "Enlarge print, use bold lines and high contrast; read aloud written text", "Provide grips, wider-lined paper, or let the learner type or dictate", "Make sure the room, doors and paths are clear and accessible", "Plan rest breaks and follow any health care plan"],
    strategies: ["Multi-sensory teaching (see, hear, do)", "Assistive technology where available (screen readers, text-to-speech, enlarged screens)", "Buddy support for moving between rooms", "Quiet workspace or ear defenders for noise sensitivity", "Close work with the family, school nurse and any specialists"] }
];

export const TIERS = [
  ["Tier 1 · Whole class", "Good inclusive teaching for everyone: clear routines, Universal Design for Learning, visual supports and regular checks for understanding."],
  ["Tier 2 · Small group", "Extra, targeted help for learners not yet making progress: short sessions 3–5 times a week for 6–10 weeks, with progress checked every two weeks."],
  ["Tier 3 · Individual", "Intensive, individual support with an Individual Education Plan (IEP), involving the family and, where needed, specialists after referral."]
];

export const ACCESS = [
  "Extra time", "Rest breaks", "A reader (questions read aloud)", "A scribe or amanuensis", "Use of a word processor", "Enlarged print or modified papers", "Braille papers", "A separate, quiet room", "A prompter to keep the learner on task", "Coloured overlays or coloured paper"
];

/* Country pathways: who to contact and official documents. Links are to official sources where available. */
export const COUNTRIES = [
  { code: "JM", name: "Jamaica",
    who: "The Ministry of Education's Special Education Unit, through your Regional Education Office and school guidance counsellor.",
    steps: ["Talk with the class teacher and guidance counsellor; record what you have noticed and what you have tried (Tier 1–2).", "With the family's consent, the school requests an assessment through the Regional Education Office / Special Education Unit, or the family seeks a private assessment.", "Agree an Individual Education Plan and review it each term.", "For CXC examinations, the school applies to the Local Registrar for Special Assessment Arrangements well before the deadline."],
    links: [["Policy on Special Education (revised April 2017, draft)", "https://planipolis.iiep.unesco.org/sites/default/files/ressources/jamaica_policy_special_education.pdf"], ["The Disabilities Act, 2014", "https://jcpd.gov.jm/wp-content/uploads/2025/01/DISABILITIESACT2014.pdf"], ["Jamaica Council for Persons with Disabilities", "https://jcpd.gov.jm/"], ["Ministry of Education", "https://moey.gov.jm/"]] },
  { code: "TT", name: "Trinidad and Tobago",
    who: "The Ministry of Education's Student Support Services Division (SSSD): guidance and counselling, school social work, special education and diagnostic services.",
    steps: ["Teacher and school support team record concerns and interventions tried.", "The school refers the learner to the SSSD district team for assessment, with the family's consent.", "The SSSD and school agree supports, which may include an individual plan.", "For local examinations (e.g. SEA), apply for Special Concessions; for CXC, apply for Special Assessment Arrangements."],
    links: [["Student Support Services Division", "https://www.moe.gov.tt/?p=1571"], ["Special Concessions procedural guidelines (2024–2025)", "https://storage.moe.gov.tt/wpdevelopment/2025/02/Special-Concessions-Procedural-Guidelines-2024-2025.pdf"]] },
  { code: "BB", name: "Barbados",
    who: "The Ministry of Educational Transformation (Special Needs / Inclusive Education officers) and your school's leadership.",
    steps: ["Record concerns and the supports already tried in class.", "Discuss with the principal and request screening or assessment through the Ministry.", "Agree individual supports and review them regularly.", "For CXC, the school applies for Special Assessment Arrangements; for the Barbados Secondary Schools' Entrance Examination, ask the Ministry about access arrangements."],
    links: [["Inclusive Education Policy — final draft (May 2025)", "https://mrd.gov.bb/attachments/Inclusive%20Education%20Policy%20Final%20Draft%20-%20Updated%20(22.05.25).pdf"]] },
  { code: "CXC", name: "CXC examinations (regional)",
    who: "CXC's Local Registrar in each country, through the school principal.",
    steps: ["Gather supporting documentation, normally a report from a qualified professional with recommended arrangements.", "The school completes CXC's application for Special Assessment Arrangements (Form EXA 51) and sends it to the Local Registrar before the deadline.", "Use the same arrangements in school tests during the year so the learner is used to them."],
    links: [["CXC: Students with special needs", "https://www.cxc.org/examinations/csec/students-with-special-needs/"]] }
];

export const FAMILY = [
  ["Every child can learn", "Children with special educational needs have the right to an education. Many do best learning alongside their classmates with the right support."],
  ["Talk to the school early", "If you are worried, ask to meet the class teacher and guidance counsellor. Bring examples of what you have noticed at home."],
  ["Ask what has been tried", "Schools usually try extra help in class first, then small-group support, then an individual plan and specialist assessment."],
  ["You are part of the plan", "You can share your child's strengths, interests and what works at home, and ask for regular updates."],
  ["Keep a folder", "Keep reports, letters, plans and notes of meetings in one place. They help if your child moves school or sits examinations."],
  ["Look after yourself too", "Disability organisations and parent groups can offer advice and support. Ask the school or your national disability council for contacts."]
];

/* Lines added to a lesson plan for the need areas the teacher selected. */
export function planAdjustments(ids = [], seed = 0) {
  return AREAS.filter(a => ids.includes(a.id)).map(a => `${a.short}: ${a.adjust[seed % a.adjust.length]}; ${a.adjust[(seed + 2) % a.adjust.length].charAt(0).toLowerCase() + a.adjust[(seed + 2) % a.adjust.length].slice(1)}.`);
}

/* Notice-and-note checklist result: never a diagnosis. */
export function checklistSummary(ticks = {}) {
  const out = AREAS.map(a => ({ area: a, n: a.signs.filter((_, i) => ticks[`${a.id}-${i}`]).length }));
  const strong = out.filter(x => x.n >= 3), some = out.filter(x => x.n > 0 && x.n < 3);
  return {
    out, strong, some,
    advice: strong.length
      ? "Several signs in one area. Try the class and small-group supports for 6–8 weeks, keep notes, and talk with the family and guidance counsellor about a referral for professional assessment."
      : some.length ? "Some signs noted. Try the suggested class adjustments, watch closely and review in a few weeks." : "No signs ticked. Keep using good inclusive teaching for everyone."
  };
}

/* IEP -> blocks for the Word writer. */
export function iepBlocks(p) {
  const areas = AREAS.filter(a => (p.areas || []).includes(a.id)).map(a => a.name).join("; ") || "—";
  const b = [{ h: 1, text: `Individual Education Plan — learner ${p.code || "[code]"}` },
    { p: "Confidential. Use a learner code, not the learner's name, when stored or shared electronically.", italic: true },
    { table: { rows: [["Learner code", p.code || ""], ["Grade / class", p.grade || ""], ["School year / term", p.term || ""], ["Plan written by", p.author || ""], ["Areas of need", areas], ["Start date", p.start || ""], ["Review date", p.review || ""]], widths: [2600, 7480] } },
    { h: 2, text: "1. Strengths and interests" }, { p: p.strengths || "" },
    { h: 2, text: "2. What the learner can do now (current levels)" }, { p: p.current || "" },
    { h: 2, text: "3. Goals (specific, measurable, achievable, relevant, time-bound)" },
    { table: { head: ["Goal", "Starting point", "Target", "By when", "How progress is checked"], rows: (p.goals || []).filter(g => g.goal).map(g => [g.goal, g.base || "", g.target || "", g.when || "", g.check || ""]), widths: [2900, 1700, 1700, 1300, 2480] } },
    { h: 2, text: "4. Adjustments in class and assessments" }];
  (p.adjust || []).forEach(a => b.push({ bullet: a }));
  if (p.access?.length) { b.push({ p: "Access arrangements for tests and examinations:", bold: true }); p.access.forEach(a => b.push({ bullet: a })); }
  b.push({ h: 2, text: "5. Support: who, what and how often" }, { p: p.support || "" },
    { h: 2, text: "6. Family voice and learner voice" }, { p: p.family || "" },
    { h: 2, text: "7. Review" }, { p: `Review on ${p.review || "[date]"}. Record progress towards each goal, what worked, and next steps.` },
    { table: { head: ["Name and role", "Signature", "Date"], rows: [["Teacher", "", ""], ["Parent / guardian", "", ""], ["Principal / SEN coordinator", "", ""]], widths: [4000, 3500, 2580] } },
    { p: DISCLAIMER, italic: true });
  return b;
}

/* Assistive technology: from no-cost and low-tech to high-tech. Built-in features first, because they cost nothing
 * and work on devices families and schools already have. Product names are examples, not endorsements. */
export const AT = [
  { area: "comm", name: "Communication",
    low: ["Picture cards and a communication board made from photos", "Visual timetable on the wall or desk", "Choice boards (point to answer)", "Yes/no and 'help' cards"],
    high: ["Augmentative and alternative communication (AAC) apps on a tablet or phone, e.g. the free, open-source Cboard", "Speech-to-text and text-to-speech built into phones and computers", "Live captions (built into recent Windows, Android, iPhone and Chrome)"] },
  { area: "cog", name: "Reading, writing and learning",
    low: ["Reading rulers and coloured overlays", "Pencil grips, raised or wider-lined paper", "Number lines, hundred squares and counters", "Checklists, writing frames and graphic organisers"],
    high: ["Read-aloud tools: Microsoft Immersive Reader (in Word, OneNote, Edge), 'Read aloud' in Chrome and Edge, Speak Screen on iPhone/iPad", "Dictation (voice typing) in Google Docs, Microsoft Word, iOS and Android", "Word prediction and spell-check", "Audiobooks and accessible e-books", "Mind-mapping and reminder apps for organisation"] },
  { area: "sem", name: "Attention and emotional regulation",
    low: ["Visual timers and sand timers", "Fidget tools and wobble cushions", "A calm corner with emotion cards", "Noise-reducing ear defenders"],
    high: ["Timer and focus apps", "Calming audio and guided breathing apps", "Digital emotion check-ins (simple forms or apps the school already uses)"] },
  { area: "sens", name: "Vision, hearing and physical access",
    low: ["Large print and bold-lined paper", "Magnifiers and slant boards", "Good seating and lighting; a clear path through the room", "Adapted scissors, grips and switches"],
    high: ["Screen readers: NVDA (free, Windows), Narrator (Windows), VoiceOver (Apple), TalkBack (Android)", "Screen magnifiers and high-contrast modes built into all major systems", "Braille displays and embossers (through specialist services)", "Hearing aids and FM/remote-microphone systems (through audiology services)", "Switch access, adapted keyboards and voice control for learners with physical disabilities"] }
];
export const AT_TIPS = [
  "Start with what is free and already on the device: accessibility settings on phones, tablets and computers.",
  "Match the tool to the barrier, not to the label: ask 'what stops this learner taking part?'",
  "Teach the learner, the family and the teacher how to use it, and use it every day, not only in tests.",
  "If a learner uses a tool in class, ask early whether it can be used in examinations (it must be approved).",
  "Specialist devices (Braille, hearing systems, communication aids) usually come through health services, disability councils or specialist schools; ask your Ministry or national disability council."
];
