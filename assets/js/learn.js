/* Caribbean LearningOS — Learner Studio engine. Conceptualised by Dr. Rohan Jowallah.
 * Turns official curriculum objectives into study units for learners and families:
 * tracks → subjects → modules → units, a study page for each unit, instant rubric feedback,
 * five mastery levels with a grown-up's sign-off, a placement check, a 13-week term plan with
 * spaced returns, and a family report. Pure functions: no DOM, no network, no learner names. */
import { bloomLevel, words, matchMisconceptions, DATA } from "./engine.js";

/* ---------- Tracks: where a learner is in the system ---------- */
export const TRACKS = [
  { id: "csec", name: "CSEC", full: "CXC CSEC · Forms 4–5", who: "Secondary, Forms 4–5", test: o => o.jurisdiction === "CXC" && o.level === "Secondary" && !/CCSLC/i.test(o.grade) },
  { id: "cape", name: "CAPE", full: "CXC CAPE · Sixth form", who: "Sixth form, Units 1 and 2", test: o => o.jurisdiction === "CXC" && o.level === "Sixth form" },
  { id: "cvq", name: "CVQ", full: "CXC CVQ · Technical and vocational", who: "CVQ Levels 1 and 2", test: o => o.jurisdiction === "CXC" && o.level === "Technical and vocational" },
  { id: "ccslc", name: "CCSLC", full: "CXC CCSLC · Forms 1–3", who: "Lower secondary", test: o => o.jurisdiction === "CXC" && /CCSLC/i.test(o.grade) },
  { id: "jm-pri", name: "Jamaica Primary", full: "Jamaica · Grades 1–6 (PEP years)", who: "Primary, Grades 1–6", test: o => o.jurisdiction === "JM" && o.level === "Primary" },
  { id: "jm-sec", name: "Jamaica Grades 7–9", full: "Jamaica · Grades 7–9", who: "Lower secondary", test: o => o.jurisdiction === "JM" && o.level === "Secondary" },
  { id: "tt-pri", name: "T&T Primary", full: "Trinidad and Tobago · Infants to Standard 5 (SEA years)", who: "Primary", test: o => o.jurisdiction === "TT" && o.level === "Primary" },
  { id: "tt-sec", name: "T&T Forms 1–3", full: "Trinidad and Tobago · Forms 1–3", who: "Lower secondary", test: o => o.jurisdiction === "TT" && o.level === "Secondary" },
  { id: "bb-pri", name: "Barbados Primary", full: "Barbados · Classes 1–4", who: "Primary", test: o => o.jurisdiction === "BB" && o.level === "Primary" },
  { id: "bb-nvq", name: "Barbados NVQ", full: "Barbados · NVQB Level 1", who: "Technical and vocational", test: o => o.jurisdiction === "BB" && o.level === "Technical and vocational" }
];
export const trackOf = id => TRACKS.find(t => t.id === id);

/* "English A (English Language)" and "English A" are one subject for a learner. */
export function subjectKey(name, all) {
  const base = String(name).replace(/\s*\([^)]*\)\s*$/, "").trim();
  return base !== name && all.has(base) ? base : name;
}
const numCmp = (a, b) => String(a || "").localeCompare(String(b || ""), undefined, { numeric: true });
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Build the learner catalogue once from the objective pack. */
export function buildCatalogue(pack) {
  const cat = {}, ORDER = new Map(pack.map((o, i) => [o, i]));
  for (const t of TRACKS) {
    const objs = pack.filter(t.test);
    const names = new Set(objs.map(o => o.subject));
    const bySub = new Map();
    for (const o of objs) { const k = subjectKey(o.subject, names); if (!bySub.has(k)) bySub.set(k, []); bySub.get(k).push(o); }
    const subjects = [...bySub].map(([name, list]) => {
      const sorted = list.slice().sort((a, b) => numCmp(a.grade, b.grade) || (ORDER.get(a) - ORDER.get(b)));
      const useGrade = !/^(csec|cvq|ccslc)$/.test(t.id) && new Set(sorted.map(o => o.grade)).size > 1;
      const mods = new Map();
      for (const o of sorted) {
        const m = (useGrade ? o.grade + " · " : "") + (o.strand || "Core");
        if (!mods.has(m)) mods.set(m, []);
        mods.get(m).push(o);
      }
      let entries = [...mods];
      const numbered = entries.filter(([t]) => /(^|· )(Module|Unit|Section|Strand|Topic)\s*\d/i.test(t)).length;
      if (numbered >= entries.length * 0.8) { const lead = t => { const m = /(Module|Unit|Section|Strand|Topic)\s*(\d+|[A-Z]\b)/i.exec(t); return m ? m[2] : "~"; }; entries = entries.map((e, i) => [e, i]).sort((a, b) => numCmp(lead(a[0][0]), lead(b[0][0])) || a[1] - b[1]).map(x => x[0]); }
      const modules = entries.map(([title, units], i) => ({ id: `${t.id}~${slug(name)}~${i}`, n: i + 1, title, units }));
      return { id: `${t.id}~${slug(name)}`, track: t.id, name, modules, units: modules.flatMap(m => m.units) };
    }).sort((a, b) => a.name.localeCompare(b.name));
    cat[t.id] = { ...t, subjects, units: objs.length };
  }
  return cat;
}
export function findSubject(cat, id) {
  const [tr] = String(id).split("~");
  return cat[tr]?.subjects.find(s => s.id === id) || null;
}

/* ---------- The study page for one unit ---------- */
const BLOOM_HELP = {
  Remember: "recall it accurately: names, facts, terms",
  Understand: "explain it in your own words and give an example",
  Apply: "use it to solve a problem or do a task",
  Analyse: "break it into parts and see how the parts connect",
  Evaluate: "judge it and back your judgement with reasons",
  Create: "put ideas together to make something new"
};
const CONTEXTS = {
  maths: ["prices at a roadside fruit stand", "a cricket scorecard", "rainfall over a hurricane season", "sharing fish from a morning catch", "a bus fare from town to country", "tiling a verandah floor", "a phone credit top-up plan"],
  literacy: ["a folk tale told on a veranda", "a radio call-in programme", "a school notice about a sports day", "a letter to the editor about the beach", "a carnival or festival programme", "a WhatsApp message to a cousin abroad"],
  science: ["a school garden after heavy rain", "a coral reef off the coast", "a coal-pot or gas stove in the kitchen", "a sugar factory or rum distillery", "a mangrove swamp", "a solar panel on a community centre"],
  social: ["a parish or regional council meeting", "a family that has migrated to Toronto or London", "a hurricane shelter plan", "a village market on Saturday", "a CARICOM trade agreement", "a local heritage site"],
  business: ["a cook shop selling lunch", "a family's small farm stall", "a craft vendor near the cruise pier", "a barber shop's weekly takings", "a credit union savings plan", "a tour operator's busy season"],
  tech: ["a community radio station's computer", "a school's computer lab", "a small business website", "a phone-based payment", "a spreadsheet for a youth club budget"],
  tvet: ["a job for a customer in your community", "a hotel or resort workplace", "a site supervisor's safety check", "a workshop with shared tools", "a client who needs the work finished by Friday"],
  languages: ["ordering food on a trip to Martinique or Puerto Rico", "meeting an exchange student from Venezuela or Haiti", "a menu in a Spanish-speaking market", "directions in a French-speaking island"],
  arts: ["a Jonkonnu or Carnival costume", "a steelpan or mento performance", "a mural on a school wall", "a dub poem at a school concert"],
  general: ["your community", "a Caribbean family you know", "your school", "a news story from the region"]
};
export function familyOf(subject = "", track = "") {
  const s = String(subject).toLowerCase();
  if (/cvq|nvq/.test(track)) return "tvet";
  if (/math|accounts|statistic|numeracy/.test(s)) return "maths";
  if (/spanish|french|portuguese|foreign/.test(s)) return "languages";
  if (/english|language arts|literature|communication|reading/.test(s)) return "literacy";
  if (/biolog|chemi|physic|science|agri|health|nutrition|environment/.test(s)) return "science";
  if (/business|economics|accounting|management|office|entrepren/.test(s)) return "business";
  if (/information|computer|technology|edpm|digital|data/.test(s)) return "tech";
  if (/history|geograph|social|sociolog|caribbean studies|civics|religious/.test(s)) return "social";
  if (/art|music|drama|theatre|dance|visual/.test(s)) return "arts";
  return "general";
}
const LEARN_IT = {
  maths: ["Look at one worked example in your textbook or notes. Cover the working and do it again yourself.", "Write each step on its own line and say why you did it.", "Check your answer a second way (estimate, substitute back, or draw it)."],
  literacy: ["Find a short text that uses this skill and read it twice: once for meaning, once to see how it was written.", "Underline the exact words that show the skill in action.", "Write two or three sentences of your own that use it."],
  science: ["Draw a labelled diagram of the idea before you write about it.", "Link cause and effect: what happens, then why it happens.", "Connect it to something you can see or test at home."],
  social: ["Write who, what, where, when and why for the idea.", "Find one Caribbean example and one from somewhere else, and compare them.", "Ask yourself: who benefits, and who is left out?"],
  business: ["Define the key terms in your own words.", "Work through one small Caribbean business example with real numbers.", "Say what a manager or owner should do next, and why."],
  tech: ["Do it, don't just read it: open the software or write the steps.", "Write a short checklist another learner could follow.", "Test what you made and fix one thing."],
  tvet: ["Read the task and list the tools, materials and safety steps first.", "Practise the task, or walk through it step by step, as if a customer were waiting.", "Check your work against the standard and note one thing to improve."],
  languages: ["Learn five key words and say them aloud.", "Use them in a short real-life dialogue.", "Record yourself, listen, and fix one sound or word."],
  arts: ["Look at or listen to one Caribbean example closely.", "Name the elements you notice and how they make you feel.", "Make a quick sketch, rhythm or short piece of your own."],
  general: ["Read the goal and say it in your own words.", "Find one example from your own life.", "Explain it to someone at home in under a minute."]
};
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const pick = (list, seed) => list[seed % list.length];
export const clauseOf = t => { const s = String(t || "").trim().replace(/\.$/, ""); return s.charAt(0).toLowerCase() + s.slice(1); };
const keyWordsOf = text => {
  const seen = new Set(), out = [];
  for (const w of words(text).filter(w => w.length > 4)) if (!seen.has(w)) { seen.add(w); out.push(w); }
  return out.sort((a, b) => b.length - a.length).slice(0, 4);
};

export function studyUnit(o, track = "", subject = o.subject) {
  const seed = hash(o.id), fam = familyOf(subject, track);
  const bloom = bloomLevel(o.text), clause = clauseOf(o.text), ctx = pick(CONTEXTS[fam], seed);
  const keyWords = keyWordsOf(o.text);
  const mis = matchMisconceptions(DATA.misconceptions || [], { text: o.text, topic: o.strand, subject, level: o.level }, 1)[0] || null;
  const checks = [
    { kind: "Explain", q: `In your own words, what does it mean to ${clause}?` },
    /Apply|Analyse|Evaluate|Create/.test(bloom) || fam === "maths"
      ? { kind: "Apply", q: `Make up one example using ${ctx}, then work through it to show you can ${clause}.` }
      : { kind: "Connect", q: `Give one example from ${ctx} that shows this idea at work.` },
    /Analyse|Evaluate|Create/.test(bloom)
      ? { kind: "Think deeper", q: `Compare two different ways to ${clause}. Which works better here, and why?` }
      : { kind: "Think deeper", q: `What mistake might a classmate make here, and how would you help them fix it?` }
  ];
  if (mis) checks.push({ kind: "Spot the error", q: `Some learners think this: "${mis.misconception}" What is wrong with that, and what is true instead?` });
  if (/^(csec|cape)$/.test(track)) checks.push({ kind: "Exam style", q: `Exam practice: in a short, well-organised answer (or a full worked solution), ${clause}. Aim for about 4 marks' worth of detail.` });
  return {
    id: o.id, objective: o.text, code: o.code || "", source: o.source || "", page: o.page || "", url: o.url || "", paraphrase: !!o.paraphrase,
    bloom, bloomHelp: BLOOM_HELP[bloom] || BLOOM_HELP.Understand, family: fam, context: ctx, keyWords,
    steps: [
      { h: "Get the big idea", t: `Your goal: ${o.text.replace(/\.?$/, ".")} The action word tells you what you must be able to do: ${BLOOM_HELP[bloom] || BLOOM_HELP.Understand}.` },
      { h: "Learn it", t: LEARN_IT[fam].join(" ") },
      { h: "See it in the Caribbean", t: `Picture this idea in ${ctx}. Where would it show up, and why would it matter there?` },
      { h: "Try it", t: "Answer the questions below. Write your answer, then press Check my answer for instant feedback." },
      { h: "Teach it back", t: "Explain it to someone at home, or record a one-minute voice note. If you can teach it, you know it." }
    ],
    checks, misconception: mis ? { text: mis.misconception, fix: mis.address, context: mis.caribbeanContext } : null
  };
}

/* ---------- Instant rubric feedback: works offline, never pretends to mark accuracy ---------- */
export const RUBRIC = [
  ["words", "Uses the key words"],
  ["example", "Gives an example or working"],
  ["reason", "Explains the reasoning"],
  ["full", "Says enough"]
];
export function autoFeedback(answer, unit) {
  const a = String(answer || "").trim(), low = a.toLowerCase(), n = a.split(/\s+/).filter(Boolean).length;
  const maths = unit.family === "maths";
  const used = unit.keyWords.filter(k => low.includes(k.slice(0, Math.max(4, k.length - 2))));
  const hasWorking = /[=+\-×÷*/^]/.test(a) && /\d/.test(a);
  const res = {
    words: used.length >= Math.min(2, unit.keyWords.length) ? 2 : used.length ? 1 : 0,
    example: /for example|for instance|e\.g\.|such as|like when|in my community|imagine/.test(low) || (maths && hasWorking) ? 2 : /\d/.test(a) ? 1 : 0,
    reason: (low.match(/because|so that|therefore|this means|which shows|as a result|since|so /g) || []).length >= 2 ? 2 : /because|so that|therefore|this means|which shows|as a result|since/.test(low) ? 1 : 0,
    full: n >= (maths ? 12 : 40) ? 2 : n >= (maths ? 5 : 15) ? 1 : 0
  };
  const tips = {
    words: [`Use the subject words, for example: ${unit.keyWords.slice(0, 3).join(", ") || "the words in the goal"}.`, `Good start on subject words. Try to use ${unit.keyWords.filter(k => !used.includes(k)).slice(0, 2).join(" and ") || "one more key word"} as well.`, "You used the key words well."],
    example: [maths ? "Show your working, step by step, with numbers." : `Add an example, perhaps from ${unit.context}.`, "Make your example clearer: say exactly how it shows the idea.", maths ? "Your working is shown." : "You backed your answer with an example."],
    reason: ["Explain why: use 'because' or 'this means'.", "You started to explain. Add one more 'because' to link your ideas.", "Your reasoning is clear."],
    full: ["Write more: a full answer usually needs a few sentences.", "Nearly there: add one more sentence or step.", "Your answer is a good length."]
  };
  const score = Object.values(res).reduce((s, v) => s + v, 0);
  return {
    score, max: 8, parts: RUBRIC.map(([k, label]) => ({ key: k, label, got: res[k], tip: tips[k][res[k]] })),
    summary: score >= 7 ? "Strong answer. Now check it is correct against your notes or textbook." : score >= 4 ? "Good progress. Follow the tips below, then try again." : "Keep going. Use the tips below to build a fuller answer.",
    note: "This check looks at how you built your answer. It cannot tell whether every fact is correct, so check against your notes or ask your teacher."
  };
}

/* ---------- Progress, mastery and sign-off ---------- */
export const LEVELS = [
  { n: 1, name: "Starting", from: 0, blurb: "Getting to know the subject's big ideas." },
  { n: 2, name: "Building", from: 20, blurb: "Securing the basics, one module at a time." },
  { n: 3, name: "Connecting", from: 40, blurb: "Linking ideas across modules." },
  { n: 4, name: "Applying", from: 60, blurb: "Using the ideas in exam-style and real tasks." },
  { n: 5, name: "Mastering", from: 80, blurb: "Confident across the subject; ready for the exam or next level." }
];
/* Conf: 0 not yet, 1 a little, 2 mostly, 3 can do it and explain it. */
export function unitStatus(p) {
  if (!p) return "new";
  if (p.checked || (p.conf >= 3 && (p.best || 0) >= 6)) return "secure";
  if (p.conf >= 2 || (p.best || 0) >= 4) return "growing";
  return "started";
}
export function mastery(subject, progress = {}, signoffs = []) {
  const units = subject.units;
  const st = units.map(u => unitStatus(progress[u.id]));
  const secure = st.filter(s => s === "secure").length, growing = st.filter(s => s === "growing").length, started = st.filter(s => s !== "new").length;
  const pct = units.length ? Math.round(((secure + growing * 0.5) / units.length) * 100) : 0;
  const earned = [...LEVELS].reverse().find(l => pct >= l.from) || LEVELS[0];
  const confirmed = Math.max(1, ...signoffs.filter(s => s.subject === subject.id).map(s => s.level));
  const modules = subject.modules.map(m => {
    const s = m.units.map(u => unitStatus(progress[u.id]));
    const sec = s.filter(x => x === "secure").length, gr = s.filter(x => x === "growing").length, any = s.filter(x => x !== "new").length;
    const mp = Math.round(((sec + gr * 0.5) / m.units.length) * 100);
    return { id: m.id, n: m.n, title: m.title, total: m.units.length, secure: sec, growing: gr, started: any, pct: mp, status: !any ? "Not started" : mp >= 75 ? "Secure" : mp >= 45 ? "Growing" : mp >= 15 ? "Developing" : "Focus next" };
  });
  return { total: units.length, secure, growing, started, pct, earned, confirmed, canMoveUp: earned.n > confirmed, modules };
}

/* ---------- Placement check ---------- */
export function diagnosticItems(subject, max = 12) {
  const mods = subject.modules, items = [];
  const per = Math.max(1, Math.floor(max / mods.length));
  for (const m of mods) {
    const step = m.units.length / per;
    for (let i = 0; i < per && items.length < max; i++) { const u = m.units[Math.floor(i * step)]; if (u && !items.find(x => x.id === u.id)) items.push({ id: u.id, module: m.id, moduleTitle: m.title, text: u.text }); }
    if (items.length >= max) break;
  }
  return items;
}
export function placement(subject, answers = {}) {
  const items = diagnosticItems(subject);
  const by = new Map();
  for (const it of items) { if (answers[it.id] === undefined) continue; if (!by.has(it.module)) by.set(it.module, []); by.get(it.module).push(Number(answers[it.id])); }
  const modules = subject.modules.map(m => {
    const v = by.get(m.id); if (!v) return { id: m.id, n: m.n, title: m.title, status: "Not checked", avg: null };
    const avg = v.reduce((s, x) => s + x, 0) / v.length;
    return { id: m.id, n: m.n, title: m.title, avg, status: avg >= 2.5 ? "Secure" : avg >= 1.75 ? "Growing" : avg >= 1 ? "Developing" : "Focus next" };
  });
  const checked = modules.filter(m => m.avg !== null);
  const overall = checked.length ? checked.reduce((s, m) => s + m.avg, 0) / checked.length : 0;
  const start = checked.find(m => m.status === "Focus next") || checked.find(m => m.status === "Developing") || checked.find(m => m.status === "Growing") || modules[0];
  const level = LEVELS[Math.min(4, Math.max(0, Math.round(overall * 4 / 3)))];
  return { modules, overall, start, level, answered: by.size ? [...by.values()].flat().length : 0, of: items.length };
}

/* ---------- 13-week term: 12 teaching weeks in six two-week cycles, then consolidation.
 * Each unit comes back for a quick retrieval check about 3 and 10 weeks after it is first studied. */
export function termPlan(subject, { fromModule = 0, perWeek = 0 } = {}) {
  const units = subject.modules.slice(fromModule).flatMap(m => m.units.map(u => ({ id: u.id, text: u.text, module: m.title })));
  const per = perWeek || Math.min(6, Math.max(1, Math.ceil(units.length / 12)));
  const weeks = [];
  for (let w = 1; w <= 13; w++) {
    const fresh = w <= 12 ? units.slice((w - 1) * per, w * per) : [];
    const back3 = w > 3 && w - 3 <= 12 ? units.slice((w - 4) * per, (w - 3) * per) : [];
    const back10 = w > 10 ? units.slice((w - 11) * per, (w - 10) * per) : [];
    weeks.push({ week: w, cycle: w <= 12 ? Math.ceil(w / 2) : null, consolidation: w === 13, fresh, review: [...back3, ...back10] });
  }
  const covered = Math.min(units.length, per * 12);
  return { per, weeks, covered, total: units.length, left: units.length - covered };
}

/* ---------- Family report ---------- */
export function familyReport(cat, learner = {}, now = new Date()) {
  const progress = learner.units || {}, signoffs = learner.signoffs || [];
  const touched = new Set(Object.keys(progress));
  const subjects = [];
  for (const t of Object.values(cat)) for (const s of t.subjects) {
    if (!s.units.some(u => touched.has(u.id)) && !(learner.diag || {})[s.id]) continue;
    const m = mastery(s, progress, signoffs);
    const tried = m.modules.filter(x => x.started);
    const strong = tried.slice().sort((a, b) => b.pct - a.pct)[0];
    const d = (learner.diag || {})[s.id], placed = d ? m.modules.find(x => x.id === placement(s, d.answers).start?.id) : null;
    const focus = (placed && placed.status !== "Secure" ? placed : null) || tried.filter(x => x !== strong && x.status !== "Secure").sort((a, b) => a.pct - b.pct)[0] || m.modules.find(x => !x.started);
    const last = s.units.map(u => progress[u.id]?.at || "").sort().pop() || "";
    subjects.push({ id: s.id, name: s.name, track: t.name, ...m, strong, focus, last,
      next: m.canMoveUp ? `Ready to move up to ${m.earned.name}: a parent or teacher can confirm it.` : focus ? `Next: spend two short sessions on “${focus.title}”.` : "Next: start the first module." });
  }
  const week = new Date(now - 7 * 864e5).toISOString().slice(0, 10);
  const days = new Set(Object.values(progress).map(p => (p.at || "").slice(0, 10)).filter(d => d >= week));
  const thisWeek = Object.values(progress).filter(p => (p.at || "") >= week).length;
  return { subjects, daysActive: days.size, unitsThisWeek: thisWeek, secureTotal: subjects.reduce((s, x) => s + x.secure, 0) };
}

/* ---------- Maths notation → MathML (fractions, powers, roots, matrices) ---------- */
const MESC = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export function tokenize(src) {
  const out = []; const s = String(src).replace(/\*/g, "×").replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/!=/g, "≠");
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^\d+(\.\d+)?/.exec(s.slice(i)); if (num) { out.push({ t: "n", v: num[0] }); i += num[0].length; continue; }
    if (s.startsWith("sqrt", i)) { out.push({ t: "sqrt" }); i += 4; continue; }
    if (s.startsWith("pi", i) && !/[a-z]/i.test(s[i + 2] || "")) { out.push({ t: "i", v: "π" }); i += 2; continue; }
    if (/[a-zA-Zα-ωπθ]/.test(c)) { out.push({ t: "i", v: c }); i++; continue; }
    out.push({ t: "o", v: c }); i++;
  }
  return out;
}
export function toMathML(src) {
  const tk = tokenize(src); let p = 0;
  const peek = () => tk[p], eat = v => (tk[p] && tk[p].v === v ? tk[p++] : null);
  const unwrap = x => x.paren ? x.inner : x.ml;
  function atom() {
    const t = tk[p];
    if (!t) return { ml: "<mrow></mrow>" };
    if (t.t === "n") { p++; return { ml: `<mn>${MESC(t.v)}</mn>` }; }
    if (t.t === "i") { p++; return { ml: `<mi>${MESC(t.v)}</mi>` }; }
    if (t.t === "sqrt") { p++; if (eat("(")) { const e = expr(); eat(")"); return { ml: `<msqrt>${e}</msqrt>` }; } const a = atom(); return { ml: `<msqrt>${a.ml}</msqrt>` }; }
    if (t.v === "(") { p++; const e = expr(); eat(")"); return { ml: `<mrow><mo>(</mo>${e}<mo>)</mo></mrow>`, paren: true, inner: `<mrow>${e}</mrow>` }; }
    if (t.v === "[") return matrix();
    if (t.v === "-") { p++; const a = atom(); return { ml: `<mrow><mo>−</mo>${a.ml}</mrow>` }; }
    p++; return { ml: `<mo>${MESC(t.v)}</mo>` };
  }
  function matrix() {
    eat("[");
    if (peek()?.v !== "[") { const e = expr(); eat("]"); return { ml: `<mrow><mo>[</mo>${e}<mo>]</mo></mrow>` }; }
    const rows = [];
    while (eat("[")) { const cells = [expr(true)]; while (eat(",")) cells.push(expr(true)); eat("]"); rows.push(cells); eat(","); }
    eat("]");
    return { ml: `<mrow><mo>(</mo><mtable>${rows.map(r => `<mtr>${r.map(c => `<mtd>${c}</mtd>`).join("")}</mtr>`).join("")}</mtable><mo>)</mo></mrow>` };
  }
  function power() { const b = atom(); if (eat("^")) { const e = atom(); return { ml: `<msup>${b.ml}${unwrap(e)}</msup>` }; } return b; }
  function term() {
    let a = power();
    while (peek()?.v === "/") { p++; const b = power(); a = { ml: `<mfrac>${unwrap(a)}${unwrap(b)}</mfrac>` }; }
    return a;
  }
  function expr(inCell) {
    let out = "";
    while (p < tk.length) {
      const t = peek();
      if (t.v === ")" || t.v === "]" || (inCell && t.v === ",")) break;
      if (t.t === "o" && "+-=<>≤≥≠×÷,".includes(t.v) && out) { p++; out += `<mo>${MESC(t.v === "-" ? "−" : t.v)}</mo>`; continue; }
      out += term().ml;
    }
    return out;
  }
  let body = "";
  while (p < tk.length) { body += expr(); if (p < tk.length) body += `<mo>${MESC(tk[p++].v)}</mo>`; }
  return `<math display="block"><mrow>${body}</mrow></math>`;
}
export const MATH_KEYS = [["a/b", "( )/( )", "Fraction"], ["x²", "^(2)", "Power"], ["xⁿ", "^( )", "Power of n"], ["√", "sqrt( )", "Square root"], ["[ ]", "[[ , ],[ , ]]", "2 by 2 matrix"], ["π", "pi", "Pi"], ["×", "×", "Times"], ["÷", "÷", "Divide"], ["≤", "≤", "Less than or equal"], ["≥", "≥", "Greater than or equal"], ["≠", "≠", "Not equal"]];

/* Pull the maths out of a sentence: "so 3/4 + 2^2 = 4.75 because" → ["3/4 + 2^2 = 4.75"]. */
export function mathBits(text) {
  const out = [];
  for (const line of String(text).split("\n")) {
    const chunks = line.replace(/\b(?!sqrt\b|pi\b)[A-Za-z]{2,}\b/g, "\u0000").split("\u0000");
    for (let c of chunks) {
      c = c.replace(/^[\s,.:;]+|[\s,.:;]+$/g, "");
      if (c.length >= 3 && /[\da-zπ)]/i.test(c) && /[=^\/√+×÷<>≤≥≠\]]|sqrt|\d\s*-\s*\d/.test(c)) out.push(c);
    }
  }
  return out.slice(0, 6);
}

/* ---------- Daily review: spaced retrieval, about 10 minutes a day ----------
 * Each studied unit sits in a box. Box n comes back after INTERVALS[n] days.
 * "Got it" moves it up a box, "Hard" keeps it, "Forgot" sends it back to the start. */
export const INTERVALS = [1, 3, 7, 21, 60];
const DAY = 864e5;
export function dueDate(p) {
  if (!p || !p.at) return null;
  if (p.rev?.due) return p.rev.due;
  return new Date(new Date(p.at).getTime() + INTERVALS[0] * DAY).toISOString();
}
export function dueUnits(cat, learner = {}, now = new Date(), max = 10) {
  const progress = learner.units || {}, seen = new Set(), out = [];
  for (const t of Object.values(cat)) for (const s of t.subjects) for (const m of s.modules) for (const u of m.units) {
    const p = progress[u.id]; if (!p || seen.has(u.id)) continue; seen.add(u.id);
    const due = dueDate(p); if (due && due <= now.toISOString()) out.push({ id: u.id, text: u.text, subject: s.id, subjectName: s.name, track: t.name, module: m.title, due, box: p.rev?.box || 0 });
  }
  out.sort((a, b) => a.due.localeCompare(b.due));
  return { due: out.length, today: out.slice(0, max) };
}
export function applyReview(p = {}, rating, now = new Date()) {
  const box0 = p.rev?.box || 0;
  const box = rating === "got" ? Math.min(INTERVALS.length - 1, box0 + 1) : rating === "forgot" ? 0 : box0;
  const days = rating === "hard" ? Math.max(1, Math.round(INTERVALS[box] / 2)) : INTERVALS[box];
  const next = { ...p, rev: { box, due: new Date(now.getTime() + days * DAY).toISOString(), last: now.toISOString(), n: (p.rev?.n || 0) + 1 } };
  if (rating === "forgot" && !p.checked) next.conf = Math.min(p.conf ?? 1, 1);
  return next;
}

/* ---------- Mock exam: timed, written, one question per module, marked by the rubric ---------- */
export function mockPaper(subject, track, { questions = 6, minutes = 0, seed = Date.now() } = {}) {
  const mods = subject.modules.filter(m => m.units.length);
  const n = Math.min(questions, Math.max(mods.length, 1) * 2, subject.units.length);
  const picks = []; let r = seed >>> 0;
  const rnd = k => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r % k; };
  for (let i = 0; picks.length < n && i < n * 6; i++) {
    const m = mods[i % mods.length], u = m.units[rnd(m.units.length)];
    if (!picks.find(x => x.id === u.id)) picks.push({ id: u.id, module: m.id, moduleTitle: m.title, text: u.text, marks: /Analyse|Evaluate|Create/.test(bloomLevel(u.text)) ? 8 : /Apply/.test(bloomLevel(u.text)) ? 6 : 4 });
  }
  const q = picks.map((p, i) => ({ ...p, n: i + 1, prompt: `${p.text.replace(/\.?$/, ".")} Answer fully: show working or give an example, explain your reasoning, and use the correct subject terms.` }));
  return { subject: subject.id, track, questions: q, minutes: minutes || Math.max(15, q.reduce((s, x) => s + x.marks, 0) * 2), totalMarks: q.reduce((s, x) => s + x.marks, 0) };
}
export function markMock(paper, answers = {}, unitFor) {
  const rows = paper.questions.map(q => {
    const a = String(answers[q.n] || "");
    const fb = autoFeedback(a, unitFor(q));
    const got = a.trim() ? Math.round((fb.score / fb.max) * q.marks) : 0;
    return { n: q.n, module: q.module, moduleTitle: q.moduleTitle, marks: q.marks, got, fb, answered: !!a.trim() };
  });
  const by = new Map();
  for (const r of rows) { const m = by.get(r.module) || { title: r.moduleTitle, got: 0, of: 0 }; m.got += r.got; m.of += r.marks; by.set(r.module, m); }
  const got = rows.reduce((s, r) => s + r.got, 0);
  const modules = [...by.values()].map(m => ({ ...m, pct: Math.round(m.got / m.of * 100) }));
  return { rows, got, of: paper.totalMarks, pct: Math.round(got / paper.totalMarks * 100), modules, weakest: modules.slice().sort((a, b) => a.pct - b.pct)[0] };
}
