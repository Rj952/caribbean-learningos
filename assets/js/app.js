/* Caribbean LearningOS — interface. Conceptualised by Dr. Rohan Jowallah. */
import * as E from "./engine.js";
import * as S from "./store.js";
import { PROVIDERS, callAI, validateSections, lessonPrompt, sectionPrompt, assessmentPrompt, tutorSystem } from "./ai.js";
import { buildDocx } from "./docx.js";

const { esc } = E;
const $ = (sel, root = document) => root.querySelector(sel);
const view = () => $("#view");

/* ---------- Navigation ---------- */
const NAV = [
  ["home", "Home", null], ["curriculum", "Curriculum", "Plan"], ["plan", "Plan & Teach", "Plan"],
  ["differentiate", "Differentiate", "Teach"], ["assess", "Assess Learning", "Assess"], ["analyse", "Analyse", "Analyse"],
  ["intervene", "Interventions", "Intervene"], ["coach", "Learning Coach", "Teach"], ["judgement", "JudgementLab", "Reflect"],
  ["library", "Caribbean Library", "Improve"], ["settings", "Settings", null], ["about", "Platform status", null]
];

function stageFor(route) { return (NAV.find(n => n[0] === route) || [])[2]; }

function renderChrome(route) {
  $("#nav").innerHTML = NAV.map(([r, label]) =>
    `<a href="#/${r}" ${r === route ? 'aria-current="page"' : ""}>${esc(label)}</a>`).join("");
  const stage = stageFor(route);
  $("#cycle").innerHTML = E.CYCLE.map((s, i) =>
    `<li class="${s === stage ? "on" : ""}"><span class="num">${i + 1}</span>${s}</li>`).join("");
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
  ai: ["AI draft — review", "prov-ai"]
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
  const verified = st.objectives.filter(o => o.status === "verified").length;
  const pending = st.interventions.filter(i => i.status === "awaiting approval").length;
  return `
  <section class="hero">
    <div class="hero-text">
      <p class="eyebrow">Teacher workspace</p>
      <h1>${p.name ? "Good to see you, " + esc(p.name) + "." : "One Caribbean. Every classroom. Every learner."}</h1>
      <p class="lede">Plan from your curriculum, teach with differentiation, assess, find gaps, and decide what happens next. Suggestions are drafts. You make the calls.</p>
      <div class="actions">
        <a class="btn primary" href="#/plan/new">Plan a lesson</a>
        <a class="btn" href="#/assess/new">Build an assessment</a>
        <a class="btn ghost" href="#/curriculum">Open curriculum</a>
      </div>
    </div>
    <div class="hero-wave" aria-hidden="true"></div>
  </section>

  <section class="tiles" aria-label="Your work">
    ${tile("Curriculum objectives", st.objectives.length, `${verified} verified`, "#/curriculum")}
    ${tile("Lesson plans", st.lessons.length, "saved on this device", "#/plan")}
    ${tile("Assessments", st.assessments.length, `${Object.keys(st.analyses).length} with results`, "#/assess")}
    ${tile("Interventions", st.interventions.length, pending ? `${pending} awaiting your approval` : "none awaiting approval", "#/intervene")}
  </section>

  <section class="panel two">
    <div>
      <h2>Where to start</h2>
      <ol class="steps">
        <li><strong>Add a verified objective.</strong> The starter objectives are examples only. Replace them with text from your official curriculum, with source and page.</li>
        <li><strong>Plan a lesson</strong> from that objective. Edit any section, or regenerate one section without losing the rest.</li>
        <li><strong>Create an aligned assessment</strong>, give it, then paste the scores into <em>Analyse</em>.</li>
        <li><strong>Review the gaps</strong> the analysis finds and approve, change or reject each intervention.</li>
      </ol>
    </div>
    <div class="principle">
      <h2>Founding principle</h2>
      <p>Caribbean LearningOS does not replace teachers, automate educational judgement or reduce learners to numbers. It strengthens the capacity of educators and learners to think, understand, create, evaluate, reflect and decide.</p>
      <p class="sig">Conceptualised by Dr. Jowallah</p>
    </div>
  </section>`;
}
const tile = (label, n, sub, href) => `<a class="tile" href="${href}"><span class="n">${n}</span><span class="l">${esc(label)}</span><span class="s">${esc(sub)}</span></a>`;

/* ----- Curriculum ----- */
let curFilter = { j: "", level: "", subject: "", q: "" };

function curriculum(param) {
  const st = S.get();
  if (param === "new" || (param && param.startsWith("edit-"))) return objectiveForm(param === "new" ? null : st.objectives.find(o => o.id === param.slice(5)));
  if (param === "import") return importObjectives();
  const subjects = [...new Set(st.objectives.map(o => o.subject).filter(Boolean))].sort();
  const q = curFilter.q.toLowerCase();
  const list = st.objectives.filter(o =>
    (!curFilter.j || o.jurisdiction === curFilter.j) && (!curFilter.level || o.level === curFilter.level) &&
    (!curFilter.subject || o.subject === curFilter.subject) &&
    (!q || [o.text, o.code, o.strand, o.grade, o.subject].join(" ").toLowerCase().includes(q)));
  return `
  <header class="page-head"><div><p class="eyebrow">Module 1 · Curriculum Intelligence</p><h1>Curriculum library</h1>
  <p>Every objective shows where it came from. Only objectives checked against a named source document and page are marked <strong>verified</strong>. LearningOS never invents objective codes.</p></div>
  <div class="actions"><a class="btn primary" href="#/curriculum/new">Add objective</a><a class="btn" href="#/curriculum/import">Import CSV</a></div></header>
  <form class="filters" id="curFilters" role="search">
    <label>Jurisdiction<select name="j"><option value="">All</option>${E.JURISDICTIONS.map(j => opt(j.id, curFilter.j, j.name)).join("")}</select></label>
    <label>Level<select name="level"><option value="">All</option>${E.LEVELS.map(l => opt(l, curFilter.level)).join("")}</select></label>
    <label>Subject<select name="subject"><option value="">All</option>${subjects.map(s => opt(s, curFilter.subject)).join("")}</select></label>
    <label class="grow">Search<input name="q" type="search" value="${esc(curFilter.q)}" placeholder="Words, code, strand…"></label>
  </form>
  <p class="count">${list.length} objective${list.length === 1 ? "" : "s"}</p>
  <ul class="obj-list">${list.map(objCard).join("") || `<li class="empty">No objectives match. Clear the filters or add one.</li>`}</ul>`;
}

function objCard(o) {
  return `<li class="card obj">
    <div class="obj-meta">${chip(o.status === "verified" ? "verified" : "unverified")}${o.starter ? '<span class="prov prov-check">Starter example</span>' : ""}
      <span>${esc(jName(o.jurisdiction))}</span><span>${esc(o.level)}</span><span>${esc(o.grade)}</span><span>${esc(o.subject)}</span>${o.strand ? `<span>${esc(o.strand)}</span>` : ""}</div>
    <p class="obj-text">${o.code ? `<strong>${esc(o.code)}</strong> ` : ""}${esc(o.text)}</p>
    <p class="src">Source: ${esc(o.source || "not recorded")}${o.page ? ", p. " + esc(o.page) : ""}${o.version ? " · version " + esc(o.version) : ""}${o.reviewer ? " · checked by " + esc(o.reviewer) : ""}</p>
    <div class="actions small">
      <a class="btn primary" href="#/plan/new?obj=${encodeURIComponent(o.id)}">Plan lesson</a>
      <a class="btn" href="#/assess/new?obj=${encodeURIComponent(o.id)}">Assess</a>
      <a class="btn" href="#/differentiate/${encodeURIComponent(o.id)}">Differentiate</a>
      <a class="btn ghost" href="#/curriculum/edit-${encodeURIComponent(o.id)}">Edit</a>
      <button class="btn ghost danger" data-act="delObj" data-id="${esc(o.id)}">Delete</button>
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
  return `<select name="${name}" required><option value="">Choose an objective…</option>${st.objectives.map(o =>
    opt(o.id, selected, `${o.status === "verified" ? "✓ " : "◌ "}${o.grade || ""} ${o.subject || ""}: ${o.text.slice(0, 80)}`)).join("")}</select>`;
}

function lessonForm(objId) {
  const st = S.get(), o = st.objectives.find(x => x.id === objId), p = st.profile;
  return `<header class="page-head"><div><p class="eyebrow">Plan</p><h1>New lesson plan</h1>
  <p>Fill in what you know; leave the rest blank. ✓ marks verified objectives, ◌ unverified ones.</p></div></header>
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
    <h2>Curriculum requirement ${chip(ov?.status === "verified" ? "verified" : "unverified")}</h2>
    <p class="obj-text">${ov ? (ov.code ? `<strong>${esc(ov.code)}</strong> ` : "") + esc(ov.text) : "No objective linked."}</p>
    <p class="src">Source: ${esc(ov?.source || "not recorded")}${ov?.page ? ", p. " + esc(ov.page) : ""}. ${ov?.status === "verified" ? "" : "This objective has not been checked against an official document. Verify it before you rely on it."}</p>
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
  const st = S.get(), o = st.objectives.find(x => x.id === param);
  const tiers = o ? E.differentiate(o) : [];
  return `<header class="page-head"><div><p class="eyebrow">Module 5 · Inclusive Education</p><h1>Differentiate</h1>
  <p>Same goal, different routes. Tiers change support, not expectations. LearningOS never infers or diagnoses disability.</p></div></header>
  <form class="card form inline" id="diffForm"><label class="grow">Objective${objectiveSelect(param)}</label><button class="btn primary">Show activities</button></form>
  ${o ? `<p>${chip(o.status === "verified" ? "verified" : "unverified")} ${esc(o.text)}</p>
  <div class="tiers">${tiers.map(t => `<article class="card tier t-${slug(t.tier).toLowerCase()}"><h2>${esc(t.tier)}</h2><p class="src">${esc(t.purpose)}</p>
  <p contenteditable="true" class="editable">${esc(t.task)}</p><p class="udl">${esc(t.udl)}</p>${chip("suggested")}</article>`).join("")}</div>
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
    <fieldset><legend>Question types</legend><div class="checks">${Object.entries(E.QTYPES).map(([k, v]) => `<label class="check"><input type="checkbox" name="types" value="${k}" ${["mcq", "short", "extended"].includes(k) ? "checked" : ""}> ${esc(v)}</label>`).join("")}</div></fieldset>
    <p class="note" id="assessErr" role="alert"></p>
    <div class="actions"><button class="btn primary" name="engine" value="template">Create item frames</button>${S.getAI() ? `<button class="btn" name="engine" value="ai">Draft full items with AI</button>` : ""}</div>
  </form>`;
}

function assessEditor(a) {
  return `<header class="page-head"><div><p class="eyebrow">Assess · ${esc(a.kind)} · Bloom level: ${esc(E.bloomLevel(a.objective?.text || ""))}</p><h1>${esc(a.title)}</h1>
  <p>${chip(a.objective?.status === "verified" ? "verified" : "unverified")} ${esc(a.objective?.text || "")}</p></div>
  <div class="actions"><button class="btn" data-act="docxAssess" data-id="${esc(a.id)}">Word (.docx)</button><button class="btn" data-act="docxAssessKey" data-id="${esc(a.id)}">Mark scheme (.docx)</button>
  <a class="btn primary" href="#/analyse/${esc(a.id)}">Analyse results</a></div></header>
  <form id="itemsForm" data-id="${esc(a.id)}">
  <label class="card inline">Learning Coach assistance level for this activity <select name="assist">${E.ASSIST_LEVELS.map(x => opt(x.level, a.assist ?? 2, x.level + " — " + x.name)).join("")}</select></label>
  ${a.items.map((it, i) => `<fieldset class="card item"><legend>Item ${i + 1} · ${esc(E.QTYPES[it.type])} ${chip(it.prov === "ai" ? "ai" : "suggested")}</legend>
    <label>Question<textarea name="stem-${i}" rows="2">${esc(it.stem)}</textarea></label>
    ${it.options ? `<label>Options (one per line)<textarea name="options-${i}" rows="${it.options.length}">${esc(it.options.join("\n"))}</textarea></label>` : ""}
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
    <label><span>Scores (CSV or pasted from a spreadsheet). First row: headers. Optional second row starting <code>MAX</code> gives the marks for each item.</span>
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
const LIB_TYPES = ["Historical evidence", "Scholarly interpretation", "Oral tradition", "Teaching resource", "Data or statistics", "AI-generated (needs review)"];
function library() {
  const st = S.get();
  return `<header class="page-head"><div><p class="eyebrow">Module 9 · Caribbean Knowledge</p><h1>Caribbean Library</h1>
  <p>A verified, attributed collection you build with colleagues. Each entry states what kind of knowledge it is, so historical evidence, scholarship, oral tradition and AI output are never mixed up.</p></div></header>
  <form class="card form" id="libForm"><div class="grid3">
    <label class="span2">Title<input name="title" required></label>
    <label>Type<select name="type">${LIB_TYPES.map(t => opt(t, "")).join("")}</select></label>
    <label class="span2">Source / attribution<input name="source" required placeholder="author, publisher, year, or community and storyteller (with permission)"></label>
    <label>Link (optional)<input name="url" type="url" placeholder="https://"></label>
    <label>Topic<select name="topic">${["Caribbean history", "Geography", "Literature", "Languages", "Indigenous peoples", "African heritage", "Migration", "Economics", "Climate change", "Agriculture", "Cultural traditions", "Governance", "Innovation", "Community development"].map(t => opt(t, "")).join("")}</select></label>
    <label>Reviewed by<input name="reviewer"></label><label>Usage rights<input name="rights" placeholder="e.g. CC BY, permission granted"></label></div>
    <label>Notes for teachers<textarea name="notes" rows="2"></textarea></label>
    <div class="actions"><button class="btn primary">Add to library</button></div></form>
  <ul class="list">${st.library.map(r => `<li class="card"><div class="obj-meta"><span class="prov ${/AI/.test(r.type) ? "prov-ai" : r.reviewer ? "prov-verified" : "prov-check"}">${esc(r.type)}</span><span>${esc(r.topic)}</span>${r.reviewer ? `<span>reviewed by ${esc(r.reviewer)}</span>` : "<span>not yet reviewed</span>"}</div>
  <h3>${r.url ? `<a href="${esc(r.url)}" rel="noopener noreferrer" target="_blank">${esc(r.title)}</a>` : esc(r.title)}</h3><p class="src">${esc(r.source)}${r.rights ? " · " + esc(r.rights) : ""}</p>${r.notes ? `<p>${esc(r.notes)}</p>` : ""}
  <button class="btn ghost danger small" data-act="delLib" data-id="${esc(r.id)}">Remove</button></li>`).join("") || `<li class="empty">The library is empty. Add your first attributed resource above.</li>`}</ul>`;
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
  ["Curriculum Intelligence Engine", "Built", "Versioned objectives with source, page, reviewer and verified/unverified status; CSV import; search. Not yet: document ingestion (RAG) from curriculum PDFs."],
  ["Intelligent Teacher Workspace", "Built", "Lesson planning with all inputs and outputs, regenerate-one-section, version history, Word/Markdown/PDF export."],
  ["Inclusive Education Engine", "Partial", "Differentiation tiers, UDL prompts, display settings (size, contrast, motion, spacing, dark). Not yet: text-to-speech, individual learning plans."],
  ["Assessment Intelligence Engine", "Built", "Eight item types, rubrics, mark schemes, item difficulty, discrimination, item–total correlation, Cronbach's alpha, mastery by objective, small-sample warnings."],
  ["Early Intervention Engine", "Built", "Evidence → possible gap → recommendation → teacher approval → sessions → reassessment → progress, with no risk scores or labels."],
  ["Student Adaptive Learning Engine", "Partial", "Learning Coach with teacher-set assistance levels 0–5 enforced in code; optional AI chat. Not yet: student accounts, adaptive pathways, mastery tracking per learner."],
  ["JudgementLab", "Partial", "Four Caribbean scenarios, nine-step reasoning, reasoning-quality rubric. The full JudgementLab product is developed separately."],
  ["Caribbean Knowledge & Cultural Intelligence", "Partial", "Attributed library that separates evidence, scholarship, oral tradition and AI output. Content is added by educators; none is pre-loaded or invented."],
  ["AI provider independence", "Built", "Anthropic, OpenAI or Gemini with your own key, model choice, structured-output validation and template fallback."],
  ["Offline and low-bandwidth", "Built", "Installable app; works offline after first visit; text-first; AI clearly shown as needing internet."],
  ["Literacy & Numeracy Intelligence", "Roadmap", "Phase 3."], ["Parent & Community Engagement", "Roadmap", "Phase 3; needs accounts and a secure server."],
  ["Leadership & Analytics dashboards", "Roadmap", "Phase 3; needs multi-user data and disclosure controls."], ["Multimedia Resource Studio", "Roadmap", "Phase 4."],
  ["Educational Research Laboratory", "Roadmap", "Phase 4."], ["Professional Development Academy", "Roadmap", "Phase 4 (to host Leading with CARE)."],
  ["Accounts, roles, multi-tenancy, billing", "Roadmap", "Needs a server and database. Deliberately not faked in this free edition."],
  ["LMS integrations (LTI, OneRoster, QTI)", "Roadmap", "Not claimed until built and tested."]
];
function about() {
  return `<header class="page-head"><div><p class="eyebrow">Platform status</p><h1>What is built, and what is not yet</h1>
  <p>This is the <strong>Teacher Edition (free pilot)</strong> of Caribbean LearningOS: a working, private, offline-capable workspace. Nothing listed as built is a mock-up. Items on the roadmap are not simulated.</p></div></header>
  <div class="table-wrap card"><table><thead><tr><th scope="col">Module</th><th scope="col">Status</th><th scope="col">Detail</th></tr></thead><tbody>
  ${STATUS.map(([m, s, d]) => `<tr><th scope="row">${esc(m)}</th><td><span class="pill ${s === "Built" ? "ok" : s === "Partial" ? "" : "warn"}">${s}</span></td><td>${esc(d)}</td></tr>`).join("")}</tbody></table></div>
  <section class="card two"><div><h2>Privacy model</h2><p>No server, no accounts, no tracking. Your work lives in this browser. Optional AI requests go directly from your browser to the provider you choose, with your key, and never include learner names or scores.</p></div>
  <div><h2>Credits</h2><p>Caribbean LearningOS™ was conceptualised by Dr. Rohan Jowallah. Educational decisions remain with qualified educators.</p><p class="src">Version 0.1 · Teacher Edition</p></div></section>`;
}

function notFound() { return `<section class="card"><h1>Not found</h1><p>That item does not exist on this device. <a href="#/home">Go home</a>.</p></section>`; }

/* ---------- Router ---------- */
const ROUTES = { home, curriculum, plan, differentiate, assess, analyse, intervene, coach: coachView, judgement, library, settings, about };

function route() {
  const [path, qs] = (location.hash.slice(2) || "home").split("?");
  const [name, param] = path.split("/");
  const fn = ROUTES[name] || home;
  renderChrome(ROUTES[name] ? name : "home");
  view().innerHTML = fn(param ? decodeURIComponent(param) : "", new URLSearchParams(qs || ""));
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

  if (f.id === "curFilters") return;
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
    const o = st.objectives.find(x => x.id === data.objectiveId);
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
    const o = st.objectives.find(x => x.id === data.objectiveId);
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
      const parsed = E.parseScoresCSV(data.csv);
      if (parsed.items.length !== a.items.length) throw new Error(`This assessment has ${a.items.length} items but the data has ${parsed.items.length} columns.`);
      const objOf = a.items.map(it => it.objectiveText || "(no objective linked)");
      const result = E.itemAnalysis(parsed.scores, parsed.maxes, objOf);
      st.analyses[a.id] = { csv: data.csv, threshold: Number(data.threshold), result, at: new Date().toISOString() };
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
  if (e.target.id === "restoreFile" && e.target.files[0]) {
    e.target.files[0].text().then(t => { try { S.importAll(t); applyPrefs(); say("Backup restored."); route(); } catch (err) { say("Could not restore: " + err.message); } });
  }
});

let searchT;
document.addEventListener("input", e => {
  const t = e.target;
  if (t.form?.id === "curFilters" && t.name === "q") { clearTimeout(searchT); searchT = setTimeout(() => { curFilter.q = t.value; route(); const i = $("#curFilters input[name=q]"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 350); }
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
      const o = st.objectives.find(x => x.id === id);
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
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
