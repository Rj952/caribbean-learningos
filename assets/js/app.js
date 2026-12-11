/* Caribbean LearningOS — interface. Conceptualised by Dr. Rohan Jowallah. */
import * as E from "./engine.js";
import * as S from "./store.js";
import { PROVIDERS, callAI, validateSections, lessonPrompt, sectionPrompt, assessmentPrompt, tutorSystem } from "./ai.js";
import { buildDocx } from "./docx.js";
import * as LP from "./lessonplans.js";
import * as C from "./cloud.js";
import * as SEN from "./sen.js";
import * as LV from "./learnview.js";
import STRATEGIES, { accessed as accStrat } from "./data/strategies.js";
import MISCONCEPTIONS from "./data/misconceptions.js";
import ATLAS from "./data/atlas.js";
import LIBRARY from "./data/library.js";
import EDUDATA from "./data/edudata.js";
import * as T from "./tools.js";
import TVET from "./data/tvet.js";
import EXAMS from "./data/exams.js";
import PACK from "./data/curriculum.js";
import FUNDING from "./data/funding.js";
import SUBJECTS from "./data/subjects.js";
import INSTITUTIONS, { accessed as accInst } from "./data/institutions.js";
import { BOX, LAND } from "./data/basemap.js";
const TODAY = new Date().toISOString().slice(0, 10);
const OFFTOPIC = /\b(murder|vs\.?|FC|JWPL|JPL|ISSA|Manning Cup|daCosta Cup|champions?|championships?|premier league|semi-?finals?|quarter-?finals?|opener|cup|volleyball|netball|Fort Buchanan|National Guard|ROTC|murder|shoot|shot dead|gun|crash|police|court|trial|election|campaign|cricket|football|soccer|basketball|athlet|olympic|match|tournament|league|sport|obituar|military|army|navy|boat strike|strike on|airstrike|drug|cartel|killed|dies|death|war|troops|missile|Trump|Biden|Democrat|Republican|Congress|White House|Senate|Pentagon|immigration raid|deport|survivor|attack|stabb|whisk|cruise|film|movie)/i;
const EDUCATION = /school|teacher|student|pupil|educat|learn|classroom|curriculum|literacy|numeracy|universit|college|tertiary|campus|lecturer|academic|degree|scholarship|fellowship|bursar|grant|fund|TVET|vocational|apprentic|skills|training|exam|artificial intelligence/i;
const EDU_ACRONYM = /\b(?:CXC|CSEC|CAPE|PEP|SEA|NCSE|UWI|UTech|HEART|AI)\b/;
const FIVE_DAYS_AGO = new Date(Date.now() - 5 * 864e5).toISOString().slice(0, 10);
const freshNews = i => !i.date || i.date >= FIVE_DAYS_AGO;
const notExpired = i => !(i.deadline && i.deadline < TODAY) && !/\b(closed|expired)\b/i.test(i.title || "") && (!i.title || ((EDUCATION.test(i.title) || EDU_ACRONYM.test(i.title)) && !OFFTOPIC.test(i.title)));
const live = { briefing: null, opps: null, videos: null, links: null, inst: null };
async function loadLive() {
  for (const [k, f] of [["briefing", "data/briefing.json"], ["opps", "data/opportunities.json"], ["videos", "data/videos.json"], ["links", "data/linkcheck.json"], ["inst", "data/institution_news.json"]]) {
    try { const r = await fetch(f, { cache: "no-cache" }); if (r.ok) live[k] = await r.json(); } catch { /* offline: keep cached */ }
  }
}
const allObjectives = () => [...S.get().objectives, ...PACK];
const findObj = id => S.get().objectives.find(o => o.id === id) || PACK.find(o => o.id === id);

E.setData({ strategies: STRATEGIES, misconceptions: MISCONCEPTIONS });

const { esc } = E;
const $ = (sel, root = document) => root.querySelector(sel);
const view = () => $("#view");

/* ---------- Navigation ---------- */
const NAV = [
  ["#Start"], ["home", "Home", null], ["levels", "Levels of education", null], ["tvet", "TVET Hub", "Teach"], ["exams", "Exams Hub", "Assess"],
  ["news", "News (Education · AI)", "Improve"], ["institutions", "Caribbean Institutions", "Improve"], ["opportunities", "Scholarships & Funding", "Improve"],
  ["#Know"], ["atlas", "Curriculum Atlas", "Plan"], ["curriculum", "Curriculum Explorer", "Plan"], ["evidence", "Evidence Hub", "Improve"], ["library", "Caribbean Library", "Improve"],
  ["#Learn"], ["learn", "Learner Studio", "Teach"], ["family", "Family view", "Reflect"],
  ["#Do"], ["tools", "Teacher Tools", "Teach"], ["lessons", "Lesson Plan Builder", "Plan"], ["support", "Learning Support (SEN)", "Teach"], ["plan", "Plan & Teach", "Plan"],
  ["differentiate", "Differentiate", "Teach"], ["assess", "Assessment Centre", "Assess"], ["analyse", "Analyse", "Analyse"],
  ["intervene", "Intervention Centre", "Reassess"], ["coach", "Learning Coach", "Teach"], ["judgement", "JudgementLab", "Reflect"],
  ["#System"], ["about", "About", null], ["status", "Platform status", null], ["settings", "Settings", null]
];

/* Each step of the improvement cycle opens a panel of the pages and tools that belong to it. */
const STAGES = {
  Plan: ["Start from the curriculum and plan with evidence.", [["#/lessons", "Lesson Plan Builder", "Ready lesson plans for 6,100+ objectives, or write your own; download as Word"], ["#/curriculum", "Curriculum Explorer", "Official objectives by country, grade and subject"], ["#/atlas", "Curriculum Atlas", "Frameworks, exams and reforms by country"], ["#/plan/new", "Plan a lesson", "Research-matched strategies and misconceptions"], ["#/tools/exit", "Starters and exit tickets", "Quick checks for any lesson"], ["#/levels", "Levels of education", "Early childhood to teacher education"]]],
  Teach: ["Teach so every learner can reach the goal.", [["#/differentiate", "Differentiate", "Support, core, extension, access"], ["#/tools/leveller", "Text leveller", "Fit any text to a reading level"], ["#/tools/questions", "Questions from a text", "Comprehension questions in seconds"], ["#/tools/vocab", "Vocabulary builder", "Key words with Creole–English bridges"], ["#/coach", "Learning Coach", "Student practice with teacher-set help"], ["#/tvet", "TVET Hub", "Competency-based training tools"]]],
  Assess: ["Gather evidence of learning.", [["#/assess/new", "Build an assessment", "Including misconception-linked diagnostic questions"], ["#/assess", "Assessment Centre", "Your saved assessments"], ["#/tools/rubric", "Rubric builder", "Clear level descriptors"], ["#/exams", "Exams Hub", "PEP, SEA, CSEC, CAPE, CVQ…"], ["#/tools/sba", "CXC SBA AI-use kit", "Declaration, drafts log, conversation guide"]]],
  Analyse: ["Turn results into understanding.", [["#/analyse", "Analyse results", "Difficulty, discrimination, reliability, mastery"], ["#/analyse", "What wrong answers reveal", "Distractor analysis linked to misconceptions"], ["#/atlas", "Education data", "PEP, CSEC, CAPE and PISA context"]]],
  Intervene: ["Act early, with evidence and your approval.", [["#/intervene", "Intervention Centre", "Evidence → recommendation → approval"], ["#/tools/tarl", "Teaching at the Right Level", "Group by level, not grade"], ["#/tools/continuity", "Hurricane continuity pack", "Take-home learning when schools close"], ["#/tools/family", "Family letter", "Bring home into the plan"]]],
  Reassess: ["Check whether the support worked.", [["#/intervene", "Record reassessment", "Compare with the baseline"], ["#/assess/new", "Parallel check", "A fresh diagnostic on the same objective"], ["#/analyse", "Re-analyse", "See which misconceptions remain"]]],
  Reflect: ["Think about practice and judgement.", [["#/plan", "Lesson reflections", "Reflection prompts in every plan"], ["#/judgement", "JudgementLab", "Reason through real dilemmas"], ["#/tools/comments", "Report comments", "Strengths and next steps"]]],
  Improve: ["Keep growing, keep current.", [["#/evidence", "Evidence Hub", "45 research-based strategies"], ["#/library", "Caribbean Library", "Attributed Caribbean resources"], ["#/news", "News", "Education news and AI & Education news, every 24 hours"], ["#/institutions", "Caribbean Institutions", "Rankings and live map"], ["#/opportunities", "Scholarships & Funding", "For teachers, students and research"]]]
};
let openStage = "";

function stageFor(route) { return (NAV.find(n => n[0] === route) || [])[2]; }

/* Six doors keep the menu short; each opens to the pages behind it. */
const DOORS = [
  ["Learn", ["learn", "family"]],
  ["Plan", ["lessons", "curriculum", "atlas", "plan", "levels"]],
  ["Teach", ["support", "tools", "differentiate", "coach", "tvet"]],
  ["Assess", ["assess", "exams", "analyse", "intervene"]],
  ["Grow", ["evidence", "library", "judgement", "institutions"]],
  ["News", ["news"]],
  ["Opportunities", ["opportunities"]]
];
const navLabel = r => (NAV.find(n => n[0] === r) || [])[1] || r;
function renderChrome(route) {
  const cur = route === "ai-news" ? "news" : ["unit", "diagnostic", "term", "review", "mock"].includes(route) ? "learn" : route;
  const link = (r, label) => `<a href="#/${r}" ${r === cur ? 'aria-current="page"' : ""}>${esc(label)}</a>`;
  $("#nav").innerHTML = link("home", "Home") + DOORS.map(([door, rs]) => rs.length === 1
    ? `<a class="door-link" href="#/${rs[0]}" ${rs[0] === cur ? 'aria-current="page"' : ""}>${esc(door)}<span>${esc({ news: "Education and AI news", opportunities: "Scholarships and funding" }[rs[0]] || navLabel(rs[0]))}</span></a>`
    : `<details class="door" ${rs.includes(cur) ? "open" : ""}><summary>${esc(door)}</summary>${rs.map(r => link(r, navLabel(r))).join("")}</details>`).join("")
    + `<div class="nav-foot">${IS_ADMIN ? link("admin", "Admin") : ""}${link("about", "About")}${link("settings", "Settings")}${link("status", "Platform status")}</div>`;
  const stage = stageFor(route);
  $("#cycle").innerHTML = E.CYCLE.map((s, i) =>
    `<li class="${s === stage ? "on" : ""} ${s === openStage ? "open" : ""}"><button type="button" class="stage-btn" data-stage="${s}" aria-expanded="${s === openStage}" aria-controls="stagePanel"><span class="num">${i + 1}</span>${s}</button></li>`).join("");
  const panel = $("#stagePanel");
  if (openStage && STAGES[openStage]) {
    const [desc, items] = STAGES[openStage];
    panel.hidden = false;
    panel.innerHTML = `<div class="stage-inner"><div class="stage-head"><h2>${esc(openStage)}</h2><p>${esc(desc)}</p><button type="button" class="btn ghost stage-close" data-stage-close>Close</button></div>
      <ul class="stage-links">${items.map(([h, t, d]) => `<li><a href="${h}"><strong>${esc(t)}</strong><span>${esc(d)}</span></a></li>`).join("")}</ul></div>`;
  } else { panel.hidden = true; panel.innerHTML = ""; }
  const ai = S.getAI();
  $("#aiState").textContent = ai ? `AI: ${PROVIDERS[ai.provider].name}` : "AI: off (template engine)";
  $("#netState").textContent = navigator.onLine ? "Online" : "Offline — saved work and templates still available";
  $("#netState").className = navigator.onLine ? "pill" : "pill warn";
}

function say(msg) { const l = $("#live"); l.textContent = ""; setTimeout(() => { l.textContent = msg; }, 30); toast(msg); }
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 3200);
}

const PROV = {
  verified: ["Verified curriculum", "prov-verified"],
  unverified: ["Unverified — check source", "prov-check"],
  suggested: ["Pedagogical suggestion", "prov-suggested"],
  check: ["Needs human verification", "prov-check"],
  ai: ["AI draft — review", "prov-ai"],
  research: ["Research-based — sourced", "prov-research"],
  sourced: ["From official document — check wording", "prov-research"]
};
const chip = p => `<span class="prov ${PROV[p]?.[1] || ""}">${esc(PROV[p]?.[0] || p)}</span>`;

const opt = (v, cur, label) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(label ?? v)}</option>`;
const jName = id => (E.JURISDICTIONS.find(j => j.id === id) || {}).name || id || "";
const fmtDate = s => s ? new Date(s).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "";
const nl = s => esc(s).replace(/\n/g, "<br>");

function download(name, blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const slug = s => String(s || "file").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "file";

/* ---------- Views ---------- */

function home() {
  const st = S.get(), p = st.profile;
  const cat = LV.catalogue(), tracks = Object.values(cat);
  const units = tracks.reduce((n, t) => n + t.units, 0), subjects = tracks.reduce((n, t) => n + t.subjects.length, 0);
  const pending = st.interventions.filter(i => i.status === "awaiting approval").length;
  const hasWork = st.lessons.length || st.assessments.length || st.interventions.length || C.signedIn();
  const k = n => Number(n).toLocaleString();
  const ico = d => `<svg class="f-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = {
    plan: "M5 3h11l3 3v15H5z M8 9h8 M8 13h8 M8 17h5", test: "M4 4h16v16H4z M7 9l2 2 4-4 M7 16h10", heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
    tool: "M14 6l4 4-9 9H5v-4z M13 7l4 4", map: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14", news: "M4 5h13v14H6a2 2 0 0 1-2-2z M17 9h3v8a2 2 0 0 1-2 2 M7 9h7 M7 13h7",
    exam: "M12 3l9 5-9 5-9-5z M6 10v5c3 2 9 2 12 0v-5", spark: "M12 2v5 M12 17v5 M2 12h5 M17 12h5 M5 5l3 3 M16 16l3 3 M19 5l-3 3 M8 16l-3 3"
  };
  const features = [
    ["#/learn", I.spark, "Learner Studio", `${k(units)} study units with steps, Caribbean examples, practice and instant feedback.`],
    ["#/lessons", I.plan, "Lesson Plan Builder", "A ready, editable plan for any of the 6,100+ objectives. Download as Word."],
    ["#/assess", I.test, "Assess and analyse", "Diagnostic questions linked to misconceptions, rubrics and item analysis."],
    ["#/support", I.heart, "Learning Support (SEN)", "Need areas, assistive technology, adjustments and a private IEP builder."],
    ["#/exams", I.exam, "Exams Hub", `${(EXAMS.exams || []).length} exams explained, from PEP and SEA to CSEC, CAPE and CVQ.`],
    ["#/tvet", I.tool, "TVET Hub", `${(TVET.qualifications || []).length} qualifications and competency-based assessment tools.`],
    ["#/institutions", I.map, "Institutions map", "Caribbean colleges and universities, rankings and news on a live map."],
    ["#/news", I.news, "Daily briefing", "Education news, AI and education, scholarships and funding: refreshed every 24 hours."]
  ];
  return `
  <section class="front">
    <div class="front-text">
      <p class="eyebrow">${p.name ? "Welcome back, " + esc(p.name) : "Free for Caribbean learners, teachers and families"}</p>
      <h1>One Caribbean.<br>Every classroom.<br><span class="hl">Every learner.</span></h1>
      <p class="lede">The curriculum-aware learning platform built from the region's own curricula. Learners study from Grade 1 to CSEC, CAPE and CVQ. Teachers plan, assess and intervene. Families see real progress.</p>
      <div class="actions"><a class="btn primary big" href="#/learn">Start learning</a><a class="btn big" href="#/lessons">I'm a teacher</a><a class="btn ghost big" href="#/family">For families</a></div>
      <ul class="trust"><li>Free, no card</li><li>Works offline</li><li>Learner data stays on your device</li><li>Every unit cites its source</li></ul>
    </div>
    <div class="front-art" aria-hidden="true">${frontArt()}</div>
  </section>

  <section class="numbers" aria-label="LearningOS in numbers">
    ${[[k(units), "study units for learners"], [k(PACK.length), "objectives from official documents"], [k(subjects), "subjects across 10 tracks"], [String((EXAMS.exams || []).length), "exams explained"], [String((TVET.qualifications || []).length), "TVET qualifications"], [String(MISCONCEPTIONS.length), "researched misconceptions"]].map(([n, l]) => `<div><span class="n">${n}</span><span>${l}</span></div>`).join("")}
  </section>
  <p class="numbers-note">Live counts from the platform itself, not marketing estimates.</p>

  <section class="audiences" aria-label="Who it is for">
    ${[["aud-learn", "Learners", "Study smarter, one unit at a time.", ["Placement check in every subject", "Instant feedback, even offline", "Five levels from Starting to Mastering"], "#/learn", "Open the Learner Studio"],
      ["aud-teach", "Teachers", "Plan, teach, assess and act early.", ["Lesson plans for 6,100+ objectives", "Assessments that reveal misconceptions", "Intervention with your approval"], "#/lessons", "Open the teacher workspace"],
      ["aud-fam", "Families", "See the learning, not just the grade.", ["Strengths and the next focus", "Printable weekly report", "Confirm each new level together"], "#/family", "Open the Family view"],
      ["aud-lead", "Leaders and TVET", "Know the system, build the skills.", ["Curriculum Atlas for 14 jurisdictions", "TVET qualifications and CBET records", "Exams, data and funding in one place"], "#/atlas", "Explore the Atlas"]]
      .map(([c, h, sub, pts, href, cta]) => `<a class="aud ${c}" href="${href}"><h2>${h}</h2><p class="aud-sub">${sub}</p><ul>${pts.map(x => `<li>${x}</li>`).join("")}</ul><span class="aud-cta">${cta} →</span></a>`).join("")}
  </section>

  <section class="journey" aria-labelledby="jh"><div class="journey-head"><p class="eyebrow">How learners progress</p><h2 id="jh">From first check to full mastery</h2><p>A clear route through every subject, built on retrieval practice, feedback and mastery: three of the best-evidenced ideas in the learning sciences.</p></div>
    <ol class="journey-steps">${[["Find your level", "A five-minute placement check in any subject suggests the module to start with."], ["Learn in small units", "Each unit is one official objective: the big idea, how to learn it, a Caribbean example, then practice."], ["Practise with feedback", "Check every answer against a clear rubric in seconds. Add AI feedback when a teacher allows it."], ["Move up by mastery", "Five levels, Starting to Mastering. A parent or teacher confirms each step up."], ["Make it stick", "A 13-week term plan brings every unit back at about 3 and 10 weeks."]].map(([h, t], i) => `<li><span class="j-n">${i + 1}</span><h3>${h}</h3><p>${t}</p></li>`).join("")}</ol></section>

  <section class="coverage" aria-labelledby="ch"><h2 id="ch" class="sec-title">What you can study</h2>
    <div class="cov-grid">${tracks.map(t => `<a class="cov" href="#/learn/${esc(t.id)}"><span class="cov-h"><strong>${esc(t.name)}</strong><span>${t.subjects.length} subjects · ${k(t.units)} units</span></span><span class="cov-chips">${t.subjects.slice(0, 8).map(s => `<span>${esc(s.name.replace(/\s*\(.*\)$/, ""))}</span>`).join("")}${t.subjects.length > 8 ? `<span class="more">+${t.subjects.length - 8} more</span>` : ""}</span></a>`).join("")}</div></section>

  <section class="features" aria-labelledby="fh"><h2 id="fh" class="sec-title">Everything inside LearningOS</h2>
    <div class="feat-grid">${features.map(([h, d, t, x]) => `<a class="feat" href="${h}">${ico(d)}<strong>${t}</strong><span>${x}</span></a>`).join("")}</div></section>

  <section class="founder" aria-labelledby="fdh"><div class="founder-text"><p class="eyebrow">Built by an educator</p><h2 id="fdh">Dr. Rohan Jowallah</h2>
    <p>Caribbean LearningOS was conceptualised by Dr. Rohan Jowallah, an educator, scholar and advocate for inclusive, human-centred AI in education. His work runs from the word to the algorithm: critical literacy and Freirean pedagogy, applied to how the Caribbean uses technology on its own terms.</p>
    <ul class="creds"><li><strong>Ed.D.</strong> Language and Literacy in Education, University of Sheffield</li><li><strong>FHEA</strong> Fellow of the Higher Education Academy</li><li><strong>30+ years</strong> teaching in Jamaica, England and the United States</li><li><strong>2025 USDLA</strong> Outstanding Leadership Award (Gold)</li><li><strong>50+</strong> invited keynotes and presentations</li></ul>
    <a class="btn sun" href="#/about">Read more</a></div>
    <blockquote class="principle-q"><p>LearningOS does not replace teachers, automate judgement or reduce learners to numbers. It strengthens the capacity of educators and learners to think, understand, create, evaluate, reflect and decide.</p><footer>Founding principle</footer></blockquote></section>

  <section class="promises" aria-labelledby="ph"><h2 id="ph" class="sec-title">Our promises</h2>
    <div class="prom-grid">${[["Sources, always", "Every unit links to the official document and page it comes from. We never invent objectives or exam claims."], ["No invented results", "We show real counts, not made-up pass rates. Your progress belongs to you."], ["Private by design", "Learner progress and IEPs stay on your device. No ads, and we never sell data."], ["Humans decide", "AI is optional and labelled. Levels, plans and interventions need a person's approval."], ["Built for real conditions", "Low bandwidth, shared phones, hurricane closures: it works offline after the first visit."], ["Caribbean first", "Our curricula, our examples, our languages, from early childhood to TVET."]].map(([h, t]) => `<div class="prom"><h3>${h}</h3><p>${t}</p></div>`).join("")}</div></section>

  <section class="free-band"><div><p class="eyebrow">Price</p><h2>Free. No card. No countdown.</h2><p>Learners and families use the Learner Studio without an account. Teachers create a free account to save work across devices.</p></div>
    <div class="actions"><a class="btn sun big" href="#/learn">Start learning</a><a class="btn big" href="#/account?mode=up">Create a teacher account</a></div></section>

  ${hasWork ? `<h2 class="sec-title">Your workspace on this device</h2><section class="tiles" aria-label="Your work">
    ${tile("Lesson plans", st.lessons.length, "saved on this device", "#/plan")}
    ${tile("Assessments", st.assessments.length, `${Object.keys(st.analyses).length} with results`, "#/assess")}
    ${tile("Interventions", st.interventions.length, pending ? `${pending} awaiting your approval` : "none awaiting approval", "#/intervene")}
    ${tile("My objectives", st.objectives.length, "added or verified by you", "#/curriculum")}</section>` : ""}

  <section class="faq" aria-labelledby="fqh"><h2 id="fqh" class="sec-title">Questions</h2>
    ${[["Is it really free?", "Yes. The Learner Studio, Family view, Curriculum Explorer, Exams Hub and TVET Hub are free with no account. Teachers create a free account for the planning and assessment tools."],
      ["Where does the content come from?", "Every study unit is an objective from a published curriculum or syllabus (Jamaica's Ministry of Education, Trinidad and Tobago's Ministry, Barbados, and CXC), shown with its source and page. Practice questions and steps are study aids built from that objective."],
      ["Does it mark my answers?", "Check my answer gives instant feedback on how well an answer is built: key words, examples, reasoning and detail. It cannot judge whether every fact is correct, so it says so. If a teacher connects AI, learners can also get AI feedback, always labelled as a draft."],
      ["What does a parent or teacher confirm?", "Levels rise as units become secure. Moving up a level needs a parent, guardian or teacher to look at the work and confirm it, so progress means something."],
      ["Is my child's information safe?", "Learner progress is saved only in the browser on your device. It is not uploaded or synced, and nothing with a learner's name is sent to an AI service."],
      ["Does it work without the internet?", "After the first visit, most of LearningOS works offline, including study units, feedback and the Family view."]]
      .map(([q, a]) => `<details class="faq-item"><summary>${q}</summary><p>${a}</p></details>`).join("")}
  </section>`;
}
function frontArt() {
  const orbit = ["CSEC", "CAPE", "CVQ", "PEP", "SEA", "TVET", "SEN", "IEP"];
  return `<svg viewBox="0 0 420 380" class="front-svg"><defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B63F0"/><stop offset="1" stop-color="#1747D1"/></linearGradient><radialGradient id="fsun"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".55" stop-color="#FFD23F"/><stop offset="1" stop-color="#F2B705"/></radialGradient><clipPath id="fclip"><rect width="420" height="380" rx="36"/></clipPath></defs>
    <g clip-path="url(#fclip)"><rect width="420" height="380" fill="url(#fsky)"/>
    <g class="rays">${Array.from({ length: 12 }, (_, i) => `<rect x="207" y="48" width="6" height="34" rx="3" fill="#FFE89A" opacity=".55" transform="rotate(${i * 30} 210 172)"/>`).join("")}</g>
    <circle class="sun" cx="210" cy="172" r="74" fill="url(#fsun)"/>
    <g class="sea"><path class="w1" d="M-40 290c35-18 70-18 105 0s70 18 105 0 70-18 105 0 70 18 105 0 70-18 105 0v120H-40z" fill="#7FE3D6"/><path class="w2" d="M-40 310c35-16 70-16 105 0s70 16 105 0 70-16 105 0 70 16 105 0 70-16 105 0v100H-40z" fill="#0E2A7A"/></g>
    <g class="orbit">${orbit.map((t, i) => { const a = i / orbit.length * Math.PI * 2 - Math.PI / 2, x = 210 + Math.cos(a) * 150, y = 166 + Math.sin(a) * 108; return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><rect x="-30" y="-15" width="60" height="30" rx="15" fill="#0E2A7A" stroke="#FFD23F" stroke-width="2"/><text y="5" text-anchor="middle" fill="#FFD23F" font-size="13" font-weight="700" font-family="Atkinson Hyperlegible, sans-serif">${t}</text></g>`; }).join("")}</g></g>
  </svg>`;
}
const tile = (label, n, sub, href) => `<a class="tile" href="${href}"><span class="n">${n}</span><span class="l">${esc(label)}</span><span class="s">${esc(sub)}</span></a>`;

/* ----- Curriculum ----- */
let curFilter = { j: "", level: "", grade: "", subject: "", q: "" };

function curriculum(param) {
  const st = S.get();
  if (param === "new" || (param && param.startsWith("edit-"))) return objectiveForm(param === "new" ? null : findObj(param.slice(5)));
  if (param === "import") return importObjectives();
  const all = allObjectives();
  const q = curFilter.q.trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  const inScope = o => (!curFilter.j || o.jurisdiction === curFilter.j) && (!curFilter.level || o.level === curFilter.level);
  const hits = q ? all.filter(o => inScope(o) && terms.every(t => [o.text, o.code, o.strand, o.grade, o.subject, jName(o.jurisdiction)].join(" ").toLowerCase().includes(t))) : [];
  const countries = [...new Set(all.map(o => o.jurisdiction))].sort((a, b) => (a === "JM" ? -1 : b === "JM" ? 1 : jName(a).localeCompare(jName(b))));
  return `
  <header class="page-head"><div><p class="eyebrow">Module 1 · Curriculum Intelligence · ${all.length.toLocaleString()} objectives</p><h1>Curriculum Explorer</h1>
  <p>Search, or open a country, level and subject. Every objective shows its source and page; LearningOS never invents objective codes.</p></div>
  <div class="actions"><a class="btn primary" href="#/curriculum/new">Add objective</a><a class="btn" href="#/curriculum/import">Import CSV</a></div></header>
  <form class="filters big-search" id="curFilters" role="search">
    <label class="grow">Search objectives<input name="q" type="search" value="${esc(curFilter.q)}" placeholder="Try: fractions grade 4 · hurricanes · persuasive writing · photosynthesis" autocomplete="off"></label>
    <label>Country<select name="j"><option value="">All</option>${countries.map(j => opt(j, curFilter.j, jName(j))).join("")}</select></label>
    <label>Level<select name="level"><option value="">All</option>${E.LEVELS.map(l => opt(l, curFilter.level)).join("")}</select></label>
  </form>
  ${q ? `<p class="count" role="status">${hits.length} match${hits.length === 1 ? "" : "es"} for “${esc(curFilter.q)}”${hits.length > curShow ? ` — showing ${curShow}` : ""}</p>
    <ul class="obj-list">${hits.slice(0, curShow).map(objCard).join("") || `<li class="empty">No objectives match. Try fewer words, or browse below.</li>`}</ul>
    ${hits.length > curShow ? `<div class="actions"><button class="btn" data-act="curMore">Show more</button></div>` : ""}<h2 class="browse-h">Browse</h2>` : ""}
  ${curriculumTree(all.filter(inScope))}
  ${subjectPanel(all)}`;
}

/* Accordion: country → level → subject → grade. Objectives render only when a grade is opened. */
const sortGrade = (a, b) => a.localeCompare(b, undefined, { numeric: true });
function groupBy(arr, f) { const m = new Map(); for (const x of arr) { const k = f(x) || "Other"; if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; }
function curriculumTree(objs) {
  const byJ = groupBy(objs, o => o.jurisdiction);
  return `<div class="tree">${[...byJ].sort((a, b) => (a[0] === "JM" ? -1 : b[0] === "JM" ? 1 : 0)).map(([j, jo]) => {
    const byL = groupBy(jo, o => o.level);
    return `<details class="acc acc-1" ${byJ.size === 1 ? "open" : ""}><summary><span class="acc-t">${esc(jName(j))}</span><span class="acc-n">${jo.length}</span></summary>
      ${[...byL].sort((a, b) => E.LEVELS.indexOf(a[0]) - E.LEVELS.indexOf(b[0])).map(([l, lo]) => {
        const byS = groupBy(lo, o => o.subject);
        return `<details class="acc acc-2"><summary><span class="acc-t">${esc(l)}</span><span class="acc-n">${lo.length}</span></summary>
          ${[...byS].sort((a, b) => a[0].localeCompare(b[0])).map(([sub, so]) => {
            const byG = groupBy(so, o => o.grade);
            return `<details class="acc acc-3"><summary><span class="acc-t">${esc(sub)}</span><span class="acc-n">${so.length}</span></summary>
              <div class="grade-chips">${[...byG.keys()].sort(sortGrade).map(g => `<details class="acc acc-4" data-lazy="${esc(JSON.stringify([j, l, sub, g]))}"><summary><span class="acc-t">${esc(g)}</span><span class="acc-n">${byG.get(g).length}</span></summary><div class="lazy"></div></details>`).join("")}</div></details>`;
          }).join("")}</details>`;
      }).join("")}</details>`;
  }).join("")}</div>`;
}
document.addEventListener("toggle", e => {
  const d = e.target;
  if (!(d instanceof HTMLDetailsElement) || !d.open || !d.dataset.lazy) return;
  const box = d.querySelector(".lazy"); if (!box || box.dataset.done) return;
  const [j, l, sub, g] = JSON.parse(d.dataset.lazy);
  const objs = allObjectives().filter(o => o.jurisdiction === j && o.level === l && o.subject === sub && (o.grade || "Other") === g);
  box.innerHTML = `<ul class="obj-list">${objs.map(objCard).join("")}</ul>`; box.dataset.done = "1";
}, true);
let curShow = 40;
const baseSubj = x => String(x || "").toLowerCase().replace(/\s*\(.*\)\s*/g, "").replace(/^(csec|cape)\s+/, "").trim();
const subjMatch = (objSubject, wanted) => !wanted || objSubject === wanted || (baseSubj(objSubject) && baseSubj(objSubject) === baseSubj(wanted));

/* Every subject in the catalogue appears, with its official document, even before its objectives are added. */
function subjectPanel(all) {
  const cat = SUBJECTS.filter(x => (!curFilter.j || x.jurisdiction === curFilter.j) && (!curFilter.level || x.level === curFilter.level) && (!curFilter.subject || x.subject === curFilter.subject));
  if (!cat.length) return "";
  const count = x => all.filter(o => o.jurisdiction === x.jurisdiction && subjMatch(o.subject, x.subject)).length;
  return `<details class="card subj"><summary><strong>All subjects${curFilter.j ? " in " + esc(jName(curFilter.j)) : ""}</strong> <span class="src">(${cat.length} in the catalogue; each links to its official curriculum or syllabus)</span></summary>
    <div class="table-wrap"><table><thead><tr><th scope="col">Subject</th><th scope="col">Where / level</th><th scope="col">Grades</th><th scope="col">Objectives here</th><th scope="col">Official document</th></tr></thead><tbody>
    ${cat.map(x => { const n = count(x); return `<tr><th scope="row"><button class="linkish" data-act="pickSubject" data-j="${esc(x.jurisdiction)}" data-s="${esc(x.subject)}">${esc(x.subject)}</button>${x.exam ? ` <span class="pill">${esc(x.exam)}</span>` : ""}</th><td>${esc(jName(x.jurisdiction))} · ${esc(x.level)}</td><td>${esc(x.grades || "")}</td><td>${n ? n : `<span class="src">being added — use the document</span>`}</td><td>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.documentTitle || "Open")}</a>` : "—"}</td></tr>`; }).join("")}</tbody></table></div></details>`;
}

function objCard(o) {
  return `<li class="card obj">
    <div class="obj-meta">${chip(o.status === "verified" ? "verified" : o.pack ? "sourced" : "unverified")}${o.starter ? '<span class="prov prov-check">Starter example</span>' : ""}
      <span>${esc(jName(o.jurisdiction))}</span><span>${esc(o.level)}</span><span>${esc(o.grade)}</span><span>${esc(o.subject)}</span>${o.strand ? `<span>${esc(o.strand)}</span>` : ""}</div>
    <p class="obj-text">${o.code ? `<strong>${esc(o.code)}</strong> ` : ""}${esc(o.text)}</p>
    <p class="src">Source: ${o.url ? `<a href="${esc(o.url)}" target="_blank" rel="noopener noreferrer">${esc(o.source || "document")}</a>` : esc(o.source || "not recorded")}${o.page ? ", p. " + esc(o.page) : ""}${o.version ? " · version " + esc(o.version) : ""}${o.reviewer ? " · checked by " + esc(o.reviewer) : ""}${o.paraphrase ? " · In our own words; see the official document for the exact wording." : ""}</p>
    <div class="actions small">
      <a class="btn primary" href="#/lessons?obj=${encodeURIComponent(o.id)}">Lesson plan</a>
      <a class="btn" href="#/plan/new?obj=${encodeURIComponent(o.id)}">Plan & Teach</a>
      <a class="btn" href="#/assess/new?obj=${encodeURIComponent(o.id)}">Assess</a>
      <a class="btn" href="#/differentiate/${encodeURIComponent(o.id)}">Differentiate</a>
      ${o.pack ? `<button class="btn ghost" data-act="copyObj" data-id="${esc(o.id)}">Copy to my objectives to verify</button>` : `<a class="btn ghost" href="#/curriculum/edit-${encodeURIComponent(o.id)}">Edit</a>
      <button class="btn ghost danger" data-act="delObj" data-id="${esc(o.id)}">Delete</button>`}
    </div></li>`;
}

function objectiveForm(o) {
  o = o || { jurisdiction: "JM", level: "Primary", status: "unverified" };
  return `<header class="page-head"><div><p class="eyebrow">Curriculum</p><h1>${o.id ? "Edit" : "Add"} objective</h1>
  <p>To mark an objective <strong>verified</strong>, copy it word for word from the official document and record the document name, page and who checked it.</p></div></header>
  <form class="card form" id="objForm" data-id="${esc(o.id || "")}">
    <div class="grid3">
      <label>Jurisdiction<select name="jurisdiction">${E.JURISDICTIONS.map(j => opt(j.id, o.jurisdiction, j.name)).join("")}</select></label>
      <label>Educational level<select name="level">${E.LEVELS.map(l => opt(l, o.level)).join("")}</select></label>
      <label>Grade / year / form<input name="grade" value="${esc(o.grade)}" required></label>
      <label>Subject<input name="subject" value="${esc(o.subject)}" required></label>
      <label>Strand<input name="strand" value="${esc(o.strand)}"></label>
      <label>Objective code (only if printed in the source)<input name="code" value="${esc(o.code)}"></label>
    </div>
    <label>Objective text<textarea name="text" rows="3" required>${esc(o.text)}</textarea></label>
    <label>Competency / assessment requirement (optional)<input name="competency" value="${esc(o.competency)}"></label>
    <div class="grid3">
      <label>Source document<input name="source" value="${esc(o.starter ? "" : o.source)}" placeholder="e.g. official curriculum guide title"></label>
      <label>Page reference<input name="page" value="${esc(o.page)}"></label>
      <label>Curriculum version<input name="version" value="${esc(o.version)}"></label>
      <label>Publication date<input name="published" value="${esc(o.published)}" placeholder="YYYY or YYYY-MM"></label>
      <label>Checked by<input name="reviewer" value="${esc(o.reviewer)}"></label>
      <label>Status<select name="status">${opt("unverified", o.status, "Unverified")}${opt("verified", o.status, "Verified against source")}</select></label>
    </div>
    <p class="note" id="objErr" role="alert"></p>
    <div class="actions"><button class="btn primary">Save objective</button><a class="btn ghost" href="#/curriculum">Cancel</a></div>
  </form>`;
}

function importObjectives() {
  return `<header class="page-head"><div><p class="eyebrow">Curriculum</p><h1>Import objectives (CSV)</h1>
  <p>Columns, in this order: <code>jurisdiction, level, grade, subject, strand, code, text, source, page, version</code>. Jurisdiction uses the short id (JM, TT, BB, GY, BZ, BS, OECS, CXC, INST). Imported rows arrive <strong>unverified</strong>; a curriculum specialist marks each one verified after checking it.</p></div></header>
  <form class="card form" id="importForm">
    <label>Paste CSV<textarea name="csv" rows="10" placeholder="JM,Primary,Grade 4,Mathematics,Number,,Compare fractions…,Curriculum guide,23,2018"></textarea></label>
    <label>…or choose a file<input type="file" name="file" accept=".csv,text/csv"></label>
    <div class="actions"><button class="btn primary">Import</button><a class="btn ghost" href="#/curriculum">Cancel</a></div>
  </form>`;
}

/* ----- Plan & Teach ----- */
function plan(param, query) {
  const st = S.get();
  if (param === "new") return lessonForm(query.get("obj"));
  if (param) { const l = st.lessons.find(x => x.id === param); return l ? lessonEditor(l) : notFound(); }
  return `<header class="page-head"><div><p class="eyebrow">Module 2 · Intelligent Teacher Workspace</p><h1>Plan & Teach</h1>
  <p>Your lesson plans, saved on this device with version history.</p></div>
  <div class="actions"><a class="btn primary" href="#/plan/new">New lesson plan</a></div></header>
  <ul class="list">${st.lessons.map(l => `<li class="card row"><div><h3><a href="#/plan/${esc(l.id)}">${esc(l.title)}</a></h3>
  <p class="src">${esc(l.input.grade || "")} · ${esc(l.input.duration || "")} min · updated ${esc(fmtDate(l.updated))} · ${l.versions.length} version(s) · ${l.engine === "ai" ? "AI-assisted draft" : "template draft"}</p></div>
  <div class="actions small"><a class="btn" href="#/plan/${esc(l.id)}">Open</a><button class="btn ghost danger" data-act="delLesson" data-id="${esc(l.id)}">Delete</button></div></li>`).join("") || `<li class="empty">No lessons yet. <a href="#/plan/new">Plan your first lesson</a>.</li>`}</ul>`;
}

function objectiveSelect(selected, name = "objectiveId") {
  const st = S.get();
  const groups = {};
  for (const o of allObjectives()) { const g = `${o.pack ? "" : "My objectives · "}${jName(o.jurisdiction)} · ${o.grade || ""} · ${o.subject || ""}`; (groups[g] = groups[g] || []).push(o); }
  return `<select name="${name}" required><option value="">Choose an objective…</option>${Object.entries(groups).map(([g, os]) => `<optgroup label="${esc(g)}">${os.map(o =>
    opt(o.id, selected, `${o.status === "verified" ? "✓ " : o.pack ? "◆ " : "◌ "}${o.text.slice(0, 90)}`)).join("")}</optgroup>`).join("")}</select>`;
}

function lessonForm(objId) {
  const st = S.get(), o = findObj(objId), p = st.profile;
  return `<header class="page-head"><div><p class="eyebrow">Plan</p><h1>New lesson plan</h1>
  <p>Fill in what you know; leave the rest blank. ◆ objectives come from official documents, ✓ ones you have verified, ◌ unverified. Tip: start from an objective in <a href="#/curriculum">My Objectives</a> to pre-select it.</p></div></header>
  <form class="card form" id="lessonForm">
    <fieldset><legend>Curriculum</legend>
      <label>Curriculum objective${objectiveSelect(objId)}</label>
      <div class="grid3">
        <label>Topic<input name="topic" placeholder="${esc(o?.strand || "e.g. Comparing fractions")}"></label>
        <label>Subject<input name="subject" value="${esc(o?.subject || "")}"></label>
        <label>Grade / level<input name="grade" value="${esc(o?.grade || "")}"></label>
      </div>
      <label>Learning objectives in your words (optional)<input name="objectives"></label>
    </fieldset>
    <fieldset><legend>Class and context</legend>
      <div class="grid3">
        <label>Lesson duration (minutes)<input name="duration" type="number" min="15" max="240" value="60"></label>
        <label>Class size<input name="classSize" type="number" min="1" max="80" value="${esc(p.classSize || 30)}"></label>
        <label>Technology available<select name="technology">${["None", "Teacher device only", "Shared devices", "One device per learner"].map(t => opt(t, p.technology || "None")).join("")}</select></label>
        <label>Available resources<input name="resources" placeholder="chalkboard, manipulatives…"></label>
        <label>Classroom environment<input name="environment" placeholder="large room, outdoor space…"></label>
        <label>Language preferences<input name="language" value="${esc(p.language || "Standard English with Jamaican Creole")}"></label>
      </div>
    </fieldset>
    <fieldset><legend>Learners (no names)</legend>
      <label>Prior knowledge<input name="priorKnowledge"></label>
      <label>Learner characteristics<input name="learners" placeholder="mixed attainment, several reluctant readers…"></label>
      <label>Accessibility requirements<input name="accessibility" placeholder="one learner uses large print…"></label>
      <label>Assessment approach<select name="assessment">${["Formative", "Diagnostic", "Summative", "Peer and self-assessment"].map(a => opt(a, "Formative")).join("")}</select></label>
    </fieldset>
    <p class="note" id="lessonErr" role="alert"></p>
    <div class="actions"><button class="btn primary" name="engine" value="template">Generate draft (free, works offline)</button>
    ${S.getAI() ? `<button class="btn" name="engine" value="ai">Generate with AI</button>` : `<a class="btn ghost" href="#/settings">Connect your own AI (optional)</a>`}</div>
  </form>`;
}

function lessonEditor(l) {
  const ov = l.objective;
  return `<header class="page-head"><div><p class="eyebrow">Plan · ${l.engine === "ai" ? "AI-assisted draft" : "Template draft"}</p>
  <h1 contenteditable="true" id="lessonTitle" spellcheck="true">${esc(l.title)}</h1>
  <p class="src">${esc(l.input.grade)} · ${esc(l.input.subject)} · ${esc(l.input.duration)} min · class of ${esc(l.input.classSize)} · autosaves as you type</p></div>
  <div class="actions"><button class="btn primary" data-act="snapLesson" data-id="${esc(l.id)}">Save version</button>
  <button class="btn" data-act="docxLesson" data-id="${esc(l.id)}">Word (.docx)</button>
  <button class="btn" data-act="mdLesson" data-id="${esc(l.id)}">Markdown</button>
  <button class="btn ghost" data-act="print">Print / PDF</button></div></header>
  <section class="card curric">
    <h2>Curriculum requirement ${chip(ov?.status === "verified" ? "verified" : ov?.pack ? "sourced" : "unverified")}</h2>
    <p class="obj-text">${ov ? (ov.code ? `<strong>${esc(ov.code)}</strong> ` : "") + esc(ov.text) : "No objective linked."}</p>
    <p class="src">Source: ${esc(ov?.source || "not recorded")}${ov?.page ? ", p. " + esc(ov.page) : ""}. ${ov?.status === "verified" ? "" : ov?.paraphrase ? "In our own words; see the official document for the exact wording." : ov?.pack ? "Taken from the official document named here; check the wording against the printed edition in use at your school." : "This objective has not been checked against an official document. Verify it before you rely on it."}</p>
    <div class="actions small"><a class="btn" href="#/differentiate/${esc(ov?.id || "")}">Differentiated activities</a><a class="btn" href="#/assess/new?obj=${esc(ov?.id || "")}">Create aligned assessment</a></div>
  </section>
  <div class="sections">
  ${E.LESSON_SECTIONS.map(([k, label]) => {
    const s = l.sections[k] || { text: "", prov: "suggested" };
    return `<section class="card sec" id="sec-${k}">
      <div class="sec-head"><h2>${esc(label)}</h2>${chip(s.prov)}</div>
      <label class="sr-only" for="ta-${k}">${esc(label)}</label>
      <textarea id="ta-${k}" data-sec="${k}" data-id="${esc(l.id)}" rows="${Math.min(16, Math.max(4, s.text.split("\n").reduce((a, line) => a + Math.ceil((line.length || 1) / 52), 0) + 1))}">${esc(s.text)}</textarea>
      <div class="print-only" data-print="${k}">${esc(s.text)}</div>
      <div class="actions small"><button class="btn ghost" data-act="regen" data-id="${esc(l.id)}" data-sec="${k}">Regenerate this section</button>
      ${S.getAI() ? `<button class="btn ghost" data-act="regenAI" data-id="${esc(l.id)}" data-sec="${k}">Rewrite with AI</button>` : ""}</div>
    </section>`;
  }).join("")}
  </div>
  <section class="card"><h2>Version history</h2>
  ${l.versions.length ? `<ol class="versions">${l.versions.map((v, i) => `<li><span>${esc(fmtDate(v.at))} — ${esc(v.note)}</span> <button class="btn ghost small" data-act="restore" data-id="${esc(l.id)}" data-i="${i}">Restore</button></li>`).join("")}</ol>` : "<p>No saved versions yet. Choose <em>Save version</em> to keep a snapshot.</p>"}
  </section>`;
}

/* ----- Differentiate ----- */
function differentiate(param) {
  const st = S.get(), o = findObj(param);
  const tiers = o ? E.differentiate(o) : [];
  return `<header class="page-head"><div><p class="eyebrow">Module 5 · Inclusive Education</p><h1>Differentiate</h1>
  <p>Same goal, different routes. Tiers change support, not expectations. LearningOS never infers or diagnoses disability.</p></div></header>
  <form class="card form inline" id="diffForm"><label class="grow">Objective${objectiveSelect(param)}</label><button class="btn primary">Show activities</button></form>
  ${o ? `<p>${chip(o.status === "verified" ? "verified" : o.pack ? "sourced" : "unverified")} ${esc(o.text)}</p>
  <div class="tiers">${tiers.map(t => `<article class="card tier t-${slug(t.tier).toLowerCase()}"><h2>${esc(t.tier)}</h2><p class="src">${esc(t.purpose)}</p>
  <p contenteditable="true" class="editable">${esc(t.task)}</p><p class="udl">${esc(t.udl)}</p>${chip("suggested")}</article>`).join("")}</div>
  ${(() => { const ms = E.matchStrategies(STRATEGIES, { text: o.text, subject: o.subject, level: o.level }, 3, { categories: ["Inclusion & UDL", "Language & culture", "Low-resource & large classes"] });
    return ms.length ? `<section class="card evidence-box"><h2>Research-backed ways to differentiate this</h2><ul>${ms.map(x => `<li><a href="#/evidence/${esc(x.id)}">${esc(x.name)}</a> — ${esc(x.summary)}</li>`).join("")}</ul></section>` : ""; })()}
  <div class="actions"><button class="btn" data-act="docxDiff" data-id="${esc(o.id)}">Word (.docx)</button><button class="btn ghost" data-act="print">Print / PDF</button></div>` : ""}`;
}

/* ----- Assess ----- */
function assess(param, query) {
  const st = S.get();
  if (param === "new") return assessForm(query.get("obj"));
  if (param) { const a = st.assessments.find(x => x.id === param); return a ? assessEditor(a) : notFound(); }
  return `<header class="page-head"><div><p class="eyebrow">Module 4 · Assessment Intelligence</p><h1>Assess Learning</h1>
  <p>Build aligned assessments, export them, then analyse the results.</p></div>
  <div class="actions"><a class="btn primary" href="#/assess/new">New assessment</a></div></header>
  <ul class="list">${st.assessments.map(a => `<li class="card row"><div><h3><a href="#/assess/${esc(a.id)}">${esc(a.title)}</a></h3>
  <p class="src">${esc(a.kind)} · ${a.items.length} items · ${a.items.reduce((s, i) => s + Number(i.marks || 0), 0)} marks · coach level ${a.assist ?? 2}${st.analyses[a.id] ? " · results analysed" : ""}</p></div>
  <div class="actions small"><a class="btn" href="#/analyse/${esc(a.id)}">Analyse results</a><button class="btn ghost danger" data-act="delAssess" data-id="${esc(a.id)}">Delete</button></div></li>`).join("") || `<li class="empty">No assessments yet.</li>`}</ul>`;
}

function assessForm(objId) {
  return `<header class="page-head"><div><p class="eyebrow">Assess</p><h1>New assessment</h1>
  <p>The free template engine gives item <em>frames</em> aligned to the objective's thinking level; you add the subject content. With your own AI connected, it drafts complete items for you to check.</p></div></header>
  <form class="card form" id="assessForm">
    <label>Objective${objectiveSelect(objId)}</label>
    <div class="grid3"><label>Title<input name="title" placeholder="Exit ticket: fractions"></label>
    <label>Purpose<select name="kind">${["Diagnostic", "Formative", "Summative", "Performance-based", "Self-assessment", "Peer assessment", "Project-based"].map(k => opt(k, "Formative")).join("")}</select></label>
    <label>Learning Coach assistance level<select name="assist">${E.ASSIST_LEVELS.map(a => opt(a.level, 2, a.level + " — " + a.name)).join("")}</select></label></div>
    <fieldset><legend>Question types</legend><div class="checks">${Object.entries(E.QTYPES).map(([k, v]) => `<label class="check"><input type="checkbox" name="types" value="${k}" ${["diag", "mcq", "short", "extended"].includes(k) ? "checked" : ""}> ${esc(v)}</label>`).join("")}</div></fieldset>
    <p class="note" id="assessErr" role="alert"></p>
    <div class="actions"><button class="btn primary" name="engine" value="template">Create item frames</button>${S.getAI() ? `<button class="btn" name="engine" value="ai">Draft full items with AI</button>` : ""}</div>
  </form>`;
}

function assessEditor(a) {
  return `<header class="page-head"><div><p class="eyebrow">Assess · ${esc(a.kind)} · Bloom level: ${esc(E.bloomLevel(a.objective?.text || ""))}</p><h1>${esc(a.title)}</h1>
  <p>${chip(a.objective?.status === "verified" ? "verified" : a.objective?.pack ? "sourced" : "unverified")} ${esc(a.objective?.text || "")}</p></div>
  <div class="actions"><button class="btn" data-act="docxAssess" data-id="${esc(a.id)}">Word (.docx)</button><button class="btn" data-act="docxAssessKey" data-id="${esc(a.id)}">Mark scheme (.docx)</button>
  <a class="btn primary" href="#/analyse/${esc(a.id)}">Analyse results</a></div></header>
  ${(() => { const ms = E.matchMisconceptions(MISCONCEPTIONS, { text: a.objective?.text, subject: a.objective?.subject, level: a.objective?.level }, 3);
    return ms.length ? `<section class="card evidence-box"><h2>Build distractors from known misconceptions</h2><p>Wrong options work best when each one matches a real error. Research on this objective points to:</p><ul>${ms.map(m => `<li><strong>${esc(m.misconception)}</strong><br><span class="src">Diagnostic idea: ${esc(m.diagnose)}</span></li>`).join("")}</ul></section>` : ""; })()}
  <form id="itemsForm" data-id="${esc(a.id)}">
  <label class="card inline">Learning Coach assistance level for this activity <select name="assist">${E.ASSIST_LEVELS.map(x => opt(x.level, a.assist ?? 2, x.level + " — " + x.name)).join("")}</select></label>
  ${a.items.map((it, i) => `<fieldset class="card item"><legend>Item ${i + 1} · ${esc(E.QTYPES[it.type])} ${chip(it.prov === "ai" ? "ai" : "suggested")}</legend>
    <label>Question<textarea name="stem-${i}" rows="2">${esc(it.stem)}</textarea></label>
    ${it.options ? `<label>Options (one per line)<textarea name="options-${i}" rows="${it.options.length}">${esc(it.options.join("\n"))}</textarea></label>` : ""}
    ${it.optionNotes ? `<p class="src">What each option diagnoses: ${it.optionNotes.map((n, k) => `<strong>${String.fromCharCode(65 + k)}</strong> ${esc(n)}`).join(" · ")}</p>` : ""}
    <div class="grid3"><label>Answer / key points<input name="answer-${i}" value="${esc(it.answer)}"></label>
    <label>Marks<input type="number" min="0" max="50" name="marks-${i}" value="${esc(it.marks)}"></label>
    <label>Hint (Learning Coach)<input name="hint-${i}" value="${esc(it.hint)}"></label></div>
    <label>Worked example (Learning Coach, level 3+)<textarea name="worked-${i}" rows="2">${esc(it.worked)}</textarea></label>
  </fieldset>`).join("")}
  <section class="card"><h2>Rubric</h2><table><thead><tr><th scope="col">Level</th><th scope="col">Descriptor</th></tr></thead><tbody>
  ${a.rubric.map((r, i) => `<tr><th scope="row">${esc(r.level)}</th><td><input aria-label="${esc(r.level)} descriptor" name="rub-${i}" value="${esc(r.descriptor)}"></td></tr>`).join("")}</tbody></table></section>
  <div class="actions"><button class="btn primary">Save assessment</button></div></form>`;
}

/* ----- Analyse ----- */
function analyse(param) {
  const st = S.get();
  if (!param) return `<header class="page-head"><div><p class="eyebrow">Analyse</p><h1>Analyse results</h1><p>Choose an assessment to analyse.</p></div></header>
    <ul class="list">${st.assessments.map(a => `<li class="card row"><h3>${esc(a.title)}</h3><a class="btn" href="#/analyse/${esc(a.id)}">Analyse</a></li>`).join("") || `<li class="empty">Create an assessment first.</li>`}</ul>`;
  const a = st.assessments.find(x => x.id === param);
  if (!a) return notFound();
  const saved = st.analyses[a.id];
  const header = "Learner," + a.items.map((_, i) => "Q" + (i + 1)).join(",") + "\nMAX," + a.items.map(i => i.marks).join(",");
  return `<header class="page-head"><div><p class="eyebrow">Analyse · ${esc(a.title)}</p><h1>Assessment analytics</h1>
  <p>Every figure is calculated from the scores you enter. Use learner initials or codes rather than full names.</p></div></header>
  <form class="card form" id="scoreForm" data-id="${esc(a.id)}">
    <label><span>Scores (CSV or pasted from a spreadsheet). First row: headers. Optional second row starting <code>MAX</code> gives the marks for each item. For multiple-choice items you can enter the letter each learner chose (A–D): LearningOS marks it against your key and shows which misconceptions the wrong answers point to.</span>
    <textarea name="csv" rows="8">${esc(saved?.csv || header + "\n")}</textarea></label>
    <label>Mastery threshold for possible gaps<select name="threshold">${[50, 60, 70, 80].map(t => opt(t, saved?.threshold || 60, t + "%")).join("")}</select></label>
    <p class="note" id="scoreErr" role="alert"></p>
    <div class="actions"><button class="btn primary">Analyse</button></div>
  </form>
  ${saved ? analysisView(a, saved) : ""}`;
}

function analysisView(a, saved) {
  const r = saved.result;
  const gaps = E.findGaps(r, (saved.threshold || 60) / 100);
  return `<section class="card"><h2>What the data can and cannot tell you</h2><ul>${r.warnings.map(w => `<li>${esc(w)}</li>`).join("")}<li>Difficulty (p) is the average proportion of marks gained. Discrimination (D) compares the top and bottom 27% of learners by total score.</li></ul></section>
  <section class="card"><h2>Mastery by objective</h2>
  ${r.objectives.map(o => `<div class="meter-row"><span>${esc(o.objective)}</span><meter min="0" max="1" low="0.5" high="0.8" optimum="1" value="${o.mastery}">${Math.round(o.mastery * 100)}%</meter><strong>${Math.round(o.mastery * 100)}%</strong></div>`).join("")}
  ${r.reliability !== null ? `<p>Internal consistency (Cronbach's alpha): <strong>${r.reliability}</strong>${r.reliability < 0.6 ? " — low; the items may not be measuring one thing consistently." : ""}</p>` : ""}</section>
  <section class="card"><h2>Item analysis</h2><div class="table-wrap"><table><thead><tr><th scope="col">Item</th><th scope="col">Max</th><th scope="col">Mean</th><th scope="col">Difficulty p</th><th scope="col">Discrimination D</th><th scope="col">Item–total r</th><th scope="col">Missing</th><th scope="col">Note</th></tr></thead>
  <tbody>${r.items.map(i => `<tr><th scope="row">Q${i.item}</th><td>${i.max}</td><td>${i.mean}</td><td>${i.p}</td><td>${i.D ?? "—"}</td><td>${i.rpb ?? "—"}</td><td>${i.missing}</td><td>${esc(i.flag)}</td></tr>`).join("")}</tbody></table></div></section>
  ${saved.distractors?.length ? `<section class="card evidence-box"><h2>What the wrong answers reveal</h2><p>For multiple-choice items entered as letters (A–D), here is how learners answered. Where a wrong option is linked to a known misconception, it tells you what to re-teach.</p>
  ${saved.distractors.map(d => `<h3>Q${d.item} <span class="src">(${d.n} responses, key ${esc(d.key)})</span></h3><ul class="dist">${d.options.map(o => `<li class="${o.letter === d.key ? "key" : ""}"><span class="bar"><meter min="0" max="100" value="${o.share}"></meter></span><strong>${o.letter}: ${o.share}%</strong> ${o.note ? `— ${esc(o.note)}` : ""}${o.letter !== d.key && o.share >= 25 && o.note ? ` <span class="pill warn">re-teach</span>` : ""}</li>`).join("")}</ul>`).join("")}</section>` : ""}
  <section class="card"><h2>Distribution of total scores</h2>${histogram(r.learners)}</section>
  <section class="card"><h2>Possible learning gaps</h2>
  ${gaps.length ? `<p>These objectives fell below ${saved.threshold || 60}%. Each is a <em>possible</em> gap for you to judge, not a label on any learner.</p>
  <ul class="gaps">${gaps.map((g, i) => `<li><strong>${esc(g.objective)}</strong><br><span class="src">${esc(g.evidence)}</span><br>
  <button class="btn primary small" data-act="mkInt" data-id="${esc(a.id)}" data-i="${i}">Draft intervention for my review</button></li>`).join("")}</ul>` : "<p>No objective fell below the threshold.</p>"}</section>`;
}

function histogram(learners) {
  const bins = Array(5).fill(0);
  learners.forEach(l => { bins[Math.min(4, Math.floor(l.pct * 5))]++; });
  const max = Math.max(1, ...bins);
  const labels = ["0–19%", "20–39%", "40–59%", "60–79%", "80–100%"];
  const W = 500, H = 180, bw = 80, top = 24;
  return `<svg class="hist" viewBox="0 0 ${W} ${H + 40 + top}" role="img" aria-label="Score distribution: ${labels.map((l, i) => l + " " + bins[i] + " learners").join(", ")}">
  ${bins.map((b, i) => { const h = (b / max) * H; const x = 20 + i * 95; return `<rect x="${x}" y="${H - h + 10 + top}" width="${bw}" height="${h}" rx="4"></rect><text x="${x + bw / 2}" y="${H - h + 4 + top}" text-anchor="middle">${b}</text><text x="${x + bw / 2}" y="${H + 30 + top}" text-anchor="middle">${labels[i]}</text>`; }).join("")}</svg>`;
}

/* ----- Interventions ----- */
const IV_STEPS = ["Collect evidence", "Identify possible gap", "Present evidence", "Recommend", "Teacher approval", "Assign activities", "Reassess", "Evaluate progress", "Adjust"];

function intervene() {
  const st = S.get();
  return `<header class="page-head"><div><p class="eyebrow">Module 7 · Early Intervention</p><h1>Interventions</h1>
  <p>Recommendations come from your assessment evidence and stay drafts until you approve them. No risk scores, no permanent labels.</p></div></header>
  ${st.interventions.map(ivCard).join("") || `<p class="empty card">No interventions yet. Analyse an assessment and choose <em>Draft intervention</em> on a possible gap.</p>`}`;
}

function ivStep(iv) {
  if (iv.status === "awaiting approval") return 4;
  if (iv.status === "rejected") return 4;
  if (iv.reassessment === null || iv.reassessment === undefined || iv.reassessment === "") return iv.sessions.length ? 6 : 5;
  return 8;
}

function ivCard(iv) {
  const step = ivStep(iv), prog = E.interventionProgress(iv);
  return `<article class="card iv" data-id="${esc(iv.id)}">
    <div class="sec-head"><h2>${esc(iv.objective)}</h2><span class="pill ${iv.status === "approved" ? "ok" : iv.status === "rejected" ? "warn" : ""}">${esc(iv.status)}</span></div>
    <ol class="stepper" aria-label="Intervention workflow">${IV_STEPS.map((s, i) => `<li class="${i < step ? "done" : i === step ? "now" : ""}" ${i === step ? 'aria-current="step"' : ""}>${esc(s)}</li>`).join("")}</ol>
    <p><strong>Evidence:</strong> ${esc(iv.evidence)}</p>
    <p class="src">${esc(iv.why)}</p>
    <label>Recommendation (edit before approving)<textarea data-iv="recommendation" rows="5">${esc(iv.recommendation)}</textarea></label>
    <label>Group (initials or codes)<input data-iv="groupText" value="${esc((iv.group || []).join(", "))}"></label>
    ${iv.status === "awaiting approval" ? `<div class="actions"><button class="btn primary" data-act="ivApprove" data-id="${esc(iv.id)}">Approve</button><button class="btn ghost danger" data-act="ivReject" data-id="${esc(iv.id)}">Reject</button></div>` : ""}
    ${iv.status === "approved" ? `<h3>Sessions and observations</h3>
      <ul>${iv.sessions.map(s => `<li>${esc(s.date)} — ${esc(s.note)}</li>`).join("") || "<li>No sessions logged yet.</li>"}</ul>
      <div class="grid3"><label>Date<input type="date" data-iv="sDate"></label><label class="span2">Observation<input data-iv="sNote" placeholder="What happened, what you noticed"></label></div>
      <div class="actions small"><button class="btn" data-act="ivSession" data-id="${esc(iv.id)}">Log session</button></div>
      <div class="grid3"><label>Baseline mastery %<input type="number" data-iv="baseline" value="${esc(iv.baseline)}"></label><label>Reassessment %<input type="number" min="0" max="100" data-iv="reassessment" value="${esc(iv.reassessment ?? "")}"></label></div>
      <div class="actions small"><button class="btn primary" data-act="ivSave" data-id="${esc(iv.id)}">Save progress</button></div>
      ${prog ? `<p class="verdict">${prog.change >= 0 ? "+" : ""}${prog.change} points — <strong>${esc(prog.verdict)}</strong>. Your judgement decides whether to continue, adjust or close.</p>` : ""}` : ""}
    <div class="actions small"><button class="btn ghost danger" data-act="ivDel" data-id="${esc(iv.id)}">Delete</button></div>
  </article>`;
}

/* ----- Learning Coach ----- */
let coach = { a: null, i: 0, chat: [] };
function coachView(param) {
  const st = S.get();
  if (!param) return `<header class="page-head"><div><p class="eyebrow">Module 3 · Student Adaptive Learning</p><h1>Learning Coach</h1>
  <p>Hand the device to a learner. The help they can get is set by the teacher on each assessment (levels 0–5) and is enforced by the app, not just requested of the AI.</p></div></header>
  <div class="table-wrap card"><table><thead><tr><th scope="col">Level</th><th scope="col">Help allowed</th></tr></thead><tbody>${E.ASSIST_LEVELS.map(a => `<tr><th scope="row">${a.level}</th><td>${esc(a.name)}</td></tr>`).join("")}</tbody></table></div>
  <ul class="list">${st.assessments.map(a => `<li class="card row"><div><h3>${esc(a.title)}</h3><p class="src">Assistance level ${a.assist ?? 2}: ${esc(E.ASSIST_LEVELS[a.assist ?? 2].name)}</p></div><a class="btn primary" href="#/coach/${esc(a.id)}">Start practice</a></li>`).join("") || `<li class="empty">Create an assessment first; the coach uses its items.</li>`}</ul>`;
  const a = st.assessments.find(x => x.id === param);
  if (!a) return notFound();
  if (coach.a !== a.id) coach = { a: a.id, i: 0, chat: [] };
  const it = a.items[coach.i], lvl = a.assist ?? 2, allows = E.ASSIST_LEVELS[lvl].allows;
  const btn = (req, label) => `<button class="btn ${allows.includes(req) ? "" : "off"}" data-act="coachAsk" data-req="${req}" ${allows.includes(req) ? "" : 'aria-disabled="true"'}>${label}</button>`;
  return `<section class="coach">
    <header class="page-head"><div><p class="eyebrow">My Learning · question ${coach.i + 1} of ${a.items.length}</p><h1>${esc(a.title)}</h1>
    <p class="src">Goal: ${esc(it.objectiveText)}</p></div></header>
    <article class="card q"><p class="stem">${nl(it.stem)}</p>${it.options ? `<ol type="A">${it.options.map(o => `<li>${esc(o)}</li>`).join("")}</ol>` : ""}
    <label>My answer and my reasoning<textarea id="coachAns" rows="4"></textarea></label></article>
    <div class="actions">${btn("encourage", "Encourage me")}${btn("clarify", "What is it asking?")}${btn("hint", "Give me a hint")}${btn("worked", "Show a worked example")}${btn("collaborate", "Think it through with me")}${btn("solution", "Show the answer")}</div>
    <div class="coach-log" id="coachLog" aria-live="polite">${coach.chat.map(c => `<p class="${c.who}">${nl(c.text)}</p>`).join("")}</div>
    ${S.getAI() && lvl >= 1 ? `<form class="inline card" id="coachChat"><label class="grow">Ask the coach (AI, level ${lvl} rules)<input name="msg" autocomplete="off"></label><button class="btn">Ask</button></form>` : ""}
    <div class="actions"><button class="btn ghost" data-act="coachPrev" ${coach.i === 0 ? "disabled" : ""}>Previous</button><button class="btn primary" data-act="coachNext" ${coach.i >= a.items.length - 1 ? "disabled" : ""}>Next question</button>
    <button class="btn ghost" data-act="coachReflect">Reflect on my learning</button></div>
  </section>`;
}

/* ----- JudgementLab ----- */
function judgement(param) {
  const st = S.get();
  if (!param) return `<header class="page-head"><div><p class="eyebrow">Module 8 · JudgementLab</p><h1>JudgementLab</h1>
  <p>Practise judgement on real dilemmas. Responses are assessed on the quality of evidence, reasoning and reflection, never on agreeing with a fixed position.</p></div></header>
  <div class="scenarios">${E.SCENARIOS.map(s => `<a class="card scen" href="#/judgement/${s.id}"><span class="pill">${esc(s.level)}</span><h2>${esc(s.title)}</h2><p>${esc(s.text.slice(0, 140))}…</p></a>`).join("")}</div>
  ${st.judgements.length ? `<h2>Saved reasoning</h2><ul class="list">${st.judgements.map(j => `<li class="card row"><span>${esc(j.title)} · ${esc(fmtDate(j.at))}</span><a class="btn" href="#/judgement/${esc(j.scenario)}?saved=${esc(j.id)}">Open</a></li>`).join("")}</ul>` : ""}`;
  const s = E.SCENARIOS.find(x => x.id === param);
  if (!s) return notFound();
  const savedId = new URLSearchParams(location.hash.split("?")[1] || "").get("saved");
  const sv = st.judgements.find(j => j.id === savedId) || { answers: {}, scores: {} };
  return `<header class="page-head"><div><p class="eyebrow">JudgementLab · ${esc(s.level)}</p><h1>${esc(s.title)}</h1></div></header>
  <article class="card scen-text"><p>${esc(s.text)}</p></article>
  <form class="card form" id="judgeForm" data-sc="${esc(s.id)}" data-saved="${esc(sv.id || "")}">
  ${E.JUDGEMENT_STEPS.slice(1).map(([k, label]) => `<label>${esc(label)}<textarea name="${k}" rows="3">${esc(sv.answers[k] || "")}</textarea></label>`).join("")}
  <h2>Rubric (self- or teacher-scored, 1–4)</h2>
  <div class="table-wrap"><table><thead><tr><th scope="col">Criterion</th><th scope="col">What good looks like</th><th scope="col">Score</th></tr></thead><tbody>
  ${E.JUDGEMENT_RUBRIC.map(([c, d], i) => `<tr><th scope="row">${esc(c)}</th><td>${esc(d)}</td><td><select name="r${i}" aria-label="${esc(c)} score">${["", 1, 2, 3, 4].map(v => opt(v, sv.scores["r" + i] ?? "", v || "—")).join("")}</select></td></tr>`).join("")}</tbody></table></div>
  <div class="actions"><button class="btn primary">Save reasoning</button><button type="button" class="btn" data-act="docxJudge">Word (.docx)</button></div></form>`;
}

/* ----- Caribbean Library ----- */
const LIB_TYPES = ["Historical evidence", "Scholarly interpretation", "Oral tradition", "Teaching resource", "Data or statistics", "Archive or collection", "AI-generated (needs review)"];
let libFilter = { q: "", topic: "", type: "" };
const LIB_TOPICS = ["Caribbean history", "Geography", "Literature", "Languages", "Indigenous peoples", "African heritage", "Migration", "Economics", "Climate change", "Agriculture", "Cultural traditions", "Governance", "Innovation", "Community development", "Science"];
function library() {
  const st = S.get();
  const all = [...st.library.map(r => ({ ...r, mine: true })), ...LIBRARY];
  const q = libFilter.q.toLowerCase();
  const list = all.filter(r => (!libFilter.topic || r.topic === libFilter.topic) && (!libFilter.type || r.type === libFilter.type) &&
    (!q || [r.title, r.org, r.source, r.notes, r.topic].join(" ").toLowerCase().includes(q)));
  const types = [...new Set(all.map(r => r.type).filter(Boolean))].sort();
  return `<header class="page-head"><div><p class="eyebrow">Module 9 · Caribbean Knowledge · ${LIBRARY.length} researched resources</p><h1>Caribbean Library</h1>
  <p>Reputable, attributed sources for teaching Caribbean content: archives, official data, scholarship and classroom resources. Each entry says what kind of knowledge it is, so evidence, interpretation, oral tradition and AI output are never mixed up.</p></div></header>
  <form class="filters" id="libFilters" role="search">
    <label>Topic<select name="topic"><option value="">All</option>${LIB_TOPICS.map(t => opt(t, libFilter.topic)).join("")}</select></label>
    <label>Kind of source<select name="type"><option value="">All</option>${types.map(t => opt(t, libFilter.type)).join("")}</select></label>
    <label class="grow">Search<input name="q" type="search" value="${esc(libFilter.q)}" placeholder="Maroons, hurricanes, mangroves…"></label></form>
  <p class="count">${list.length} resource${list.length === 1 ? "" : "s"}</p>
  <ul class="lib-grid">${list.map(r => `<li class="card lib"><div class="obj-meta"><span class="prov ${/AI/.test(r.type) ? "prov-ai" : r.mine && !r.reviewer ? "prov-check" : "prov-verified"}">${esc(r.type)}</span><span>${esc(r.topic)}</span>${r.levels ? `<span>${esc(r.levels)}</span>` : ""}${r.mine ? "<span>added by you</span>" : ""}</div>
  <h3>${r.url ? `<a href="${esc(r.url)}" rel="noopener noreferrer" target="_blank">${esc(r.title)}</a>` : esc(r.title)}</h3><p class="src">${esc(r.org || r.source || "")}${r.year ? " · " + esc(r.year) : ""}${r.rights ? " · " + esc(r.rights) : ""}</p>${r.notes ? `<p>${esc(r.notes)}</p>` : ""}
  ${r.mine ? `<button class="btn ghost danger small" data-act="delLib" data-id="${esc(r.id)}">Remove</button>` : ""}</li>`).join("") || `<li class="empty">Nothing matches.</li>`}</ul>
  <details class="card"><summary><strong>Add a resource you have checked</strong></summary>
  <form class="form" id="libForm"><div class="grid3">
    <label class="span2">Title<input name="title" required></label>
    <label>Type<select name="type">${LIB_TYPES.map(t => opt(t, "")).join("")}</select></label>
    <label class="span2">Source / attribution<input name="source" required placeholder="author, publisher, year, or community and storyteller (with permission)"></label>
    <label>Link (optional)<input name="url" type="url" placeholder="https://"></label>
    <label>Topic<select name="topic">${LIB_TOPICS.map(t => opt(t, "")).join("")}</select></label>
    <label>Reviewed by<input name="reviewer"></label><label>Usage rights<input name="rights" placeholder="e.g. CC BY, permission granted"></label></div>
    <label>Notes for teachers<textarea name="notes" rows="2"></textarea></label>
    <div class="actions"><button class="btn primary">Add to library</button></div></form></details>`;
}

/* ----- Settings ----- */
function settings() {
  const st = S.get(), p = st.profile, pr = st.prefs, ai = S.getAI() || {};
  return `<header class="page-head"><div><p class="eyebrow">Settings</p><h1>Settings and privacy</h1></div></header>
  <form class="card form" id="profileForm"><h2>About you</h2><div class="grid3">
    <label>Name shown on Home<input name="name" value="${esc(p.name)}"></label>
    <label>School or institution<input name="school" value="${esc(p.school)}"></label>
    <label>Usual class size<input name="classSize" type="number" value="${esc(p.classSize)}"></label>
    <label>Usual technology<select name="technology">${["None", "Teacher device only", "Shared devices", "One device per learner"].map(t => opt(t, p.technology || "None")).join("")}</select></label>
    <label class="span2">Classroom languages<input name="language" value="${esc(p.language || "Standard English with Jamaican Creole")}"></label></div>
    <div class="actions"><button class="btn primary">Save</button></div></form>

  <form class="card form" id="prefsForm"><h2>Accessibility and display</h2><div class="grid3">
    <label>Text size<select name="size">${[["", "Standard"], ["lg", "Large"], ["xl", "Extra large"]].map(([v, l]) => opt(v, pr.size || "", l)).join("")}</select></label>
    <label>Theme<select name="theme">${[["", "Sunlit (light)"], ["dark", "Night (dark)"]].map(([v, l]) => opt(v, pr.theme || "", l)).join("")}</select></label>
    <label class="check"><input type="checkbox" name="contrast" ${pr.contrast ? "checked" : ""}> High contrast</label>
    <label class="check"><input type="checkbox" name="motion" ${pr.motion ? "checked" : ""}> Reduce motion</label>
    <label class="check"><input type="checkbox" name="spacing" ${pr.spacing ? "checked" : ""}> Wider letter and line spacing</label></div>
    <div class="actions"><button class="btn primary">Apply</button></div></form>

  <form class="card form" id="aiForm"><h2>AI provider (optional)</h2>
    <p>LearningOS runs without AI at no cost. To add AI drafting, connect <strong>your own</strong> account key. The key stays in this browser and is sent only to the provider you choose. Learner names and scores are never sent. Provider charges, if any, are between you and the provider.</p>
    <div class="grid3"><label>Provider<select name="provider"><option value="">None (template engine only)</option>${Object.entries(PROVIDERS).map(([k, v]) => opt(k, ai.provider, v.name)).join("")}</select></label>
    <label>Model<input name="model" value="${esc(ai.model || "")}" placeholder="leave blank for the default"></label>
    <label>API key<input name="key" type="password" autocomplete="off" value="${esc(ai.key || "")}"></label></div>
    <label class="check"><input type="checkbox" name="remember" ${localStorage.getItem("clos:ai") ? "checked" : ""}> Remember on this device (otherwise forgotten when the tab closes). Do not tick on shared computers.</label>
    <p class="note" id="aiMsg" role="status"></p>
    <div class="actions"><button class="btn primary">Save and test</button><button type="button" class="btn ghost danger" data-act="aiOff">Disconnect</button></div></form>

  <section class="card"><h2>Your data</h2><p>Everything is stored in this browser only (${S.usage()} KB used). Nothing is uploaded. Back up regularly; clearing browser data deletes it.</p>
    <div class="actions"><button class="btn" data-act="backup">Download backup (.json)</button>
    <label class="btn">Restore backup<input type="file" id="restoreFile" accept=".json,application/json" class="sr-only"></label>
    <button class="btn ghost danger" data-act="erase">Erase everything on this device</button></div></section>`;
}

/* ----- About / status register ----- */
const STATUS = [
  ["Curriculum Intelligence", "Built", "Curriculum Explorer: 6,100+ objectives from official documents, each with source and page: Jamaica early childhood to Grade 9 (core subjects, arts, PE, HFLE, IT); Trinidad and Tobago early childhood to Form 3 (all core and most other subjects); Barbados Classes 1–4 (7 subjects); 21 CSEC and CAPE subjects. A catalogue of 376 subjects links every subject to its official document; a scheduled gap-filler adds missing subjects every 48 hours."],
  ["Intelligent Teacher Workspace", "Built", "Lesson planning with research-matched strategies and misconceptions, regenerate-one-section, version history, Word/Markdown/PDF export; 20 teacher tools."],
  ["Assessment Intelligence", "Built", "Nine item types including misconception-linked diagnostic questions; rubrics; difficulty, discrimination, reliability, mastery by objective, and distractor analysis that shows which misconception wrong answers reveal."],
  ["Early Intervention", "Built", "Evidence → possible gap → recommendation → teacher approval → sessions → reassessment → progress. No risk scores or labels."],
  ["Inclusive Education", "Partial", "Differentiation tiers, UDL strategies, text leveller with readability check, display settings. Not yet: text-to-speech, individual learning plans."],
  ["Literacy & Numeracy", "Partial", "Teaching at the Right Level grouping, 95 researched misconceptions, literacy and numeracy strategies. Not yet: per-learner foundational tracking."],
  ["TVET Hub", "Built", "Bodies, qualification levels, 70 qualifications, competency-based assessment record, portfolio log, workplace simulation, prior-learning self-check."],
  ["Exams Hub", "Built", "41 exams (PEP, SEA, BSSEE, CPEA, CSEC, CAPE, CVQ…): structures, examiner findings, official past-paper sources (links only)."],
  ["Education Briefing", "Built", "Caribbean and global education news, refreshed every 24 hours; RSS and email subscription; nothing older than 5 days kept."],
  ["Lesson Plan Builder", "Built", "A lesson plan for every curriculum objective (6,100+), all subjects and levels including TVET: choose objectives, lesson model, length, assessment, grouping, class and resources, or write your own; edit on the page; download as Word."],
  ["Learning Support (SEN)", "Built", "Special educational needs hub: four areas of need with signs, class adjustments and strategies; assistive technology from low- to high-tech; levels of support; exam access arrangements; getting support in Jamaica, Trinidad and Tobago, Barbados and for CXC; a families guide; a notice-and-note checklist (never a diagnosis); and an IEP builder kept on the device and downloadable as Word. SEN adjustments added to the Lesson Plan Builder. Reference-only disclaimer throughout."],
  ["Free accounts", "Built", "Free sign-up connects educators: members get the Lesson Plan Builder, full news, Scholarships & Funding and the teacher tools, with work saved across devices and lesson plans shareable with colleagues. Open areas stay free to browse without an account."],
  ["AI & Education News", "Built", "AI-in-education stories, Caribbean and global, refreshed every 24 hours; nothing older than 5 days kept."],
  ["Caribbean Institutions", "Built", "Universities and colleges with their positions in global and regional rankings, each linked to its source; a map with news from the last 5 days, refreshed every 24 hours."],
  ["Scholarships & Funding", "Partial", "Calls refreshed every 24 hours, sorted for teacher development, student degrees, classroom and research funding; expired calls and award news removed. Next: a researched directory of recurring programmes."],
  ["Student Learning", "Built", "Learner Studio: CSEC, CAPE, CVQ, CCSLC, Jamaica, Trinidad and Tobago and Barbados tracks; study units from official objectives; placement check in every subject; instant rubric feedback (offline) and optional AI feedback; maths keyboard; five mastery levels confirmed by a parent or teacher; 13-week term planner with spaced look-backs; daily 10-minute spaced review; read-aloud and voice answers; timed CSEC/CAPE mock exams with module breakdown; Family view and printable weekly report. Progress stays on the device. Not yet: teacher class view of learner progress."],
  ["JudgementLab", "Partial", "Four Caribbean scenarios, nine-step reasoning, reasoning-quality rubric. The full JudgementLab is developed separately."],
  ["Caribbean Knowledge", "Built", "77 attributed resources sorted by kind of source; educators can add their own."],
  ["Hurricane continuity", "Built", "Offline use after first visit; printable take-home learning packs from any lesson."],
  ["AI provider independence", "Built", "Works with no AI. Optional teacher-supplied Anthropic, OpenAI or Gemini key with validation and template fallback."],
  ["Accounts, classes, parent portal, leadership dashboards, billing", "Roadmap", "Need a secure server and database. Deliberately not faked in this free edition."],
  ["Multimedia Studio, Research Laboratory, PD Academy", "Roadmap", "Planned for a later phase."],
  ["LMS integrations (LTI, OneRoster, QTI)", "Roadmap", "Not claimed until built and tested."]
];
function about() {
  return `<header class="page-head"><div><p class="eyebrow">Platform status</p><h1>What is built, and what is not yet</h1>
  <p>This is the free <strong>research edition</strong> of Caribbean LearningOS: a working, private, offline-capable platform. Nothing listed as built is a mock-up. Items on the roadmap are not simulated. See also the <a href="https://github.com/Rj952/caribbean-learningos/blob/main/docs/IP-REGISTER.md" target="_blank" rel="noopener noreferrer">sources and licences register</a>.</p></div></header>
  <div class="table-wrap card"><table><thead><tr><th scope="col">Module</th><th scope="col">Status</th><th scope="col">Detail</th></tr></thead><tbody>
  ${STATUS.map(([m, s, d]) => `<tr><th scope="row">${esc(m)}</th><td><span class="pill ${s === "Built" ? "ok" : s === "Partial" ? "" : "warn"}">${s}</span></td><td>${esc(d)}</td></tr>`).join("")}</tbody></table></div>
  <section class="card two"><div><h2>Privacy model</h2><p>No server, no accounts, no tracking. Your work lives in this browser. Optional AI requests go directly from your browser to the provider you choose, with your key, and never include learner names or scores.</p></div>
  <div><h2>Credits</h2><p>Caribbean LearningOS™ was conceptualised by Dr. Rohan Jowallah. Educational decisions remain with qualified educators.</p><p class="src">Version 0.2 · research edition</p></div></section>`;
}

/* Dead outside links (found by the daily link check) go to an Internet Archive copy, or are marked unavailable. */
function fixLinks(root = view()) {
  const bad = live.links?.links; if (!bad) return;
  root.querySelectorAll('a[href^="http"]').forEach(a => {
    const raw = a.getAttribute("href"); let dec = raw; try { dec = decodeURI(raw); } catch {}
    const v = bad[raw] || bad[a.href] || bad[dec]; if (!v) return;
    if (v.archive) { a.href = v.archive; a.title = "The original page has moved; this is a saved copy from the Internet Archive."; a.insertAdjacentHTML("afterend", ' <span class="pill" title="Original link no longer works">archived copy</span>'); }
    else { const s = document.createElement("span"); s.className = "dead-link"; s.textContent = a.textContent; s.title = "This page is no longer available at its source."; a.replaceWith(s); s.insertAdjacentHTML("afterend", ' <span class="pill warn">link unavailable</span>'); }
  });
}

/* ----- Video guides from Dr. Jowallah (shown only when a YouTube link is set in data/videos.json) ----- */
const ytId = u => { const m = String(u || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || String(u || "").match(/^([\w-]{11})$/); return m ? m[1] : ""; };
function videosFor(page) {
  const v = live.videos; if (!v) return "";
  const clips = Object.entries(v).filter(([k, c]) => k !== "_how" && ytId(c.youtube) && (c.pages || []).includes(page));
  return clips.map(([k, c]) => { const id = ytId(c.youtube); return `<section class="card video-card"><div class="video-box" data-yt="${esc(id)}"><button class="video-play" data-act="playVideo" data-yt="${esc(id)}" aria-label="Play video: ${esc(c.title)}"><img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy"><span class="play-icon" aria-hidden="true">▶</span></button></div>
    <div class="video-meta"><p class="eyebrow">Video guide</p><h2>${esc(c.title)}</h2><p class="src">Plays only when you tap it. Uses mobile data.</p>${c.transcript ? `<details><summary>Read the transcript</summary><p>${esc(c.transcript).replace(/\n/g, "<br>")}</p></details>` : ""}</div></section>`; }).join("");
}

/* ----- Site-wide search ----- */
function searchView(_, query) {
  const q = (query.get("q") || "").trim(), terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (...f) => { const t = f.join(" ").toLowerCase(); return terms.every(w => t.includes(w)); };
  if (!terms.length) return `<header class="page-head"><div><h1>Search</h1><p>Type in the search box at the top of any page.</p></div></header>`;
  const groups = [
    ["Curriculum objectives", allObjectives().filter(o => has(o.text, o.subject, o.grade, o.strand, o.code, jName(o.jurisdiction))), o => `<a href="#/plan/new?obj=${encodeURIComponent(o.id)}">${esc(o.text)}</a><span class="src">${esc(jName(o.jurisdiction))} · ${esc(o.grade)} · ${esc(o.subject)}${o.page ? " · p. " + esc(o.page) : ""}</span>`],
    ["Subjects and official documents", SUBJECTS.filter(x => has(x.subject, x.exam, x.grades, jName(x.jurisdiction))), x => `<button class="linkish" data-act="pickSubject" data-j="${esc(x.jurisdiction)}" data-s="${esc(x.subject)}">${esc(x.subject)}</button><span class="src">${esc(jName(x.jurisdiction))} · ${esc(x.level)} ${x.grades ? "· " + esc(x.grades) : ""}${x.url ? ` · <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">official document</a>` : ""}</span>`],
    ["Exams", (EXAMS.exams || []).filter(x => has(x.exam, x.subject, x.jurisdiction, x.grade)), x => `<a href="#/exams/${esc(x.id)}">${esc(x.exam)} ${esc(x.subject || "")}</a><span class="src">${esc(x.jurisdiction)}</span>`],
    ["Teaching strategies", STRATEGIES.filter(x => has(x.name, x.summary, (x.bestFor || []).join(" "), x.category)), x => `<a href="#/evidence/${esc(x.id)}">${esc(x.name)}</a><span class="src">${esc(x.category)}</span>`],
    ["Misconceptions", MISCONCEPTIONS.filter(x => has(x.topic, x.subject, x.misconception, (x.keywords || []).join(" "))), x => `<strong>${esc(x.subject)} · ${esc(x.topic)}:</strong> ${esc(x.misconception)}<span class="src">Fix: ${esc(x.address)}</span>`],
    ["TVET qualifications", (TVET.qualifications || []).filter(x => has(x.title, x.sector, x.framework)), x => `${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a>` : esc(x.title)}<span class="src">${esc(x.framework)} · level ${esc(x.level)} · ${esc(x.jurisdictions || "")}</span>`],
    ["Caribbean Library", LIBRARY.filter(x => has(x.title, x.org, x.notes, x.topic)), x => `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a><span class="src">${esc(x.org || "")} · ${esc(x.type)}</span>`],
    ["Tools and pages", [...TOOLS.map(t => ({ t: t[2], d: t[3], h: t[4] || "#/tools/" + t[1] })), ...NAV.filter(n => !n[0].startsWith("#")).map(n => ({ t: n[1], d: "", h: "#/" + n[0] }))].filter(x => has(x.t, x.d)), x => `<a href="${x.h}">${esc(x.t)}</a><span class="src">${esc(x.d)}</span>`]
  ].filter(g => g[1].length);
  const total = groups.reduce((a, g) => a + g[1].length, 0);
  return `<header class="page-head"><div><p class="eyebrow">Search</p><h1>Results for “${esc(q)}”</h1><p role="status">${total} result${total === 1 ? "" : "s"} across ${groups.length} area${groups.length === 1 ? "" : "s"}.</p></div></header>
    ${groups.map(([name, items, fmt], i) => `<details class="acc acc-1" ${i < 2 ? "open" : ""}><summary><span class="acc-t">${esc(name)}</span><span class="acc-n">${items.length}</span></summary>
      <ul class="headlines">${items.slice(0, 50).map(x => `<li>${fmt(x)}</li>`).join("")}</ul>${items.length > 50 ? `<p class="src">Showing 50 of ${items.length}. Add another word to narrow it.</p>` : ""}</details>`).join("") || `<p class="card empty">Nothing found. Try a shorter or different word.</p>`}`;
}

/* ----- Education Briefing (refreshed every 24 hours) ----- */
const fmtDay = d => d ? new Date(d + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";
const SUBSCRIBE = `<div class="subscribe card"><h2>Subscribe</h2><p>Get the briefing and new opportunities every day.</p>
  <div class="actions"><a class="btn primary" href="feed.xml" target="_blank" rel="noopener">RSS feed</a>
  <a class="btn" href="https://blogtrottr.com/?subscribe=${encodeURIComponent("https://rj952.github.io/caribbean-learningos/feed.xml")}" target="_blank" rel="noopener noreferrer">Get it by email</a></div>
  <p class="src">Email delivery uses Blogtrottr, a free outside service that turns the feed into emails; you can unsubscribe from any email. The RSS feed works in any news reader.</p></div>`;
/* One News section with two feeds; readers switch between them. */
const newsSwitch = cur => `<nav class="news-switch" aria-label="Choose a news feed">${[["news", "Education News"], ["ai-news", "AI & Education News"]].map(([r, l]) => `<a href="#/${r}" ${cur === r ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`;
function newsView() {
  const b = live.briefing;
  if (!b) { loadLive().then(() => { if (location.hash.startsWith("#/news")) route(); }); }
  let secs = (b?.sections || []).filter(s => !/^AI in/.test(s.name)).map(s => ({ ...s, items: (s.items || []).filter(notExpired).filter(freshNews) })).filter(s => s.items.length);
  const teaser = C.enabled() && !C.signedIn();
  if (teaser) { const top = secs.flatMap(s => s.items).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3); secs = top.length ? [{ name: "Today's top stories", items: top }] : []; }
  return `${newsSwitch("news")}<header class="page-head"><div><p class="eyebrow">Education Briefing · refreshed every 24 hours · news from the last 5 days only${b?.edition ? ` · edition ${esc(fmtDay(b.edition))}` : ""}</p><h1>Education Briefing</h1>
    <p>What is happening in education across the Caribbean and the world: higher education, schools and TVET. Headlines link to the original publisher.</p></div></header>
    ${b?.digest?.length && secs.length ? `<section class="card principle"><h2>This edition</h2><ul>${b.digest.map(d => `<li>${esc(d)}</li>`).join("")}</ul>${b.nextUpdate ? `<p class="src">Next update: ${esc(fmtDay(b.nextUpdate))}</p>` : ""}</section>` : ""}
    ${secs.length ? secs.map(s => `<section class="card news"><h2>${esc(s.name)}</h2><ul class="headlines">${s.items.map(i => `<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.title)}</a><span class="src">${esc(i.source)} · ${esc(fmtDay(i.date))}</span></li>`).join("")}</ul></section>`).join("")
      : `<section class="card"><p>${b ? "The first automated edition is being prepared. It appears here after the next daily update." : "Loading the latest briefing… (needs an internet connection)"}</p></section>`}
    ${teaser ? `<section class="card gate-mini"><h2>Read the full briefing</h2><p>Members get every Caribbean and global education story, the AI & Education News, and the daily email. It's free.</p><div class="actions"><a class="btn primary" href="#/account?next=news&mode=up">Create a free account</a><a class="btn" href="#/account?next=news">Sign in</a></div></section>` : SUBSCRIBE}
    <p class="src">${esc(b?.source || "Headlines from the GDELT open news index and publishers' RSS feeds: title, source, date and link only.")} Nothing older than 5 days is kept.</p>`;
}

/* ----- AI & Education News (24-hour refresh, 5 days max) ----- */
function aiNewsView() {
  const b = live.briefing;
  if (!b) { loadLive().then(() => { if (location.hash.startsWith("#/ai-news")) route(); }); }
  const pick = n => ((b?.sections || []).find(s => s.name === n)?.items || []).filter(notExpired).filter(freshNews);
  const car = pick("AI in Caribbean education"), glo = pick("AI in education");
  const list = items => items.length ? `<ul class="headlines">${items.map(i => `<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.title)}</a><span class="src">${esc(i.source)} · ${esc(fmtDay(i.date))}</span></li>`).join("")}</ul>` : `<p class="src">${b ? "No stories in the last 5 days. The next refresh is within 24 hours." : "Loading… (needs an internet connection)"}</p>`;
  return `${newsSwitch("ai-news")}<header class="page-head"><div><p class="eyebrow">AI & Education News · refreshed every 24 hours · last 5 days only${b?.edition ? ` · updated ${esc(fmtDay(b.edition))}` : ""}</p><h1>AI & Education News</h1>
    <p>How artificial intelligence is changing teaching and learning, in the Caribbean and around the world. Only education stories; nothing older than five days is kept.</p></div></header>
    <div class="two"><section class="card news"><h2>Caribbean</h2>${list(car)}</section><section class="card news"><h2>Global</h2>${list(glo)}</section></div>
    <section class="card evidence-box"><h2>Thinking critically about AI in education</h2><p>Read each story with the same questions you would ask of any source: who benefits, what evidence is offered, and what it means for Caribbean learners. For classroom guidance see the <a href="#/tools/sba">CXC SBA AI-use kit</a> and the <a href="#/evidence">Evidence Hub</a>.</p></section>
    ${SUBSCRIBE}`;
}

/* ----- Caribbean Institutions: rankings + live map ----- */
let instFilter = { country: "", ranked: "", q: "" };
const COUNTRY = { JM: "Jamaica", TT: "Trinidad and Tobago", BB: "Barbados", GY: "Guyana", BZ: "Belize", BS: "The Bahamas", AG: "Antigua and Barbuda", DM: "Dominica", GD: "Grenada", KN: "St Kitts and Nevis", LC: "Saint Lucia", VC: "St Vincent and the Grenadines", VI: "US Virgin Islands", VG: "British Virgin Islands", CW: "Curaçao", SR: "Suriname", PR: "Puerto Rico", CU: "Cuba", DO: "Dominican Republic", HT: "Haiti", GP: "Guadeloupe", MQ: "Martinique", KY: "Cayman Islands", BM: "Bermuda", AW: "Aruba", TC: "Turks and Caicos", AI: "Anguilla", MS: "Montserrat", GF: "French Guiana", SX: "Sint Maarten" };
const cName = c => COUNTRY[c] || c;
function mapXY(lat, lon) { return [(lon - BOX.w) * BOX.k * BOX.scale, (BOX.n - lat) * BOX.scale]; }
function rankSort(r) { const m = String(r || "").match(/\d+/); return m ? Number(m[0]) : 99999; }
function institutionsView(param) {
  const news = live.inst?.news || {};
  if (!live.inst) { loadLive().then(() => { if (location.hash.startsWith("#/institutions")) route(); }); }
  if (param) {
    const it = INSTITUTIONS.find(x => x.id === param); if (!it) return notFound();
    const ns = (news[it.id] || []).filter(freshNews);
    return `<header class="page-head"><div><p class="eyebrow">Caribbean Institutions · ${esc(cName(it.country))}</p><h1>${esc(it.name)}</h1>
      <p>${esc([it.city, it.type, it.founded ? "founded " + it.founded : ""].filter(Boolean).join(" · "))}${it.website ? ` · <a href="${esc(it.website)}" target="_blank" rel="noopener noreferrer">website</a>` : ""}</p></div>
      <div class="actions"><a class="btn ghost" href="#/institutions">All institutions</a></div></header>
      <section class="card"><h2>Rankings</h2>${(it.rankings || []).length ? `<div class="table-wrap"><table><thead><tr><th scope="col">Ranking</th><th scope="col">Edition</th><th scope="col">Scope</th><th scope="col">Position</th></tr></thead><tbody>${it.rankings.map(r => `<tr><th scope="row">${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.system)}</a>` : esc(r.system)}</th><td>${esc(r.edition)}</td><td>${esc(r.scope || "")}</td><td><strong>${esc(r.rank)}</strong></td></tr>`).join("")}</tbody></table></div>` : `<p>Not listed in the international rankings checked. Many excellent Caribbean institutions are small, teaching-focused or specialist, which these rankings do not measure well.</p>`}</section>
      <section class="card news"><h2>In the news (last 5 days)</h2>${ns.length ? `<ul class="headlines">${ns.map(i => `<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.title)}</a><span class="src">${esc(i.source)} · ${esc(fmtDay(i.date))}</span></li>`).join("")}</ul>` : `<p class="src">No stories in the last 5 days.</p>`}</section>`;
  }
  const q = instFilter.q.toLowerCase();
  const list = INSTITUTIONS.filter(x => (!instFilter.country || x.country === instFilter.country) && (!instFilter.ranked || (x.rankings || []).length) && (!q || [x.name, x.city, (x.aliases || []).join(" ")].join(" ").toLowerCase().includes(q)));
  const countries = [...new Set(INSTITUTIONS.map(x => x.country))].sort((a, b) => cName(a).localeCompare(cName(b)));
  const ORDER = ["THE World University Rankings", "QS World University Rankings", "QS Latin America & The Caribbean Rankings", "THE Latin America University Rankings", "THE Impact Rankings / Sustainability Impact Ratings", "THE Subject Rankings", "Nature Index (Research Leaders / country outputs)", "uniRank University Ranking"];
  const SHORT = { "THE World University Rankings": "THE World", "QS World University Rankings": "QS World", "QS Latin America & The Caribbean Rankings": "QS Latin America & Caribbean", "THE Latin America University Rankings": "THE Latin America", "THE Impact Rankings / Sustainability Impact Ratings": "THE Impact", "THE Subject Rankings": "THE by subject", "Nature Index (Research Leaders / country outputs)": "Nature Index (in country)", "uniRank University Ranking": "uniRank" };
  const systems = [...new Set(INSTITUTIONS.flatMap(x => (x.rankings || []).map(r => r.system)))].sort((a, b) => (ORDER.indexOf(a) + 99) % 99 - (ORDER.indexOf(b) + 99) % 99);
  const best = x => Math.min(...(x.rankings || []).filter(r => /world/i.test(r.scope || r.system)).map(r => rankSort(r.rank)), 99999);
  const sorted = [...list].sort((a, b) => best(a) - best(b) || a.name.localeCompare(b.name));
  return `<header class="page-head"><div><p class="eyebrow">Caribbean Institutions · rankings checked ${esc(accInst || "")} · news refreshed every 24 hours</p><h1>Caribbean Institutions</h1>
    <p>Where the region's universities and colleges stand in the main global and regional rankings, with today's news on the map. Every ranking links to its source.</p></div></header>
    ${INSTITUTIONS.length ? `<section class="card map-card"><h2 class="sr-only">Map</h2>${caribMap(list, news)}<p class="src">Tap a dot for details. Gold rings: news in the last 5 days. Base map: Natural Earth (public domain).</p></section>
    <form class="filters" id="instFilters" role="search"><label>Country<select name="country"><option value="">All</option>${countries.map(c => opt(c, instFilter.country, cName(c))).join("")}</select></label>
      <label class="check"><input type="checkbox" name="ranked" ${instFilter.ranked ? "checked" : ""}> Ranked only</label>
      <label class="grow">Search<input name="q" type="search" value="${esc(instFilter.q)}" placeholder="UWI, UTech, St. George's…"></label></form>
    <section class="card"><h2>Rankings table</h2><div class="table-wrap"><table class="rank-table"><thead><tr><th scope="col">Institution</th><th scope="col">Country</th>${systems.map(sy => `<th scope="col" title="${esc(sy)}">${esc(SHORT[sy] || sy)}</th>`).join("")}<th scope="col">News</th></tr></thead><tbody>
      ${sorted.map(x => `<tr><th scope="row"><a href="#/institutions/${esc(x.id)}">${esc(x.name)}</a></th><td>${esc(cName(x.country))}</td>${systems.map(sy => { const r = (x.rankings || []).find(r => r.system === sy); return `<td>${r ? `<strong>${esc(r.rank)}</strong><br><span class="src">${esc(r.edition)}</span>` : "—"}</td>`; }).join("")}<td>${(news[x.id] || []).filter(freshNews).length || ""}</td></tr>`).join("")}</tbody></table></div>
      <p class="src">Rankings measure mostly research output and reputation; they are one view of quality, not the whole picture.</p></section>` : `<section class="card"><p>The institutions and rankings research is being loaded.</p></section>`}`;
}
function caribMap(list, news) {
  const W = BOX.w2, H = BOX.h2;
  return `<svg class="carib-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of Caribbean institutions: ${list.length} shown">
    <rect width="${W}" height="${H}" class="sea"></rect>
    ${LAND.map(p => `<path d="${p.d}" class="land"><title>${esc(p.n)}</title></path>`).join("")}
    ${list.filter(x => typeof x.lat === "number").map(x => { const [cx, cy] = mapXY(x.lat, x.lon); const n = (news[x.id] || []).filter(freshNews).length; const ranked = (x.rankings || []).length;
      return `<a href="#/institutions/${esc(x.id)}" class="pin ${ranked ? "ranked" : ""}" aria-label="${esc(x.name)}${ranked ? ", ranked" : ""}${n ? ", " + n + " news stories" : ""}">${n ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="10" class="news-ring"></circle>` : ""}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${ranked ? 6 : 4.5}"></circle><title>${esc(x.name)} — ${esc(cName(x.country))}${ranked ? " · ranked" : ""}${n ? " · " + n + " recent stories" : ""}</title></a>`; }).join("")}
  </svg>`;
}

/* ----- Accounts: free sign-up connects educators; some areas are for members ----- */
const MEMBERS_ONLY = new Set(["lessons", "ai-news", "opportunities", "tools", "plan", "differentiate", "assess", "analyse", "intervene", "coach", "judgement"]);
const GATE_INFO = { lessons: "Lesson Plan Builder", "ai-news": "AI & Education News", opportunities: "Scholarships & Funding", tools: "Teacher Tools", plan: "Plan & Teach", differentiate: "Differentiate", assess: "Assessment Centre", analyse: "Analyse", intervene: "Intervention Centre", coach: "Learning Coach", judgement: "JudgementLab" };
function gateView(name) {
  return `<section class="gate card"><p class="eyebrow">Free account</p><h1>${esc(GATE_INFO[name] || "This area")} is for members</h1>
    <p class="lede">Joining is free and takes a minute. It connects you with Caribbean educators and keeps your work safe on any device.</p>
    <ul class="gate-list"><li><strong>Lesson Plan Builder</strong>: a ready plan for 6,100+ curriculum objectives, download as Word</li><li><strong>Saved everywhere</strong>: plans, assessments and class results follow you to any device</li><li><strong>Full news</strong>: Education and AI & Education news, refreshed daily</li><li><strong>Scholarships & Funding</strong>: current calls for teachers, students, classrooms and research</li><li><strong>Teacher tools</strong>: assessment, analysis, intervention and the Learning Coach</li></ul>
    <div class="actions"><a class="btn primary big" href="#/account?next=${esc(name)}&mode=up">Create a free account</a><a class="btn big" href="#/account?next=${esc(name)}">I already have an account</a></div>
    <p class="src">Still free to browse without an account: the Curriculum Explorer, Exams Hub, TVET Hub, Curriculum Atlas, Caribbean Institutions, Evidence Hub and Library. <a href="#/privacy">How we use your information</a>.</p></section>`;
}
function accountChip() {
  const el = $("#acctChip"); if (!el) return;
  if (!C.enabled()) { el.hidden = true; return; }
  const u = C.user(); el.hidden = false;
  el.innerHTML = u ? `<a class="pill acct on" href="#/account" title="Your account">${esc((u.user_metadata?.name || u.email || "Account").split(/[\s@]/)[0])}</a>` : `<a class="btn small sun" href="#/account">Sign in</a>`;
}
let acctMsg = "", acctBusy = false, recovering = false;
function accountView(param, query) {
  if (!C.enabled()) return `<header class="page-head"><div><h1>Accounts</h1><p>Accounts are being switched on. Everything still works on this device in the meantime.</p></div></header>`;
  const next = query?.get("next") || "";
  if (query?.get("mode") === "newpass" || recovering) return `<header class="page-head"><div><p class="eyebrow">Account</p><h1>Choose a new password</h1></div></header>
    <form class="card acct-form" id="newPassForm"><label>New password<input name="password" type="password" minlength="8" required autocomplete="new-password"></label><button class="btn primary">Save password</button><p class="src" role="status">${esc(acctMsg)}</p></form>`;
  if (C.signedIn()) {
    setTimeout(loadMyShared, 0);
    const u = C.user() || {}, m = u.user_metadata || {};
    return `<header class="page-head"><div><p class="eyebrow">Your account</p><h1>Welcome${m.name ? ", " + esc(m.name.split(" ")[0]) : ""}</h1><p>${esc(u.email || "")}</p></div></header>
      <div class="two"><form class="card acct-form" id="profileForm"><h2>About you</h2>
        <label>Name<input name="name" value="${esc(m.name || "")}" autocomplete="name"></label>
        <label>Role<select name="role">${["Teacher", "Principal or school leader", "Lecturer or teacher educator", "Student teacher", "TVET instructor or assessor", "Student", "Parent", "Other"].map(r => opt(r, m.los_role)).join("")}</select></label>
        <label>Country<select name="country">${["Jamaica", "Trinidad and Tobago", "Barbados", "Guyana", "Belize", "The Bahamas", "Saint Lucia", "Grenada", "St Vincent and the Grenadines", "Antigua and Barbuda", "Dominica", "St Kitts and Nevis", "Other"].map(r => opt(r, m.country)).join("")}</select></label>
        <label>School or institution (optional)<input name="school" value="${esc(m.school || "")}"></label>
        <button class="btn primary">Save</button><p class="src" role="status">${esc(acctMsg)}</p></form>
      <section class="card"><h2>Your work</h2><p>Lesson plans, objectives, assessments, results and interventions are saved to your account and appear on any device where you sign in.</p>
        <p class="src" id="syncState">${esc(syncNote)}</p>
        <div class="actions"><button class="btn" data-act="syncNow">Sync now</button><button class="btn ghost" data-act="signOut">Sign out</button>${IS_ADMIN ? `<a class="btn sun" href="#/admin">Admin</a>` : ""}</div>
        <h3>Lesson plans you've shared</h3><div id="mySharedList"><p class="src">Loading…</p></div>
        <p class="src">To delete your account and everything in it, email <a href="mailto:rohanjowallah@gmail.com?subject=Delete%20my%20LearningOS%20account">rohanjowallah@gmail.com</a> from this address. <a href="#/privacy">Privacy</a>.</p></section></div>`;
  }
  const up = query?.get("mode") === "up";
  return `<header class="page-head"><div><p class="eyebrow">Free account</p><h1>${up ? "Create your free account" : "Sign in"}</h1><p>${up ? "Join Caribbean educators using LearningOS. It's free." : "Welcome back."}</p></div></header>
    <form class="card acct-form" id="${up ? "signUpForm" : "signInForm"}" data-next="${esc(next)}">
      ${C.googleOn() ? `<button type="button" class="btn big google" data-act="google">Continue with Google</button><p class="or"><span>or with email</span></p>` : ""}
      ${up ? `<label>Your name<input name="name" required autocomplete="name"></label>
        <div class="filters"><label>Role<select name="role">${["Teacher", "Principal or school leader", "Lecturer or teacher educator", "Student teacher", "TVET instructor or assessor", "Student", "Parent", "Other"].map(r => opt(r, "Teacher")).join("")}</select></label>
        <label>Country<select name="country">${["Jamaica", "Trinidad and Tobago", "Barbados", "Guyana", "Belize", "The Bahamas", "Saint Lucia", "Grenada", "St Vincent and the Grenadines", "Antigua and Barbuda", "Dominica", "St Kitts and Nevis", "Other"].map(r => opt(r, "Jamaica")).join("")}</select></label></div>` : ""}
      <label>Email<input name="email" type="email" required autocomplete="email"></label>
      <label>Password${up ? " (at least 8 characters)" : ""}<input name="password" type="password" minlength="${up ? 8 : 1}" required autocomplete="${up ? "new-password" : "current-password"}"></label>
      ${up ? `<label class="check"><input type="checkbox" name="agree" required> I agree to the <a href="#/privacy" target="_blank">privacy notice</a>.</label>` : ""}
      <button class="btn primary big" ${acctBusy ? "disabled" : ""}>${up ? "Create free account" : "Sign in"}</button>
      <p class="acct-msg" role="status">${esc(acctMsg)}</p>
      <p class="src">${up ? `Already a member? <a href="#/account?next=${esc(next)}">Sign in</a>` : `New here? <a href="#/account?next=${esc(next)}&mode=up">Create a free account</a> · <button type="button" class="linkish" data-act="forgot">Forgot password?</button>`}</p></form>`;
}
async function loadMyShared() {
  const el = $("#mySharedList"); if (!el) return;
  try { const list = await C.myShared(); el.innerHTML = list.length ? `<ul class="lp-saved">${list.map(p => `<li><a href="#/lessons?shared=${esc(p.id)}">${esc(p.title)}</a> <span class="src">${esc(fmtDay(String(p.created_at).slice(0, 10)))}</span> <button class="btn small ghost danger" data-act="unshareMine" data-id="${esc(p.id)}">Stop sharing</button></li>`).join("")}</ul>` : `<p class="src">None yet. Use "Share with a colleague" on any lesson plan.</p>`; }
  catch { el.innerHTML = `<p class="src">Couldn't load your shared plans.</p>`; }
}
document.addEventListener("click", async e => { const b = e.target.closest("[data-act=unshareMine]"); if (!b) return; if (!confirmInline(b, "Stop sharing this plan?")) return; try { await C.deleteShared(b.dataset.id); say("Sharing stopped."); loadMyShared(); } catch (err) { say(err.message); } });
function privacyView() {
  return `<header class="page-head"><div><p class="eyebrow">Privacy</p><h1>Privacy and terms of use</h1><p>Plain and short. Last updated 11 December 2026.</p></div></header>
  <section class="card prose"><h2>What we collect</h2><ul><li>When you create an account: your name, email, role, country and (if you choose) your school.</li><li>Your work, if you are signed in: lesson plans, objectives, assessments, results and interventions you create, so they follow you to any device.</li><li>Which pages members open (page name and time only), so we know what helps and what to improve.</li></ul>
  <h2>What we don't do</h2><ul><li>We don't sell or share your information with advertisers.</li><li>We don't put learners' names into anything we collect; please use initials or codes for learners in class data.</li><li>We don't track people who are not signed in.</li></ul>
  <h2>Where it is kept</h2><p>Accounts and saved work are held by our database provider, Supabase, on servers in the United States. Each person's work can be read only by that person. Shared lesson plans can be opened by anyone with the link.</p>
  <h2>Your choices</h2><ul><li>See and change your details on your account page.</li><li>Ask for a copy of your data, or for your account and everything in it to be deleted, by emailing <a href="mailto:rohanjowallah@gmail.com">rohanjowallah@gmail.com</a>.</li><li>You can keep using the open areas of the site without an account.</li></ul>
  <h2>Terms of use</h2><ul><li>Caribbean LearningOS is a free reference and planning aid. Its content supports, but does not replace, the professional judgement of teachers, school leaders and qualified specialists.</li>
  <li>Curriculum objectives, examination information, scholarships, news and special educational needs guidance are summarised from public sources and may change; always check the official ministry, examination-body or funder document before relying on them.</li>
  <li>Nothing on this site is a diagnosis, clinical or psychological assessment, or medical, legal or financial advice.</li>
  <li>Use of the site is at your own discretion. Caribbean LearningOS and Dr. Rohan Jowallah accept no liability for loss or harm arising from its use, to the extent the law allows.</li></ul>
  <h2 id="copyright">Copyright and acknowledgements</h2><ul>
  <li><strong>Jamaica curriculum guides.</strong> Objectives from the Ministry of Education and Youth's curriculum guides and Civics guides keep their official wording. Those documents allow copying and sharing on condition that the source is acknowledged, and each objective names its source, page and link. We gratefully acknowledge the Ministry of Education and Youth, Jamaica.</li>
  <li><strong>Other syllabuses and curricula.</strong> CXC syllabuses and the curriculum documents of Barbados and Trinidad and Tobago are protected by copyright. We do not copy their text. Each objective from those documents is written in our own words, labelled as such, and links to the official document for the exact wording. Unit titles and codes are kept only as short references so you can find the place in the original.</li>
  <li><strong>Exams.</strong> No past-paper questions or mark schemes are reproduced. Practice questions are our own.</li>
  <li><strong>News.</strong> We show only a headline, the source, the date and a link to the original story.</li>
  <li><strong>Fonts and maps.</strong> Typefaces are used under the SIL Open Font License. The map outline uses Natural Earth data, which is in the public domain.</li>
  <li>CXC, CSEC, CAPE and CVQ are names of the Caribbean Examinations Council, used here only to describe what a resource relates to. Caribbean LearningOS is independent and is not endorsed by any examination body or ministry.</li>
  <li>If you own material on this site and believe it is used wrongly, email <a href="mailto:rohanjowallah@gmail.com">rohanjowallah@gmail.com</a> and we will review it promptly.</li></ul>
  <p class="src">Caribbean LearningOS is created by Dr. Rohan Jowallah. Questions: <a href="mailto:rohanjowallah@gmail.com">rohanjowallah@gmail.com</a>.</p></section>`;
}

/* Sync: the workspace is pushed shortly after each change and pulled when a member signs in. */
let syncNote = "", syncT = null, pulling = false;
const syncable = st => { const { prefs, ieps, learner, ...rest } = st; return rest; }; /* IEPs and learner progress never leave the device */
S.onSave(st => { if (!C.signedIn() || pulling) return; clearTimeout(syncT); syncT = setTimeout(() => C.push(syncable(S.get())).then(() => { syncNote = "Saved to your account just now."; const e = $("#syncState"); if (e) e.textContent = syncNote; }).catch(() => { syncNote = "Couldn't reach your account; your work is safe on this device and will sync later."; }), 1500); });
async function syncDown() {
  if (!C.signedIn()) return;
  try { pulling = true; const r = await C.pull(); if (r?.data) S.merge(r.data); pulling = false; await C.push(syncable(S.get())); syncNote = "Your work is synced."; }
  catch { pulling = false; syncNote = "Couldn't reach your account; your work is safe on this device."; }
}
C.onChange(() => accountChip());
document.addEventListener("submit", async e => {
  const f = e.target; if (!["signUpForm", "signInForm", "profileForm", "newPassForm"].includes(f.id)) return;
  e.preventDefault(); const d = Object.fromEntries(new FormData(f).entries()); acctMsg = ""; acctBusy = true;
  const done = (m, go) => { acctBusy = false; acctMsg = m; if (go) location.hash = go; else route(); say(m); };
  try {
    if (f.id === "signUpForm") { const r = await C.signUp({ email: d.email.trim(), password: d.password, name: d.name.trim(), role: d.role, country: d.country });
      if (r.signedIn) { await syncDown(); return done("Welcome! Your account is ready.", "#/" + (f.dataset.next || "lessons")); }
      return done("Almost there: we've emailed you a link. Open it to confirm your account, then you're in."); }
    if (f.id === "signInForm") { await C.signIn(d.email.trim(), d.password); await syncDown(); return done("Signed in.", "#/" + (f.dataset.next || "lessons")); }
    if (f.id === "profileForm") { await C.saveProfile({ name: d.name, role: d.role, country: d.country, school: d.school }); const u = C.user(); if (u) u.user_metadata = { ...(u.user_metadata || {}), name: d.name, los_role: d.role, country: d.country, school: d.school }; return done("Saved."); }
    if (f.id === "newPassForm") { await C.newPassword(d.password); recovering = false; return done("Password changed. You're signed in.", "#/account"); }
  } catch (err) { done(err.message); }
});
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "signOut") { await C.signOut(); say("Signed out."); location.hash = "#/home"; }
  if (a === "syncNow") { await syncDown(); route(); say(syncNote); }
  if (a === "google") C.google();
  if (a === "forgot") { const em = $("#signInForm input[name=email]")?.value.trim(); if (!em) { acctMsg = "Type your email above, then press 'Forgot password?' again."; route(); return; }
    try { await C.resetPassword(em); acctMsg = "If that email has an account, we've sent a link to reset the password."; } catch (err) { acctMsg = err.message; } route(); }
  if (a === "lpShare") {
    if (!C.signedIn()) { say("Sign in to share."); return; }
    try { const bl = lpBlocksFromDom(); const id = await C.sharePlan(bl[0].text, bl); const url = location.origin + location.pathname + "#/lessons?shared=" + id;
      try { await navigator.clipboard.writeText(url); say("Link copied. Send it to your colleague: they can open, edit and download the plan."); } catch { say("Copy this link and send it to your colleague: " + url); } }
    catch (err) { say("Couldn't share: " + err.message); }
  }
});

/* ----- Learning Support (special educational needs): hub, assistive technology, checklist, IEP builder ----- */
let senTab = "areas", senTicks = {}, iep = null;
const senDisclaimer = () => `<aside class="sen-disclaimer" role="note"><strong>Reference only.</strong> ${esc(SEN.DISCLAIMER.replace(/^Reference only\.\s*/, ""))}</aside>`;
const SEN_TABS = [["areas", "Areas of need"], ["at", "Assistive technology"], ["tiers", "Levels of support"], ["exams", "Exam arrangements"], ["pathways", "Getting support"], ["families", "For families"], ["checklist", "Notice and note"], ["iep", "IEP builder"]];
function supportView(param) {
  if (param && SEN_TABS.some(t => t[0] === param)) senTab = param;
  const tabs = `<nav class="news-switch sen-tabs" aria-label="Learning Support sections">${SEN_TABS.map(([k, l]) => `<a href="#/support/${k}" ${senTab === k ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`;
  const head = `<header class="page-head sen-head"><div><p class="eyebrow">Learning Support · special educational needs and inclusion</p><h1>Every learner belongs</h1>
    <p>Practical help for teachers and families: what to look for, what to try in class, assistive technology, how to get support in Jamaica, Trinidad and Tobago and Barbados, and an Individual Education Plan you can download.</p></div></header>`;
  let body = "";
  if (senTab === "areas") body = `<p class="lede">We group needs by what you see in the classroom, not by diagnosis. A learner may have needs in more than one area.</p>
    ${SEN.AREAS.map((a, i) => `<details class="acc acc-1 sen-area" ${i === 0 ? "open" : ""}><summary><h2>${esc(a.name)}</h2></summary>
      <div class="three"><section><h3>You may notice</h3><ul>${a.signs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
      <section><h3>Try in class</h3><ul>${a.adjust.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
      <section><h3>Teaching strategies</h3><ul>${a.strategies.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section></div></details>`).join("")}
    <p class="src">Add these adjustments to any lesson in the <a href="#/lessons">Lesson Plan Builder</a> (step 2, "Learners who need support").</p>`;
  if (senTab === "at") body = `<p class="lede">Assistive technology is any tool that removes a barrier to learning, from a picture card to a screen reader. Start with what's free and already on the device.</p>
    <ul class="sen-tips">${SEN.AT_TIPS.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
    ${SEN.AT.map(a => `<details class="acc acc-1" open><summary><h2>${esc(a.name)}</h2></summary><div class="two"><section><h3>No-cost and low-tech</h3><ul>${a.low.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section><section><h3>Digital and high-tech</h3><ul>${a.high.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section></div></details>`).join("")}
    <p class="src">Product names are examples, not endorsements. Check privacy settings and costs before using any app with learners.</p>`;
  if (senTab === "tiers") body = `<p class="lede">Most learners' needs are met through good teaching for everyone. Support increases step by step, with notes kept at each step.</p>
    <div class="three">${SEN.TIERS.map(([t, d], i) => `<section class="card tier tier-${i + 1}"><h2>${esc(t)}</h2><p>${esc(d)}</p></section>`).join("")}</div>
    <p>Use the <a href="#/intervene">Intervention Centre</a> to plan and track Tier 2 groups, and the <a href="#/support/iep">IEP builder</a> for Tier 3.</p>`;
  if (senTab === "exams") body = `<p class="lede">Access arrangements let learners show what they know without the barrier getting in the way. They must be applied for, and approved, before the examination.</p>
    <section class="card"><h2>Common arrangements</h2><ul class="cols">${SEN.ACCESS.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
    <section class="card"><h2>Tips</h2><ul><li>Use the same arrangements in class tests throughout the year so they become the learner's normal way of working.</li><li>Start early: applications need supporting reports and have deadlines.</li><li>For CXC, schools apply through the Local Registrar; in Trinidad and Tobago, local examinations use the Ministry's Special Concessions process. See <a href="#/support/pathways">Getting support</a> for links.</li></ul></section>`;
  if (senTab === "pathways") body = SEN.COUNTRIES.map(c => `<details class="acc acc-1" ${c.code === "JM" ? "open" : ""}><summary><h2>${esc(c.name)}</h2></summary>
      <p><strong>Who helps:</strong> ${esc(c.who)}</p><ol>${c.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      <p><strong>Official sources:</strong></p><ul>${c.links.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join("")}</ul></details>`).join("") + `<p class="src">Procedures change. Always confirm the current process with your Ministry of Education, Regional Education Office or examination body.</p>`;
  if (senTab === "families") body = `<p class="lede">A plain guide for parents and guardians.</p><div class="two">${SEN.FAMILY.map(([t, d]) => `<section class="card"><h2>${esc(t)}</h2><p>${esc(d)}</p></section>`).join("")}</div>`;
  if (senTab === "checklist") body = MEMBERS_GATE("support") || senChecklist();
  if (senTab === "iep") body = MEMBERS_GATE("support") || iepView();
  return head + tabs + `<div class="sen-body">${body}</div>` + senDisclaimer();
}
const MEMBERS_GATE = next => (C.enabled() && !C.signedIn()) ? `<section class="card gate-mini"><h2>Free account needed</h2><p>The checklist and the IEP builder are free for members. They stay on your device: nothing about a learner is sent to us.</p><div class="actions"><a class="btn primary" href="#/account?next=${esc(next)}&mode=up">Create a free account</a><a class="btn" href="#/account?next=${esc(next)}">Sign in</a></div></section>` : "";
function senChecklist() {
  const r = SEN.checklistSummary(senTicks);
  return `<p class="lede">Tick what you have noticed over several weeks. This is <strong>not a diagnosis</strong>: it helps you decide what to try and when to talk with the family about a referral. Nothing you tick leaves this page.</p>
    <form id="senCheck" class="sen-check">${SEN.AREAS.map(a => `<fieldset class="lp-checks"><legend>${esc(a.name)}</legend>${a.signs.map((s, i) => `<label class="check"><input type="checkbox" name="${a.id}-${i}" ${senTicks[`${a.id}-${i}`] ? "checked" : ""}> ${esc(s)}</label>`).join("")}</fieldset>`).join("")}</form>
    <section class="card sen-result" aria-live="polite"><h2>What to do next</h2><p>${esc(r.advice)}</p>
      ${[...r.strong, ...r.some].map(x => `<h3>${esc(x.area.name)} (${x.n} of ${x.area.signs.length})</h3><ul>${x.area.adjust.slice(0, 3).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`).join("")}
      <div class="actions"><button type="button" class="btn" data-act="senReset">Clear</button>${r.strong.length || r.some.length ? `<a class="btn primary" href="#/support/iep" data-act="senToIep">Start an IEP with these areas</a>` : ""}</div></section>`;
}
const blankIep = () => ({ id: E.uid("iep"), code: "", grade: "", term: "", author: "", start: new Date().toISOString().slice(0, 10), review: "", areas: [], strengths: "", current: "", goals: [{}, {}, {}], adjust: [], access: [], support: "", family: "", updated: "" });
function iepView() {
  const list = S.get().ieps || [];
  if (!iep) iep = blankIep();
  const opts = SEN.AREAS.filter(a => iep.areas.includes(a.id)).flatMap(a => a.adjust);
  return `<p class="lede">Build an Individual Education Plan, download it as a Word document, and keep editing it. <strong>Use a learner code (e.g. "G4-07"), not the learner's name.</strong> IEPs are saved only on this device and are never sent to your account or to us.</p>
    <form id="iepForm" class="card iep-form">
      <div class="filters"><label>Learner code<input name="code" value="${esc(iep.code)}" placeholder="e.g. G4-07" required></label><label>Grade / class<input name="grade" value="${esc(iep.grade)}"></label><label>School year / term<input name="term" value="${esc(iep.term)}" placeholder="2026–27, Term 2"></label><label>Plan written by<input name="author" value="${esc(iep.author)}"></label><label>Start<input name="start" type="date" value="${esc(iep.start)}"></label><label>Review<input name="review" type="date" value="${esc(iep.review)}"></label></div>
      <fieldset class="lp-checks"><legend>Areas of need</legend>${SEN.AREAS.map(a => `<label class="check"><input type="checkbox" name="areas" value="${a.id}" ${iep.areas.includes(a.id) ? "checked" : ""} data-iep="area"> ${esc(a.name)}</label>`).join("")}</fieldset>
      <label class="grow">Strengths and interests (start here)<textarea name="strengths" rows="2">${esc(iep.strengths)}</textarea></label>
      <label class="grow">What the learner can do now<textarea name="current" rows="2" placeholder="e.g. Reads 20 words per minute at Grade 2 level; adds within 20 using counters">${esc(iep.current)}</textarea></label>
      <h3>Goals (up to 3)</h3>${iep.goals.map((g, i) => `<div class="filters iep-goal"><label class="grow">Goal ${i + 1}<input name="goal${i}" value="${esc(g.goal || "")}" placeholder="e.g. Read a Grade 3 passage at 50 words per minute"></label><label>Starting point<input name="base${i}" value="${esc(g.base || "")}"></label><label>Target<input name="target${i}" value="${esc(g.target || "")}"></label><label>By when<input name="when${i}" value="${esc(g.when || "")}"></label><label>How checked<input name="check${i}" value="${esc(g.check || "")}" placeholder="e.g. 1-minute reading every 2 weeks"></label></div>`).join("")}
      <fieldset class="lp-checks"><legend>Adjustments ${opts.length ? "" : "(choose areas of need above to see suggestions)"}</legend>${opts.map(x => `<label class="check"><input type="checkbox" name="adjust" value="${esc(x)}" ${iep.adjust.includes(x) ? "checked" : ""}> ${esc(x)}</label>`).join("")}<label class="grow">Other adjustments<input name="adjustOwn" value="${esc(iep.adjustOwn || "")}" placeholder="Separate with commas"></label></fieldset>
      <fieldset class="lp-checks"><legend>Access arrangements for tests</legend>${SEN.ACCESS.map(x => `<label class="check"><input type="checkbox" name="access" value="${esc(x)}" ${iep.access.includes(x) ? "checked" : ""}> ${esc(x)}</label>`).join("")}</fieldset>
      <label class="grow">Support: who, what and how often<textarea name="support" rows="2" placeholder="e.g. Small-group reading with the special education assistant, 20 minutes, 4 times a week">${esc(iep.support)}</textarea></label>
      <label class="grow">Family voice and learner voice<textarea name="family" rows="2">${esc(iep.family)}</textarea></label>
      <div class="actions"><button type="button" class="btn primary" data-act="iepSave">Save on this device</button><button type="button" class="btn" data-act="iepDocx">Download as Word</button><button type="button" class="btn ghost" data-act="iepNew">New IEP</button></div>
    </form>
    ${list.length ? `<section class="card"><h2>IEPs on this device (${list.length})</h2><ul class="lp-saved">${list.map(x => `<li><strong>${esc(x.code || "No code")}</strong> ${esc(x.grade || "")} <span class="src">review ${esc(x.review || "not set")}</span> <button class="btn small" data-act="iepOpen" data-id="${esc(x.id)}">Open</button> <button class="btn small ghost danger" data-act="iepDel" data-id="${esc(x.id)}">Delete</button></li>`).join("")}</ul></section>` : ""}`;
}
function readIep() {
  const f = $("#iepForm"); if (!f) return;
  const d = new FormData(f);
  Object.assign(iep, { code: (d.get("code") || "").trim(), grade: d.get("grade") || "", term: d.get("term") || "", author: d.get("author") || "", start: d.get("start") || "", review: d.get("review") || "",
    areas: d.getAll("areas"), strengths: d.get("strengths") || "", current: d.get("current") || "", support: d.get("support") || "", family: d.get("family") || "", adjustOwn: d.get("adjustOwn") || "",
    access: d.getAll("access"), goals: [0, 1, 2].map(i => ({ goal: d.get("goal" + i) || "", base: d.get("base" + i) || "", target: d.get("target" + i) || "", when: d.get("when" + i) || "", check: d.get("check" + i) || "" })) });
  iep.adjust = [...d.getAll("adjust"), ...String(iep.adjustOwn).split(",").map(x => x.trim()).filter(Boolean)];
}
document.addEventListener("change", e => {
  if (e.target.closest?.("#senCheck")) { senTicks[e.target.name] = e.target.checked; const y = scrollY; route(); scrollTo(0, y); }
  if (e.target.dataset?.iep === "area") { readIep(); const y = scrollY; route(); scrollTo(0, y); }
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act^=sen],[data-act^=iep]"); if (!b) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (a === "senReset") { senTicks = {}; route(); }
  if (a === "senToIep") { const r = SEN.checklistSummary(senTicks); iep = blankIep(); iep.areas = [...r.strong, ...r.some].map(x => x.area.id); }
  if (a === "iepNew") { iep = blankIep(); route(); }
  if (a === "iepSave" || a === "iepDocx") {
    readIep();
    if (!iep.code) { say("Please add a learner code first (not the learner's name)."); return; }
    iep.updated = new Date().toISOString();
    S.update(st => { st.ieps = [iep, ...(st.ieps || []).filter(x => x.id !== iep.id)]; });
    if (a === "iepDocx") { download(`IEP-${slug(iep.code)}.docx`, buildDocx(SEN.iepBlocks(iep))); say("IEP downloaded. It opens in Word or Google Docs."); }
    else say("Saved on this device only.");
    const y = scrollY; route(); scrollTo(0, y);
  }
  if (a === "iepOpen") { const x = (S.get().ieps || []).find(i => i.id === id); if (x) { iep = JSON.parse(JSON.stringify(x)); route(); } }
  if (a === "iepDel") { if (!confirmInline(b, "Delete this IEP from this device?")) return; S.update(st => { st.ieps = (st.ieps || []).filter(i => i.id !== id); }); if (iep?.id === id) iep = null; route(); say("Deleted."); }
});

/* ----- Admin: members, activity and shared plans (only for accounts listed as admins) ----- */
let IS_ADMIN = false, adminTab = "overview", adminQ = "", adminData = null, adminEdit = "";
async function refreshAdmin() { IS_ADMIN = await C.isAdmin(); renderChrome(currentRoute()); }
C.onChange(() => { if (C.signedIn()) refreshAdmin(); else IS_ADMIN = false; });
if (C.signedIn()) refreshAdmin();
const csvCell = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
function adminView() {
  if (!C.signedIn()) return `<header class="page-head"><div><h1>Admin</h1><p>Please <a href="#/account?next=admin">sign in</a> with the administrator account.</p></div></header>`;
  setTimeout(loadAdmin, 0);
  return `<header class="page-head"><div><p class="eyebrow">Administrator · private</p><h1>Admin</h1><p>Members, activity and shared lesson plans for Caribbean LearningOS. Only administrator accounts can open this page; the database refuses these requests from anyone else.</p></div></header>
    <nav class="news-switch admin-tabs" aria-label="Admin sections">${[["overview", "Overview"], ["members", "Members"], ["shared", "Shared plans"], ["activity", "Activity"], ["privacy", "Data & privacy"]].map(([k, l]) => `<a href="#/admin" data-act="adminTab" data-tab="${k}" ${adminTab === k ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
    <div id="adminApp"><p class="src">Loading…</p></div>`;
}
async function loadAdmin(force) {
  const el = $("#adminApp"); if (!el) return;
  if (!(IS_ADMIN = await C.isAdmin())) { el.innerHTML = `<section class="card"><p>This account isn't an administrator.</p></section>`; return; }
  try {
    if (!adminData || force) {
      const since = new Date(Date.now() - 30 * 864e5).toISOString();
      const [members, visits, shared] = await Promise.all([C.adminMembers(), C.adminVisits(since), C.adminShared()]);
      adminData = { members: members || [], visits: visits || [], shared: shared || [], at: new Date() };
    }
    el.innerHTML = adminBody();
  } catch (err) { el.innerHTML = `<section class="card"><p>Couldn't load: ${esc(err.message)}</p></section>`; }
}
function adminBody() {
  const { members, visits, shared } = adminData;
  const byId = new Map(members.map(m => [m.id, m]));
  const nameOf = id => byId.get(id)?.name || byId.get(id)?.email || "Member";
  const count = (arr, f) => Object.entries(arr.reduce((a, x) => { const k = f(x) || "Not given"; a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const active = new Set(visits.map(v => v.user_id));
  const vc = new Map(); visits.forEach(v => vc.set(v.user_id, (vc.get(v.user_id) || 0) + 1));
  const bars = rows => `<ul class="bars">${rows.slice(0, 10).map(([k, n]) => `<li><span>${esc(k)}</span><b style="--w:${Math.max(4, Math.round(n / rows[0][1] * 100))}%">${n}</b></li>`).join("") || "<li>None yet</li>"}</ul>`;
  const refresh = `<div class="actions"><button class="btn ghost" data-act="adminRefresh">Refresh</button><span class="src">Updated ${esc(adminData.at.toLocaleTimeString())}</span></div>`;
  if (adminTab === "overview") return `${refresh}<div class="stat-row">
      <div class="card stat"><span class="n">${members.length}</span>members</div><div class="card stat"><span class="n">${members.filter(m => m.created_at >= weekAgo).length}</span>joined this week</div>
      <div class="card stat"><span class="n">${active.size}</span>active in 30 days</div><div class="card stat"><span class="n">${shared.length}</span>shared plans</div></div>
    <div class="two"><section class="card"><h2>Members by country</h2>${bars(count(members, m => m.country))}</section><section class="card"><h2>Members by role</h2>${bars(count(members, m => m.role))}</section></div>
    <section class="card"><h2>Most-used pages (last 30 days)</h2>${bars(count(visits, v => navLabel(v.page) || v.page))}</section>`;
  if (adminTab === "members") {
    const q = adminQ.toLowerCase();
    const list = members.filter(m => !q || [m.name, m.email, m.role, m.country, m.school].join(" ").toLowerCase().includes(q));
    return `${refresh}<form class="filters" id="adminSearch" role="search"><label class="grow">Search members<input name="q" type="search" value="${esc(adminQ)}" placeholder="Name, email, country, school…"></label><button type="button" class="btn" data-act="adminCsv">Download as spreadsheet (CSV)</button></form>
      <div class="table-wrap"><table class="admin-table"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Country</th><th scope="col">School</th><th scope="col">Joined</th><th scope="col">Last seen</th><th scope="col">Visits (30 days)</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
      ${list.map(m => adminEdit === m.id ? `<tr class="editing"><td colspan="9"><form class="filters" id="adminEditForm" data-id="${esc(m.id)}">
          <label>Name<input name="name" value="${esc(m.name || "")}"></label><label>Role<input name="role" value="${esc(m.role || "")}"></label><label>Country<input name="country" value="${esc(m.country || "")}"></label><label>School<input name="school" value="${esc(m.school || "")}"></label>
          <div class="actions"><button class="btn primary">Save</button><button type="button" class="btn ghost" data-act="adminEditCancel">Cancel</button></div></form></td></tr>`
        : `<tr><th scope="row">${esc(m.name || "—")}</th><td><a href="mailto:${esc(m.email || "")}">${esc(m.email || "")}</a></td><td>${esc(m.role || "")}</td><td>${esc(m.country || "")}</td><td>${esc(m.school || "")}</td><td>${esc(fmtDay(String(m.created_at).slice(0, 10)))}</td><td>${esc(fmtDay(String(m.last_seen).slice(0, 10)))}</td><td>${vc.get(m.id) || 0}</td>
          <td class="actions small"><button class="btn small" data-act="adminEdit" data-id="${esc(m.id)}">Edit</button><button class="btn small ghost danger" data-act="adminRemove" data-id="${esc(m.id)}">Remove</button></td></tr>`).join("") || `<tr><td colspan="9">No members yet.</td></tr>`}</tbody></table></div>
      <p class="src">"Remove" takes a member off this list. To close their sign-in completely, delete them in <a href="https://supabase.com/dashboard/project/yjtahynkggizwtuuuvuw/auth/users" target="_blank" rel="noopener noreferrer">Supabase → Authentication → Users</a>.</p>`;
  }
  if (adminTab === "shared") return `${refresh}<section class="card"><h2>Shared lesson plans (${shared.length})</h2><p class="src">Plans members have shared with colleagues. Anyone with a plan's link can open it; nobody can browse the list except you.</p>
      <div class="table-wrap"><table><thead><tr><th scope="col">Title</th><th scope="col">Shared by</th><th scope="col">Date</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
      ${shared.map(p => `<tr><th scope="row"><a href="#/lessons?shared=${esc(p.id)}">${esc(p.title)}</a></th><td>${esc(nameOf(p.owner))}</td><td>${esc(fmtDay(String(p.created_at).slice(0, 10)))}</td><td class="actions small"><button class="btn small" data-act="adminCopyLink" data-id="${esc(p.id)}">Copy link</button><button class="btn small ghost danger" data-act="adminUnshare" data-id="${esc(p.id)}">Stop sharing</button></td></tr>`).join("") || `<tr><td colspan="4">No shared plans yet.</td></tr>`}</tbody></table></div></section>`;
  if (adminTab === "activity") return `${refresh}<section class="card"><h2>Recent activity (last 30 days)</h2><p class="src">Page name and time only, for signed-in members.</p>
      <div class="table-wrap"><table><thead><tr><th scope="col">When</th><th scope="col">Member</th><th scope="col">Page</th></tr></thead><tbody>${visits.slice(0, 150).map(v => `<tr><td>${esc(new Date(v.at).toLocaleString())}</td><td>${esc(nameOf(v.user_id))}</td><td>${esc(navLabel(v.page) || v.page)}</td></tr>`).join("") || `<tr><td colspan="3">No activity yet.</td></tr>`}</tbody></table></div></section>`;
  return `<section class="card prose"><h2>What is stored, and who can see it</h2><ul>
      <li><strong>Members list</strong> (name, email, role, country, school, dates): you, and each member for their own entry.</li>
      <li><strong>Each member's work</strong> (lesson plans, assessments, class results): only that member. Not even the admin page can read it.</li>
      <li><strong>Shared lesson plans</strong>: anyone with the link; members can stop sharing from their account page, and you can here.</li>
      <li><strong>Activity</strong>: page names and times for signed-in members, visible only to you. Visitors who aren't signed in are not tracked.</li></ul>
      <h2>When someone asks about their data</h2><ul><li><strong>"What do you hold about me?"</strong> Find them under Members; send them their row (Download as spreadsheet, then keep only their line).</li>
      <li><strong>"Delete my account."</strong> Remove them here, then delete them in <a href="https://supabase.com/dashboard/project/yjtahynkggizwtuuuvuw/auth/users" target="_blank" rel="noopener noreferrer">Supabase → Users</a>; their saved work and shared plans are deleted with the account.</li></ul>
      <p><a href="#/privacy">The privacy notice members see</a>.</p></section>`;
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act^=admin]"); if (!b) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (a === "adminTab") { e.preventDefault(); adminTab = b.dataset.tab; adminEdit = ""; route(); return; }
  if (a === "adminRefresh") { loadAdmin(true); return; }
  if (a === "adminEdit") { adminEdit = id; $("#adminApp").innerHTML = adminBody(); return; }
  if (a === "adminEditCancel") { adminEdit = ""; $("#adminApp").innerHTML = adminBody(); return; }
  if (a === "adminRemove") { const m = adminData.members.find(x => x.id === id); if (!confirmInline(b, `Remove ${m?.name || m?.email || "this member"} from the list?`)) return;
    try { await C.adminRemoveMember(id); say("Removed from the members list."); loadAdmin(true); } catch (err) { say("Couldn't remove: " + err.message); } return; }
  if (a === "adminUnshare") { if (!confirmInline(b, "Stop sharing this plan? The link will stop working.")) return;
    try { await C.deleteShared(id); say("Sharing stopped."); loadAdmin(true); } catch (err) { say("Couldn't stop sharing: " + err.message); } return; }
  if (a === "adminCopyLink") { const url = location.origin + location.pathname + "#/lessons?shared=" + id; try { await navigator.clipboard.writeText(url); say("Link copied."); } catch { say(url); } return; }
  if (a === "adminCsv") { const rows = [["Name", "Email", "Role", "Country", "School", "Joined", "Last seen"], ...adminData.members.map(m => [m.name, m.email, m.role, m.country, m.school, String(m.created_at).slice(0, 10), String(m.last_seen).slice(0, 10)])];
    download("learningos-members-" + new Date().toISOString().slice(0, 10) + ".csv", new Blob([rows.map(r => r.map(csvCell).join(",")).join("\n")], { type: "text/csv" })); }
});
/* Two-step confirm on the button itself (no browser pop-ups): first click arms, second click acts. */
function confirmInline(btn, msg) {
  if (btn.dataset.armed === "1") return true;
  btn.dataset.armed = "1"; const old = btn.textContent; btn.textContent = "Click again to confirm"; say(msg + " Click again to confirm.");
  setTimeout(() => { btn.dataset.armed = ""; btn.textContent = old; }, 5000); return false;
}
document.addEventListener("submit", async e => {
  if (e.target.id === "adminEditForm") { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target).entries());
    try { await C.adminUpdateMember(e.target.dataset.id, d); adminEdit = ""; say("Saved."); loadAdmin(true); } catch (err) { say("Couldn't save: " + err.message); } }
  if (e.target.id === "adminSearch") e.preventDefault();
});
document.addEventListener("input", e => { if (e.target.closest?.("#adminSearch")) { adminQ = e.target.value; const pos = e.target.selectionStart; $("#adminApp").innerHTML = adminBody(); const i = $("#adminSearch input"); i.focus(); i.setSelectionRange(pos, pos); } });

/* ----- Lesson Plan Builder: choose objectives and options, or write your own; edit; download as Word ----- */
const LP_COUNTRIES = [["JM", "Jamaica"], ["TT", "Trinidad and Tobago"], ["BB", "Barbados"], ["CXC", "Regional exams and CVQ (CSEC, CAPE, CVQ)"]];
const LP_LEVELS = ["Early childhood", "Primary", "Secondary", "Sixth form", "Technical and vocational"];
let lp = { country: "JM", level: "Primary", subject: "", grade: "", q: "", picked: [], own: "", show: 40, plan: null, o: {} };
const lpNat = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
function lpObjectives() {
  const tv = lp.level === "Technical and vocational"; /* CVQs are regional: show them for every country */
  return allObjectives().filter(o => ((o.jurisdiction || "") === lp.country || (tv && o.jurisdiction === "CXC")) && (o.level || "") === lp.level);
}
function lpSubjects() {
  const set = new Map();
  lpObjectives().forEach(o => set.set(o.subject, (set.get(o.subject) || 0) + 1));
  SUBJECTS.filter(s => s.jurisdiction === lp.country && s.level === lp.level).forEach(s => { if (!set.has(s.subject)) set.set(s.subject, 0); });
  if (lp.level === "Technical and vocational") {
    const cn = LP_COUNTRIES.find(c => c[0] === lp.country)?.[1] || "";
    (TVET.qualifications || []).filter(q => lp.country === "CXC" ? /CVQ|regional/i.test(q.framework + q.jurisdictions) : new RegExp(`${lp.country}\\b|${cn}|Regional`, "i").test(q.jurisdictions || "")).forEach(q => { if (!set.has(q.title)) set.set(q.title, 0); });
    SUBJECTS.filter(s => s.jurisdiction === "CXC" && s.level === lp.level).forEach(s => { if (!set.has(s.subject)) set.set(s.subject, 0); });
  }
  return [...set.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}
function lpPool() {
  const q = lp.q.toLowerCase();
  return lpObjectives().filter(o => (!lp.subject || o.subject === lp.subject) && (!lp.grade || o.grade === lp.grade) && (!q || [o.text, o.strand, o.code].join(" ").toLowerCase().includes(q)));
}
const lpOpt = (v, cur, label) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(label ?? v)}</option>`;
function lpChoice(name, label, options, help = "") {
  const v = lp.o[name] ?? "", own = lp.o[name + "Own"] ?? "";
  return `<label>${esc(label)}${help ? `<span class="hint">${esc(help)}</span>` : ""}<select name="${name}" data-lp="opt">${options.map(([val, lab]) => lpOpt(val, v, lab)).join("")}<option value="__own" ${v === "__own" ? "selected" : ""}>Other: write my own…</option></select>
    <input name="${name}Own" data-lp="txt" value="${esc(own)}" placeholder="Type your own" ${v === "__own" ? "" : "hidden"}></label>`;
}
function lpChecks(name, legend, options) {
  const cur = lp.o[name] || [];
  return `<fieldset class="lp-checks"><legend>${esc(legend)}</legend>${options.map(x => `<label class="check"><input type="checkbox" name="${name}" value="${esc(x)}" data-lp="chk" ${cur.includes(x) ? "checked" : ""}> ${esc(x)}</label>`).join("")}
    <label class="grow">Other<input name="${name}Own" data-lp="txt" value="${esc(lp.o[name + "Own"] || "")}" placeholder="Add your own, separated by commas"></label></fieldset>`;
}
const lpVal = n => lp.o[n] === "__own" ? (lp.o[n + "Own"] || "").trim() : (lp.o[n] || "");
const lpList = n => [...(lp.o[n] || []), ...String(lp.o[n + "Own"] || "").split(",").map(s => s.trim()).filter(Boolean)];
function lpSelection() {
  const country = lp.country === "__own" ? lp.o.countryOwn : LP_COUNTRIES.find(c => c[0] === lp.country)?.[1];
  const picked = lp.picked.map(findObj).filter(Boolean);
  const own = String(lp.own || "").split("\n").map(s => s.trim()).filter(Boolean).map(text => ({ text }));
  return { country, level: lp.level === "__own" ? lp.o.levelOwn : lp.level, subject: lp.subject === "__own" ? lp.o.subjectOwn : lp.subject.replace(/\s*\(.*\)$/, ""), grade: lp.grade === "__own" ? lp.o.gradeOwn : lp.grade,
    topic: (lp.o.topic || "").trim(), title: (lp.o.title || "").trim(), objectives: [...picked, ...own], model: lpVal("model"), duration: lp.o.duration === "__own" ? lp.o.durationOwn : (lp.o.duration || ""),
    profiles: lpList("profiles"), resources: lpList("resources"), assessment: lpVal("assessment"), grouping: lpVal("grouping"), context: lpVal("context"), cross: lpVal("cross"),
    sen: lp.o.sen || [], learners: lp.o.learners || "", prior: lp.o.prior || "", notes: lp.o.notes || "", teacher: lp.o.teacher || "", school: lp.o.school || "", seed: lp.seed || 0 };
}
function lpBlocksHTML(blocks) {
  const cell = (t, tag = "td") => `<${tag} contenteditable="true">${esc(t)}</${tag}>`;
  let out = "", ul = false;
  const close = () => { if (ul) { out += "</ul>"; ul = false; } };
  blocks.slice(1).forEach(x => {
    if (x.bullet !== undefined) { if (!ul) { out += `<ul class="lp-ul">`; ul = true; } out += `<li contenteditable="true">${esc(x.bullet)}</li>`; return; }
    close();
    if (x.h) out += `<h3 contenteditable="true">${esc(x.text)}</h3>`;
    else if (x.table) out += `<div class="table-wrap"><table class="lp-table${x.table.head ? "" : " kv"}">${x.table.head ? `<thead><tr>${x.table.head.map(h => cell(h, "th")).join("")}</tr></thead>` : ""}<tbody>${x.table.rows.map(r => `<tr>${r.map((c, i) => cell(c, !x.table.head && i === 0 ? "th" : "td")).join("")}</tr>`).join("")}</tbody></table></div>`;
    else if (x.p !== undefined) out += `<p contenteditable="true" class="${x.bold ? "lp-b" : ""}">${esc(x.p)}</p>`;
  });
  close();
  return out;
}
function lpPlanHTML(p) {
  const blocks = p.blocks || LP.planToBlocks(p);
  return `<section class="card lp-plan" id="lpPlan" aria-live="polite"><p class="eyebrow">Lesson plan${p.familyLabel ? " · " + esc(p.familyLabel) : ""} · click any line or table cell to edit it</p>
    <h2 contenteditable="true" class="lp-title">${esc(blocks[0].text)}</h2>${lpBlocksHTML(blocks)}
    <div class="actions"><button class="btn primary" data-act="lpDocx">Download as Word (.docx)</button><button class="btn" data-act="lpSave">Save to my lesson plans</button>${C.signedIn() ? `<button class="btn" data-act="lpShare">Share with a colleague</button>` : ""}<button class="btn" data-act="lpShuffle">Try different activities</button><button class="btn ghost" data-act="lpPrint">Print</button></div>
    <p class="src">About two pages. Opens in Word, Google Docs or LibreOffice. Your edits on this page are included in the download. Items marked [CHECK] need your confirmation.</p></section>`;
}
function lpBlocksFromDom() {
  const root = $("#lpPlan"); const b = [{ h: 1, text: $(".lp-title", root).textContent.trim() }];
  root.querySelectorAll("h3, li, p[contenteditable], table").forEach(n => {
    if (n.tagName === "TABLE") { const head = [...n.querySelectorAll("thead th")].map(c => c.textContent.trim()); const rows = [...n.querySelectorAll("tbody tr")].map(r => [...r.children].map(c => c.textContent.trim()));
      b.push({ table: head.length ? { head, rows, widths: [1500, 3200, 2200, 1800, 1380] } : { rows, widths: [2400, 7680] } }); return; }
    const t = n.textContent.trim(); if (!t) return;
    b.push(n.tagName === "H3" ? { h: 2, text: t } : n.tagName === "LI" ? { bullet: t } : { p: t, bold: n.classList.contains("lp-b") });
  });
  b.push({ p: "Prepared with Caribbean LearningOS · Universal Lesson Planning framework by Dr Rohan Jowallah. For reference only: check objectives against the official curriculum and adapt to your learners; the teacher remains responsible for the lesson.", italic: true });
  return b;
}
function lpBody() {
  const subs = lpSubjects(), pool = lpPool();
  const grades = [...new Set(lpObjectives().filter(o => !lp.subject || o.subject === lp.subject).map(o => o.grade).filter(Boolean))].sort(lpNat);
  const pickedObjs = lp.picked.map(findObj).filter(Boolean);
  const total = allObjectives().length, P = LP.possibilities(total);
  const mine = S.get().plans || [];
  return `<form id="lpForm" class="lp-form">
    <section class="card"><h2><span class="step-n">1</span> What are you teaching?</h2>
      <div class="filters">
        <label>Country<select name="country" data-lp="nav">${LP_COUNTRIES.map(([v, l]) => lpOpt(v, lp.country, l)).join("")}<option value="__own" ${lp.country === "__own" ? "selected" : ""}>Other: write my own…</option></select>${lp.country === "__own" ? `<input name="countryOwn" data-lp="txt" value="${esc(lp.o.countryOwn || "")}" placeholder="Country or curriculum">` : ""}</label>
        <label>Level<select name="level" data-lp="nav">${LP_LEVELS.map(v => lpOpt(v, lp.level)).join("")}<option value="__own" ${lp.level === "__own" ? "selected" : ""}>Other: write my own…</option></select>${lp.level === "__own" ? `<input name="levelOwn" data-lp="txt" value="${esc(lp.o.levelOwn || "")}" placeholder="e.g. Adult education">` : ""}</label>
        <label>Subject<select name="subject" data-lp="nav"><option value="">All subjects</option>${subs.map(([s, n]) => lpOpt(s, lp.subject, `${s}${n ? ` (${n})` : ""}`)).join("")}<option value="__own" ${lp.subject === "__own" ? "selected" : ""}>Other: write my own…</option></select>${lp.subject === "__own" ? `<input name="subjectOwn" data-lp="txt" value="${esc(lp.o.subjectOwn || "")}" placeholder="Your subject">` : ""}</label>
        <label>Grade or form<select name="grade" data-lp="nav"><option value="">All</option>${grades.map(g => lpOpt(g, lp.grade)).join("")}<option value="__own" ${lp.grade === "__own" ? "selected" : ""}>Other: write my own…</option></select>${lp.grade === "__own" ? `<input name="gradeOwn" data-lp="txt" value="${esc(lp.o.gradeOwn || "")}" placeholder="e.g. Grade 5">` : ""}</label>
      </div>
      <h3>Choose objectives <span class="hint">${pool.length} in this selection · tick one or more</span></h3>
      <label class="grow">Find an objective<input name="q" data-lp="search" type="search" value="${esc(lp.q)}" placeholder="e.g. fractions, persuasive writing, photosynthesis, slavery"></label>
      ${pool.length ? `<ul class="lp-objs">${pool.slice(0, lp.show).map(o => `<li><label class="check"><input type="checkbox" data-lp="obj" value="${esc(o.id)}" ${lp.picked.includes(o.id) ? "checked" : ""}> <span><strong>${esc(o.grade || "")}${o.strand ? " · " + esc(o.strand) : ""}</strong> ${o.code ? esc(o.code) + " " : ""}${esc(o.text)}</span></label></li>`).join("")}</ul>
        ${pool.length > lp.show ? `<button type="button" class="btn ghost" data-act="lpMore">Show more (${pool.length - lp.show} left)</button>` : ""}`
        : `<p class="src">No listed objectives here yet${lp.subject ? ` for ${esc(lp.subject)}` : ""}. Write your own below; the plan is built the same way.</p>`}
      ${pickedObjs.length ? `<p class="lp-picked"><strong>Selected (${pickedObjs.length}):</strong> ${pickedObjs.map(o => `<button type="button" class="pill" data-act="lpUnpick" data-id="${esc(o.id)}" aria-label="Remove ${esc(E.shorten(o.text, 40))}">${esc(E.shorten(o.text, 60))} ✕</button>`).join(" ")}</p>` : ""}
      <label class="grow">Or write your own objectives (one per line)<textarea name="own" data-lp="own" rows="3" placeholder="e.g. Learners will be able to compare the causes of the 1865 Morant Bay Rebellion and the 1938 labour riots.">${esc(lp.own)}</textarea></label>
      <div class="filters"><label class="grow">Topic (optional)<input name="topic" data-lp="txt" value="${esc(lp.o.topic || "")}" placeholder="e.g. Fractions in the market"></label><label class="grow">Lesson title (optional)<input name="title" data-lp="txt" value="${esc(lp.o.title || "")}" placeholder="Leave blank for an automatic title"></label></div>
    </section>
    <section class="card"><h2><span class="step-n">2</span> Shape the lesson <span class="hint">Every choice is optional; leave it and a good default is used.</span></h2>
      <div class="filters lp-grid">
        ${lpChoice("model", "Lesson model", [["", "Best fit for the subject"], ...LP.MODELS.map(m => [m.id, m.name])])}
        ${lpChoice("duration", "Length", [["", "60 minutes"], ...LP.DURATIONS.map(d => [d, d + " minutes"])])}
        ${lpChoice("assessment", "Main assessment", [["", "Best fit for the subject"], ...LP.ASSESSMENTS.map(a => [a, a])])}
        ${lpChoice("grouping", "Grouping", [["", "Small groups"], ...LP.GROUPINGS.map(a => [a, a])])}
        ${lpChoice("context", "Caribbean context", [["", "Choose for me"], ...LP.CONTEXTS.map(a => [a, a])])}
        ${lpChoice("cross", "Cross-curricular link", [["", "None"], ...LP.CROSS_LINKS.map(a => [a, a])])}
      </div>
      ${lpChecks("profiles", "My class", LP.CLASS_PROFILES)}
      ${lpChecks("resources", "Resources I have", LP.RESOURCE_SETTINGS)}
      <fieldset class="lp-checks"><legend>Learners who need support <a href="#/support" class="hint">What these mean</a></legend>${SEN.AREAS.map(a => `<label class="check"><input type="checkbox" name="sen" value="${a.id}" data-lp="chk" ${(lp.o.sen || []).includes(a.id) ? "checked" : ""}> ${esc(a.name)}</label>`).join("")}</fieldset>
      <div class="filters"><label class="grow">What learners already know (optional)<input name="prior" data-lp="txt" value="${esc(lp.o.prior || "")}"></label><label class="grow">Notes for this lesson (optional)<input name="notes" data-lp="txt" value="${esc(lp.o.notes || "")}"></label></div>
      <div class="filters"><label>Number of learners<input name="learners" data-lp="txt" type="number" min="1" max="200" value="${esc(lp.o.learners || "")}" placeholder="e.g. 32"></label><label>Teacher name (optional)<input name="teacher" data-lp="txt" value="${esc(lp.o.teacher || "")}"></label><label>School (optional)<input name="school" data-lp="txt" value="${esc(lp.o.school || "")}"></label></div>
      <div class="actions"><button type="button" class="btn primary big" data-act="lpBuild">Build my lesson plan</button>${lp.plan ? `<span class="hint">Building again replaces edits on the draft below.</span>` : ""}</div>
    </section></form>
    ${lp.plan ? lpPlanHTML(lp.plan) : ""}
    ${mine.length ? `<section class="card"><h2>My saved lesson plans (${mine.length})</h2><p class="src">Saved on this device only.</p><ul class="lp-saved">${mine.map(p => `<li><strong>${esc(p.title)}</strong> <span class="src">${esc(fmtDay(String(p.saved).slice(0, 10)))}</span> <button class="btn small" data-act="lpOpen" data-id="${esc(p.id)}">Open</button> <button class="btn small" data-act="lpSavedDocx" data-id="${esc(p.id)}">Word</button> <button class="btn small ghost danger" data-act="lpDel" data-id="${esc(p.id)}">Delete</button></li>`).join("")}</ul></section>` : ""}
    <p class="src">${total.toLocaleString()} curriculum objectives each give a ready lesson plan; with the lesson models, lengths, assessments and contexts there are over ${(Math.floor(P.combos / 1e6)).toLocaleString()} million combinations, and anything can be replaced with your own words.</p>`;
}
function lessonsView(param, query) {
  const sh = query?.get("shared");
  if (sh && lp.fromShare !== sh) { lp.fromShare = sh; C.sharedPlan(sh).then(p => { if (p) { lp.plan = { blocks: p.blocks, familyLabel: "shared by a colleague" }; lpRender(); $("#lpPlan")?.scrollIntoView({ block: "start" }); say("Shared lesson plan opened."); } else say("That shared plan could not be found."); }); }
  const id = query?.get("obj");
  if (id && lp.fromLink !== id) {
    const o = findObj(id);
    if (o) { lp = { ...lp, country: o.jurisdiction || lp.country, level: o.level || lp.level, subject: o.subject || "", grade: o.grade || "", q: "", picked: [o.id], fromLink: id }; lp.plan = LP.buildPlan(lpSelection()); }
  }
  return `<header class="page-head"><div><p class="eyebrow">Plan · lesson plans for every subject and level</p><h1>Lesson Plan Builder</h1>
    <p>Pick a curriculum objective (or several), choose how you want to teach it, and get a simple two-page lesson plan you can edit and download as a Word document. Prefer your own? Every box takes your own words.</p></div>
    <div class="actions"><a class="btn ghost" href="#/curriculum">Browse objectives</a><a class="btn ghost" href="#/plan">Plan & Teach (step-by-step editor)</a></div></header>
    <div id="lpApp">${lpBody()}</div>`;
}
function lpRender(focusName) {
  const a = $("#lpApp"); if (!a) return; const y = window.scrollY; a.innerHTML = lpBody(); window.scrollTo(0, y);
  if (focusName) { const i = $(`#lpForm [name="${focusName}"]`); if (i) { i.focus(); if (i.setSelectionRange && i.value) i.setSelectionRange(i.value.length, i.value.length); } }
}
document.addEventListener("change", e => {
  const t = e.target; if (!t.closest?.("#lpForm")) return;
  const k = t.dataset.lp;
  if (k === "nav") { lp[t.name] = t.value; if (t.name === "country" || t.name === "level") { lp.subject = ""; lp.grade = ""; } if (t.name === "subject") lp.grade = ""; lp.show = 40; lpRender(); }
  else if (k === "opt") { lp.o[t.name] = t.value; const own = t.parentElement.querySelector("input"); if (own) { own.hidden = t.value !== "__own"; if (!own.hidden) own.focus(); } }
  else if (k === "chk") { lp.o[t.name] = [...$("#lpForm").querySelectorAll(`input[name="${t.name}"]:checked`)].map(x => x.value); }
  else if (k === "obj") { lp.picked = t.checked ? [...new Set([...lp.picked, t.value])] : lp.picked.filter(x => x !== t.value); lpRender(); }
});
document.addEventListener("submit", e => { if (e.target.id === "lpForm") e.preventDefault(); }, true);
let lpT;
document.addEventListener("input", e => {
  const t = e.target; if (!t.closest?.("#lpForm")) return;
  if (t.dataset.lp === "txt") lp.o[t.name] = t.value;
  if (t.dataset.lp === "own") lp.own = t.value;
  if (t.dataset.lp === "search") { clearTimeout(lpT); lpT = setTimeout(() => { lp.q = t.value; lp.show = 40; lpRender("q"); }, 300); }
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act^=lp]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  if (act === "lpMore") { lp.show += 60; lpRender(); }
  if (act === "lpUnpick") { lp.picked = lp.picked.filter(x => x !== id); lpRender(); }
  if (act === "lpBuild" || act === "lpShuffle") {
    if (act === "lpShuffle") lp.seed = (lp.seed || 0) + 1;
    const sel = lpSelection();
    if (!sel.objectives.length && !sel.topic) { say("Tick at least one objective, write your own, or give a topic."); return; }
    lp.plan = LP.buildPlan(sel); lpRender(); $("#lpPlan")?.scrollIntoView({ behavior: "smooth", block: "start" }); say("Lesson plan ready. Click any line to edit it.");
  }
  if (act === "lpDocx") { const bl = lpBlocksFromDom(); download(slug(bl[0].text) + ".docx", buildDocx(bl)); say("Word file downloaded."); }
  if (act === "lpPrint") window.print();
  if (act === "lpSave") { const bl = lpBlocksFromDom(); S.update(st => { (st.plans ||= []).unshift({ id: E.uid("lp"), title: bl[0].text, blocks: bl, saved: new Date().toISOString() }); }); say("Saved to My lesson plans on this device."); lpRender(); }
  if (act === "lpSavedDocx") { const p = (S.get().plans || []).find(x => x.id === id); if (p) download(slug(p.title) + ".docx", buildDocx(p.blocks)); }
  if (act === "lpDel") { S.update(st => { st.plans = (st.plans || []).filter(x => x.id !== id); }); lpRender(); say("Deleted."); }
  if (act === "lpOpen") {
    const p = (S.get().plans || []).find(x => x.id === id); if (!p) return;
    lp.plan = { blocks: p.blocks, familyLabel: "saved plan" }; lpRender(); $("#lpPlan")?.scrollIntoView({ block: "start" });
  }
});

/* ----- Scholarships & Funding ----- */
const OPP_CATS = ["Teacher development", "Student degrees", "Classroom funding", "Research funding"];
let oppFilter = { cat: "", q: "" };
function oppsView() {
  const o = live.opps;
  if (!o) { loadLive().then(() => { if (location.hash.startsWith("#/opportunities")) route(); }); }
  const q = oppFilter.q.toLowerCase();
  const match = i => (!oppFilter.cat || i.category === oppFilter.cat) && (!q || [i.name, i.title, i.org, i.funds, i.who].join(" ").toLowerCase().includes(q));
  const calls = (o?.items || []).filter(notExpired).filter(match);
  const progs = FUNDING.filter(notExpired).filter(match);
  return `<header class="page-head"><div><p class="eyebrow">Scholarships & Funding · calls refreshed every 24 hours · expired items removed</p><h1>Scholarships & Funding</h1>
    <p>For teachers growing their practice, students seeking degrees, and educators seeking money for classroom projects or research. Always confirm eligibility and the current deadline on the official page.</p></div></header>
    <div class="cat-tiles">${OPP_CATS.map(c => `<button class="cat ${oppFilter.cat === c ? "on" : ""}" data-act="oppCat" data-cat="${esc(c)}"><strong>${esc(c)}</strong><span>${FUNDING.filter(p => p.category === c).length} programmes</span></button>`).join("")}</div>
    <form class="filters" id="oppFilters" role="search"><label class="grow">Search<input name="q" type="search" value="${esc(oppFilter.q)}" placeholder="Fulbright, master's, classroom grant…"></label>${oppFilter.cat ? `<button type="button" class="btn ghost" data-act="oppCat" data-cat="">Show all categories</button>` : ""}</form>
    <section class="card"><h2>Latest calls and scholarship news${o?.edition ? ` <span class="src">(updated ${esc(fmtDay(o.edition))})</span>` : ""}</h2>
      ${calls.length ? `<ul class="headlines">${calls.slice(0, 30).map(i => `<li><span class="pill">${esc(i.category)}</span> <a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.title)}</a><span class="src">${esc(i.source)} · ${esc(fmtDay(i.date))}${i.deadline ? ` · deadline ${esc(fmtDay(i.deadline))}` : ""}</span></li>`).join("")}</ul>` : `<p>${o ? "No current calls match. New calls are gathered every 24 hours." : "Loading current calls… (needs an internet connection)"}</p>`}</section>
    <section class="card"><h2>Recurring programmes</h2><p class="src">Programmes that open regularly. Each links to the official page; dates change each cycle.</p>
      <div class="ev-grid">${progs.map(p => `<article class="card ev"><span class="pill">${esc(p.category)}</span><h3><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)}</a></h3><p class="src">${esc(p.org)}</p><p>${esc(p.funds || "")}</p>
        <p class="src">${p.who ? "For: " + esc([].concat(p.who).join(", ")) + ". " : ""}${p.countries ? "Eligible: " + esc(p.countries) + ". " : ""}${p.cycle ? "Usual cycle: " + esc(p.cycle) + ". " : "Check the current call. "}${p.amount ? "Value: " + esc(p.amount) + "." : ""}</p></article>`).join("") || `<p class="empty">The programme directory is being researched.</p>`}</div></section>
    ${SUBSCRIBE}`;
}

/* ----- About ----- */
function aboutView() {
  return `<section class="hero about-hero"><div class="hero-text"><p class="eyebrow">About Caribbean LearningOS</p><h1>Created by Dr. Rohan Jowallah</h1>
    <p class="lede">An educator's gift to Caribbean classrooms: curriculum, research, tools and opportunities in one place, freely shared, so that every learner can reach proficiency and every educator can teach with confidence.</p></div><div class="hero-wave" aria-hidden="true"></div></section>
  <div class="two"><section class="card"><h2>The creator</h2>
    <p><strong>Dr. Rohan Jowallah</strong> is an educator, scholar and advocate for inclusive, human-centred uses of artificial intelligence in education. Over more than thirty years he has taught in Jamaica, England and the United States, and he holds a Doctor of Education in Language and Literacy from the University of Sheffield and Fellowship of the Higher Education Academy.</p>
    <p>His work runs from the word to the algorithm: connecting critical literacy and the dialogue-centred pedagogy of Paulo Freire to the question of how the Caribbean and the Global South can govern and use AI on their own terms.</p>
    <p>Dr. Jowallah conceptualised Caribbean LearningOS and shares it freely because proficiency should not depend on where a child is born or which school a teacher works in. He dedicates his time to building open resources so that educators, learners and families across the region have what they need to read, reason, create and decide well.</p>
    <p class="src">Contact: <a href="mailto:rohanjowallah@gmail.com">rohanjowallah@gmail.com</a> · Available for keynotes, workshops and professional learning.</p></section>
  <section class="card principle"><h2>What we believe</h2><ul>
    <li><strong>Educators decide.</strong> Every suggestion is a draft for professional judgement.</li>
    <li><strong>Learners are never reduced to numbers.</strong> No risk scores, no permanent labels.</li>
    <li><strong>Every claim shows its source.</strong> Verified curriculum, research and AI output are always kept apart.</li>
    <li><strong>Caribbean first.</strong> Built from our curricula, our languages, our histories and our classrooms.</li>
    <li><strong>Every level counts</strong>, from early childhood to TVET, tertiary, adult and teacher education.</li>
    <li><strong>Free and private.</strong> A free account keeps your work safe on any device; we never sell your information. <a href="#/privacy">Privacy</a>.</li></ul>
    <p class="sig">One Caribbean. Every classroom. Every learner.</p></section></div>
  <section class="research-band"><a href="#/levels"><span class="n">9</span> levels of education</a><a href="#/curriculum"><span class="n">${PACK.length}</span> curriculum objectives from official documents</a><a href="#/evidence"><span class="n">${STRATEGIES.length}</span> research-based strategies</a><a href="#/tvet"><span class="n">${(TVET.qualifications || []).length}</span> TVET qualifications</a></section>
  <section class="card"><h2>How it stays current</h2><p>Every 24 hours an automated update gathers education news and scholarship and funding calls, removes anything expired, and republishes the site. Curriculum, research and exam information carry the date they were checked and a link to the source.</p><p><a href="#/status">See what is built and what is coming</a>.</p></section>`;
}

/* ----- TVET Hub ----- */
function linkOr(title, url) { return url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>` : esc(title); }
let tvetFilter = { j: "", q: "" };
function tvetView(param) {
  const t = TVET || {};
  const quals = (t.qualifications || []).filter(q => (!tvetFilter.j || String(q.jurisdictions || q.framework).includes(tvetFilter.j)) && (!tvetFilter.q || [q.title, q.sector, q.framework].join(" ").toLowerCase().includes(tvetFilter.q.toLowerCase())));
  const tvTools = TOOLS.filter(x => x[0] === "TVET");
  const strats = STRATEGIES.filter(s => (s.levels || []).includes("Technical and vocational"));
  return `<section class="hero tvet-hero"><div class="hero-text"><p class="eyebrow">TVET Hub · Technical and vocational education and training</p>
    <h1>Skills that build the Caribbean.</h1><p class="lede">${esc(t.overview || "Competency-based training and assessment, qualifications and workplace learning, all in one place.")}</p>
    <div class="actions"><a class="btn primary" href="#/tools/cbet">Build an assessment record</a><a class="btn" href="#/tools/simulation">Design a workplace simulation</a></div></div><div class="hero-wave tvet-art" aria-hidden="true"></div></section>
  <section class="card"><h2>TVET tools</h2><div class="tool-grid">${tvTools.map(x => `<a class="card tool" href="#/tools/${x[1]}"><h3>${esc(x[2])}</h3><p>${esc(x[3])}</p></a>`).join("")}</div></section>
  ${(t.bodies || []).length ? `<section class="card"><h2>Who does what</h2><div class="table-wrap"><table><thead><tr><th scope="col">Body</th><th scope="col">Where</th><th scope="col">Role</th></tr></thead><tbody>${t.bodies.map(b => `<tr><th scope="row">${linkOr(b.name, b.url)}</th><td>${esc(b.jurisdiction)}</td><td>${esc(b.role)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  ${(t.levels || []).length ? `<section class="card"><h2>Qualification levels</h2><div class="table-wrap"><table><thead><tr><th scope="col">Framework</th><th scope="col">Level</th><th scope="col">What it means</th></tr></thead><tbody>${t.levels.map(l => `<tr><th scope="row">${esc(l.framework)}</th><td>${esc(l.level)} ${l.title ? "· " + esc(l.title) : ""}</td><td>${esc(l.descriptor)} ${l.url ? `<a class="src" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">source</a>` : ""}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  ${(t.cbet || []).length ? `<section class="card evidence-box"><h2>How competency-based training works</h2><dl class="defs">${t.cbet.map(c => `<dt>${esc(c.term)}</dt><dd>${esc(c.meaning)} ${c.url ? `<a class="src" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.source || "source")}</a>` : ""}</dd>`).join("")}</dl></section>` : ""}
  ${(t.qualifications || []).length ? `<section class="card"><h2>Qualifications catalogue</h2>
    <form class="filters" id="tvetFilters" role="search"><label>Jurisdiction<select name="j"><option value="">All</option>${["JM", "TT", "BB", "Regional"].map(j => opt(j, tvetFilter.j)).join("")}</select></label><label class="grow">Search<input name="q" type="search" value="${esc(tvetFilter.q)}" placeholder="cosmetology, solar, welding…"></label></form>
    <p class="count">${quals.length} qualification(s)</p><div class="table-wrap"><table><thead><tr><th scope="col">Qualification</th><th scope="col">Level</th><th scope="col">Framework</th><th scope="col">Sector</th><th scope="col">Where</th></tr></thead><tbody>${quals.map(q => `<tr><th scope="row">${linkOr(q.title, q.url)}${q.notes ? `<br><span class="src">${esc(q.notes)}</span>` : ""}</th><td>${esc(q.level)}</td><td>${esc(q.framework)}</td><td>${esc(q.sector)}</td><td>${esc(q.jurisdictions)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  ${(t.evidence || []).length ? `<section class="card evidence-box"><h2>What works in TVET teaching</h2>${t.evidence.map(e => `<h3>${esc(e.practice)}</h3><p>${esc(e.summary)}</p>${srcList(e.sources)}`).join("")}</section>` : ""}
  ${strats.length ? `<section class="card"><h2>Teaching strategies that suit TVET</h2><ul>${strats.slice(0, 10).map(x => `<li><a href="#/evidence/${esc(x.id)}">${esc(x.name)}</a></li>`).join("")}</ul></section>` : ""}
  ${(t.data || []).length ? `<section class="card"><h2>TVET data</h2><div class="table-wrap"><table><thead><tr><th scope="col">Indicator</th><th scope="col">Value</th><th scope="col">Year</th><th scope="col">Source</th></tr></thead><tbody>${t.data.map(d => `<tr><th scope="row">${esc(d.jurisdiction)} · ${esc(d.indicator)}</th><td>${esc(d.value)}</td><td>${esc(d.year)}</td><td>${linkOr(d.source, d.url)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  ${(t.resources || []).length ? `<section class="card"><h2>Official standards and resources</h2><ul>${t.resources.map(r => `<li>${linkOr(r.title, r.url)} <span class="src">${esc(r.org || "")}</span>${r.what ? ` — ${esc(r.what)}` : ""}</li>`).join("")}</ul></section>` : ""}
  ${!(t.qualifications || []).length ? `<p class="card empty">TVET research is being loaded.</p>` : ""}`;
}

/* ----- Exams Hub ----- */
let exFilter = { exam: "", q: "" };
function examsView(param) {
  const ex = EXAMS.exams || [];
  if (param) {
    const x = ex.find(e => e.id === param); if (!x) return notFound();
    return `<header class="page-head"><div><p class="eyebrow">Exams Hub · ${esc(x.exam)} · ${esc(x.jurisdiction)}</p><h1>${esc(x.exam)} ${esc(x.subject || "")}</h1><p>${esc(x.grade || x.level || "")}</p></div>
      <div class="actions"><a class="btn ghost" href="#/exams">All exams</a><a class="btn primary" href="#/assess/new">Build practice items</a></div></header>
      ${(x.structure || []).length ? `<section class="card"><h2>Structure</h2><div class="table-wrap"><table><thead><tr><th scope="col">Component</th><th scope="col">Format</th><th scope="col">Time</th><th scope="col">Weight</th></tr></thead><tbody>${x.structure.map(c => `<tr><th scope="row">${esc(c.component)}</th><td>${esc(c.format)}</td><td>${esc(c.duration || "")}</td><td>${esc(c.weight || "")}</td></tr>`).join("")}</tbody></table></div>${x.sba ? `<p><strong>School-based / internal assessment:</strong> ${esc(x.sba)}</p>` : ""}</section>` : ""}
      ${(x.weaknesses || []).length ? `<div class="two"><section class="card"><h2>What examiners say candidates find hard</h2><ul>${x.weaknesses.map(w => `<li>${esc(w)}</li>`).join("")}</ul></section><section class="card evidence-box"><h2>Examiners' recommendations</h2><ul>${(x.recommendations || []).map(w => `<li>${esc(w)}</li>`).join("")}</ul>${x.reportUrl ? `<p class="src">From the ${linkOr((x.reportYear || "") + " subject report", x.reportUrl)}</p>` : ""}</section></div>` : ""}
      ${(() => { const subj = String(x.subject || "").replace(/\s*\(.*\)/, "").toLowerCase(); const objs = subj ? PACK.filter(o => (o.jurisdiction === "CXC" || o.jurisdiction === x.jurisdiction) && o.subject.toLowerCase().replace(/\s*\(.*\)/, "") === subj && (x.exam === "CAPE" ? o.level === "Sixth form" : x.exam === "CSEC" ? o.level === "Secondary" : true)) : [];
        return objs.length ? `<section class="card"><h2>Practise this exam's syllabus</h2><p>Pick a syllabus objective to build practice questions (including misconception-linked diagnostic items) or a lesson plan. ${objs.length} objectives listed.</p>
        <ul class="ex-objs">${objs.slice(0, 15).map(o => `<li><span>${o.code ? `<strong>${esc(o.code)}</strong> ` : ""}${esc(o.text)}</span><span class="actions small"><a class="btn primary" href="#/assess/new?obj=${encodeURIComponent(o.id)}">Practice questions</a><a class="btn" href="#/lessons?obj=${encodeURIComponent(o.id)}">Lesson plan</a></span></li>`).join("")}</ul>
        ${objs.length > 15 ? `<p><a href="#/curriculum">See all ${objs.length} in the Curriculum Explorer</a></p>` : ""}</section>` : ""; })()}
      <section class="card"><h2>Official papers and syllabus</h2><ul>${x.syllabusUrl ? `<li>${linkOr("Current syllabus", x.syllabusUrl)}</li>` : ""}${(x.pastPaperSources || []).map(p => `<li>${linkOr(p.title, p.url)}${p.free === false ? " (paid)" : p.free ? " (free)" : ""}</li>`).join("")}</ul>
      <p class="src">Past papers and mark schemes belong to the exam body. LearningOS links to official sources and never copies their questions; use them with your class as the body's terms allow.</p>${x.notes ? `<p>${esc(x.notes)}</p>` : ""}</section>`;
  }
  const kinds = [...new Set(ex.map(e => e.exam))];
  const list = ex.filter(e => (!exFilter.exam || e.exam === exFilter.exam) && (!exFilter.q || [e.subject, e.exam, e.jurisdiction].join(" ").toLowerCase().includes(exFilter.q.toLowerCase())));
  return `<header class="page-head"><div><p class="eyebrow">Exams Hub · CXC, CAPE and national examinations</p><h1>Exams Hub</h1>
    <p>Exam structures, what examiners report about common weaknesses, and where to get official past papers legally, from PEP, SEA and CPEA to CSEC, CAPE and CVQ.</p></div></header>
    ${(EXAMS.bodies || []).length ? `<section class="card"><h2>Where past papers come from</h2><ul>${EXAMS.bodies.map(b => `<li><strong>${linkOr(b.name, b.url)}</strong> — ${esc(b.pastPapers || b.what || "")}</li>`).join("")}</ul></section>` : ""}
    <form class="filters" id="exFilters" role="search"><label>Exam<select name="exam"><option value="">All</option>${kinds.map(k => opt(k, exFilter.exam)).join("")}</select></label><label class="grow">Search<input name="q" type="search" value="${esc(exFilter.q)}" placeholder="Mathematics, accounts, Caribbean Studies…"></label></form>
    <div class="ev-grid">${list.map(e => `<a class="card ev" href="#/exams/${esc(e.id)}"><span class="pill">${esc(e.exam)} · ${esc(e.jurisdiction)}</span><h2>${esc(e.subject || e.exam)}</h2><p>${esc((e.structure || []).map(c => c.component).join(" · "))}</p></a>`).join("") || `<p class="empty">Exam research is being loaded.</p>`}</div>
    ${(EXAMS.prepStrategies || []).length ? `<section class="card evidence-box"><h2>Preparing well: what the research says</h2>${EXAMS.prepStrategies.map(p => `<h3>${esc(p.name)}</h3><p>${esc(p.how)}</p>${srcList(p.sources)}`).join("")}</section>` : ""}`;
}

/* ----- Levels of education ----- */
function levels(param) {
  const st = S.get();
  if (!param) return `<header class="page-head"><div><p class="eyebrow">Every learner, every level</p><h1>Levels of education</h1>
    <p>One platform from the first years to adult reskilling. Each level has its own section, drawing on the same curriculum, evidence and tools, so the same promise holds everywhere: educators decide; the platform supports.</p></div></header>
    <div class="level-grid">${E.LEVELS.map(l => { const i = E.LEVEL_INFO[l]; const n = STRATEGIES.filter(s => (s.levels || []).includes(l)).length;
      return `<a class="card level lv-${i.id}" href="#/${i.id === "tvet" ? "tvet" : "levels/" + i.id}"><h2>${esc(l)}</h2><p>${esc(i.needs)}</p><span class="src">${n} matched strategies · ${allObjectives().filter(o => o.level === l).length} objectives</span></a>`; }).join("")}</div>`;
  const name = E.LEVELS.find(l => E.LEVEL_INFO[l].id === param); if (!name) return notFound();
  if (param === "tvet") return tvetView();
  const info = E.LEVEL_INFO[name];
  const strats = STRATEGIES.filter(s => (s.levels || []).includes(name));
  const objs = allObjectives().filter(o => o.level === name);
  const mis = MISCONCEPTIONS.filter(m => (m.levels || []).includes(name));
  const lib = LIBRARY.filter(r => new RegExp(name.split(" ")[0], "i").test(r.levels || ""));
  const exams = (EXAMS.exams || []).filter(x => x.level === name || (name === "Primary" && /PEP|SEA|CPEA|BSSEE|NGSA/.test(x.exam)));
  const tools = { "Early childhood": ["family", "tarl", "exit"], "Primary": ["tarl", "questions", "vocab", "exit"], "Secondary": ["questions", "rubric", "sba", "leveller"], "Sixth form": ["rubric", "sba", "questions"], "Tertiary": ["rubric", "leveller", "sba"], "Special education": ["leveller", "family", "tarl"], "Adult education": ["leveller", "vocab", "tarl"], "Teacher education": ["rubric", "comments", "questions"] }[name] || [];
  return `<header class="page-head"><div><p class="eyebrow">Levels of education</p><h1>${esc(name)}</h1><p class="lede-sm">${esc(info.needs)}</p>
    <div class="obj-meta">${info.focus.map(f => `<span>${esc(f)}</span>`).join("")}</div></div>
    <div class="actions"><a class="btn primary" href="#/plan/new">Plan for this level</a><a class="btn ghost" href="#/levels">All levels</a></div></header>
    <section class="card"><h2>Curriculum</h2><p>${objs.length} objective(s) for this level in My Objectives. ${objs.filter(o => o.pack).length} from official documents.</p>
      <div class="actions small"><a class="btn" href="#/curriculum">Browse objectives</a><a class="btn" href="#/atlas">Find official curricula</a></div></section>
    ${exams.length ? `<section class="card"><h2>Examinations at this level</h2><ul class="atlas-list">${exams.slice(0, 12).map(x => `<li><a href="#/exams/${esc(x.id)}">${esc(x.exam)} ${esc(x.subject || "")}</a> <span class="src">${esc(x.jurisdiction)}</span></li>`).join("")}</ul></section>` : ""}
    <section class="card evidence-box"><h2>Research-based strategies for ${esc(name.toLowerCase())}</h2><ul>${strats.slice(0, 12).map(x => `<li><a href="#/evidence/${esc(x.id)}">${esc(x.name)}</a> — ${esc(x.summary)}</li>`).join("") || "<li>See the Evidence Hub.</li>"}</ul></section>
    ${mis.length ? `<section class="card"><h2>Misconceptions to watch for</h2><ul>${mis.slice(0, 8).map(m => `<li><strong>${esc(m.subject)} · ${esc(m.topic)}:</strong> ${esc(m.misconception)}</li>`).join("")}</ul></section>` : ""}
    <section class="card"><h2>Useful tools</h2><div class="actions">${tools.map(t => { const x = TOOLS.find(y => y[1] === t); return x ? `<a class="btn" href="#/tools/${t}">${esc(x[2])}</a>` : ""; }).join("")}</div></section>
    ${lib.length ? `<section class="card"><h2>Caribbean resources for this level</h2><ul>${lib.slice(0, 8).map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a> <span class="src">${esc(r.org || "")}</span></li>`).join("")}</ul></section>` : ""}`;
}

/* ----- Teacher Tools ----- */
const TOOLS = [
  ["Plan", "planner", "Lesson planner", "Curriculum-aligned plan with researched strategies and misconceptions.", "#/plan/new"],
  ["Plan", "exit", "Exit ticket & starter maker", "Quick checks for the start or end of a lesson: 3-2-1, confidence, muddiest point, hinge question."],
  ["Create", "questions", "Questions from a text", "Paste a passage or transcript; get gap-fill, literal, inference, vocabulary and evaluation questions."],
  ["Create", "vocab", "Vocabulary list builder", "Pull key words from a text, with word parts, example sentence frames and a Creole–English bridge prompt."],
  ["Differentiate", "leveller", "Text leveller & readability check", "Measure a text's reading level, find long sentences and hard words; rewrite to a target level with your AI."],
  ["Differentiate", "diff", "Differentiation tiers", "Support, core, extension and access arrangements for any objective.", "#/differentiate"],
  ["Assess", "rubric", "Rubric builder", "Turn your criteria into a rubric with clear level descriptors; export to Word."],
  ["Assess", "assessment", "Assessment builder", "Aligned items with misconception-based distractors.", "#/assess/new"],
  ["Assess", "analysis", "Item analysis", "Difficulty, discrimination, reliability and mastery from your scores.", "#/analyse"],
  ["Support", "tarl", "Teaching at the Right Level groups", "Record each child's reading or number level; get groups by level (not grade) and activity cards."],
  ["Support", "intervene", "Intervention tracker", "Evidence → recommendation → your approval → progress.", "#/intervene"],
  ["Support", "coach", "Learning Coach", "Student practice with teacher-set help levels 0–5.", "#/coach"],
  ["Communicate", "comments", "Report comment writer", "Strength and next-step comments from levels; bulk mode for a whole class."],
  ["Support", "continuity", "Hurricane learning-continuity pack", "Turn a lesson into a printable take-home pack (activities, questions, family letter) for when schools close after storms or other disruptions."],
  ["Communicate", "family", "Family letter", "A warm, plain-language letter with home-learning ideas and a readability check."],
  ["TVET", "cbet", "Competency assessment record", "Turn a unit of competency into an assessor checklist (competent / not yet competent) with evidence columns."],
  ["TVET", "portfolio", "Evidence portfolio log", "A log for collecting valid, sufficient, current and authentic evidence against each element."],
  ["TVET", "simulation", "Workplace simulation builder", "A realistic job brief with safety checks, assessor focus points and debrief questions."],
  ["TVET", "rpl", "Prior learning self-check", "Help experienced workers map what they already do to a unit of competency."],
  ["Communicate", "sba", "CXC SBA AI-use kit", "AI-use declaration, drafts log and a conversation guide in line with CXC's position on AI in SBAs."]
];
let toolOut = { id: "", text: "", html: "" };

function toolsView(param) {
  if (!param) {
    const groups = [...new Set(TOOLS.map(t => t[0]))];
    return `<header class="page-head"><div><p class="eyebrow">Teacher Tools · ${TOOLS.length} tools · all work offline, AI optional</p><h1>Teacher Tools</h1>
    <p>Everyday jobs, done faster. Every tool works without AI; where your own AI is connected, some can go further.</p></div></header>
    ${groups.map(g => `<h2 class="tool-group">${esc(g)}</h2><div class="tool-grid">${TOOLS.filter(t => t[0] === g).map(t => `<a class="card tool" href="${t[4] || "#/tools/" + t[1]}"><h3>${esc(t[2])}</h3><p>${esc(t[3])}</p></a>`).join("")}</div>`).join("")}`;
  }
  const t = TOOLS.find(x => x[1] === param); if (!t) return notFound();
  const out = toolOut.id === param ? `<section class="card tool-out" id="toolOut"><div class="sec-head"><h2>Result</h2>${chip(toolOut.ai ? "ai" : "suggested")}</div>
    ${toolOut.html || ""}${toolOut.text ? `<label class="sr-only" for="toolText">Result text</label><textarea id="toolText" rows="${Math.min(24, toolOut.text.split("\n").length + 2)}">${esc(toolOut.text)}</textarea>
    <div class="actions"><button class="btn" data-act="toolCopy">Copy</button><button class="btn" data-act="toolDocx" data-name="${esc(t[2])}">Word (.docx)</button><button class="btn ghost" data-act="print">Print</button></div>` : ""}</section>` : "";
  const objSel = `<label>Objective (optional)${objectiveSelect("").replace(" required", "")}</label>`;
  const ai = S.getAI();
  const forms = {
    exit: `${objSel}<label>Style<select name="style">${["3-2-1", "Confidence check", "Muddiest point", "Hinge question"].map(x => opt(x, "3-2-1")).join("")}</select></label>`,
    questions: `<label>Text or transcript<textarea name="text" rows="10" required placeholder="Paste a passage, article or video transcript…"></textarea></label><label>How many questions<input type="number" name="n" min="3" max="15" value="8"></label>`,
    vocab: `<label>Text<textarea name="text" rows="8" required></textarea></label><label>Number of words<input type="number" name="n" min="4" max="25" value="10"></label>`,
    leveller: `<label>Text<textarea name="text" rows="10" required></textarea></label><label>Target level<select name="target">${["Grades 1–2", "Grades 3–4", "Grades 5–6", "Grades 7–9 (lower secondary)", "Grades 10–11 (CSEC level)"].map(x => opt(x, "Grades 5–6")).join("")}</select></label>`,
    rubric: `<label>Task title<input name="title" placeholder="e.g. Persuasive letter to the parish council"></label><label>Criteria (one per line)<textarea name="criteria" rows="5" required placeholder="Clear position\nUse of evidence\nOrganisation\nLanguage and mechanics"></textarea></label><label>Levels<select name="levels">${Object.keys(T.LEVEL_SETS).map(x => opt(x, "")).join("")}</select></label>`,
    tarl: `<label>Domain<select name="domain">${opt("reading", "reading", "Reading")}${opt("maths", "", "Mathematics")}</select></label><p class="src">One learner per line: code or initials, then level (name or number 0–4). Reading: ${T.TARL.reading.join(", ")}. Maths: ${T.TARL.maths.join(", ")}.</p><label>Learners and levels<textarea name="rows" rows="10" required placeholder="AB, Word\nCD, 3\nEF, Letter"></textarea></label>`,
    comments: `<p class="src">One learner per line: name or initials, area, level (0 = beginning, 1 = developing, 2 = secure, 3 = extending), optional effort note.</p><label>Learners<textarea name="rows" rows="8" required placeholder="Kemar, fractions, 2, works well with a partner\nAaliyah, persuasive writing, 3"></textarea></label><label>Tone<select name="tone">${opt("warm", "warm", "Warm")}${opt("formal", "", "Formal")}</select></label>`,
    family: `${objSel}<div class="grid3"><label>Topic<input name="topic"></label><label>Your name<input name="teacher" value="${esc(S.get().profile.name || "")}"></label><label>School<input name="school" value="${esc(S.get().profile.school || "")}"></label></div><label>Home activities (one per line, optional)<textarea name="acts" rows="3"></textarea></label><label>Home language to welcome (optional)<input name="language" placeholder="Jamaican Creole, Spanish…"></label>`,
    cbet: `<div class="grid3"><label class="span2">Unit of competency<input name="unit" placeholder="e.g. Install wiring systems"></label><label>Qualification / level<input name="qualification" placeholder="e.g. NVQ-J / CVQ Level 2 Electrical Installation"></label></div>
      <label>Elements and performance criteria<textarea name="elements" rows="8" placeholder="Element 1: Prepare for installation\n- Work instructions are obtained and understood\n- Safety requirements are identified\nElement 2: Install wiring\n- Cables are installed to specification"></textarea></label>
      <p class="src">Copy elements and criteria from the official occupational standard (HEART/NSTA, NTA, TVET Council or CXC CVQ). Lines starting with "-" are criteria.</p>` + `<div class="grid3"><label>Candidate<input name="candidate"></label><label>Assessor<input name="assessor"></label></div><fieldset><legend>Methods</legend><div class="checks">${["Direct observation", "Oral questioning", "Written test", "Product inspection", "Portfolio", "Third-party / supervisor report", "Simulation"].map(m => `<label class="check"><input type="checkbox" name="methods" value="${m}"> ${m}</label>`).join("")}</div></fieldset>`,
    continuity: `<label>Lesson plan<select name="lessonId" required><option value="">Choose one of your saved lessons…</option>${S.get().lessons.map(l => opt(l.id, "", l.title)).join("")}</select></label><div class="grid3"><label>Days the pack should cover<input type="number" name="days" min="1" max="10" value="5"></label><label>Your name<input name="teacher" value="${esc(S.get().profile.name || "")}"></label><label>School<input name="school" value="${esc(S.get().profile.school || "")}"></label></div><p class="src">Designed for no electricity or internet: paper, pencil and things found at home.</p>`,
    portfolio: `<div class="grid3"><label class="span2">Unit<input name="unit"></label><label>Candidate<input name="candidate"></label></div><label>Rows<input type="number" name="rows" min="4" max="30" value="10"></label>`,
    simulation: `<div class="grid3"><label>Occupation<input name="occupation" placeholder="Commercial food preparation cook"></label><label>Minutes<input type="number" name="minutes" value="60"></label><label>Hazards<input name="hazards" placeholder="hot surfaces, knives"></label></div><label>Task<textarea name="task" rows="3" placeholder="A hotel needs a three-course Jamaican lunch for 12 guests…"></textarea></label><label>Setting<input name="setting"></label>`,
    rpl: `<div class="grid3"><label class="span2">Unit of competency<input name="unit" placeholder="e.g. Install wiring systems"></label><label>Qualification / level<input name="qualification" placeholder="e.g. NVQ-J / CVQ Level 2 Electrical Installation"></label></div>
      <label>Elements and performance criteria<textarea name="elements" rows="8" placeholder="Element 1: Prepare for installation\n- Work instructions are obtained and understood\n- Safety requirements are identified\nElement 2: Install wiring\n- Cables are installed to specification"></textarea></label>
      <p class="src">Copy elements and criteria from the official occupational standard (HEART/NSTA, NTA, TVET Council or CXC CVQ). Lines starting with "-" are criteria.</p>`,
    sba: `<div class="grid3"><label>Candidate<input name="student"></label><label>Subject<input name="subject"></label><label>SBA task<input name="task"></label><label class="span2">AI tool(s) used<input name="tools" placeholder="None, or name the tool"></label></div>
      <fieldset><legend>What AI was used for</legend><div class="checks">${["Brainstorming ideas", "Finding or explaining sources", "Checking grammar and spelling", "Translating", "Generating text that I then edited", "Data analysis or charts"].map(u => `<label class="check"><input type="checkbox" name="uses" value="${esc(u)}"> ${esc(u)}</label>`).join("")}</div></fieldset>
      <label>Key prompts<textarea name="prompts" rows="2"></textarea></label><label>What I changed or wrote myself<textarea name="edits" rows="2"></textarea></label>`
  };
  const aiBtn = ai && ["leveller", "vocab", "questions"].includes(param) ? `<button class="btn" name="engine" value="ai">Use my AI</button>` : "";
  const sbaGuide = param === "sba" ? `<section class="card evidence-box"><h2>Conversation guide for teachers</h2><ul>
    <li>Start from curiosity, not accusation: "Walk me through how you built this section."</li><li>Ask the candidate to explain a key idea or calculation in their own words, and to show drafts or notes.</li>
    <li>Treat an AI-detector score as one input, never the verdict. CXC's stated position is that AI must be acknowledged and that detection results are not proof on their own.</li>
    <li>Agree a next step: revise with acknowledgement, add the disclosure, or follow school procedure.</li></ul>
    <p class="src">Sources: <a href="https://www.cxc.org/download-materials" target="_blank" rel="noopener noreferrer">CXC download materials (SBA AI Disclosure Form, AI FAQs)</a>; <a href="https://www.jamaicaobserver.com/2026/05/11/cxc-reaffirms-stance-responsible-use-ai-school-based-assessments/" target="_blank" rel="noopener noreferrer">Jamaica Observer, 11 May 2026</a>. Always use the official CXC form.</p></section>` : "";
  const tarlNote = param === "tarl" ? `<section class="card evidence-box"><h2>Why group by level?</h2><p>Teaching at the Right Level (Pratham / J-PAL) assesses each child with a simple oral check, then teaches in groups by learning level rather than grade for part of the day, re-checking every few weeks. Randomised evaluations in several countries found large gains in foundational reading and maths when the approach had clear goals, data use and mentoring.</p><p class="src">Sources: <a href="https://www.povertyactionlab.org/tarl" target="_blank" rel="noopener noreferrer">J-PAL: Teaching at the Right Level</a>; <a href="https://www.teachingattherightlevel.org/" target="_blank" rel="noopener noreferrer">TaRL Africa</a>; <a href="https://pep.moey.gov.jm/wp-content/uploads/2024/08/Multigrade-Manual-Sept2020-3.pdf" target="_blank" rel="noopener noreferrer">MoEY Multigrade Manual</a>.</p></section>` : "";
  return `<header class="page-head"><div><p class="eyebrow">Teacher Tools · ${esc(t[0])}</p><h1>${esc(t[2])}</h1><p>${esc(t[3])}</p></div><div class="actions"><a class="btn ghost" href="#/tools">All tools</a></div></header>
  ${tarlNote}<form class="card form" id="tool-${param}">${forms[param] || ""}<p class="note" id="toolErr" role="alert"></p><div class="actions"><button class="btn primary" name="engine" value="local">Create</button>${aiBtn}</div></form>${out}${sbaGuide}`;
}

async function runTool(id, fd, useAI) {
  const d = Object.fromEntries(fd.entries()), st = S.get();
  const obj = findObj(d.objectiveId);
  let text = "", html = "", ai = false;
  if (id === "exit") {
    text = `Exit ticket${obj ? " — " + obj.text : ""}\n\n` + T.exitTicket(obj?.text, d.style).map((q, i) => `${i + 1}. ${q}\n   ______________________________`).join("\n\n");
  }
  if (id === "questions") {
    if (useAI) { ai = true; text = await callAI(S.getAI(), "You write reading-comprehension questions for Caribbean classrooms. Mix literal, inferential, vocabulary and evaluative questions; include an answer key. Plain text.", `Write ${d.n} questions with answers for this text:\n${d.text}`, { maxTokens: 1500 }); }
    else text = T.questionsFromText(d.text, Number(d.n)).map((q, i) => `${i + 1}. [${q.type}] ${q.q}\n   Answer: ${q.answer}`).join("\n\n");
  }
  if (id === "vocab") {
    const terms = T.keyTerms(d.text, Number(d.n));
    if (useAI) { ai = true; text = await callAI(S.getAI(), "You build vocabulary lists for Caribbean learners: child-friendly definition, an example sentence set in the Caribbean, word parts, and where useful a note comparing Jamaican Creole and Standard English usage. Plain text.", `Words: ${terms.join(", ")}\nFrom this text:\n${d.text.slice(0, 3000)}`, { maxTokens: 1800 }); }
    else text = terms.map((w, i) => `${i + 1}. ${w}\n   Meaning (in our words): ______________\n   In the text: "${(T.sentences(d.text).find(s => s.toLowerCase().includes(w)) || "").slice(0, 160)}"\n   Word parts: ${T.wordParts(w) || "—"}\n   My sentence about home or my community: ______________\n   Creole–English bridge: How would we say this at home? How is it said in Standard English?`).join("\n\n");
  }
  if (id === "leveller") {
    const r = T.readability(d.text); if (!r) throw new Error("Paste a few sentences of text.");
    html = readabilityCard(r, "Original text");
    if (useAI) {
      ai = true;
      text = await callAI(S.getAI(), "You rewrite texts for Caribbean learners at a target reading level. Keep all key facts and the meaning; use shorter sentences and common words; keep Caribbean names and places. Return only the rewritten text.", `Target: ${d.target}.\nText:\n${d.text}`, { maxTokens: 1800 });
      const r2 = T.readability(text); if (r2) html += readabilityCard(r2, "Rewritten text") + (r2.band === d.target ? `<p class="verdict">The rewrite measures at the target band.</p>` : `<p class="verdict">The rewrite measures at ${esc(r2.band)}, not ${esc(d.target)}. Edit it further or try again.</p>`);
    } else {
      text = "How to bring this text to " + d.target + ":\n" + [r.longSentences.length ? `• Split these ${r.longSentences.length} long sentence(s):\n` + r.longSentences.map(s => "   – " + s).join("\n") : "• Sentence length is fine.", r.hardWords.length ? "• Replace or pre-teach these harder words: " + r.hardWords.join(", ") : "• No long words flagged.", "• Keep one idea per sentence; put key words in bold; add a picture or diagram where possible."].join("\n");
    }
  }
  if (id === "rubric") {
    const rb = T.buildRubric(d.criteria.split("\n").map(x => x.trim()), T.LEVEL_SETS[d.levels] || Object.values(T.LEVEL_SETS)[0]);
    html = `<div class="table-wrap"><table><thead><tr><th scope="col">Criterion</th>${rb[0].levels.map(l => `<th scope="col">${esc(l.level)}</th>`).join("")}</tr></thead><tbody>${rb.map(r => `<tr><th scope="row">${esc(r.criterion)}</th>${r.levels.map(l => `<td>${esc(l.descriptor)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    text = (d.title ? d.title + "\n\n" : "") + rb.map(r => r.criterion + "\n" + r.levels.map(l => `  ${l.level}: ${l.descriptor}`).join("\n")).join("\n\n");
  }
  if (id === "tarl") {
    const g = T.tarlGroups(T.parseTarl(d.rows, d.domain), d.domain);
    html = `<div class="tiers">${g.map(x => `<article class="card tier"><h3>${esc(x.level)}</h3><p><strong>${x.learners.length}</strong> learner(s): ${esc(x.learners.join(", ") || "—")}</p><ul>${x.activities.map(a => `<li>${esc(a)}</li>`).join("")}</ul></article>`).join("")}</div><p class="src">Re-check every 2–4 weeks and move children up as soon as they are ready.</p>`;
    text = g.map(x => `${x.level} (${x.learners.length}): ${x.learners.join(", ") || "—"}\n` + x.activities.map(a => "  • " + a).join("\n")).join("\n\n");
  }
  if (id === "comments") {
    text = d.rows.split(/\r?\n/).filter(l => l.trim()).map(l => { const [name, area, level, ...rest] = l.split(",").map(x => x.trim()); return `${name}: ${T.reportComment({ name, area, level: Number(level) || 0, effort: rest.join(", "), tone: d.tone })}`; }).join("\n\n");
  }
  if (id === "family") {
    text = T.familyLetter({ teacher: d.teacher, school: d.school, topic: d.topic || obj?.strand || "", objective: obj?.text || "", activities: (d.acts || "").split("\n").map(x => x.trim()).filter(Boolean), language: d.language });
    const r = T.readability(text); if (r) html = readabilityCard(r, "Letter readability");
  }
  if (id === "cbet") text = T.assessorChecklist({ ...d, elements: T.parseUnit(d.elements), methods: fd.getAll("methods") });
  if (id === "continuity") {
    const l = st.lessons.find(x => x.id === d.lessonId); if (!l) throw new Error("Choose a saved lesson first (plan one in Plan & Teach).");
    const days = Math.max(1, Math.min(10, Number(d.days) || 5)), obj = l.objective?.text || l.title;
    const qs = T.exitTicket(obj, "3-2-1");
    const acts = ["Read your notes or the page below aloud to someone at home.", "Do the practice task; show every step.", "Find an example of today's learning at home or in your community and draw it.", "Teach what you learned to a family member, then write what they asked you.", "Answer the review questions without looking, then check."];
    text = [`TAKE-HOME LEARNING PACK — ${l.title}`, `${d.school || ""}  ·  Teacher: ${d.teacher || ""}`, "", `What we are learning: ${obj}`, "",
      "WHAT TO KNOW", (l.sections.outcomes?.text || "").split("\n")[0], "", "KEY QUESTIONS", l.sections.questions?.text || "", "",
      ...Array.from({ length: days }, (_, i) => [`DAY ${i + 1} (about 30–45 minutes)`, "• " + acts[i % acts.length], i === days - 1 ? qs.map((q, k) => `  ${k + 1}. ${q}\n     ______________________________`).join("\n") : "  ______________________________\n  ______________________________", ""].join("\n")),
      "WATCH OUT FOR THESE MISTAKES", (l.sections.misconceptions?.text || "").split("\n\n").slice(0, 2).map(x => x.split("\n")[0]).join("\n"), "",
      "FOR FAMILIES", T.familyLetter({ teacher: d.teacher, school: d.school, topic: l.input?.topic || l.title, objective: obj }), "",
      "Keep this pack and bring it back when school reopens. Safety first: only do schoolwork when you and your family are safe."].join("\n");
  }
  if (id === "portfolio") text = T.portfolioLog({ candidate: d.candidate, unit: d.unit, rows: Number(d.rows) || 10 });
  if (id === "simulation") text = T.workplaceSimulation({ ...d, minutes: Number(d.minutes) || 60 });
  if (id === "rpl") text = (d.unit ? d.unit + "\n" : "") + T.rplSelfCheck(T.parseUnit(d.elements));
  if (id === "sba") {
    text = T.aiDisclosure({ ...d, uses: fd.getAll("uses") }) + "\n\n— DRAFTS AND PROCESS LOG —\nDate | What I worked on | Sources / AI used | Teacher initials\n" + Array(6).fill("_____ | ______________________ | ______________ | ____").join("\n");
  }
  toolOut = { id, text, html, ai };
}

function readabilityCard(r, label) {
  return `<div class="read-card"><h3>${esc(label)}</h3><p><strong>${esc(r.band)}</strong> · Flesch–Kincaid grade ${r.grade} · reading ease ${r.ease} · ${r.words} words · ${r.wordsPerSentence} words per sentence</p>${r.hardWords.length ? `<p class="src">Harder words: ${esc(r.hardWords.slice(0, 20).join(", "))}</p>` : ""}</div>`;
}

/* ----- Evidence Hub ----- */
let evFilter = { q: "", cat: "", level: "" };
function srcList(sources = []) {
  return `<ul class="sources">${sources.map(x => `<li>${esc([x.author, x.year && "(" + x.year + ")"].filter(Boolean).join(" "))} ${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a>` : esc(x.title)}</li>`).join("")}</ul>`;
}
function evidence(param) {
  if (param) {
    const st = STRATEGIES.find(x => x.id === param); if (!st) return notFound();
    return `<header class="page-head"><div><p class="eyebrow">Evidence Hub · ${esc(st.category)}</p><h1>${esc(st.name)}</h1><p class="lede-sm">${esc(st.summary)}</p>
    <div class="obj-meta">${(st.levels || []).map(l => `<span>${esc(l)}</span>`).join("")}</div></div>
    <div class="actions"><a class="btn ghost" href="#/evidence">All strategies</a></div></header>
    <div class="two"><section class="card"><h2>How to do it</h2><ol>${(st.steps || []).map(x => `<li>${esc(x)}</li>`).join("")}</ol></section>
    <section class="card"><h2>With few resources or a large class</h2><p>${esc(st.lowResource || "")}</p><h2>In a Caribbean classroom</h2><p>${esc(st.caribbeanExample || "")}</p></section></div>
    <section class="card evidence-box"><h2>What the evidence says</h2><p>${esc(st.evidence || "")}</p><h3>Sources</h3>${srcList(st.sources)}</section>`;
  }
  const q = evFilter.q.toLowerCase();
  const cats = [...new Set(STRATEGIES.map(s => s.category))].sort();
  const list = STRATEGIES.filter(s => (!evFilter.cat || s.category === evFilter.cat) && (!evFilter.level || (s.levels || []).includes(evFilter.level)) &&
    (!q || [s.name, s.summary, (s.bestFor || []).join(" "), s.category].join(" ").toLowerCase().includes(q)));
  return `<header class="page-head"><div><p class="eyebrow">Evidence Hub · ${STRATEGIES.length} research-based strategies · checked ${esc(accStrat)}</p><h1>Evidence Hub</h1>
  <p>Teaching strategies with step-by-step classroom moves, low-resource versions, Caribbean examples and the evidence behind them. The lesson planner draws on these automatically.</p></div></header>
  <form class="filters" id="evFilters" role="search">
    <label>Category<select name="cat"><option value="">All</option>${cats.map(c => opt(c, evFilter.cat)).join("")}</select></label>
    <label>Level<select name="level"><option value="">All</option>${E.LEVELS.map(l => opt(l, evFilter.level)).join("")}</select></label>
    <label class="grow">Search<input name="q" type="search" value="${esc(evFilter.q)}" placeholder="feedback, fractions, vocabulary…"></label></form>
  <p class="count">${list.length} strateg${list.length === 1 ? "y" : "ies"}</p>
  <div class="ev-grid">${list.map(s => `<a class="card ev" href="#/evidence/${esc(s.id)}"><span class="pill">${esc(s.category)}</span><h2>${esc(s.name)}</h2><p>${esc(s.summary)}</p><span class="src">${esc(E.cite(s.sources))}</span></a>`).join("") || `<p class="empty">No strategies match.</p>`}</div>`;
}

/* ----- Curriculum Atlas ----- */
function atlas(param) {
  const js = ATLAS.jurisdictions || [];
  if (!js.length) return `<section class="card"><h1>Curriculum Atlas</h1><p>The atlas has not been loaded.</p></section>`;
  const cur = js.find(j => j.id === param) || js.find(j => j.id === "JM") || js[0];
  const data = EDUDATA.filter(d => d.jurisdiction === cur.id || (cur.id === "CXC" && /regional|caribbean|cxc/i.test(d.jurisdiction)));
  const item = x => `<li><strong>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name || x.what)}</a>` : esc(x.name || x.what)}</strong>${x.grade ? ` · ${esc(x.grade)}` : ""}${x.levels ? ` · ${esc(x.levels)}` : ""}${x.year ? ` · ${esc(x.year)}` : ""}<br>${esc(x.what && x.name ? x.what : x.notes || x.subjects || "")}${x.notes && x.subjects ? `<br><span class="src">Subjects: ${esc(x.subjects)}</span>` : ""}${x.source ? `<br><span class="src">Source: ${esc(x.source)}</span>` : ""}</li>`;
  return `<header class="page-head"><div><p class="eyebrow">Curriculum Atlas · researched ${esc(ATLAS.accessed || "")}</p><h1>${esc(cur.name)}</h1>
  <p>Official frameworks, national assessments and recent reforms, with links to the source documents. Use these to find and verify the objectives you add to <a href="#/curriculum">My Objectives</a>.</p></div></header>
  <nav class="atlas-tabs" aria-label="Jurisdictions">${js.map(j => `<a href="#/atlas/${esc(j.id)}" ${j.id === cur.id ? 'aria-current="page"' : ""}>${esc(j.name)}</a>`).join("")}</nav>
  <div class="two"><section class="card"><h2>School system</h2><p>${esc(cur.structure || "")}</p>${cur.ministry?.name ? `<p>Ministry: ${cur.ministry.url ? `<a href="${esc(cur.ministry.url)}" target="_blank" rel="noopener noreferrer">${esc(cur.ministry.name)}</a>` : esc(cur.ministry.name)}</p>` : ""}${cur.languages ? `<h3>Language</h3><p>${esc(cur.languages)}</p>` : ""}</section>
  <section class="card principle"><h2>Using LearningOS here</h2><ul>${(cur.teacherTips || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul></section></div>
  ${cur.frameworks?.length ? `<section class="card"><h2>Curriculum frameworks</h2><ul class="atlas-list">${cur.frameworks.map(item).join("")}</ul></section>` : ""}
  ${cur.assessments?.length ? `<section class="card"><h2>National and regional assessments</h2><ul class="atlas-list">${cur.assessments.map(item).join("")}</ul></section>` : ""}
  ${cur.reforms?.length ? `<section class="card"><h2>Recent reforms and policy</h2><ul class="atlas-list">${cur.reforms.map(item).join("")}</ul></section>` : ""}
  ${data.length ? `<section class="card"><h2>Education data snapshot</h2><div class="table-wrap"><table><thead><tr><th scope="col">Indicator</th><th scope="col">Value</th><th scope="col">Year</th><th scope="col">Source</th></tr></thead><tbody>${data.map(d => `<tr><th scope="row">${esc(d.indicator)}</th><td>${esc(d.value)}</td><td>${esc(d.year)}</td><td>${d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">${esc(d.source)}</a>` : esc(d.source)}${d.caveat ? `<br><span class="src">${esc(d.caveat)}</span>` : ""}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  ${cur.id === "CXC" || !ATLAS.regional?.length ? "" : `<section class="card"><h2>Regional examinations (CXC)</h2><ul class="atlas-list">${ATLAS.regional.map(item).join("")}</ul></section>`}`;
}

function notFound() { return `<section class="card"><h1>Not found</h1><p>That item does not exist on this device. <a href="#/home">Go home</a>.</p></section>`; }

/* ---------- Router ---------- */
const ROUTES = { review: LV.reviewView, mock: LV.mockView, learn: LV.learnView, unit: LV.unitView, diagnostic: LV.diagnosticView, term: LV.termView, family: LV.familyView, support: supportView, admin: adminView, account: accountView, privacy: privacyView, lessons: lessonsView, "ai-news": aiNewsView, institutions: institutionsView, search: searchView, home, news: newsView, opportunities: oppsView, status: about, about: aboutView, levels, tvet: tvetView, exams: examsView, atlas, evidence, tools: toolsView, curriculum, plan, differentiate, assess, analyse, intervene, coach: coachView, judgement, library, settings };

function route() {
  openStage = "";
  const [path, qs] = (location.hash.slice(2) || "home").split("?");
  const [name, param] = path.split("/");
  const fn = ROUTES[name] || home;
  renderChrome(ROUTES[name] ? name : "home");
  const locked = C.enabled() && !C.signedIn() && MEMBERS_ONLY.has(name);
  view().innerHTML = locked ? gateView(name) : fn(param ? decodeURIComponent(param) : "", new URLSearchParams(qs || ""));
  C.visit(name || "home"); accountChip();
  fixLinks();
  const vids = !param ? videosFor(ROUTES[name] ? name : "home") : "";
  if (vids) { const head = view().querySelector(".page-head, .hero"); head ? head.insertAdjacentHTML("afterend", vids) : view().insertAdjacentHTML("afterbegin", vids); }
  document.title = (($("h1", view())?.textContent || "Home").trim()) + " · Caribbean LearningOS";
  if (route.moved) { view().focus({ preventScroll: true }); window.scrollTo(0, 0); }
  route.moved = true;
  $("#menu")?.setAttribute("aria-expanded", "false"); document.body.classList.remove("nav-open");
}

function applyPrefs() {
  const p = S.get().prefs, r = document.documentElement;
  r.dataset.size = p.size || ""; r.dataset.theme = p.theme || "";
  r.classList.toggle("hc", !!p.contrast); r.classList.toggle("calm", !!p.motion); r.classList.toggle("spaced", !!p.spacing);
}

/* ---------- Exports ---------- */
function lessonBlocks(l) {
  const o = l.objective;
  return [
    { h: 1, text: l.title },
    { p: `${l.input.grade || ""} · ${l.input.subject || ""} · ${l.input.duration} minutes · class of ${l.input.classSize}`, italic: true },
    { h: 2, text: "Curriculum requirement" },
    { p: (o?.code ? o.code + " " : "") + (o?.text || "No objective linked") },
    { p: `Status: ${o?.status === "verified" ? "verified against " + (o.source || "source") + (o.page ? ", p. " + o.page : "") : "UNVERIFIED — check against the official curriculum before use"}`, italic: true },
    ...E.LESSON_SECTIONS.flatMap(([k, label]) => [{ h: 2, text: label }, { p: l.sections[k]?.text || "" }]),
    { p: "Prepared with Caribbean LearningOS. Generated text is a draft for the teacher's professional judgement.", italic: true }
  ];
}
function lessonMarkdown(l) {
  return lessonBlocks(l).map(b => b.h ? "#".repeat(b.h) + " " + b.text : b.italic ? "_" + b.p + "_" : b.p).join("\n\n");
}
function assessBlocks(a, key) {
  const blocks = [{ h: 1, text: a.title + (key ? " — mark scheme" : "") }, { p: `Objective: ${a.objective?.text || ""}`, italic: true }, { p: "Name: ____________________    Date: ____________" }];
  a.items.forEach((it, i) => {
    blocks.push({ h: 3, text: `${i + 1}. (${it.marks} mark${it.marks == 1 ? "" : "s"})` }, { p: it.stem });
    (it.options || []).forEach((o, j) => blocks.push({ p: `${String.fromCharCode(65 + j)}. ${o}` }));
    if (key) blocks.push({ p: "Answer: " + it.answer, bold: true });
    else if (!it.options) blocks.push({ p: "\n\n" });
  });
  if (key) { blocks.push({ h: 2, text: "Rubric" }); a.rubric.forEach(r => blocks.push({ bullet: r.level + ": " + r.descriptor })); }
  return blocks;
}

/* ---------- Events ---------- */
document.addEventListener("submit", async e => {
  const f = e.target; if (!f.id) return;
  e.preventDefault();
  const fd = new FormData(f), st = S.get(), data = Object.fromEntries(fd.entries());

  if (f.id === "siteSearch") { const v = (data.q || "").trim(); if (v) location.hash = "#/search?q=" + encodeURIComponent(v); return; }
  if (["curFilters", "evFilters", "libFilters", "tvetFilters", "exFilters", "oppFilters", "instFilters"].includes(f.id)) return;
  if (f.id.startsWith("tool-")) {
    const id = f.id.slice(5), useAI = e.submitter?.value === "ai";
    if (useAI) busy(true, "Working with your AI…");
    try { await runTool(id, fd, useAI); route(); $("#toolOut")?.scrollIntoView({ behavior: "smooth" }); say("Done. Review and edit before use."); }
    catch (err) { const el = $("#toolErr"); if (el) el.textContent = err.message; }
    busy(false); return;
  }
  if (f.id === "objForm") {
    if (data.status === "verified" && (!data.source.trim() || !data.page.trim() || !data.reviewer.trim())) {
      $("#objErr").textContent = "To mark this verified, record the source document, page and who checked it."; return;
    }
    const prev = st.objectives.find(o => o.id === f.dataset.id);
    const o = { ...(prev || {}), ...data, id: f.dataset.id || E.uid("obj"), starter: false, text: data.text.trim(), updated: new Date().toISOString() };
    if (prev && prev.text !== o.text) o.history = [...(prev.history || []), { at: new Date().toISOString(), text: prev.text }];
    S.upsert("objectives", o); say("Objective saved."); location.hash = "#/curriculum"; return;
  }
  if (f.id === "importForm") {
    let text = data.csv || "";
    const file = fd.get("file"); if (file && file.size) text = await file.text();
    const rows = text.trim().split(/\r?\n/).map(parseCSVLine).filter(r => r.length >= 7 && r[6]);
    if (/^jurisdiction$/i.test(rows[0]?.[0] || "")) rows.shift();
    rows.forEach(r => S.get().objectives.unshift({ id: E.uid("obj"), jurisdiction: r[0], level: r[1], grade: r[2], subject: r[3], strand: r[4], code: r[5], text: r[6], source: r[7] || "", page: r[8] || "", version: r[9] || "", status: "unverified" }));
    S.save(); say(`${rows.length} objective(s) imported as unverified.`); location.hash = "#/curriculum"; return;
  }
  if (f.id === "lessonForm") {
    const o = findObj(data.objectiveId);
    if (!o) { $("#lessonErr").textContent = "Choose a curriculum objective."; return; }
    const input = { ...data, jurisdictionName: jName(o.jurisdiction), level: o.level };
    let l = E.generateLesson(input, o);
    if (e.submitter?.value === "ai") {
      busy(true, "Drafting with AI…");
      try {
        const keys = E.LESSON_SECTIONS.map(s => s[0]);
        const pr = lessonPrompt(input, o, keys);
        const out = validateSections(await callAI(S.getAI(), pr.system, pr.user, { json: true }), keys);
        Object.entries(out).forEach(([k, t]) => { l.sections[k] = { text: t, prov: "ai", seed: 0 }; });
        l.engine = "ai";
        say(`AI drafted ${Object.keys(out).length} of ${keys.length} sections; the rest are template drafts.`);
      } catch (err) { say("AI unavailable (" + err.message + "). Template draft created instead."); }
      busy(false);
    }
    l = E.snapshot(l, "First draft");
    S.upsert("lessons", l); location.hash = "#/plan/" + l.id; return;
  }
  if (f.id === "diffForm") { location.hash = "#/differentiate/" + data.objectiveId; return; }
  if (f.id === "assessForm") {
    const o = findObj(data.objectiveId);
    const types = fd.getAll("types");
    if (!o || !types.length) { $("#assessErr").textContent = "Choose an objective and at least one question type."; return; }
    const a = E.generateAssessment(o, types, { title: data.title, kind: data.kind });
    a.assist = Number(data.assist);
    if (e.submitter?.value === "ai") {
      busy(true, "Drafting items with AI…");
      try {
        const pr = assessmentPrompt(o, types, o.level);
        const out = await callAI(S.getAI(), pr.system, pr.user, { json: true });
        (out.items || []).slice(0, types.length).forEach((it, i) => {
          if (typeof it.stem !== "string") return;
          a.items[i] = { ...a.items[i], stem: it.stem, options: Array.isArray(it.options) && it.options.length ? it.options.map(String) : a.items[i].options, answer: String(it.answer || ""), marks: Number(it.marks) || a.items[i].marks, hint: String(it.hint || ""), worked: String(it.worked || ""), prov: "ai" };
        });
        a.engine = "ai"; say("AI drafted the items. Check every one before use.");
      } catch (err) { say("AI unavailable (" + err.message + "). Item frames created instead."); }
      busy(false);
    }
    S.upsert("assessments", a); location.hash = "#/assess/" + a.id; return;
  }
  if (f.id === "itemsForm") {
    const a = st.assessments.find(x => x.id === f.dataset.id);
    a.assist = Number(data.assist);
    a.items.forEach((it, i) => {
      it.stem = data["stem-" + i]; it.answer = data["answer-" + i]; it.marks = Number(data["marks-" + i]) || 0;
      it.hint = data["hint-" + i]; it.worked = data["worked-" + i];
      if (it.options) it.options = data["options-" + i].split("\n").map(s => s.trim()).filter(Boolean);
    });
    a.rubric.forEach((r, i) => { r.descriptor = data["rub-" + i]; });
    S.upsert("assessments", a); say("Assessment saved."); return;
  }
  if (f.id === "scoreForm") {
    const a = st.assessments.find(x => x.id === f.dataset.id);
    try {
      const parsed = E.parseScoresCSV(data.csv, { keys: a.items.map(it => it.options ? String(it.answer || "").trim().toUpperCase().slice(0, 1) : "") });
      if (parsed.items.length !== a.items.length) throw new Error(`This assessment has ${a.items.length} items but the data has ${parsed.items.length} columns.`);
      const objOf = a.items.map(it => it.objectiveText || "(no objective linked)");
      const result = E.itemAnalysis(parsed.scores, parsed.maxes, objOf);
      st.analyses[a.id] = { csv: data.csv, threshold: Number(data.threshold), result, distractors: E.distractorAnalysis(parsed.choices, a.items), at: new Date().toISOString() };
      S.save(); route(); say("Analysis complete.");
    } catch (err) { $("#scoreErr").textContent = err.message; }
    return;
  }
  if (f.id === "judgeForm") {
    const s = E.SCENARIOS.find(x => x.id === f.dataset.sc);
    const answers = {}, scores = {};
    E.JUDGEMENT_STEPS.slice(1).forEach(([k]) => { answers[k] = data[k] || ""; });
    E.JUDGEMENT_RUBRIC.forEach((_, i) => { scores["r" + i] = data["r" + i]; });
    const j = { id: f.dataset.saved || E.uid("jl"), scenario: s.id, title: s.title, answers, scores, at: new Date().toISOString() };
    S.upsert("judgements", j); f.dataset.saved = j.id; say("Reasoning saved."); return;
  }
  if (f.id === "libForm") {
    S.upsert("library", { id: E.uid("lib"), ...data, at: new Date().toISOString() }); say("Added to the library."); route(); return;
  }
  if (f.id === "profileForm") { S.update(s => { s.profile = data; }); say("Profile saved."); return; }
  if (f.id === "prefsForm") {
    S.update(s => { s.prefs = { size: data.size, theme: data.theme, contrast: !!data.contrast, motion: !!data.motion, spacing: !!data.spacing }; });
    applyPrefs(); say("Display settings applied."); return;
  }
  if (f.id === "aiForm") {
    if (!data.provider) { S.setAI(null); say("AI disconnected."); route(); return; }
    if (!data.key) { $("#aiMsg").textContent = "Enter your API key."; return; }
    const cfg = { provider: data.provider, model: data.model.trim(), key: data.key.trim() };
    $("#aiMsg").textContent = "Testing the connection…";
    try {
      await callAI(cfg, "Reply with the single word OK.", "Connection test.", { maxTokens: 10 });
      S.setAI(cfg, !!data.remember); $("#aiMsg").textContent = "Connected. AI drafting is now available."; renderChrome("settings");
    } catch (err) { $("#aiMsg").textContent = "Could not connect: " + err.message; }
    return;
  }
  if (f.id === "coachChat") {
    const a = st.assessments.find(x => x.id === coach.a), it = a.items[coach.i], lvl = a.assist ?? 2;
    const msg = data.msg.trim(); if (!msg) return;
    coach.chat.push({ who: "me", text: msg });
    try {
      busy(true, "Coach is thinking…");
      const reply = await callAI(S.getAI(), tutorSystem(lvl, E.ASSIST_LEVELS[lvl].allows, it.objectiveText),
        `Question: ${it.stem}\nLearner's working so far: ${$("#coachAns")?.value || "(none)"}\nLearner asks: ${msg}`, { maxTokens: 300 });
      coach.chat.push({ who: "coach", text: reply });
    } catch (err) { coach.chat.push({ who: "coach", text: "The AI coach is not available right now. Try the help buttons." }); }
    busy(false); route(); return;
  }
});

function parseCSVLine(line) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(cur.trim()); cur = ""; } else cur += c;
  }
  out.push(cur.trim()); return out;
}

function busy(on, msg) { const b = $("#busy"); b.hidden = !on; if (on) b.querySelector("span").textContent = msg; }

document.addEventListener("change", e => {
  const f = e.target.form;
  if (f?.id === "curFilters") { curFilter = Object.fromEntries(new FormData(f).entries()); route(); }
  if (f?.id === "evFilters" && e.target.name !== "q") { evFilter = { ...evFilter, ...Object.fromEntries(new FormData(f).entries()) }; route(); }
  if (f?.id === "instFilters" && e.target.name !== "q") { const d = Object.fromEntries(new FormData(f).entries()); instFilter = { ...instFilter, country: d.country || "", ranked: d.ranked ? "1" : "" }; route(); }
  if (f?.id === "tvetFilters" && e.target.name !== "q") { tvetFilter = { ...tvetFilter, ...Object.fromEntries(new FormData(f).entries()) }; route(); }
  if (f?.id === "exFilters" && e.target.name !== "q") { exFilter = { ...exFilter, ...Object.fromEntries(new FormData(f).entries()) }; route(); }
  if (f?.id === "libFilters" && e.target.name !== "q") { libFilter = { ...libFilter, ...Object.fromEntries(new FormData(f).entries()) }; route(); }
  if (e.target.id === "restoreFile" && e.target.files[0]) {
    e.target.files[0].text().then(t => { try { S.importAll(t); applyPrefs(); say("Backup restored."); route(); } catch (err) { say("Could not restore: " + err.message); } });
  }
});

let searchT;
document.addEventListener("input", e => {
  const t = e.target;
  if (t.form?.id === "curFilters" && t.name === "q") { clearTimeout(searchT); searchT = setTimeout(() => { curFilter.q = t.value; route(); const i = $("#curFilters input[name=q]"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 350); }
  if (["evFilters", "libFilters", "tvetFilters", "exFilters", "oppFilters", "instFilters"].includes(t.form?.id) && t.name === "q") {
    clearTimeout(searchT); const fid = t.form.id;
    searchT = setTimeout(() => { ({ evFilters: evFilter, libFilters: libFilter, tvetFilters: tvetFilter, exFilters: exFilter, oppFilters: oppFilter, instFilters: instFilter })[fid].q = t.value; route(); const i = $("#" + fid + " input[name=q]"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 350);
  }
  if (t.dataset.sec) { // autosave lesson sections
    const l = S.get().lessons.find(x => x.id === t.dataset.id);
    if (l) { l.sections[t.dataset.sec].text = t.value; l.updated = new Date().toISOString(); S.save(); }
  }
  if (t.id === "lessonTitle") { const l = S.get().lessons.find(x => location.hash.includes(x.id)); if (l) { l.title = t.textContent.trim(); S.save(); } }
});

document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id, st = S.get();
  const find = (list) => st[list].find(x => x.id === id);
  switch (act) {
    case "print": window.print(); break;
    case "playVideo": { const box = b.closest(".video-box"); box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt)}?autoplay=1&rel=0" title="Video guide" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; break; }
    case "copyObj": { const o = findObj(id); const c = { ...o, id: E.uid("obj"), pack: false, status: "unverified" }; S.upsert("objectives", c); say("Copied. Check the wording against the printed document, then mark it verified."); location.hash = "#/curriculum/edit-" + c.id; break; }
    case "oppCat": oppFilter.cat = b.dataset.cat; route(); break;
    case "pickSubject": curFilter = { ...curFilter, j: b.dataset.j, subject: b.dataset.s, grade: "", q: b.dataset.s }; curShow = 40; if (location.hash.startsWith("#/curriculum")) route(); else location.hash = "#/curriculum"; break;
    case "curMore": curShow += 60; route(); break;
    case "toolCopy": navigator.clipboard?.writeText($("#toolText").value).then(() => say("Copied."), () => say("Select the text and copy it.")); break;
    case "toolDocx": { const v = $("#toolText").value; download(slug(b.dataset.name) + ".docx", buildDocx([{ h: 1, text: b.dataset.name }, ...v.split(/\n{2,}/).map(p => ({ p }))])); break; }
    case "delObj": if (confirm("Delete this objective? Lessons that used it keep their own copy.")) { S.remove("objectives", id); route(); say("Objective deleted."); } break;
    case "delLesson": if (confirm("Delete this lesson plan and all its versions?")) { S.remove("lessons", id); route(); say("Lesson deleted."); } break;
    case "delAssess": if (confirm("Delete this assessment and its results?")) { S.remove("assessments", id); delete st.analyses[id]; S.save(); route(); } break;
    case "delLib": S.remove("library", id); route(); break;
    case "regen": { const l = E.regenerate(find("lessons"), b.dataset.sec); S.upsert("lessons", l); route(); $("#ta-" + b.dataset.sec)?.focus(); say("Section regenerated. Other sections were not changed."); break; }
    case "regenAI": {
      const l = find("lessons"), k = b.dataset.sec, label = E.LESSON_SECTIONS.find(s => s[0] === k)[1];
      busy(true, "Rewriting " + label + "…");
      try { const pr = sectionPrompt(l.input, l.objective, k, label, l.sections[k].text); const t = await callAI(S.getAI(), pr.system, pr.user, { maxTokens: 900 }); l.sections[k] = { text: t, prov: "ai", seed: l.sections[k].seed }; S.upsert("lessons", l); route(); say(label + " rewritten by AI. Review it."); }
      catch (err) { say("AI unavailable: " + err.message); }
      busy(false); break;
    }
    case "snapLesson": { const note = prompt("Note for this version (optional):", "Saved") ?? "Saved"; S.upsert("lessons", E.snapshot(find("lessons"), note)); route(); say("Version saved."); break; }
    case "restore": if (confirm("Restore this version? Your current text is kept as a version first.")) { let l = E.snapshot(find("lessons"), "Before restore"); l = E.restore(l, Number(b.dataset.i) + 1); S.upsert("lessons", l); route(); say("Version restored."); } break;
    case "docxLesson": { const l = find("lessons"); download(slug(l.title) + ".docx", buildDocx(lessonBlocks(l))); break; }
    case "mdLesson": { const l = find("lessons"); download(slug(l.title) + ".md", new Blob([lessonMarkdown(l)], { type: "text/markdown" })); break; }
    case "docxAssess": { const a = find("assessments"); download(slug(a.title) + ".docx", buildDocx(assessBlocks(a, false))); break; }
    case "docxAssessKey": { const a = find("assessments"); download(slug(a.title) + "-mark-scheme.docx", buildDocx(assessBlocks(a, true))); break; }
    case "docxDiff": {
      const o = findObj(id);
      const cards = [...document.querySelectorAll(".tier")];
      const blocks = [{ h: 1, text: "Differentiated activities" }, { p: o.text, italic: true }];
      cards.forEach(c => blocks.push({ h: 2, text: c.querySelector("h2").textContent }, { p: c.querySelector(".editable").textContent }, { p: c.querySelector(".udl").textContent, italic: true }));
      download("differentiated-activities.docx", buildDocx(blocks)); break;
    }
    case "docxJudge": {
      const f = $("#judgeForm"), s = E.SCENARIOS.find(x => x.id === f.dataset.sc), fd = new FormData(f);
      const blocks = [{ h: 1, text: "JudgementLab: " + s.title }, { p: s.text, italic: true }];
      E.JUDGEMENT_STEPS.slice(1).forEach(([k, label]) => blocks.push({ h: 3, text: label }, { p: fd.get(k) || "" }));
      blocks.push({ h: 2, text: "Rubric" }); E.JUDGEMENT_RUBRIC.forEach(([c], i) => blocks.push({ bullet: `${c}: ${fd.get("r" + i) || "not scored"}` }));
      download(slug(s.title) + ".docx", buildDocx(blocks)); break;
    }
    case "mkInt": {
      const an = st.analyses[id], gap = E.findGaps(an.result, (an.threshold || 60) / 100)[Number(b.dataset.i)];
      const iv = E.recommendIntervention(gap); S.upsert("interventions", iv); say("Intervention drafted. It needs your approval."); location.hash = "#/intervene"; break;
    }
    case "ivApprove": case "ivReject": case "ivSession": case "ivSave": case "ivDel": {
      const iv = find("interventions"), card = b.closest(".iv");
      const val = k => card.querySelector(`[data-iv="${k}"]`)?.value;
      if (act === "ivDel") { if (confirm("Delete this intervention record?")) { S.remove("interventions", id); route(); } break; }
      iv.recommendation = val("recommendation"); iv.group = (val("groupText") || "").split(",").map(s => s.trim()).filter(Boolean);
      if (act === "ivApprove") { iv.status = "approved"; iv.approvedAt = new Date().toISOString(); say("Approved. Log sessions as you run them."); }
      if (act === "ivReject") { iv.status = "rejected"; say("Rejected. The record is kept for your reflection."); }
      if (act === "ivSession") { const note = val("sNote"); if (!note) { say("Write an observation first."); break; } iv.sessions.push({ date: val("sDate") || new Date().toISOString().slice(0, 10), note }); say("Session logged."); }
      if (act === "ivSave") { iv.baseline = Number(val("baseline")); const r = val("reassessment"); iv.reassessment = r === "" ? null : Number(r); say("Progress saved."); }
      S.upsert("interventions", iv); route(); break;
    }
    case "coachAsk": {
      const a = st.assessments.find(x => x.id === coach.a), r = E.coachResponse(a.assist ?? 2, b.dataset.req, a.items[coach.i]);
      coach.chat.push({ who: "coach", text: r.text }); const ans = $("#coachAns")?.value; route(); if (ans) $("#coachAns").value = ans; break;
    }
    case "coachNext": coach.i++; coach.chat = []; route(); break;
    case "coachPrev": coach.i--; coach.chat = []; route(); break;
    case "coachReflect": coach.chat.push({ who: "coach", text: "Reflection: What did you find easy? What was hard? What will you try differently next time? Write your answers in your journal or tell your teacher." }); route(); break;
    case "aiOff": S.setAI(null); say("AI disconnected. The template engine is still available."); route(); break;
    case "backup": download("learningos-backup-" + new Date().toISOString().slice(0, 10) + ".json", new Blob([S.exportAll()], { type: "application/json" })); break;
    case "erase": if (confirm("Erase all LearningOS data on this device? This cannot be undone. Download a backup first if you need one.")) { S.eraseAll(); applyPrefs(); route(); say("All data erased."); } break;
  }
});

document.addEventListener("click", e => {
  const sb = e.target.closest(".stage-btn");
  if (sb) { openStage = openStage === sb.dataset.stage ? "" : sb.dataset.stage; renderChrome(currentRoute()); if (openStage) $("#stagePanel a")?.focus(); return; }
  if (e.target.closest("[data-stage-close]")) { const was = openStage; openStage = ""; renderChrome(currentRoute()); $(`.stage-btn[data-stage="${was}"]`)?.focus(); return; }
  if (openStage && !e.target.closest("#stagePanel") && !e.target.closest(".cycle")) { openStage = ""; renderChrome(currentRoute()); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && openStage) { const was = openStage; openStage = ""; renderChrome(currentRoute()); $(`.stage-btn[data-stage="${was}"]`)?.focus(); }
});
const currentRoute = () => { const n = (location.hash.slice(2) || "home").split(/[/?]/)[0]; return ROUTES[n] ? n : "home"; };

$("#menu").addEventListener("click", () => {
  const open = document.body.classList.toggle("nav-open");
  $("#menu").setAttribute("aria-expanded", String(open));
});
window.addEventListener("hashchange", route);
window.addEventListener("beforeprint", () => document.querySelectorAll("[data-print]").forEach(d => { d.textContent = $("#ta-" + d.dataset.print)?.value || ""; }));
window.addEventListener("online", () => renderChrome((location.hash.slice(2) || "home").split(/[/?]/)[0]));
window.addEventListener("offline", () => renderChrome((location.hash.slice(2) || "home").split(/[/?]/)[0]));

applyPrefs();
route.moved = false;
try { const t = await C.handleReturn(); if (t === "recovery") { recovering = true; } else if (t) { await syncDown(); acctMsg = t === "signup" ? "Your email is confirmed. Welcome to Caribbean LearningOS!" : "Signed in."; } }
catch (err) { acctMsg = err.message; }
if (C.signedIn()) syncDown();
route();
loadLive().then(() => { if (live.videos && Object.values(live.videos).some(c => c && ytId(c.youtube))) route(); else fixLinks(); });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});

/* ---------- Learner Studio wiring ---------- */
LV.initLearn({ route, say, download });
document.addEventListener("submit", e => { if (LV.handleLearnSubmit(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
document.addEventListener("change", e => { LV.handleLearnChange(e); });
document.addEventListener("input", e => { LV.handleLearnInput(e); });
document.addEventListener("click", e => { LV.handleLearnClick(e); });
