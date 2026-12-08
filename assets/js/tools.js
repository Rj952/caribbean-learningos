/* Caribbean LearningOS — teacher tools (pure logic, works offline; AI is optional polish). */
import { words, uid } from "./engine.js";

/* ---------- Readability ---------- */
export function syllables(word) {
  let w = String(word).toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const m = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

export function sentences(text) {
  return String(text).replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=[A-Z0-9"'“])/).map(s => s.trim()).filter(s => /[a-z]/i.test(s));
}

/* Flesch Reading Ease and Flesch–Kincaid Grade Level (Kincaid et al., 1975). */
export function readability(text) {
  const sents = sentences(text);
  const ws = String(text).match(/[A-Za-z][A-Za-z'-]*/g) || [];
  if (!ws.length || !sents.length) return null;
  const syl = ws.reduce((a, w) => a + syllables(w), 0);
  const wps = ws.length / sents.length, spw = syl / ws.length;
  const grade = 0.39 * wps + 11.8 * spw - 15.59;
  const ease = 206.835 - 1.015 * wps - 84.6 * spw;
  const long = sents.filter(s => (s.match(/\S+/g) || []).length > 20);
  const hard = [...new Set(ws.filter(w => syllables(w) >= 3 && !/^[A-Z]{2,}/.test(w)).map(w => w.toLowerCase()))];
  return { words: ws.length, sentences: sents.length, wordsPerSentence: r1(wps), grade: r1(Math.max(0, grade)), ease: r1(ease), band: band(grade), longSentences: long, hardWords: hard.slice(0, 40) };
}
const r1 = x => Math.round(x * 10) / 10;
function band(g) {
  if (g < 3) return "Grades 1–2"; if (g < 5) return "Grades 3–4"; if (g < 7) return "Grades 5–6";
  if (g < 10) return "Grades 7–9 (lower secondary)"; if (g < 12) return "Grades 10–11 (CSEC level)"; return "Sixth form / tertiary";
}

/* ---------- Key vocabulary ---------- */
export function keyTerms(text, n = 12) {
  const counts = {};
  for (const w of words(text)) if (w.length > 4 && !/^\d+$/.test(w)) counts[w] = (counts[w] || 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, n).map(([w]) => w);
}

const PREFIXES = { un: "not", re: "again", pre: "before", dis: "not / opposite", mis: "wrongly", sub: "under", inter: "between", trans: "across", "in": "not / into", im: "not / into", non: "not", over: "too much", under: "too little / below", anti: "against", auto: "self", bi: "two", tri: "three", micro: "small", tele: "far", photo: "light", geo: "earth", bio: "life", hydro: "water", therm: "heat" };
const SUFFIXES = { tion: "act or result of (noun)", sion: "act or state (noun)", ment: "result of (noun)", ness: "state of (noun)", able: "can be (adjective)", ible: "can be (adjective)", ful: "full of", less: "without", ous: "full of (adjective)", ive: "tending to (adjective)", ist: "person who", er: "person or thing that", ly: "in a way (adverb)", ology: "study of", ise: "to make (verb)", ize: "to make (verb)" };
export function wordParts(word) {
  const w = word.toLowerCase(), parts = [];
  const pre = Object.keys(PREFIXES).sort((a, b) => b.length - a.length).find(p => w.startsWith(p) && w.length > p.length + 3);
  const suf = Object.keys(SUFFIXES).sort((a, b) => b.length - a.length).find(s => w.endsWith(s) && w.length > s.length + 3);
  if (pre) parts.push(`${pre}- = ${PREFIXES[pre]}`);
  if (suf) parts.push(`-${suf} = ${SUFFIXES[suf]}`);
  return parts.join("; ");
}

/* ---------- Questions from a text ---------- */
export function questionsFromText(text, n = 6) {
  const sents = sentences(text).filter(s => s.split(" ").length >= 6);
  const terms = keyTerms(text, 20);
  const cloze = [];
  for (const s of sents) {
    const t = terms.find(t => new RegExp("\\b" + t + "\\b", "i").test(s));
    if (t && !cloze.find(c => c.answer === t)) cloze.push({ type: "Gap fill", q: s.replace(new RegExp("\\b" + t + "\\b", "i"), "________"), answer: t });
    if (cloze.length >= Math.ceil(n / 2)) break;
  }
  const main = terms[0] || "the text";
  const open = [
    { type: "Literal (find it)", q: `According to the text, what is said about ${main}?`, answer: "Answer found directly in the text." },
    { type: "Main idea", q: "What is the main idea of this text? Give it in one sentence.", answer: "One-sentence summary in the learner's own words." },
    { type: "Inference (think and search)", q: `Why do you think the writer included the information about ${terms[1] || main}? Use evidence from the text.`, answer: "Reasoned answer with a quotation or detail." },
    { type: "Vocabulary in context", q: `What does the word "${terms[2] || main}" mean in this text? How do you know?`, answer: "Meaning plus the clue used." },
    { type: "Evaluate (on my own)", q: "Do you agree with the writer's view? Give two reasons, one from the text and one from your own experience in the Caribbean.", answer: "Opinion supported by evidence." },
    { type: "Summary", q: "Write a summary of the text in no more than 40 words.", answer: "Key points only, in the learner's own words." }
  ];
  return [...cloze, ...open].slice(0, Math.max(n, cloze.length + 3));
}

/* ---------- Exit tickets and starters ---------- */
export function exitTicket(objectiveText, style = "3-2-1") {
  const c = String(objectiveText || "today's goal").replace(/\.$/, "");
  const styles = {
    "3-2-1": ["Write 3 things you learned today.", "Write 2 questions you still have.", `Write 1 sentence that shows you can ${c.charAt(0).toLowerCase() + c.slice(1)}.`],
    "Confidence check": [`How confident are you that you can ${c.charAt(0).toLowerCase() + c.slice(1)}? (1 = not yet, 4 = I could teach it)`, "Solve or answer this one question: ____________", "What would help you next lesson?"],
    "Muddiest point": ["What was the clearest part of today's lesson?", "What was the most confusing part (the 'muddiest point')?", "Write one example of today's learning."],
    "Hinge question": ["Choose the best answer (A–D) and give one reason.", "Option B shows a common mistake. What is the mistake?", "Rate how sure you are: guess / fairly sure / certain."]
  };
  return styles[style] || styles["3-2-1"];
}

/* ---------- Rubric builder ---------- */
export const LEVEL_SETS = {
  "Beginning–Extending (4)": ["Beginning", "Developing", "Secure", "Extending"],
  "CSEC-style (Excellent–Weak)": ["Weak", "Fair", "Good", "Excellent"],
  "Not yet–Mastered (3)": ["Not yet", "Approaching", "Mastered"]
};
export function buildRubric(criteria, levels) {
  const qual = { 0: "with significant gaps; needs close support", 1: "partly, with some errors or missing detail", 2: "accurately and clearly, with relevant detail", 3: "accurately, insightfully and independently, extending to new contexts" };
  const pick = i => qual[Math.round(i * 3 / Math.max(1, levels.length - 1))];
  return criteria.filter(Boolean).map(c => ({ criterion: c, levels: levels.map((l, i) => ({ level: l, descriptor: `${c.replace(/\.$/, "")} — ${pick(i)}.` })) }));
}

/* ---------- Report comments (strength + next step; no labels) ---------- */
const STRENGTH = ["shows a secure grasp of", "is developing confidence with", "has made a start with", "explains clearly how to"];
const NEXT = {
  0: "The next step is to practise this regularly with support, beginning with simple examples.",
  1: "The next step is to check work carefully and explain each step in full sentences.",
  2: "The next step is to apply this in less familiar problems and explain the reasoning.",
  3: "The next step is to take on extension tasks and help explain ideas to others."
};
export function reportComment({ name = "This learner", area = "the topic", level = 2, effort = "", tone = "warm" }) {
  const lv = Math.max(0, Math.min(3, Number(level)));
  const s = lv >= 2 ? `${name} ${STRENGTH[lv === 3 ? 3 : 0]} ${area}.` : lv === 1 ? `${name} ${STRENGTH[1]} ${area}.` : `${name} ${STRENGTH[2]} ${area}.`;
  const e = effort ? ` ${name} ${effort.replace(/\.$/, "")}.` : "";
  const close = tone === "formal" ? "" : " Well done for the effort so far.";
  return `${s}${e} ${NEXT[lv]}${close}`.replace(/\s+/g, " ").trim();
}

/* ---------- Teaching at the Right Level (TaRL): grouping by level, not grade ---------- */
export const TARL = {
  reading: ["Beginner", "Letter", "Word", "Paragraph", "Story"],
  maths: ["Beginner", "Number recognition 1–9", "Number recognition 10–99", "Subtraction", "Division"]
};
export const TARL_ACTIVITIES = {
  reading: {
    Beginner: ["Letter–sound songs and actions with local words (mango, pan, dog).", "Picture talk: name objects, clap syllables, find first sounds.", "Trace letters in sand or on slates."],
    Letter: ["Letter-sound cards: say the sound, then a word starting with it.", "Build simple words (c-a-t, p-o-t) with letter cards.", "Daily 5-minute sound drill, then a word game."],
    Word: ["Word-building with consonant blends; read word lists aloud in pairs.", "Make and read short sentences from word cards.", "Read simple labelled pictures and match words to them."],
    Paragraph: ["Read short paragraphs aloud in pairs; partner tracks with a finger.", "Ask and answer 'who, what, where' questions about the paragraph.", "Re-read for fluency, then retell in own words."],
    Story: ["Read a short story; discuss characters and events.", "Answer 'why' and 'what if' questions; write a new ending.", "Move on to grade-level comprehension and writing tasks."]
  },
  maths: {
    Beginner: ["Count real objects (bottle caps, seeds) to 10; match numerals.", "Number songs and finger counting.", "Sort and compare groups: more, fewer, same."],
    "Number recognition 1–9": ["Number cards and bundles of sticks; show and say numbers.", "Number line hops to 20.", "Simple addition with objects."],
    "Number recognition 10–99": ["Bundles of tens and ones to build two-digit numbers.", "Place-value cards; compare numbers.", "Addition with regrouping using bundles, then on paper."],
    Subtraction: ["Subtraction with bundles, then with regrouping.", "Market-shop word problems with play money (JMD).", "Begin multiplication as repeated addition."],
    Division: ["Sharing objects equally; link to multiplication facts.", "Word problems with sharing and grouping.", "Move on to grade-level fractions and operations."]
  }
};
export function tarlGroups(rows, domain = "reading") {
  const levels = TARL[domain];
  const groups = levels.map(l => ({ level: l, learners: [], activities: TARL_ACTIVITIES[domain][l] }));
  for (const r of rows) {
    const g = groups.find(x => x.level === r.level);
    if (g && r.learner) g.learners.push(r.learner);
  }
  return groups;
}
export function parseTarl(text, domain = "reading") {
  const levels = TARL[domain];
  return String(text).split(/\r?\n/).map(l => l.split(/,|\t/).map(x => x.trim())).filter(r => r[0]).map(r => {
    const raw = (r[1] || "").toLowerCase();
    const idx = /^\d$/.test(raw) ? Number(raw) : levels.findIndex(l => l.toLowerCase().startsWith(raw) || raw.startsWith(l.toLowerCase().split(" ")[0]));
    return { learner: r[0], level: levels[idx] || levels[0], given: r[1] || "" };
  });
}

/* ---------- Family letter ---------- */
export function familyLetter({ teacher = "", school = "", topic = "", objective = "", activities = [], language = "" }) {
  const lines = [
    "Dear Parent or Guardian,",
    "",
    `This week in class we are learning about ${topic || "a new topic"}.${objective ? ` Our goal: children can ${objective.charAt(0).toLowerCase() + objective.slice(1).replace(/\.$/, "")}.` : ""}`,
    "",
    "Here are some easy ways to help at home. You do not need to buy anything.",
    ...(activities.length ? activities : ["Ask your child to tell you one thing they learned today.", "Look for the topic at home, in the yard or at the market. Talk about it together.", "Read together for 10 to 15 minutes, in any language you share."]).map(a => "• " + a),
    "",
    "Praise hard work, not just right answers. It is fine to say: \"I don't know. Let's find out together.\"",
    language ? `Please talk about it with your child in ${language} too. It helps them learn.` : "",
    "",
    "If you have questions, send a note or call the school.",
    "",
    "Thank you for your support,",
    teacher || "Class Teacher",
    school
  ];
  return lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n").trim();
}

/* ---------- CXC SBA AI-use kit (based on CXC's 2026 position) ---------- */
export function aiDisclosure({ student = "", subject = "", task = "", tools = "", uses = [], prompts = "", edits = "" }) {
  return [
    "AI USE DECLARATION — School-Based Assessment",
    `Candidate: ${student || "________________"}    Subject: ${subject || "________________"}`,
    `SBA task: ${task || "________________"}`,
    "",
    `AI tool(s) used: ${tools || "None"}`,
    "What I used AI for:",
    ...(uses.length ? uses.map(u => "☑ " + u) : ["☐ Not used"]),
    "",
    "Key prompts I used (attach a copy of the full conversation if required):",
    prompts || "________________________________________________",
    "",
    "What I changed, checked or wrote myself:",
    edits || "________________________________________________",
    "",
    "I confirm that the ideas, analysis and final wording are my own, that I have checked all AI-assisted content for accuracy, and that every source, including AI, is acknowledged.",
    "",
    "Candidate signature: ______________   Date: ________",
    "Teacher signature: ______________   Date: ________",
    "",
    "Use with your school's official CXC SBA AI Disclosure Form; this sheet does not replace it."
  ].join("\n");
}

export function newRow(prefix) { return uid(prefix); }

/* ---------- TVET: competency-based education and training (CBET) ---------- */
/* Parse "Element: ..." lines followed by performance criteria lines starting with "-" or "•". */
export function parseUnit(text) {
  const elements = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    if (/^[-•*]|^\d+\.\d+/.test(line) && elements.length) elements[elements.length - 1].criteria.push(line.replace(/^[-•*]\s*|^\d+\.\d+\s*/, ""));
    else elements.push({ element: line.replace(/^(element\s*\d*[:.)-]?|\d+[.)])\s*/i, ""), criteria: [] });
  }
  return elements;
}

export function assessorChecklist({ unit = "", candidate = "", assessor = "", qualification = "", elements = [], methods = [] }) {
  const lines = [
    `ASSESSMENT RECORD — ${unit || "Unit of competency"}`,
    `Qualification: ${qualification || "________________"}`,
    `Candidate: ${candidate || "________________"}    Assessor: ${assessor || "________________"}    Date: ________`,
    `Assessment methods: ${methods.length ? methods.join(", ") : "Observation, oral questioning, product/portfolio evidence"}`,
    ""
  ];
  elements.forEach((e, i) => {
    lines.push(`ELEMENT ${i + 1}: ${e.element}`);
    (e.criteria.length ? e.criteria : ["(add performance criteria)"]).forEach((c, j) => lines.push(`  ${i + 1}.${j + 1} ${c}   [ C ]  [ NYC ]  Evidence: ____________`));
    lines.push("");
  });
  lines.push("Underpinning knowledge questions asked and responses: ______________________", "",
    "OUTCOME:  [ Competent ]   [ Not yet competent ]", "Feedback to candidate (strengths and what to do next): ______________________", "",
    "Candidate signature: ________   Assessor signature: ________   Internal verifier: ________",
    "C = competent, NYC = not yet competent. Judge against every performance criterion, using valid, sufficient, current and authentic evidence.");
  return lines.join("\n");
}

export function portfolioLog({ candidate = "", unit = "", rows = 8 }) {
  return [`EVIDENCE PORTFOLIO LOG — ${unit || "Unit"}`, `Candidate: ${candidate || "________________"}`, "",
    "No. | Date | Evidence (photo, product, witness statement, log sheet, test) | Element / criteria covered | Where it is filed | Assessor check",
    ...Array.from({ length: rows }, (_, i) => `${i + 1}. | ____ | ______________________ | ________ | ________ | ____`)].join("\n");
}

export function workplaceSimulation({ occupation = "", task = "", setting = "", hazards = "", minutes = 60 }) {
  return [
    `WORKPLACE SIMULATION — ${occupation || "Occupation"}`,
    `Setting: ${setting || "Training workshop set up as a real workplace"}`,
    `Duration: ${minutes} minutes`, "",
    "Brief to candidate:",
    `You are working as a ${occupation || "trainee"}. ${task || "A customer has requested a job. Complete it to industry standard."} Plan the job, prepare tools and materials, work safely, check the quality of your work and report to your supervisor.`, "",
    "Before you start: health and safety",
    `• Identify hazards${hazards ? ": " + hazards : ""}; choose and wear the right PPE.`, "• Check tools and equipment are safe to use.", "",
    "Twists the assessor may introduce (choose one):",
    "• A material or part is not available — what do you do?", "• The customer changes the request halfway through.", "• A co-worker does something unsafe.", "",
    "Assessor observes: planning · safe work practice · technical accuracy · time management · communication with customer/supervisor · clean-up and record keeping.",
    "Debrief questions: What went well? What would you do differently on a real site? Which standard or regulation applied?"
  ].join("\n");
}

export function rplSelfCheck(elements = []) {
  return ["RECOGNITION OF PRIOR LEARNING — self-assessment", "For each statement tick: I do this regularly / I have done this sometimes / I have not done this. Note where you did it and who could confirm it.", "",
    ...elements.flatMap((e, i) => [`${i + 1}. ${e.element}`, ...e.criteria.map(c => `   ☐ regularly  ☐ sometimes  ☐ not yet — ${c}  (Where/who: ____________)`)]),
    "", "Bring evidence of your experience (photos of work, letters from employers, certificates) to the assessment centre."].join("\n");
}
