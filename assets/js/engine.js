/* Caribbean LearningOS — core engine.
 * Pure functions only (no DOM, no network), so every rule here can be tested in Node.
 * Conceptualised by Dr. Rohan Jowallah.
 *
 * Provenance rule used everywhere: every piece of generated text carries one of
 *   "verified"  – curriculum text a person has checked against a named source document
 *   "suggested" – a pedagogical suggestion (template or AI) for the teacher to judge
 *   "check"     – information that needs human verification before use
 * The engine never invents curriculum codes. An objective without a verified source is labelled unverified.
 */

export const CYCLE = ["Plan", "Teach", "Assess", "Analyse", "Intervene", "Reassess", "Reflect", "Improve"];

export const LEVEL_INFO = {
  "Early childhood": { id: "early-childhood", needs: "Play-based learning, developmental observation and emergent literacy and numeracy.", focus: ["Play", "Oral language", "Observation", "Home–school partnership"] },
  "Primary": { id: "primary", needs: "Literacy, numeracy, foundational knowledge and early intervention.", focus: ["Foundational literacy", "Number sense", "PEP / CPEA / SEA readiness", "Early intervention"] },
  "Secondary": { id: "secondary", needs: "Subject mastery, examinations, inquiry and critical thinking.", focus: ["CSEC readiness", "Inquiry", "Critical thinking", "SBA and Paper 032 integrity"] },
  "Sixth form": { id: "sixth-form", needs: "Advanced subject knowledge and independent learning.", focus: ["CAPE units", "Independent study", "Research skills", "Internal assessment"] },
  "Technical and vocational": { id: "tvet", needs: "Competency assessment, workplace simulations and recognised qualifications (NVQ-J, CVQ, TTNVQ, BVQ).", focus: ["Competency-based assessment", "Workplace simulation", "Portfolio evidence", "Prior learning recognition"] },
  "Tertiary": { id: "tertiary", needs: "Research, academic literacy and professional development.", focus: ["Academic literacy", "Research methods", "Assessment design", "AI and integrity"] },
  "Special education": { id: "special-education", needs: "Individualised support, accessibility and differentiation — without AI diagnosis or labels.", focus: ["UDL", "Individual plans", "Access arrangements", "Family partnership"] },
  "Adult education": { id: "adult-education", needs: "Functional literacy, reskilling and lifelong learning.", focus: ["Functional literacy and numeracy", "Reskilling", "Learner dignity", "Flexible pacing"] },
  "Teacher education": { id: "teacher-education", needs: "Pedagogical development, reflective practice and professional judgement.", focus: ["Reflective practice", "Assessment literacy", "Critical AI literacy", "Action research"] }
};

export const LEVELS = [
  "Early childhood", "Primary", "Secondary", "Sixth form", "Technical and vocational",
  "Tertiary", "Special education", "Adult education", "Teacher education"
];

export const JURISDICTIONS = [
  { id: "JM", name: "Jamaica", pilot: true },
  { id: "TT", name: "Trinidad and Tobago" },
  { id: "BB", name: "Barbados" },
  { id: "GY", name: "Guyana" },
  { id: "BZ", name: "Belize" },
  { id: "BS", name: "The Bahamas" },
  { id: "OECS", name: "OECS member states" },
  { id: "CXC", name: "Regional (CXC: CPEA, CSEC, CAPE, CVQ)" },
  { id: "INST", name: "Institution-specific (tertiary)" }
];

export const ASSIST_LEVELS = [
  { level: 0, name: "No AI assistance", allows: [] },
  { level: 1, name: "Clarification and encouragement", allows: ["clarify", "encourage"] },
  { level: 2, name: "Hints and guiding questions", allows: ["clarify", "encourage", "hint"] },
  { level: 3, name: "Scaffolding and worked examples", allows: ["clarify", "encourage", "hint", "worked"] },
  { level: 4, name: "Guided collaboration", allows: ["clarify", "encourage", "hint", "worked", "collaborate"] },
  { level: 5, name: "Full assistance (explicitly authorised)", allows: ["clarify", "encourage", "hint", "worked", "collaborate", "solution"] }
];

export const QTYPES = {
  mcq: "Multiple choice", multi: "Multiple response", tf: "True or false", match: "Matching",
  diag: "Diagnostic (misconception-linked)", order: "Ordering", short: "Short answer", extended: "Extended response", scenario: "Scenario-based"
};

/* Starter objectives: clearly NOT from official documents. They exist so a new user can try the
 * workflow. They carry no codes and are always unverified until a curriculum specialist replaces them. */
export const STARTER_OBJECTIVES = [
  { jurisdiction: "JM", level: "Primary", grade: "Grade 4", subject: "Mathematics", strand: "Number",
    text: "Represent and compare common fractions using models and number lines." },
  { jurisdiction: "JM", level: "Primary", grade: "Grade 3", subject: "Language Arts", strand: "Reading",
    text: "Identify the main idea and supporting details in a short informational text." },
  { jurisdiction: "JM", level: "Secondary", grade: "Grade 9", subject: "Social Studies", strand: "Environment",
    text: "Explain how hurricanes and other natural hazards affect Caribbean communities and how communities prepare." },
  { jurisdiction: "JM", level: "Secondary", grade: "Grade 8", subject: "Science", strand: "Ecosystems",
    text: "Describe the role of mangroves and coral reefs in protecting coastal ecosystems." },
  { jurisdiction: "CXC", level: "Secondary", grade: "Form 4", subject: "English A", strand: "Writing",
    text: "Write a persuasive argument that states a position, supports it with evidence and addresses a counter-argument." },
  { jurisdiction: "JM", level: "Teacher education", grade: "Year 2", subject: "Pedagogy", strand: "Assessment",
    text: "Design formative assessment tasks that produce evidence of learning aligned to stated success criteria." }
].map((o, i) => ({
  id: "starter-" + (i + 1), code: "", status: "unverified", starter: true,
  source: "Starter example written for this app. Not taken from an official curriculum document.",
  page: "", version: "", published: "", ...o
}));

/* ---------- Research data (set once by the app; engine still works without it) ---------- */
export const DATA = { strategies: [], misconceptions: [] };
export function setData(d) { Object.assign(DATA, d); }

/* ---------- Text helpers ---------- */

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function uid(prefix = "id") {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

/* Bloom's (revised) level detection from the objective's verbs. */
const BLOOM = [
  ["Create", ["create", "design", "compose", "write", "construct", "produce", "plan", "invent", "develop"]],
  ["Evaluate", ["evaluate", "justify", "judge", "critique", "assess", "argue", "defend", "recommend"]],
  ["Analyse", ["analyse", "analyze", "compare", "contrast", "examine", "distinguish", "investigate", "classify"]],
  ["Apply", ["apply", "use", "solve", "calculate", "demonstrate", "represent", "model", "measure", "carry out"]],
  ["Understand", ["explain", "describe", "summarise", "summarize", "interpret", "identify the main", "discuss", "illustrate", "outline"]],
  ["Remember", ["identify", "list", "name", "recall", "define", "state", "label", "recognise", "recognize"]]
];

export function bloomLevel(text) {
  const t = " " + String(text).toLowerCase() + " ";
  for (const [lvl, verbs] of BLOOM) if (verbs.some(v => t.includes(" " + v))) return lvl;
  return "Understand";
}

export function leadVerb(text) {
  const w = String(text).trim().split(/\s+/)[0] || "Explore";
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

/* Turn an objective into a lower-case clause: "Explain how ..." -> "explain how ..." */
export function shorten(text, n) {
  const t = String(text).trim().replace(/\.$/, "");
  if (t.length <= n) return t;
  return t.slice(0, n).replace(/\s+\S*$/, "") + "…";
}

function clause(text) {
  const t = String(text).trim().replace(/\.$/, "");
  return t.charAt(0).toLowerCase() + t.slice(1);
}

/* Deterministic variant picker so "regenerate section" gives a different but reproducible draft. */
function pick(list, seed) { return list[((seed % list.length) + list.length) % list.length]; }

/* Split a lesson's minutes across phases, always summing exactly to the total. */
export function timing(total) {
  const t = Math.max(15, Math.min(240, Number(total) || 60));
  const shares = [["Prior knowledge activation", 0.12], ["Explicit teaching and modelling", 0.22],
    ["Guided practice", 0.24], ["Independent or collaborative practice", 0.27], ["Assessment check and closure", 0.15]];
  const out = shares.map(([name, s]) => ({ name, minutes: Math.round(t * s) }));
  const diff = t - out.reduce((a, b) => a + b.minutes, 0);
  out[3].minutes += diff;
  return out;
}

/* ---------- Lesson generation (template engine; works offline, costs nothing) ---------- */

export const LESSON_SECTIONS = [
  ["outcomes", "Measurable learning outcomes"], ["success", "Success criteria"],
  ["prior", "Prior knowledge activation"], ["sequence", "Teaching sequence and timing"],
  ["activities", "Learning activities"], ["differentiation", "Differentiation"],
  ["evidence", "Assessment evidence"], ["questions", "Key questions"],
  ["misconceptions", "Possible misconceptions"], ["accessibility", "Accessibility considerations"],
  ["reflection", "Teacher reflection"], ["followup", "Follow-up activities"],
  ["research", "Research basis"]
];

function ctxOf(input, objective) {
  return { text: objective?.text || "", topic: input.topic, strand: objective?.strand, subject: input.subject || objective?.subject, level: input.level || objective?.level, learners: input.learners, accessibility: input.accessibility };
}

const RESOURCE_LOW = ["chalkboard", "paper", "local materials", "none"];

export function generateSection(key, input, objective, seed = 0) {
  const obj = objective?.text || input.topic || "the lesson topic";
  const c = clause(obj);
  const bl = bloomLevel(obj);
  const topic = input.topic || "today's topic";
  const lowTech = !input.technology || /none|no|low|limited/i.test(input.technology);
  const size = Number(input.classSize) || 30;
  const group = size > 35 ? "groups of five or six" : size > 20 ? "groups of four" : "pairs";
  const local = pick(["a market vendor in your community", "a fisher planning a trip around the weather",
    "a farmer in the parish", "a family preparing for hurricane season", "a school sports day"], seed);

  switch (key) {
    case "outcomes":
      return [
        `By the end of the lesson, learners will be able to ${c}.`,
        pick([`Learners will show this by producing work that can be checked against the success criteria (${bl} level).`,
              `Evidence will come from a task at the ${bl} level of Bloom's taxonomy, matched to the objective's verb.`], seed)
      ].join("\n");
    case "success":
      return [
        "I can explain what today's learning is about in my own words.",
        `I can ${c} with support from my notes or a partner.`,
        `I can ${c} on my own and explain how I know my answer is right.`
      ].map(s => "• " + s).join("\n");
    case "prior": {
      const opts = [
        `Retrieval starter (5 minutes, no notes): three short questions on what learners already know that leads into this objective${input.priorKnowledge ? ` (${input.priorKnowledge})` : ""}. Mark together; note who needs a recap.`,
        `Quick-write (3 minutes): "What do you already know about ${topic}?" Share two ideas with a partner, then take three ideas from the class.`,
        `Picture or object prompt: show an everyday example connected to ${topic} (for example, ${local}). Ask: "What do you notice? What do you wonder?"`,
        `Five-question warm-up on the knowledge this lesson builds on${input.priorKnowledge ? ` (${input.priorKnowledge})` : ""}. Use thumbs or mini-whiteboards to see who needs a recap.`
      ];
      return pick(opts, seed);
    }
    case "sequence":
      return timing(input.duration).map(p => `${p.minutes} min — ${p.name}`).join("\n");
    case "activities": {
      const strats = matchStrategies(DATA.strategies, ctxOf(input, objective), 3);
      const st = strats.length ? strats[seed % strats.length] : null;
      const a = st ? [`Evidence-based approach: ${st.name}. ${st.summary}`, ...st.steps.slice(0, 5).map((x, i) => `  ${i + 1}) ${x}`), ""] : [];
      a.push(
        `Lesson flow: 1. Model — think aloud as you ${c}, using one worked example tied to ${local}.`,
        `2. Guided practice in ${group}: learners attempt two examples while you circulate and question.`,
        `3. Independent task: each learner completes a short task that asks them to ${c}.`,
        `4. Share and compare: two or three learners explain their reasoning; the class checks it against the success criteria.`);
      if (st?.caribbeanExample) a.push("Caribbean example: " + st.caribbeanExample);
      if (lowTech) a.push("Low-resource note: " + (st?.lowResource || "every step works with a chalkboard, paper and local objects; no devices are needed."));
      else a.push("Technology option: learners can record explanations or use a shared document, with a paper alternative for every step.");
      return a.join("\n");
    }
    case "differentiation":
      return [
        `Support: provide a partly completed example, a word bank for ${topic}, and sentence starters ("I think … because …").`,
        `Core: learners ${c} using the main task as planned.`,
        `Extension: learners apply the idea to a new Caribbean context and explain what changes and why.`,
        "UDL: offer at least two ways to take in the content (spoken, visual, hands-on) and two ways to show learning (written, oral, drawn).",
        ...matchStrategies(DATA.strategies, ctxOf(input, objective), 1, { categories: ["Inclusion & UDL", "Language & culture"] }).map(x => `Research-backed support — ${x.name}: ${x.steps?.[0] || x.summary}`)
      ].join("\n");
    case "evidence":
      return [
        `Formative: exit ticket with one question that asks learners to ${c}.`,
        "Observation: note which learners meet each success criterion during guided practice.",
        pick(["Peer check: partners use the success criteria to give one 'star' and one 'step'.",
              "Self-assessment: learners rate themselves against each success criterion and give one reason."], seed)
      ].join("\n");
    case "questions":
      return [
        `What do we mean when we say we can ${c}?`,
        "How do you know your answer is correct? What is your evidence?",
        `Where might someone in the Caribbean need to use this? (e.g., ${local})`,
        pick(["What would change if …?", "What mistake might someone make here, and how would you help them?"], seed)
      ].map(q => "• " + q).join("\n");
    case "misconceptions": {
      const ms = matchMisconceptions(DATA.misconceptions, ctxOf(input, objective), 3);
      if (ms.length) {
        const m = ms.length > 1 ? ms.slice(seed % ms.length).concat(ms.slice(0, seed % ms.length)) : ms;
        return m.map(e => `• ${e.misconception}\n  Why: ${e.why}\n  Check for it: ${e.diagnose}\n  Teach it: ${e.address}${e.caribbeanContext ? "\n  Caribbean example: " + e.caribbeanContext : ""}`).join("\n\n") +
          "\n\nCheck these against what you know of your own class.";
      }
      return "To be confirmed by the teacher: list two or three errors learners commonly make with this objective, and plan a question that brings each one into the open.\n" +
        pick(["Tip: look back at last term's exit tickets or test scripts for recurring wrong answers.",
              "Tip: ask colleagues who taught this objective before which errors they saw most often."], seed);
    }
    case "research": {
      const st = matchStrategies(DATA.strategies, ctxOf(input, objective), 3);
      const ms = matchMisconceptions(DATA.misconceptions, ctxOf(input, objective), 3);
      const src = [];
      st.forEach(x => (x.sources || []).slice(0, 1).forEach(s => src.push(`• ${x.name}: ${cite([s])}${s.url ? " — " + s.url : ""}`)));
      ms.forEach(x => (x.sources || []).slice(0, 1).forEach(s => src.push(`• Misconception (${x.topic}): ${cite([s])}${s.url ? " — " + s.url : ""}`)));
      return src.length ? "This plan draws on:\n" + [...new Set(src)].join("\n") + "\nOpen the Evidence Hub for the full strategy notes." : "No matching research entries for this objective yet. Browse the Evidence Hub to choose a strategy.";
    }
    case "accessibility": {
      const lines = [
        "Give instructions both spoken and written; check understanding with a quick demonstration.",
        "Use large, high-contrast print for handouts and board work; avoid colour as the only cue.",
        "Allow extra processing time and a choice of response mode (oral, written, drawn)."
      ];
      if (input.accessibility) lines.unshift("Planned for this class: " + input.accessibility);
      if (input.language) lines.push(`Language: welcome learners' home language (${input.language}) as a bridge to Standard English where appropriate.`);
      return lines.map(s => "• " + s).join("\n");
    }
    case "reflection":
      return [
        "Which learners met the success criteria, and what is my evidence?",
        "Which part of the sequence needed more or less time than planned?",
        "What will I change, repeat or re-teach in the next lesson?"
      ].map(s => "• " + s).join("\n");
    case "followup":
      return pick([
        `Home learning: learners find one example of ${topic} at home or in the community and explain it to a family member.`,
        `Next lesson: begin with a three-question retrieval check on today's objective before moving on.`
      ], seed) + "\nPlan a spaced retrieval check one week from now.";
    default:
      return "";
  }
}

export function generateLesson(input, objective) {
  const sections = {};
  for (const [key] of LESSON_SECTIONS) sections[key] = { text: generateSection(key, input, objective, 0), prov: "suggested", seed: 0 };
  sections.misconceptions.prov = matchMisconceptions(DATA.misconceptions, ctxOf(input, objective), 1).length ? "research" : "check";
  sections.research.prov = "research";
  return {
    id: uid("lesson"),
    title: `${input.subject || "Lesson"}: ${input.topic || shorten(objective?.text || "Untitled", 60)}`,
    input: { ...input },
    objective: objective ? { ...objective } : null,
    sections,
    engine: "template",
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
    versions: []
  };
}

export function regenerate(lesson, key) {
  const cur = lesson.sections[key] || { seed: 0 };
  const seed = (cur.seed || 0) + 1;
  return { ...lesson, sections: { ...lesson.sections, [key]: { text: generateSection(key, lesson.input, lesson.objective, seed), prov: key === "research" ? "research" : key === "misconceptions" ? (lesson.sections.misconceptions?.prov || "check") : "suggested", seed } } };
}

/* Snapshot the lesson into its own version history (kept to the last 25). */
export function snapshot(lesson, note = "Saved") {
  const { versions = [], ...rest } = lesson;
  const v = { at: new Date().toISOString(), note, data: JSON.parse(JSON.stringify(rest)) };
  return { ...lesson, versions: [v, ...versions].slice(0, 25), updated: v.at };
}

export function restore(lesson, index) {
  const v = lesson.versions?.[index];
  if (!v) return lesson;
  return snapshot({ ...v.data, id: lesson.id, versions: lesson.versions }, "Restored version from " + v.at);
}

/* ---------- Differentiated activities ---------- */

export function differentiate(objective, input = {}) {
  const c = clause(objective?.text || input.topic || "the objective");
  const topic = input.topic || "this topic";
  return [
    { tier: "Support", purpose: "Access the core idea with scaffolds",
      task: `Work through a partly completed example, then ${c} with a word bank, sentence starters and a checklist.`,
      udl: "Representation: visual model plus spoken explanation." },
    { tier: "Core", purpose: "Meet the objective independently",
      task: `${c.charAt(0).toUpperCase() + c.slice(1)} using the main lesson task, then explain your reasoning to a partner.`,
      udl: "Action and expression: choose to write, speak or draw your explanation." },
    { tier: "Extension", purpose: "Transfer to a new context",
      task: `Apply what you learned about ${topic} to a different Caribbean island or community and explain what changes and why.`,
      udl: "Engagement: learner chooses the context that matters to them." },
    { tier: "Access arrangements", purpose: "Remove barriers, keep the same goal",
      task: "Same task with enlarged print or audio instructions, extra time, oral response, or a scribe as needed.",
      udl: "Barrier removal: the goal is unchanged; only the route changes." }
  ];
}

/* ---------- Assessment item frames ---------- */

const FRAMES = {
  diag: (c, o) => {
    const ms = matchMisconceptions(DATA.misconceptions, { text: o?.text, subject: o?.subject, level: o?.level, strand: o?.strand }, 3);
    const opts = ["[correct answer]", ...ms.map(m => `[answer a learner would give if: ${m.misconception}]`)];
    while (opts.length < 4) opts.push("[plausible distractor]");
    return { stem: ms[0]?.diagnose ? `${ms[0].diagnose}` : `Which answer shows that you can ${c}?`, options: opts.slice(0, 4), answer: "A",
      optionNotes: ["Correct", ...ms.map(m => m.misconception)].slice(0, 4), diagnostic: true };
  },
  mcq: (c) => ({ stem: `Which of the following best shows that a learner can ${c}?`, options: ["[correct answer]", "[plausible distractor based on a common error]", "[plausible distractor]", "[plausible distractor]"], answer: "A" }),
  multi: (c) => ({ stem: `Select ALL statements that are correct about how to ${c}.`, options: ["[correct]", "[correct]", "[incorrect — common error]", "[incorrect]"], answer: "A, B" }),
  tf: (c) => ({ stem: `True or false: [a statement about the objective "${c}"]. Explain your choice.`, answer: "[True/False + reason]" }),
  match: () => ({ stem: "Match each term on the left with its meaning on the right.", options: ["[term 1] — [meaning]", "[term 2] — [meaning]", "[term 3] — [meaning]"], answer: "[pairs]" }),
  order: () => ({ stem: "Put these steps in the correct order.", options: ["[step]", "[step]", "[step]", "[step]"], answer: "[order]" }),
  short: (c) => ({ stem: `In two or three sentences, ${c}.`, answer: "[key points expected]" }),
  extended: (c) => ({ stem: `Using an example from the Caribbean, ${c}. Support your answer with evidence.`, answer: "Marked with the rubric below." }),
  scenario: (c) => ({ stem: `Scenario: [describe a realistic local situation]. Use what you know to ${c}.`, answer: "[expected reasoning]" })
};

export function generateAssessment(objective, types = ["mcq", "short", "extended"], opts = {}) {
  const c = clause(objective?.text || "meet the objective");
  const items = types.map((t, i) => ({
    id: uid("item"), n: i + 1, type: t, objectiveId: objective?.id || "", objectiveText: objective?.text || "",
    marks: t === "diag" ? 1 : t === "extended" ? 6 : t === "short" || t === "scenario" ? 3 : 1,
    hint: "", worked: "", prov: "suggested", ...FRAMES[t](c, objective)
  }));
  return {
    id: uid("assess"),
    title: opts.title || `Check: ${shorten(objective?.text || "Untitled", 60)}`,
    kind: opts.kind || "Formative",
    objective: objective ? { ...objective } : null,
    items,
    rubric: rubricFor(objective),
    created: new Date().toISOString(),
    engine: "template"
  };
}

export function rubricFor(objective) {
  const c = clause(objective?.text || "meet the objective");
  return [
    { level: "Beginning (1)", descriptor: `Attempts to ${c} but with major gaps or errors; needs support.` },
    { level: "Developing (2)", descriptor: `Partly able to ${c}; some errors or missing reasoning.` },
    { level: "Secure (3)", descriptor: `Able to ${c} accurately and explain the reasoning.` },
    { level: "Extending (4)", descriptor: `Able to ${c} in a new context and justify choices with evidence.` }
  ];
}

/* ---------- Assessment analytics (real calculations on the teacher's own score data) ---------- */

/* scores: array of rows, each { learner, values: [number|null per item] }; maxes: max marks per item. */
export function itemAnalysis(scores, maxes, objectiveOf = []) {
  const n = scores.length;
  const k = maxes.length;
  const warnings = [];
  if (n === 0) return { n, k, items: [], objectives: [], reliability: null, warnings: ["No score data yet."] };
  if (n < 10) warnings.push(`Only ${n} learners: treat every statistic as a rough indication, not a finding.`);
  else if (n < 30) warnings.push(`${n} learners: difficulty is usable; discrimination and reliability are unstable below about 30.`);

  const totals = scores.map(r => r.values.reduce((a, v) => a + (Number(v) || 0), 0));
  const order = totals.map((t, i) => [t, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const g = Math.max(1, Math.round(n * 0.27));
  const upper = order.slice(0, g), lower = order.slice(-g);

  const items = maxes.map((max, j) => {
    const vals = scores.map(r => r.values[j]);
    const answered = vals.filter(v => v !== null && v !== "" && v !== undefined).map(Number);
    const mean = answered.length ? answered.reduce((a, b) => a + b, 0) / answered.length : 0;
    const p = max > 0 ? mean / max : 0;
    const pu = upper.reduce((a, i) => a + (Number(scores[i].values[j]) || 0), 0) / (g * max || 1);
    const pl = lower.reduce((a, i) => a + (Number(scores[i].values[j]) || 0), 0) / (g * max || 1);
    const D = n >= 6 ? pu - pl : null;
    const rpb = pointBiserial(scores.map(r => Number(r.values[j]) || 0), totals);
    let flag = "";
    if (p < 0.3) flag = "Hard: re-teach or check the item wording";
    else if (p > 0.9) flag = "Easy: most learners secure";
    if (D !== null && D < 0.1 && n >= 10) flag += (flag ? "; " : "") + "Low discrimination: review this item";
    return { item: j + 1, max, mean: round(mean), p: round(p), D: D === null ? null : round(D), rpb: rpb === null ? null : round(rpb), missing: n - answered.length, flag, objective: objectiveOf[j] || "" };
  });

  const byObj = {};
  items.forEach((it, j) => {
    const key = objectiveOf[j] || "(no objective linked)";
    byObj[key] = byObj[key] || { objective: key, earned: 0, possible: 0, items: [] };
    byObj[key].earned += scores.reduce((a, r) => a + (Number(r.values[j]) || 0), 0);
    byObj[key].possible += maxes[j] * n;
    byObj[key].items.push(j + 1);
  });
  const objectives = Object.values(byObj).map(o => ({ ...o, mastery: round(o.possible ? o.earned / o.possible : 0) }));

  const reliability = k >= 3 && n >= 10 ? round(cronbachAlpha(scores.map(r => r.values.map(v => Number(v) || 0)))) : null;
  if (reliability === null) warnings.push("Reliability (Cronbach's alpha) needs at least 3 items and 10 learners, so it is not reported.");

  const learners = scores.map((r, i) => ({ learner: r.learner, total: totals[i], pct: round(totals[i] / (maxes.reduce((a, b) => a + b, 0) || 1)) }));
  return { n, k, items, objectives, reliability, learners, warnings };
}

function round(x) { return Math.round(x * 100) / 100; }

function pointBiserial(x, y) {
  const n = x.length;
  if (n < 3) return null;
  const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  if (sxx === 0 || syy === 0) return null;
  return sxy / Math.sqrt(sxx * syy);
}

export function cronbachAlpha(matrix) {
  const n = matrix.length, k = matrix[0]?.length || 0;
  if (n < 2 || k < 2) return null;
  const variance = arr => { const m = arr.reduce((a, b) => a + b, 0) / arr.length; return arr.reduce((a, b) => a + (b - m) ** 2, 0) / (arr.length - 1); };
  let sumItemVar = 0;
  for (let j = 0; j < k; j++) sumItemVar += variance(matrix.map(r => r[j]));
  const totVar = variance(matrix.map(r => r.reduce((a, b) => a + b, 0)));
  if (totVar === 0) return null;
  return (k / (k - 1)) * (1 - sumItemVar / totVar);
}

/* Parse pasted CSV: first row = headers (Learner, Q1, Q2 ...); optional second row starting "MAX". */
export function parseScoresCSV(text, opts = {}) {
  const rows = String(text).trim().split(/\r?\n/).map(l => l.split(/,|\t/).map(c => c.trim())).filter(r => r.some(c => c !== ""));
  if (rows.length < 2) throw new Error("Paste a header row and at least one learner row.");
  const header = rows[0];
  const k = header.length - 1;
  if (k < 1) throw new Error("Need at least one item column after the learner column.");
  let maxes = Array(k).fill(null), start = 1;
  if (/^max/i.test(rows[1][0])) { maxes = rows[1].slice(1).map(Number); start = 2; }
  const choices = [];
  const scores = rows.slice(start).map(r => { const raw = header.slice(1).map((_, j) => (r[j + 1] ?? "").trim()); choices.push(raw.map(v => /^[A-Ea-e]$/.test(v) ? v.toUpperCase() : null));
    return { learner: r[0] || "Learner", values: raw.map((v, j) => v === "" ? null : /^[A-Ea-e]$/.test(v) ? (opts.keys?.[j] ? (v.toUpperCase() === opts.keys[j] ? (Number(maxes[j]) || 1) : 0) : NaN) : Number(v)) }; });
  scores.forEach(s => s.values.forEach(v => { if (v !== null && Number.isNaN(v)) throw new Error("Scores must be numbers, or letters A–E for multiple-choice items that have an answer key (leave blank if missing)."); }));
  maxes = maxes.map((m, j) => m || Math.max(1, ...scores.map(s => Number(s.values[j]) || 0)));
  return { items: header.slice(1), maxes, scores, choices };
}

/* ---------- Early intervention (evidence -> recommendation -> teacher approval) ---------- */

export function findGaps(analysis, threshold = 0.6) {
  return (analysis.objectives || [])
    .filter(o => o.mastery < threshold)
    .map(o => ({
      objective: o.objective,
      mastery: o.mastery,
      evidence: `Class mastery ${Math.round(o.mastery * 100)}% on item(s) ${o.items.join(", ")} (threshold ${Math.round(threshold * 100)}%), from ${analysis.n} learner(s).`,
      learners: (analysis.learners || []).filter(l => l.pct < threshold).map(l => l.learner)
    }));
}

export function recommendIntervention(gap) {
  const c = clause(gap.objective);
  return {
    id: uid("int"),
    objective: gap.objective,
    evidence: gap.evidence,
    group: gap.learners,
    status: "awaiting approval",
    recommendation: [
      `Small-group re-teaching (2–3 sessions of 20 minutes) using a different representation from the first lesson, focused on helping learners ${c}.`,
      "Begin each session with a two-question check to find exactly where understanding breaks down.",
      "Use guided practice with immediate feedback, then one independent item per session.",
      "Reassess with a short parallel task after the final session and compare with the baseline."
    ].join("\n"),
    why: "Recommended because class mastery on this objective fell below the threshold. This is a possible learning gap, not a label: the evidence is one assessment and should be checked against your own knowledge of the learners.",
    baseline: Math.round(gap.mastery * 100),
    sessions: [],
    reassessment: null,
    created: new Date().toISOString()
  };
}

export function interventionProgress(iv) {
  if (iv.reassessment === null || iv.reassessment === undefined || iv.reassessment === "") return null;
  const change = Number(iv.reassessment) - Number(iv.baseline);
  return { change, verdict: change >= 15 ? "Clear improvement" : change > 0 ? "Some improvement" : "No improvement yet: adjust the intervention" };
}

/* ---------- Learning coach (assistance levels enforced in code, not only in prompts) ---------- */

export function coachResponse(level, request, item) {
  const allowed = (ASSIST_LEVELS.find(a => a.level === Number(level)) || ASSIST_LEVELS[0]).allows;
  if (!allowed.includes(request)) return { allowed: false, text: Number(level) === 0 ? "Your teacher has set this activity to work without assistance. Try your best — your thinking matters." : "That kind of help is switched off for this activity. Try a different kind of help, or ask your teacher." };
  switch (request) {
    case "encourage": return { allowed: true, text: "You can do this. Read the question again slowly, underline the key words, and write down one thing you already know." };
    case "clarify": return { allowed: true, text: `The question is asking you to show that you can: ${item?.objectiveText || "meet the learning goal"}. What is it asking you to produce — a choice, a sentence, or an explanation?` };
    case "hint": return { allowed: true, text: item?.hint || "Hint: break the question into smaller steps. What is the first step?" };
    case "worked": return { allowed: true, text: item?.worked || "Your teacher has not added a worked example for this question yet." };
    case "collaborate": return { allowed: true, text: "Let's think together: tell me your first step and why you chose it. Then compare with a partner's first step." };
    case "solution": return { allowed: true, text: "Model answer: " + (item?.answer || "not provided") + "\nNow explain in your own words why this is correct." };
    default: return { allowed: false, text: "Unknown request." };
  }
}

/* ---------- JudgementLab scenarios ---------- */

export const JUDGEMENT_STEPS = [
  ["scenario", "Examine the scenario"], ["stakeholders", "Who is affected?"], ["evidence", "What evidence do you have, and how reliable is it?"],
  ["values", "Which values are in tension?"], ["decision", "Your decision"], ["reasoning", "Explain your reasoning"],
  ["consequences", "Possible consequences"], ["reconsider", "Reconsider: what would change your mind?"], ["perspectives", "Reflect on another perspective"]
];

export const JUDGEMENT_RUBRIC = [
  ["Use of evidence", "Names the evidence, judges its reliability, and separates fact from claim."],
  ["Stakeholder awareness", "Identifies those affected, including the less visible."],
  ["Weighing values", "Shows the tension between values rather than ignoring one side."],
  ["Quality of reasoning", "Decision follows from the reasons given; assumptions are stated."],
  ["Reflection", "Takes another perspective seriously and says what would change the decision."]
];

export const SCENARIOS = [
  { id: "sc1", title: "The viral voice note", level: "Secondary",
    text: "A voice note spreading on WhatsApp says the water supply in your community is contaminated and that the authorities are hiding it. It sounds like a real official. Your grandmother is worried and wants to stop buying from the local vendor who sells bagged water. You have not seen any official notice." },
  { id: "sc2", title: "The AI-written assignment", level: "Tertiary",
    text: "Your study group has a deadline tonight. One member submits a section that reads very smoothly but includes two references you cannot find anywhere. They say an AI tool 'helped a little'. The group mark is shared." },
  { id: "sc3", title: "The mangrove and the hotel", level: "Secondary",
    text: "A developer proposes a hotel that would bring 300 jobs to a parish with high youth unemployment. Building it means clearing part of a mangrove that protects a fishing village from storm surge. The community meeting is next week and you have been asked to speak." },
  { id: "sc4", title: "The quiet learner", level: "Teacher education",
    text: "A learning platform flags one of your Grade 5 learners as 'at risk' because of low quiz scores. You know the child has recently become the main carer for a younger sibling. The principal asks whether the child should be moved to a lower set." }
];

/* ---------- Research-driven matching (data comes from assets/js/data/*, researched and sourced) ---------- */

const STOP = new Set("the a an and or of to in on for with by from at as is are be that this these those using use their its into about how what which who learners learner students student will able can".split(" "));
export function words(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
}
function stem(w) { return w.replace(/(ing|ed|es|s)$/, ""); }

/* Score how well a research entry fits the lesson context. */
function fit(entryText, ctxWords) {
  const ew = new Set(words(entryText).map(stem));
  let s = 0;
  for (const w of ctxWords) if (ew.has(stem(w))) s++;
  return s;
}

export function matchMisconceptions(entries = [], ctx = {}, n = 3) {
  const cw = words([ctx.text, ctx.topic, ctx.strand].join(" "));
  const subj = String(ctx.subject || "").toLowerCase();
  return entries.map(e => {
    let s = fit([e.topic, (e.keywords || []).join(" "), e.misconception].join(" "), cw) * 2;
    s += fit((e.keywords || []).join(" ") + " " + e.topic, cw) * 3;
    const tw = words(e.topic).map(stem); if (tw.length && tw.every(w => cw.map(stem).includes(w))) s += 8;
    if (subj && subjectMatch(subj, e.subject)) s += 2; else if (subj) s -= 4;
    if (ctx.level && (e.levels || []).includes(ctx.level)) s += 1;
    return [s, e];
  }).filter(([s]) => s >= 4).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}

function subjectMatch(subj, entrySubject) {
  const es = String(entrySubject).toLowerCase();
  const map = { math: "mathematics", maths: "mathematics", english: "language arts", "language arts": "language arts", reading: "language arts", literacy: "language arts", science: "science", biology: "science", physics: "science", chemistry: "science", integrated: "science", "social studies": "social studies", geography: "social studies", history: "social studies", civics: "social studies" };
  for (const [k, v] of Object.entries(map)) if (subj.includes(k) && es.includes(v.split(" ")[0])) return true;
  return es.includes(subj) || subj.includes(es);
}

export function matchStrategies(strategies = [], ctx = {}, n = 3, opts = {}) {
  const cw = words([ctx.text, ctx.topic, ctx.subject, ctx.learners, ctx.accessibility, ctx.purpose].join(" "));
  return strategies.map(st => {
    let s = fit([(st.bestFor || []).join(" "), st.name, st.category].join(" "), cw) * 2 + fit(st.summary, cw) * 0.5;
    if (ctx.level && (st.levels || []).includes(ctx.level)) s += 2;
    if (opts.categories && opts.categories.includes(st.category)) s += 3;
    if (opts.lowResource && /Low-resource/.test(st.category)) s += 1;
    if (/math/i.test(ctx.subject || "") && st.category === "Numeracy") s += 3;
    if (!/math|numer/i.test(ctx.subject || "") && (st.category === "Numeracy" || /maths/i.test(st.name))) s -= 6;
    if (/(english|language|reading|literacy)/i.test(ctx.subject || "") && st.category === "Literacy") s += 3;
    if (/early/i.test(ctx.level || "") && st.category === "Early childhood") s += 3;
    return [s, st];
  }).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}

export function cite(sources = []) {
  return sources.slice(0, 2).map(s => [s.author, s.year && `(${s.year})`, s.title].filter(Boolean).join(" ")).join("; ");
}

/* Distractor analysis: share of learners choosing each option, with the misconception each wrong option signals. */
export function distractorAnalysis(choices, items) {
  return items.map((it, j) => {
    if (!it.options) return null;
    const col = choices.map(r => r[j]).filter(Boolean);
    if (!col.length) return null;
    return { item: j + 1, n: col.length, key: it.answer, options: it.options.map((o, k) => { const L = String.fromCharCode(65 + k); const c = col.filter(x => x === L).length;
      return { letter: L, share: Math.round(c / col.length * 100), note: it.optionNotes?.[k] || (L === it.answer ? "Correct" : "") }; }) };
  }).filter(Boolean);
}
