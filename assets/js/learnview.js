/* Caribbean LearningOS — Learner Studio, placement check, term planner and Family view.
 * Learner progress stays on this device: it is never synced, uploaded or put in an AI prompt with a name. */
import * as L from "./learn.js";
import * as S from "./store.js";
import { esc, uid } from "./engine.js";
import { callAI } from "./ai.js";
import PACK from "./data/curriculum.js";
import EXAMS from "./data/exams.js";

let CAT = null;
export const catalogue = () => (CAT ||= L.buildCatalogue(PACK));
let ctx = { route() {}, say() {}, download() {} };
export function initLearn(c) { ctx = { ...ctx, ...c }; }

function learner() {
  const st = S.get();
  st.learner ||= { units: {}, signoffs: [], diag: {}, recent: [] };
  st.learner.units ||= {}; st.learner.signoffs ||= []; st.learner.diag ||= {}; st.learner.recent ||= [];
  return st.learner;
}
const pct = n => `${Math.max(0, Math.min(100, Math.round(n)))}%`;
const bar = (p, label) => `<svg class="lbar" viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="${esc(label || pct(p) + " secure")}"><rect class="lbar-bg" width="100" height="10" rx="5"></rect><rect class="lbar-fg" width="${Math.max(0, Math.min(100, p))}" height="10" rx="5"></rect></svg>`;
const ring = (p, big) => { const r = 26, c = 2 * Math.PI * r; return `<svg class="ring ${big ? "big" : ""}" viewBox="0 0 64 64" role="img" aria-label="${pct(p)} of the subject secure"><circle class="ring-bg" cx="32" cy="32" r="${r}"></circle>${p > 0 ? `<circle class="ring-fg" cx="32" cy="32" r="${r}" stroke-dasharray="${(c * Math.min(100, p) / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"></circle>` : ""}<text x="32" y="37" text-anchor="middle">${Math.round(p)}%</text></svg>`; };
const STATUS_CLASS = { Secure: "st-secure", Growing: "st-growing", Developing: "st-dev", "Focus next": "st-focus", "Not started": "st-new", "Not checked": "st-new" };
const statusTag = s => `<span class="st ${STATUS_CLASS[s] || ""}">${esc(s)}</span>`;
const short = (t, n = 96) => { const s = String(t).replace(/\.$/, ""); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; };
const modLabel = m => /^(Module|Unit|Section|Strand|Topic)\b/i.test(m.title) ? m.title : `Module ${m.n}: ${m.title}`;
const modBadge = m => (/(Module|Unit|Section|Strand|Topic)\s*(\d+|[A-Z]\b)/i.exec(m.title) || [])[2] || m.n;
const crumbs = list => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map(([h, t], i) => `<li>${i < list.length - 1 ? `<a href="${h}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}</li>`).join("")}</ol></nav>`;
function examFor(sub, track) {
  if (!/^(csec|cape)$/.test(track)) return null;
  const n = sub.name.toLowerCase().replace(/\(.*\)/, "").trim();
  return (EXAMS.exams || []).find(x => x.exam?.toLowerCase() === track && String(x.subject || "").toLowerCase().replace(/\(.*\)/, "").trim() === n) || null;
}
function unitIndex() {
  const idx = new Map();
  for (const t of Object.values(catalogue())) for (const s of t.subjects) for (const m of s.modules) m.units.forEach(u => { if (!idx.has(u.id)) idx.set(u.id, { s, m, t }); });
  return idx;
}
let IDX = null;
const where = (id, sid) => { IDX ||= unitIndex(); if (sid) { const s = L.findSubject(catalogue(), sid); const m = s?.modules.find(x => x.units.some(u => u.id === id)); if (m) return { s, m, t: catalogue()[s.track] }; } return IDX.get(id); };

/* ---------- Learner Studio ---------- */
export function learnView(param) {
  const cat = catalogue();
  if (param && cat[param]) return trackView(cat[param]);
  if (param && param.includes("~")) { const s = L.findSubject(cat, param); return s ? subjectView(s) : missing(); }
  const lr = learner(), rep = L.familyReport(cat, lr);
  const recent = lr.recent.map(r => ({ r, w: where(r.id, r.s) })).filter(x => x.w).slice(0, 4);
  const total = Object.values(cat).reduce((s, t) => s + t.units, 0);
  return `<section class="hero learn-hero"><div class="hero-text"><p class="eyebrow">Learner Studio · free · no sign-up needed</p>
    <h1>Learn it. Prove it. <em>Own it.</em></h1>
    <p class="lede">${total.toLocaleString()} study units built from official Caribbean curricula, from Grade 1 to CSEC, CAPE and CVQ. Find your level, study one small unit at a time, get instant feedback, and move up when you have mastered it.</p>
    <div class="actions"><button type="button" class="btn primary big" data-l="toTracks">Choose your level</button><a class="btn big" href="#/family">Family view</a></div></div>
    <div class="learn-art" aria-hidden="true">${journeyArt()}</div></section>
  ${recent.length || rep.subjects.length ? `<section class="card continue"><h2>Pick up where you left off</h2>
    <div class="cont-grid">${recent.map(({ r, w }) => `<a class="cont" href="#/unit/${encodeURIComponent(r.id)}?s=${encodeURIComponent(w.s.id)}"><span class="cont-k">${esc(w.t.name)} · ${esc(w.s.name)}</span><strong>${esc(short(w.m.units.find(u => u.id === r.id)?.text || "", 80))}</strong></a>`).join("")}</div>
    ${rep.subjects.length ? `<div class="my-subjects">${rep.subjects.map(s => `<a class="my-sub" href="#/learn/${encodeURIComponent(s.id)}">${ring(s.pct)}<span><strong>${esc(s.name)}</strong><span>${esc(s.track)} · Level ${s.earned.n}: ${esc(s.earned.name)}</span></span></a>`).join("")}</div>` : ""}</section>` : ""}
  ${reviewCard()}
  <section class="how-learn" aria-label="How the Learner Studio works">${[["1", "Find your level", "A quick placement check in any subject shows where to start."], ["2", "Study small units", "Each unit is one official objective, with steps, Caribbean examples and practice questions."], ["3", "Get instant feedback", "Check every answer against a clear rubric, even offline. Add AI feedback if your teacher allows it."], ["4", "Move up by mastery", "Five levels from Starting to Mastering, confirmed by a parent or teacher."]].map(([n, h, t]) => `<div><span class="hl-n">${n}</span><h3>${h}</h3><p>${t}</p></div>`).join("")}</section>
  <h2 id="learnTracks" class="sec-title">Choose your level</h2>
  <div class="track-grid">${Object.values(cat).map(t => `<a class="track-card tc-${esc(t.id)}" href="#/learn/${esc(t.id)}"><span class="tc-name">${esc(t.name)}</span><span class="tc-full">${esc(t.full)}</span><span class="tc-n"><strong>${t.subjects.length}</strong> subjects · <strong>${t.units.toLocaleString()}</strong> units</span></a>`).join("")}</div>
  <p class="src">Every unit is based on a published curriculum or syllabus and links to its source and page. Where a document's wording is not openly licensed, the unit is written in our own words. Practice questions and feedback are study aids, not official exam marks. Progress is saved on this device only.</p>`;
}
function reviewCard() {
  const lr = learner(); if (!Object.keys(lr.units).length) return "";
  const d = L.dueUnits(catalogue(), lr);
  return `<a class="review-card" href="#/review"><span class="rc-n">${d.today.length}</span><span><strong>${d.today.length ? "Today's 10-minute review" : "All caught up"}</strong><span>${d.today.length ? `${d.today.length} unit${d.today.length === 1 ? " is" : "s are"} ready for a quick check, so they stick.` : "Nothing due today. Study a new unit, and it will come back tomorrow."}</span></span><span class="rc-go">${d.today.length ? "Start →" : ""}</span></a>`;
}
function journeyArt() {
  return `<svg viewBox="0 0 320 240"><defs><linearGradient id="ja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1747D1"/><stop offset="1" stop-color="#0E2A7A"/></linearGradient></defs><rect width="320" height="240" rx="28" fill="url(#ja)"/><circle class="sunpulse" cx="250" cy="62" r="30" fill="#FFD23F"/>${L.LEVELS.map((l, i) => `<g transform="translate(${30 + i * 56} ${178 - i * 28})"><rect width="48" height="${20 + i * 28}" rx="8" fill="${i === 4 ? "#FFD23F" : "#7FE3D6"}" opacity="${0.55 + i * 0.1}"/><text x="24" y="-8" text-anchor="middle" fill="#FFF6D6" font-size="11" font-family="Atkinson Hyperlegible, sans-serif">${l.name}</text></g>`).join("")}<path d="M0 210c40-14 80-14 120 0s80 14 120 0 60-12 80-6v36H0z" fill="#0A1B3F" opacity=".55"/></svg>`;
}
function missing() { return `<section class="card"><h1>Not found</h1><p>That subject or unit isn't in the Learner Studio. <a href="#/learn">Back to the Learner Studio</a>.</p></section>`; }

function trackView(t) {
  const lr = learner();
  return `${crumbs([["#/learn", "Learner Studio"], ["", t.name]])}
  <header class="page-head"><div><p class="eyebrow">${esc(t.who)}</p><h1>${esc(t.full)}</h1><p>${t.subjects.length} subjects · ${t.units.toLocaleString()} study units. Open a subject to see its modules, take a placement check, or plan your term.</p></div></header>
  <div class="subj-grid">${t.subjects.map(s => { const m = L.mastery(s, lr.units, lr.signoffs); return `<a class="subj-card" href="#/learn/${encodeURIComponent(s.id)}"><span class="sc-top"><strong>${esc(s.name)}</strong>${m.started ? ring(m.pct) : ""}</span><span class="sc-meta">${s.modules.length} module${s.modules.length === 1 ? "" : "s"} · ${s.units.length} units</span>${m.started ? `<span class="sc-lvl">Level ${m.earned.n} · ${esc(m.earned.name)}</span>` : `<span class="sc-go">Start →</span>`}</a>`; }).join("")}</div>`;
}

function subjectView(s) {
  const t = catalogue()[s.track], lr = learner(), m = L.mastery(s, lr.units, lr.signoffs), diag = lr.diag[s.id], ex = examFor(s, s.track);
  const firstOpen = m.modules.find(x => x.status !== "Secure")?.id;
  return `${crumbs([["#/learn", "Learner Studio"], ["#/learn/" + t.id, t.name], ["", s.name]])}
  <header class="page-head subj-head"><div><p class="eyebrow">${esc(t.full)}</p><h1>${esc(s.name)}</h1><p>${s.modules.length} modules · ${s.units.length} units · ${m.secure} secure, ${m.growing} growing</p>
    <div class="actions"><a class="btn primary" href="#/diagnostic/${encodeURIComponent(s.id)}">${diag ? "Retake" : "Take"} the placement check</a><a class="btn" href="#/term/${encodeURIComponent(s.id)}">Plan my 13-week term</a>${/^(csec|cape)$/.test(s.track) ? `<a class="btn" href="#/mock/${encodeURIComponent(s.id)}">Mock exam</a>` : ""}${ex ? `<a class="btn ghost" href="#/exams/${esc(ex.id)}">${esc(t.name)} exam guide</a>` : ""}</div></div>${ring(m.pct, true)}</header>
  <section class="ladder card" aria-label="Mastery levels"><h2>Your level</h2>
    <ol class="ladder-steps">${L.LEVELS.map(l => `<li class="${l.n <= m.confirmed ? "done" : ""} ${l.n === m.earned.n ? "here" : ""}"><span class="ls-n">${l.n}</span><strong>${l.name}</strong><span>${l.blurb}</span>${l.n <= m.confirmed && l.n > 1 ? `<em>Confirmed</em>` : l.n === m.earned.n && l.n > m.confirmed ? `<em>Earned</em>` : ""}</li>`).join("")}</ol>
    ${m.canMoveUp ? `<form class="signoff" id="signoffForm" data-subject="${esc(s.id)}" data-level="${m.earned.n}"><p><strong>Ready to move up to ${esc(m.earned.name)}.</strong> A parent, guardian or teacher looks over the progress below, then confirms.</p>
      <label>Confirmed by<select name="role"><option>Parent or guardian</option><option>Teacher</option><option>Tutor</option></select></label><button class="btn sun">Confirm level ${m.earned.n}</button></form>`
      : `<p class="src">Levels rise as units become secure: ${L.LEVELS.slice(1).map(l => `${l.name} from ${l.from}%`).join(" · ")}. A grown-up confirms each step.</p>`}</section>
  ${diag ? placementSummary(s, diag) : ""}
  <section class="modules" aria-label="Modules">${s.modules.map((mod, i) => { const mm = m.modules[i]; return `<details class="module" ${mod.id === firstOpen ? "open" : ""}><summary><span class="mod-n" aria-hidden="true">${esc(modBadge(mod))}</span><span class="mod-t">${esc(mod.title)}</span><span class="mod-meta">${statusTag(mm.status)} ${mod.units.length} unit${mod.units.length === 1 ? "" : "s"}</span>${bar(mm.pct, `${mm.pct}% of this module secure`)}</summary>
    <ol class="unit-list">${mod.units.map(u => { const st = L.unitStatus(lr.units[u.id]); return `<li class="u-${st}"><a href="#/unit/${encodeURIComponent(u.id)}?s=${encodeURIComponent(s.id)}"><span class="u-dot" aria-hidden="true"></span><span>${esc(short(u.text, 120))}</span><span class="sr-only">(${st === "new" ? "not started" : st})</span></a></li>`; }).join("")}</ol></details>`; }).join("")}</section>`;
}
function placementSummary(s, diag) {
  const r = L.placement(s, diag.answers);
  return `<section class="card place-sum"><h2>Your placement check</h2><p>Taken ${esc(new Date(diag.at).toLocaleDateString())}. Suggested start: <strong>${esc(modLabel(r.start))}</strong>.</p>
    <ul class="place-list">${r.modules.filter(x => x.avg !== null).map(x => `<li>${statusTag(x.status)} <span>${esc(modLabel(x))}</span></li>`).join("")}</ul></section>`;
}

/* ---------- Study unit ---------- */
export function unitView(id, query) {
  const w = where(id, query?.get("s"));
  if (!w) return missing();
  const { s, m, t } = w, o = m.units.find(u => u.id === id), u = L.studyUnit(o, s.track, s.name);
  const lr = learner(), p = lr.units[id] || {}, all = s.units, i = all.findIndex(x => x.id === id);
  const prev = all[i - 1], next = all[i + 1];
  const maths = u.family === "maths";
  const ai = S.getAI();
  return `${crumbs([["#/learn", "Learner Studio"], ["#/learn/" + t.id, t.name], ["#/learn/" + encodeURIComponent(s.id), s.name], ["", short(modLabel(m), 40)]])}
  <header class="page-head unit-head"><div><p class="eyebrow">${esc(m.title)} · unit ${i + 1} of ${all.length}</p><h1>${esc(short(u.objective, 140))}</h1>
    <p class="chips"><span class="prov prov-research">From the official ${esc(t.name)} curriculum</span><span class="prov">Thinking skill: ${esc(u.bloom)}</span>${u.code ? `<span class="prov">${esc(u.code)}</span>` : ""}</p>
    <div class="actions">${speakBtn(u.objective + ". " + u.steps.map(x => x.h + ". " + x.t).join(" "), "Read this unit aloud")}</div>
    <p class="src">Source: ${u.url ? `<a href="${esc(u.url)}" target="_blank" rel="noopener noreferrer">${esc(u.source)}</a>` : esc(u.source)}${u.page ? `, p. ${esc(u.page)}` : ""}${u.paraphrase ? ". In our own words; see the official document for the exact wording." : ""}</p></div></header>
  <ol class="study-steps">${u.steps.map((x, k) => `<li><span class="ss-n">${k + 1}</span><div><h2>${esc(x.h)}</h2><p>${esc(x.t)}</p></div></li>`).join("")}</ol>
  ${u.keyWords.length ? `<p class="kw">Key words: ${u.keyWords.map(k => `<span>${esc(k)}</span>`).join("")}</p>` : ""}
  ${u.misconception ? `<aside class="mis card"><h2>Watch out for this mistake</h2><p>${esc(u.misconception.text)}</p>${u.misconception.fix ? `<p><strong>How to fix it:</strong> ${esc(u.misconception.fix)}</p>` : ""}</aside>` : ""}
  <section class="practice" aria-label="Practice"><h2 class="sec-title">Practise</h2>
    ${u.checks.map((c, k) => `<form class="card pcheck" data-unit="${esc(id)}" data-k="${k}" data-subject="${esc(s.id)}"><p class="ck-kind">${esc(c.kind)}</p><label for="ans-${k}"><strong>${esc(c.q)}</strong></label>
      ${maths ? mathKeys(k) : ""}<textarea id="ans-${k}" name="answer" rows="5" data-math="${maths ? 1 : 0}">${esc((p.ans || {})[k] || "")}</textarea>${maths ? `<div class="math-preview" id="mp-${k}" aria-live="polite"></div>` : ""}
      <div class="actions"><button class="btn primary">Check my answer</button>${speakBtn(c.q, "Read question")}${micBtn("ans-" + k)}${ai ? `<button type="button" class="btn" data-l="aiFeedback" data-k="${k}">AI feedback</button>` : ""}</div><div class="fb" id="fb-${k}"></div></form>`).join("")}</section>
  <form class="card confidence" id="confForm" data-unit="${esc(id)}" data-subject="${esc(s.id)}"><h2>How sure are you?</h2>
    <fieldset class="conf-opts"><legend class="sr-only">Confidence</legend>${["Not yet", "A little", "Mostly", "I can do it and explain it"].map((l, v) => `<label><input type="radio" name="conf" value="${v}" ${Number(p.conf) === v ? "checked" : ""}> ${l}</label>`).join("")}</fieldset>
    <label class="check-line"><input type="checkbox" name="checked" ${p.checked ? "checked" : ""}> A parent, guardian or teacher has checked my work on this unit</label>
    <div class="actions"><button class="btn sun">Save my progress</button>${next ? `<a class="btn" href="#/unit/${encodeURIComponent(next.id)}?s=${encodeURIComponent(s.id)}">Next unit →</a>` : ""}${prev ? `<a class="btn ghost" href="#/unit/${encodeURIComponent(prev.id)}?s=${encodeURIComponent(s.id)}">← Previous</a>` : ""}</div>
    <p class="src">Status: <strong>${esc({ new: "not started", started: "started", growing: "growing", secure: "secure" }[L.unitStatus(lr.units[id])])}</strong>. A unit is secure when you can explain it and your best answer scores 6 out of 8, or when a grown-up has checked it.</p></form>`;
}
const mathKeys = k => `<div class="mathkeys" role="toolbar" aria-label="Maths keyboard">${L.MATH_KEYS.map(([lab, ins, name]) => `<button type="button" class="mk" data-mk="${esc(ins)}" data-for="ans-${k}" aria-label="Insert ${esc(name)}">${esc(lab)}</button>`).join("")}<span class="mk-hint">Type like 3/4, x^2, sqrt(9) or [[1,2],[3,4]]</span></div>`;

function feedbackHTML(fb) {
  return `<div class="fb-box" role="status"><p class="fb-score"><strong>${fb.score} / ${fb.max}</strong> ${esc(fb.summary)}</p><ul>${fb.parts.map(x => `<li class="fbp-${x.got}"><span class="fb-dots" aria-label="${x.got} of 2">${"●".repeat(x.got)}${"○".repeat(2 - x.got)}</span> <strong>${esc(x.label)}:</strong> ${esc(x.tip)}</li>`).join("")}</ul><p class="src">${esc(fb.note)}</p></div>`;
}

/* ---------- Placement check ---------- */
export function diagnosticView(id) {
  const s = L.findSubject(catalogue(), id); if (!s) return missing();
  const t = catalogue()[s.track], items = L.diagnosticItems(s), prior = learner().diag[s.id]?.answers || {};
  return `${crumbs([["#/learn", "Learner Studio"], ["#/learn/" + t.id, t.name], ["#/learn/" + encodeURIComponent(s.id), s.name], ["", "Placement check"]])}
  <header class="page-head"><div><p class="eyebrow">Placement check · about 5 minutes</p><h1>Where should you start in ${esc(s.name)}?</h1>
  <p>Here are ${items.length} goals from across the subject. For each one, be honest: could you do it today? There are no marks and no wrong answers. Your result suggests a starting module.</p></div></header>
  <form id="diagForm" data-subject="${esc(s.id)}" class="diag">${items.map((it, k) => `<fieldset class="card diag-item"><legend><span class="di-n">${k + 1}</span> ${esc(it.text)}</legend><p class="src">Module: ${esc(it.moduleTitle)}</p>
    <div class="diag-opts">${[[3, "Yes, and I could explain it"], [2, "Mostly"], [1, "Only a little"], [0, "Not yet"]].map(([v, l]) => `<label><input type="radio" name="${esc(it.id)}" value="${v}" ${String(prior[it.id]) === String(v) ? "checked" : ""} required> ${l}</label>`).join("")}</div></fieldset>`).join("")}
    <div class="actions"><button class="btn primary big">See my starting point</button></div></form>`;
}

/* ---------- 13-week term planner ---------- */
let termOpts = {};
export function termView(id) {
  const s = L.findSubject(catalogue(), id); if (!s) return missing();
  const t = catalogue()[s.track], o = termOpts[id] || {}, p = L.termPlan(s, o);
  const lr = learner();
  return `${crumbs([["#/learn", "Learner Studio"], ["#/learn/" + t.id, t.name], ["#/learn/" + encodeURIComponent(s.id), s.name], ["", "Term plan"]])}
  <header class="page-head"><div><p class="eyebrow">13-week term · six two-week cycles + consolidation</p><h1>${esc(s.name)}: my term plan</h1>
  <p>New units each week, and quick look-backs at about 3 and 10 weeks so learning sticks (spaced retrieval). ${p.left > 0 ? `This plan covers ${p.covered} of ${p.total} units; plan a second term for the rest.` : `All ${p.total} units fit in this term.`}</p></div>
  <div class="actions"><button class="btn" data-l="printTerm">Print</button><button class="btn ghost" data-l="dlTerm" data-subject="${esc(s.id)}">Download</button></div></header>
  <form class="filters" id="termForm" data-subject="${esc(s.id)}"><label>Start from<select name="fromModule">${s.modules.map((m, i) => `<option value="${i}" ${Number(o.fromModule || 0) === i ? "selected" : ""}>${esc(short(modLabel(m), 60))}</option>`).join("")}</select></label>
    <label>New units per week<select name="perWeek"><option value="0">Automatic (${p.per})</option>${[1, 2, 3, 4, 5, 6].map(n => `<option ${Number(o.perWeek) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></form>
  <ol class="term-grid">${p.weeks.map(w => `<li class="wk ${w.consolidation ? "wk-cons" : `cyc-${w.cycle % 2 ? "a" : "b"}`}"><h3>Week ${w.week}${w.cycle ? ` <span>Cycle ${w.cycle}</span>` : " <span>Consolidation</span>"}</h3>
    ${w.consolidation ? `<p>Review your weakest module, redo two practice answers you found hard, and take the placement check again to see how far you have come.</p>` : ""}
    ${w.fresh.length ? `<p class="wk-k">New</p><ul>${w.fresh.map(u => `<li class="u-${L.unitStatus(lr.units[u.id])}"><a href="#/unit/${encodeURIComponent(u.id)}?s=${encodeURIComponent(s.id)}">${esc(short(u.text, 70))}</a></li>`).join("")}</ul>` : ""}
    ${w.review.length ? `<p class="wk-k">Look back (quick check)</p><ul class="wk-rev">${w.review.map(u => `<li><a href="#/unit/${encodeURIComponent(u.id)}?s=${encodeURIComponent(s.id)}">${esc(short(u.text, 60))}</a></li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>`;
}
function termText(s) {
  const p = L.termPlan(s, termOpts[s.id] || {});
  return `# ${s.name}: 13-week term plan\n\n` + p.weeks.map(w => `## Week ${w.week}${w.consolidation ? " (consolidation)" : ` (cycle ${w.cycle})`}\n` + (w.fresh.length ? "New:\n" + w.fresh.map(u => `- ${u.text}`).join("\n") + "\n" : "") + (w.review.length ? "Look back:\n" + w.review.map(u => `- ${u.text}`).join("\n") + "\n" : "") + (w.consolidation ? "Review your weakest module and retake the placement check.\n" : "")).join("\n") + "\nMade with Caribbean LearningOS (caribbeanlearningos.com).\n";
}

/* ---------- Family view ---------- */
export function familyView() {
  const rep = L.familyReport(catalogue(), learner());
  const today = new Date().toLocaleDateString(undefined, { dateStyle: "long" });
  return `<section class="hero family-hero"><div class="hero-text"><p class="eyebrow">Family view · weekly report</p><h1>See the learning, not just the grade.</h1>
    <p class="lede">What has been studied, what is secure, and the one thing to focus on next, for every subject. Built from this device only: nothing about your child is sent to us.</p>
    <div class="actions"><button class="btn primary" data-l="printFamily">Print this week's report</button><a class="btn" href="#/learn">Open the Learner Studio</a></div></div><div class="hero-wave" aria-hidden="true"></div></section>
  ${rep.subjects.length ? `<p class="print-only report-date">Weekly learning report · ${esc(today)} · Caribbean LearningOS</p>
  <section class="tiles" aria-label="This week">
    <div class="tile"><span class="n">${rep.daysActive}</span><span class="l">day${rep.daysActive === 1 ? "" : "s"} studied</span><span class="s">in the last 7 days</span></div>
    <div class="tile"><span class="n">${rep.unitsThisWeek}</span><span class="l">unit${rep.unitsThisWeek === 1 ? "" : "s"} worked on</span><span class="s">in the last 7 days</span></div>
    <div class="tile"><span class="n">${rep.secureTotal}</span><span class="l">unit${rep.secureTotal === 1 ? "" : "s"} secure</span><span class="s">across all subjects</span></div>
    <div class="tile"><span class="n">${rep.subjects.length}</span><span class="l">subject${rep.subjects.length === 1 ? "" : "s"}</span><span class="s">in progress</span></div></section>
  <div class="fam-grid">${rep.subjects.map(s => `<article class="card fam-card"><header>${ring(s.pct)}<div><h2>${esc(s.name)}</h2><p>${esc(s.track)} · Level ${s.earned.n}: <strong>${esc(s.earned.name)}</strong>${s.confirmed > 1 ? ` · confirmed to level ${s.confirmed}` : ""}</p></div></header>
    <ul class="fam-facts"><li><span>Secure</span><strong>${s.secure} of ${s.total} units</strong></li>${s.strong ? `<li><span>Strongest</span><strong>${esc(short(s.strong.title, 60))}</strong> ${statusTag(s.strong.status)}</li>` : ""}${s.focus ? `<li><span>Focus next</span><strong>${esc(short(s.focus.title, 60))}</strong> ${statusTag(s.focus.status)}</li>` : ""}<li><span>Last studied</span><strong>${s.last ? esc(new Date(s.last).toLocaleDateString()) : "—"}</strong></li></ul>
    <p class="fam-next">${esc(s.next)}</p><a class="btn small" href="#/learn/${encodeURIComponent(s.id)}">Open ${esc(s.name)}</a></article>`).join("")}</div>
  <section class="card fam-tips"><h2>Five ways to help at home</h2><ol><li>Ask your child to <strong>teach you</strong> one unit. Explaining is the best test of understanding.</li><li>Keep sessions <strong>short and regular</strong>: 25 minutes, most days, beats one long night.</li><li>Praise <strong>effort and strategy</strong> ("you checked your working"), not just marks.</li><li>Use the <strong>term plan</strong>: the look-back weeks are what make learning last.</li><li>Confirm a new level only after you have <strong>seen the work</strong> together.</li></ol></section>`
  : `<section class="card empty-fam"><h2>No learning recorded on this device yet</h2><p>When your child studies in the Learner Studio on this device, their progress appears here: subjects, levels, strengths and the next focus.</p><a class="btn primary" href="#/learn">Start in the Learner Studio</a></section>`}
  <p class="src">This view reads progress saved in this browser. On a shared computer, each learner should use their own browser profile. Clear it any time in Settings.</p>`;
}

/* ---------- Events ---------- */
function touch(id, sid, patch) {
  const lr = learner(), cur = lr.units[id] || {};
  lr.units[id] = { ...cur, ...patch, at: new Date().toISOString() };
  lr.recent = [{ id, s: sid }, ...lr.recent.filter(r => r.id !== id)].slice(0, 8);
  S.save();
}
export function handleLearnSubmit(f) {
  if (f.classList.contains("pcheck")) {
    const id = f.dataset.unit, k = Number(f.dataset.k), sid = f.dataset.subject, w = where(id, sid);
    const u = L.studyUnit(w.m.units.find(x => x.id === id), w.s.track, w.s.name);
    const ans = f.answer.value, fb = L.autoFeedback(ans, u), cur = learner().units[id] || {};
    touch(id, sid, { ans: { ...(cur.ans || {}), [k]: ans.slice(0, 4000) }, best: Math.max(cur.best || 0, fb.score) });
    f.querySelector(".fb").innerHTML = feedbackHTML(fb); ctx.say(`Feedback: ${fb.score} out of 8.`);
    return true;
  }
  if (f.id === "confForm") {
    const d = new FormData(f), conf = d.get("conf");
    touch(f.dataset.unit, f.dataset.subject, { conf: conf === null ? (learner().units[f.dataset.unit]?.conf ?? 0) : Number(conf), checked: d.get("checked") === "on" });
    ctx.say("Progress saved on this device."); ctx.route(); return true;
  }
  if (f.id === "signoffForm") {
    const lr = learner(), lvl = Number(f.dataset.level);
    lr.signoffs.push({ id: uid("so"), subject: f.dataset.subject, level: lvl, role: new FormData(f).get("role"), at: new Date().toISOString() });
    S.save(); ctx.say(`Level ${lvl} confirmed.`); ctx.route(); return true;
  }
  if (f.id === "mockSetup") {
    const s = L.findSubject(catalogue(), f.dataset.subject), d = new FormData(f);
    const paper = L.mockPaper(s, s.track, { questions: Number(d.get("questions")), minutes: Number(d.get("minutes")) });
    mock = { subject: s.id, paper, answers: {}, flags: {}, left: paper.minutes * 60 };
    stopTimer(); timerId = setInterval(tick, 1000); ctx.route(); window.scrollTo(0, 0); ctx.say(`Clock started: ${paper.minutes} minutes.`); return true;
  }
  if (f.id === "mockForm") return true;
  if (f.id === "diagForm") {
    learner().diag[f.dataset.subject] = { answers: Object.fromEntries(new FormData(f).entries()), at: new Date().toISOString() };
    S.save(); location.hash = "#/learn/" + encodeURIComponent(f.dataset.subject); ctx.say("Placement saved. Your suggested starting module is shown."); return true;
  }
  return false;
}
export function handleLearnChange(e) {
  const f = e.target.form;
  if (e.target.dataset?.flag && mock) { mock.flags[e.target.dataset.flag] = e.target.checked; e.target.closest(".mq")?.classList.toggle("flagged", e.target.checked); return true; }
  if (f?.id === "termForm") { termOpts[f.dataset.subject] = { fromModule: Number(f.fromModule.value), perWeek: Number(f.perWeek.value) }; ctx.route(); return true; }
  return false;
}
export function handleLearnInput(e) {
  const ta = e.target;
  if (ta.tagName === "TEXTAREA" && ta.dataset.math === "1") { previewMath(ta); return true; }
  if (ta.dataset?.mq && mock) { mock.answers[ta.dataset.mq] = ta.value; const pr = document.querySelector(".mock-prog"); if (pr) pr.textContent = `${Object.values(mock.answers).filter(a => a.trim()).length} of ${mock.paper.questions.length} answered`; return true; }
  return false;
}
function previewMath(ta) {
  const out = document.getElementById("mp-" + ta.id.split("-")[1]); if (!out) return;
  out.innerHTML = "";
  const bits = L.mathBits(ta.value);
  out.innerHTML = bits.length ? `<p class="mp-k">How your maths looks</p>${bits.map(l => L.toMathML(l)).join("")}` : "";
}
export async function handleLearnClick(e) {
  const mk = e.target.closest("[data-mk]");
  if (mk) {
    const ta = document.getElementById(mk.dataset.for); if (!ta) return true;
    const ins = mk.dataset.mk, a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
    ta.value = ta.value.slice(0, a) + ins + ta.value.slice(b);
    const caret = a + (ins.indexOf("( )") >= 0 ? ins.indexOf("( )") + 1 : ins.indexOf("[[") >= 0 ? 2 : ins.length);
    ta.focus(); ta.setSelectionRange(caret, caret); previewMath(ta); return true;
  }
  const b = e.target.closest("[data-l]"); if (!b) return false;
  const a = b.dataset.l;
  if (a === "speak") { speak(b.dataset.text, b); return true; }
  if (a === "mic") { toggleMic(b); return true; }
  if (a === "rev") {
    const lr = learner(), id = b.dataset.id, w = where(id, b.dataset.s);
    const item = { id, text: w.m.units.find(x => x.id === id).text, subject: w.s.id, subjectName: w.s.name, track: w.t.name };
    lr.units[id] = L.applyReview(lr.units[id], b.dataset.r); S.save();
    reviewDone[id] = { rating: b.dataset.r, next: lr.units[id].rev.due, item };
    const y = scrollY; ctx.route(); scrollTo(0, y); ctx.say("Saved."); return true;
  }
  if (a === "mockSubmit") { const left = mock.paper.questions.filter(q => !(mock.answers[q.n] || "").trim()).length; if (left && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = `${left} unanswered: press again to mark`; return true; } finishMock(); return true; }
  if (a === "mockQuit") { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Press again to abandon"; return true; } stopTimer(); mock = null; ctx.route(); return true; }
  if (a === "mockAgain") { mock = null; ctx.route(); return true; }
  if (a === "toTracks") { document.getElementById("learnTracks")?.scrollIntoView({ behavior: "smooth" }); return true; }
  if (a === "printTerm" || a === "printFamily") { window.print(); return true; }
  if (a === "dlTerm") { const s = L.findSubject(catalogue(), b.dataset.subject); ctx.download(`${s.name} term plan.md`.replace(/[^\w .-]/g, ""), new Blob([termText(s)], { type: "text/markdown" })); return true; }
  if (a === "aiFeedback") {
    const f = b.closest("form"), id = f.dataset.unit, k = Number(f.dataset.k), w = where(id, f.dataset.subject);
    const ans = f.answer.value.trim(); if (!ans) { ctx.say("Write an answer first."); return true; }
    const q = L.studyUnit(w.m.units.find(x => x.id === id), w.s.track, w.s.name).checks[k].q;
    const box = f.querySelector(".fb"); box.innerHTML = `<p class="src" role="status">Asking AI for feedback…</p>`;
    try {
      const text = await callAI(S.getAI(), "You give feedback to a Caribbean school learner on one practice answer. Be warm, specific and brief (under 150 words). Give: two strengths, two next steps, and say clearly if anything looks factually wrong. Do not write the full answer for them. Do not invent curriculum facts; if unsure, say to check with the teacher. Plain text, British spelling.",
        `Curriculum goal: ${w.m.units.find(x => x.id === id).text}\nQuestion: ${q}\nLearner's answer:\n${ans.slice(0, 3000)}`, { maxTokens: 500 });
      box.innerHTML = `<div class="fb-box ai"><p class="prov prov-ai">AI feedback: a draft, check with your teacher</p><p>${esc(text).replace(/\n/g, "<br>")}</p></div>`;
    } catch (err) { box.innerHTML = `<p class="src">AI feedback isn't available right now (${esc(err.message)}). Use Check my answer instead.</p>`; }
    return true;
  }
  return false;
}

/* ---------- Read aloud and voice answers (browser speech; nothing stored) ---------- */
const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;
const Rec = () => typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
let speakingBtn = null, rec = null;
function speak(text, btn) {
  if (!canSpeak()) return;
  const was = speakingBtn === btn && speechSynthesis.speaking;
  speechSynthesis.cancel(); if (speakingBtn) { speakingBtn.setAttribute("aria-pressed", "false"); speakingBtn = null; }
  if (was) return;
  const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices();
  u.voice = vs.find(v => /en[-_](JM|TT|BB)/i.test(v.lang)) || vs.find(v => /en[-_]GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  u.rate = Number(learner().rate || 0.95);
  u.onend = () => { btn?.setAttribute("aria-pressed", "false"); if (speakingBtn === btn) speakingBtn = null; };
  btn?.setAttribute("aria-pressed", "true"); speakingBtn = btn;
  speechSynthesis.speak(u);
}
const speakBtn = (text, label = "Read aloud") => canSpeak() ? `<button type="button" class="btn small say-btn" data-l="speak" data-text="${esc(text)}" aria-pressed="false">🔊 ${esc(label)}</button>` : "";
const micBtn = forId => Rec() ? `<button type="button" class="btn small mic-btn" data-l="mic" data-for="${esc(forId)}" aria-pressed="false">🎤 Speak my answer</button>` : "";
function toggleMic(btn) {
  const R = Rec(); if (!R) return;
  if (rec) { rec.stop(); return; }
  const ta = document.getElementById(btn.dataset.for); if (!ta) return;
  rec = new R(); rec.lang = "en-GB"; rec.interimResults = false; rec.continuous = true;
  rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) { ta.value = (ta.value ? ta.value.replace(/\s*$/, " ") : "") + e.results[i][0].transcript.trim(); ta.dispatchEvent(new Event("input", { bubbles: true })); } };
  rec.onend = () => { btn.setAttribute("aria-pressed", "false"); btn.textContent = "🎤 Speak my answer"; rec = null; };
  rec.onerror = ev => ctx.say(ev.error === "not-allowed" ? "Allow the microphone to use voice answers." : "Voice typing stopped.");
  btn.setAttribute("aria-pressed", "true"); btn.textContent = "■ Stop listening"; rec.start();
  ctx.say("Listening. Speak your answer, then press Stop.");
}
if (typeof window !== "undefined") window.addEventListener("hashchange", () => { if (canSpeak()) speechSynthesis.cancel(); rec?.stop(); if (!location.hash.startsWith("#/mock")) stopTimer(); });

/* ---------- Daily review ---------- */
let reviewDone = {};
export function reviewView() {
  const lr = learner(), d = L.dueUnits(catalogue(), lr);
  const items = d.today.concat(Object.keys(reviewDone).filter(id => !d.today.find(x => x.id === id)).map(id => reviewDone[id].item));
  return `${crumbs([["#/learn", "Learner Studio"], ["", "Today's review"]])}
  <header class="page-head"><div><p class="eyebrow">Daily review · about 10 minutes</p><h1>Today's 10</h1>
  <p>Units you studied before, brought back just as you are about to forget them. For each one: say or write what you remember, check the hint, then be honest about how it went. Units you know well come back less often.</p></div></header>
  ${items.length ? `<p class="count" role="status">${Object.keys(reviewDone).length} of ${items.length} done${d.due > d.today.length ? ` · ${d.due - d.today.length} more waiting for another day` : ""}</p>
  <ol class="rev-list">${items.map((it, k) => { const done = reviewDone[it.id]; const u = L.studyUnit(where(it.id, it.subject).m.units.find(x => x.id === it.id), where(it.id, it.subject).s.track, it.subjectName);
    return `<li class="card rev ${done ? "rev-done" : ""}"><p class="ck-kind">${esc(it.track)} · ${esc(it.subjectName)}</p><h2>${esc(short(it.text, 160))}</h2>
      ${done ? `<p class="rev-res">${{ got: "✓ Got it", hard: "◐ Hard", forgot: "↺ Forgot" }[done.rating]}. Next review ${esc(new Date(done.next).toLocaleDateString(undefined, { dateStyle: "medium" }))}.</p>`
      : `<p>${esc(u.checks[0].q)}</p><details class="hint"><summary>Show a hint</summary><p>${esc(u.steps[0].t)}</p>${u.keyWords.length ? `<p class="kw">Key words: ${u.keyWords.map(w => `<span>${esc(w)}</span>`).join("")}</p>` : ""}</details>
      <div class="actions">${speakBtn(it.text + ". " + u.checks[0].q, "Read")}<button class="btn rv-forgot" data-l="rev" data-r="forgot" data-id="${esc(it.id)}" data-s="${esc(it.subject)}">↺ Forgot</button><button class="btn rv-hard" data-l="rev" data-r="hard" data-id="${esc(it.id)}" data-s="${esc(it.subject)}">◐ Hard</button><button class="btn primary" data-l="rev" data-r="got" data-id="${esc(it.id)}" data-s="${esc(it.subject)}">✓ Got it</button>
      <a class="btn ghost" href="#/unit/${encodeURIComponent(it.id)}?s=${encodeURIComponent(it.subject)}">Open the unit</a></div>`}</li>`; }).join("")}</ol>`
  : `<section class="card empty-fam"><h2>${Object.keys(lr.units).length ? "All caught up!" : "Nothing to review yet"}</h2><p>${Object.keys(lr.units).length ? "No units are due today. Come back tomorrow, or study a new unit." : "Study a few units in the Learner Studio. They will come back here a day later for a quick check."}</p><a class="btn primary" href="#/learn">Open the Learner Studio</a></section>`}`;
}

/* ---------- Mock exam ---------- */
let mock = null, timerId = null;
function stopTimer() { clearInterval(timerId); timerId = null; }
const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, "0")}`;
const unitFor = q => { const w = where(q.id); return L.studyUnit(w.m.units.find(x => x.id === q.id), w.s.track, w.s.name); };
export function mockView(id) {
  const s = L.findSubject(catalogue(), id); if (!s) return missing();
  const t = catalogue()[s.track], ex = examFor(s, s.track), lr = learner();
  const head = crumbs([["#/learn", "Learner Studio"], ["#/learn/" + t.id, t.name], ["#/learn/" + encodeURIComponent(s.id), s.name], ["", "Mock exam"]]);
  if (mock && mock.subject === s.id && mock.result) return head + mockResultView(s, t, ex);
  if (mock && mock.subject === s.id && !mock.result) return head + mockRunView(s);
  const past = (lr.mocks || []).filter(m => m.subject === s.id).slice(-5).reverse();
  return `${head}<header class="page-head"><div><p class="eyebrow">${esc(t.name)} · timed practice</p><h1>${esc(s.name)} mock exam</h1>
    <p>Written questions drawn from across the syllabus, against the clock. When you finish (or time runs out), you get a mark for each answer from the rubric, a breakdown by module, and what to study next.</p></div></header>
  <div class="two"><form class="card mock-setup" id="mockSetup" data-subject="${esc(s.id)}"><h2>Set up your paper</h2>
    <label>Questions<select name="questions">${[4, 6, 8, 10].map(n => `<option ${n === 6 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <label>Time<select name="minutes"><option value="0">Suggested for the marks</option>${[20, 30, 45, 60, 90].map(n => `<option value="${n}">${n} minutes</option>`).join("")}</select></label>
    <button class="btn primary big">Start the clock</button>
    <p class="src">Rubric marks reward complete, well-reasoned answers. They are practice estimates, not CXC grades.</p></form>
  <section class="card"><h2>The real exam</h2>${ex ? `<ul class="exam-struct">${(ex.structure || []).map(c => `<li><strong>${esc(c.component)}</strong>: ${esc(c.format)}${c.duration ? ` · ${esc(c.duration)}` : ""}${c.weight ? ` · ${esc(c.weight)}` : ""}</li>`).join("")}</ul>
    <p>Practise the multiple-choice paper with official specimen papers:</p><ul>${(ex.pastPaperSources || []).map(p => `<li><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a></li>`).join("")}</ul><p><a href="#/exams/${esc(ex.id)}">Full exam guide and examiners' advice</a></p>`
    : `<p>See the <a href="#/exams">Exams Hub</a> for this exam's structure and official past-paper sources.</p>`}
    ${past.length ? `<h3>Your recent mocks</h3><ul class="mock-past">${past.map(m => `<li><strong>${m.pct}%</strong> · ${m.n} questions · ${esc(new Date(m.at).toLocaleDateString())}</li>`).join("")}</ul>` : ""}</section></div>`;
}
function mockRunView(s) {
  const p = mock.paper;
  return `<div class="mock-bar" role="timer" aria-live="off"><strong>${esc(s.name)} mock</strong><span id="mockTimer" class="mock-time">${fmtTime(mock.left)}</span><span class="mock-prog">${Object.values(mock.answers).filter(a => a.trim()).length} of ${p.questions.length} answered</span><button class="btn sun" data-l="mockSubmit">Finish and mark</button></div>
  <form id="mockForm" class="mock-paper">${p.questions.map(q => `<section class="card mq ${mock.flags[q.n] ? "flagged" : ""}" id="mq-${q.n}"><p class="ck-kind">Question ${q.n} · ${q.marks} marks · ${esc(short(q.moduleTitle, 50))}</p>
    <label for="mqa-${q.n}"><strong>${esc(q.prompt)}</strong></label>
    <div class="actions">${speakBtn(q.prompt, "Read")}${micBtn("mqa-" + q.n)}<label class="check-line flag"><input type="checkbox" data-flag="${q.n}" ${mock.flags[q.n] ? "checked" : ""}> Flag to come back</label></div>
    <textarea id="mqa-${q.n}" data-mq="${q.n}" rows="7">${esc(mock.answers[q.n] || "")}</textarea></section>`).join("")}
  <div class="actions"><button type="button" class="btn sun big" data-l="mockSubmit">Finish and mark</button><button type="button" class="btn ghost" data-l="mockQuit">Abandon this mock</button></div></form>`;
}
function mockResultView(s, t, ex) {
  const r = mock.result, used = mock.paper.minutes * 60 - mock.left;
  return `<header class="page-head"><div><p class="eyebrow">Mock result · ${esc(t.name)}</p><h1>${esc(s.name)}: ${r.got} / ${r.of} (${r.pct}%)</h1>
    <p>Time used ${fmtTime(used)} of ${mock.paper.minutes}:00 · ${r.rows.filter(x => x.answered).length} of ${r.rows.length} answered${mock.timedOut ? " · time ran out" : ""}</p></div>${ring(r.pct, true)}</header>
  <section class="card"><h2>By module</h2><ul class="mod-break">${r.modules.map(m => `<li><span>${esc(m.title)}</span><strong>${m.got}/${m.of}</strong>${bar(m.pct, `${m.pct}%`)}</li>`).join("")}</ul>
    ${r.weakest ? `<p class="fam-next">Study next: ${esc(r.weakest.title)}. Open the subject and work through that module's units, then try another mock.</p>` : ""}</section>
  ${r.rows.map(x => `<details class="card mq-res"><summary><strong>Question ${x.n}</strong> · ${x.got}/${x.marks} marks ${x.answered ? "" : "· not answered"}</summary><p><em>${esc(mock.paper.questions[x.n - 1].prompt)}</em></p>${x.answered ? `<blockquote class="my-ans">${esc(mock.answers[x.n]).replace(/\n/g, "<br>")}</blockquote>${feedbackHTML(x.fb)}` : ""}</details>`).join("")}
  <div class="actions"><button class="btn primary" data-l="mockAgain">Try a new paper</button><a class="btn" href="#/learn/${encodeURIComponent(s.id)}">Back to ${esc(s.name)}</a></div>
  <p class="src">Marks are rubric estimates of how complete and well-reasoned each answer is. Ask your teacher to check accuracy against the mark scheme.</p>`;
}
function tick() {
  if (!mock || mock.result) return stopTimer();
  mock.left -= 1;
  const el = document.getElementById("mockTimer"); if (el) { el.textContent = fmtTime(mock.left); el.classList.toggle("low", mock.left <= 300); if (mock.left === 300) ctx.say("Five minutes left."); }
  if (mock.left <= 0) { mock.timedOut = true; finishMock(); }
}
function finishMock() {
  stopTimer(); mock.left = Math.max(0, mock.left);
  mock.result = L.markMock(mock.paper, mock.answers, unitFor);
  const lr = learner(); lr.mocks ||= []; lr.mocks.push({ subject: mock.subject, pct: mock.result.pct, n: mock.paper.questions.length, at: new Date().toISOString() }); lr.mocks = lr.mocks.slice(-50);
  S.save(); ctx.route(); window.scrollTo(0, 0); ctx.say(`Marked: ${mock.result.pct} percent.`);
}
