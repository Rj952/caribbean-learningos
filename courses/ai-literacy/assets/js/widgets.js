/* Interactive tools — Created by Dr. Rohan Jowallah. All rights reserved. */
(function () {
  "use strict";
  const KEY = "alpl.v1";
  const Store = {
    all() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    get(k, d) { const a = this.all(); return k in a ? a[k] : d; },
    set(k, v) { const a = this.all(); a[k] = v; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  };
  window.Store = Store;

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.esc = esc;
  function toast(msg) { const t = document.getElementById("toast"); if (!t) return; t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600); }
  window.toast = toast;
  function download(name, text) {
    const b = new Blob([text], { type: "text/markdown" }); const a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  window.downloadText = download;
  async function copy(text) { try { await navigator.clipboard.writeText(text); toast("Copied to clipboard"); } catch (e) { toast("Select the text and copy it manually"); } }

  /* Generic field form bound to Store */
  function fieldForm(el, key, fields) {
    const data = Store.get(key, {});
    el.insertAdjacentHTML("beforeend", fields.map(f => `
      <label for="${key}-${f.id}">${esc(f.label)}${f.hint ? ` <span class="hint">${esc(f.hint)}</span>` : ""}</label>
      ${f.type === "input" ? `<input type="text" id="${key}-${f.id}" data-f="${f.id}" value="${esc(data[f.id] || "")}">`
        : `<textarea id="${key}-${f.id}" data-f="${f.id}" rows="${f.rows || 3}">${esc(data[f.id] || "")}</textarea>`}`).join(""));
    el.addEventListener("input", e => {
      const f = e.target.dataset.f; if (!f) return;
      const d = Store.get(key, {}); d[f] = e.target.value; Store.set(key, d);
      el.dispatchEvent(new CustomEvent("formchange"));
    });
    return () => Store.get(key, {});
  }
  function mdFrom(title, fields, data) {
    return `# ${title}\n\n${fields.map(f => `## ${f.label}\n\n${(data[f.id] || "_(blank)_").trim()}\n`).join("\n")}\n---\nAI Literacy, Pedagogy & Leadership · Created by Dr. Rohan Jowallah\n`;
  }

  const W = {};

  /* ---------------- Week 1: capability sorter ---------------- */
  W.sorter = (el) => {
    const items = [
      ["Drafting three versions of a quiz at different reading levels", "good", "Producing variations quickly is a genuine strength. Still check every answer."],
      ["Supplying five real, correctly cited journal articles from memory", "weak", "Without search or your documents it predicts what a reference looks like, so citations are often invented."],
      ["Explaining a concept as if to a first-year and then a graduate student", "good", "Shifting level and register is one of its most useful teaching abilities."],
      ["Knowing what happened at your institution last week", "weak", "It knows nothing beyond its training data unless connected to current sources."],
      ["Treating every group of learners fairly by default", "weak", "Models inherit bias from training data; equity has to be checked, not assumed."],
      ["Turning your rough notes into a structured outline", "good", "Structuring messy text is a reliable strength."],
      ["Deciding whether AI use is ethically right for your class", "weak", "Ethical judgement stays with you. CARE in Week 4 gives you a method."],
      ["Brainstorming examples set in a Caribbean or Global South context", "good", "Good at brainstorming — but check for accuracy and stereotype with ACRE."]
    ];
    const saved = Store.get("w1.sorter", {});
    el.innerHTML = `<div class="tool"><h3>Strength or blind spot? <span class="pill">Sorter</span></h3>
      <p class="sub">Decide whether generative AI is usually <b>good at</b> or <b>weak at</b> each task.</p>
      <div class="items">${items.map((it, i) => `<div class="item" data-i="${i}"><div>${esc(it[0])}</div>
        <div class="choice" role="group" aria-label="Your answer"><button data-v="good">Good at</button><button data-v="weak">Weak at</button></div><div class="fb" hidden></div></div>`).join("")}</div>
      <p class="score" aria-live="polite"></p></div>`;
    const score = el.querySelector(".score");
    function paint() {
      let right = 0, done = 0;
      el.querySelectorAll(".item").forEach(row => {
        const i = row.dataset.i, v = saved[i], it = items[i], fb = row.querySelector(".fb");
        row.querySelectorAll("button").forEach(b => { b.className = ""; b.setAttribute("aria-pressed", b.dataset.v === v); if (v && b.dataset.v === v) b.className = v === it[1] ? "right" : "wrong"; });
        if (v) { done++; if (v === it[1]) right++; fb.hidden = false; fb.textContent = (v === it[1] ? "Yes. " : "Not quite. ") + it[2]; }
      });
      score.textContent = done ? `${right} of ${done} matched the evidence.` : "";
      if (done === items.length) Store.set("w1.sorter.done", true);
    }
    el.addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; saved[b.closest(".item").dataset.i] = b.dataset.v; Store.set("w1.sorter", saved); paint(); });
    paint();
  };

  /* ---------------- Confidence self-assessment ---------------- */
  const CONF = [
    "I can explain how generative AI produces its outputs",
    "I can choose and evaluate an AI tool for a teaching purpose",
    "I can write prompts that reliably give me useful output",
    "I can spot inaccurate or biased AI output",
    "I know what student data must never enter an AI tool",
    "I can reason through an ethical dilemma about AI in teaching",
    "I can design learning activities that use AI to deepen thinking",
    "I can redesign an assessment for the AI era",
    "I can teach my students to use AI responsibly",
    "I can lead colleagues in adopting AI responsibly"
  ];
  window.CONF = CONF;
  W.confidence = (el, wk) => {
    const point = wk.n <= 1 ? 1 : wk.n <= 4 ? 4 : 8;
    const key = "conf.w" + point; const data = Store.get(key, {});
    el.innerHTML = `<div class="tool"><h3>AI Confidence Self-Assessment <span class="pill blue">Week ${point} point</span></h3>
      <p class="sub">Rate each statement: 1 = not at all confident, 5 = very confident. You will compare Weeks 1, 4 and 8 in your Logbook.</p>
      ${CONF.map((c, i) => `<div class="item"><div id="cf${point}-${i}">${esc(c)}</div>
        <div class="scale" role="group" aria-labelledby="cf${point}-${i}">${[1, 2, 3, 4, 5].map(v => `<button data-i="${i}" data-v="${v}" aria-pressed="${data[i] == v}" aria-label="${v}">${v}</button>`).join("")}</div></div>`).join("")}
      <p class="score" aria-live="polite"></p></div>`;
    const sc = el.querySelector(".score");
    const paint = () => { const d = Store.get(key, {}); const vals = Object.values(d); sc.textContent = vals.length ? `Answered ${vals.length} of ${CONF.length} · average ${(vals.reduce((a, b) => a + +b, 0) / vals.length).toFixed(1)}` : ""; };
    el.addEventListener("click", e => {
      const b = e.target.closest("button[data-v]"); if (!b) return;
      const d = Store.get(key, {}); d[b.dataset.i] = +b.dataset.v; Store.set(key, d);
      b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); paint();
    });
    paint();
  };

  /* ---------------- Week 2: CRAFT builder ---------------- */
  W.craft = (el) => {
    const F = [
      { id: "c", label: "Context", hint: "Learners, course, level, prior knowledge, setting", ph: "First-year undergraduates in an online introductory sociology course of 45; many are first-generation students." },
      { id: "r", label: "Role", hint: "The expertise you want the AI to draw on", ph: "Act as an experienced instructional designer who specialises in active learning." },
      { id: "a", label: "Action", hint: "The specific task, starting with a verb", ph: "Design three discussion questions on social stratification that move from recall to evaluation." },
      { id: "f", label: "Format", hint: "The shape and length of the output", ph: "A numbered list; each question followed by one sentence naming its Bloom's level." },
      { id: "t", label: "Threshold", hint: "Your standards: reading level, context, accessibility, no invented facts, flag uncertainty", ph: "Plain English at about a Grade 10 reading level; include one Caribbean or Global South example; do not invent statistics; flag anything you are unsure of." }
    ];
    const d = Store.get("w2.craft", {});
    el.innerHTML = `<div class="tool"><h3>CRAFT Prompt Builder <span class="pill">Live</span></h3>
      <p class="sub">Fill each element. Your prompt assembles below and the Threshold check updates as you type.</p>
      <div class="row"><button class="btn small ghost" data-act="example">Load the worked example</button></div>
      ${F.map(f => `<label for="cr-${f.id}">${f.label} <span class="hint">${f.hint}</span></label><textarea id="cr-${f.id}" data-f="${f.id}" rows="2" placeholder="${esc(f.ph)}">${esc(d[f.id] || "")}</textarea>`).join("")}
      <label class="check" style="margin-top:1rem"><input type="checkbox" data-f="ask" ${d.ask ? "checked" : ""}> Add: "Before you begin, ask me up to three questions that would improve your answer."</label>
      <div class="meter" aria-live="polite"></div>
      <div class="out" aria-label="Assembled prompt"></div>
      <label for="cr-name">Name this prompt <span class="hint">e.g. Lab report feedback</span></label><input type="text" id="cr-name">
      <div class="row"><button class="btn" data-act="copy">Copy prompt</button><button class="btn blue" data-act="save">Save to my Prompt Library</button></div>
      <div class="lib"></div></div>`;
    const out = el.querySelector(".out"), meter = el.querySelector(".meter"), lib = el.querySelector(".lib");
    const val = id => (el.querySelector(`[data-f="${id}"]`).value || "").trim();
    function build() {
      const parts = [["Role", val("r")], ["Context", val("c")], ["Task", val("a")], ["Format", val("f")], ["Standards", val("t")]].filter(p => p[1]);
      let txt = parts.map(p => p[1]).join("\n\n");
      if (el.querySelector('[data-f="ask"]').checked) txt += "\n\nBefore you begin, ask me up to three questions that would improve your answer.";
      return txt;
    }
    function paint() {
      const t = val("t").toLowerCase(), all = F.every(f => val(f.id));
      const checks = [
        ["All five elements", all],
        ["Reading level or audience", /(reading|grade|level|plain)/.test(t)],
        ["Cultural or local context", /(caribbean|global south|local|context|culture|african|latin|asian|region)/.test(t)],
        ["Guards against invented facts", /(invent|fabricat|verif|source|cite|accura)/.test(t)],
        ["Asks it to flag uncertainty", /(unsure|uncertain|flag|confidence)/.test(t)],
        ["Accessibility named", /(access|screen reader|udl|disab|alt text|dyslex)/.test(t)]
      ];
      meter.innerHTML = checks.map(c => `<span class="${c[1] ? "ok" : ""}">${c[1] ? "✓" : "○"} ${c[0]}</span>`).join("");
      const b = build(); out.textContent = b || "Your prompt will appear here.";
    }
    function paintLib() {
      const L = Store.get("library", []);
      lib.innerHTML = L.length ? `<h4 style="font:1.3rem var(--head);margin:1rem 0 .4rem">My Prompt Library (${L.length})</h4>` + L.map((p, i) => `<details><summary>${esc(p.name)} · ${esc(p.date)}</summary><pre>${esc(p.text)}</pre><div class="row" style="padding:0 .8rem .6rem"><button class="btn small ghost" data-del="${i}">Remove</button></div></details>`).join("") +
        `<div class="row"><button class="btn small" data-act="export">Download library (.md)</button></div>` : "";
    }
    el.addEventListener("input", e => { const f = e.target.dataset.f; if (!f) return; const s = Store.get("w2.craft", {}); s[f] = e.target.type === "checkbox" ? e.target.checked : e.target.value; Store.set("w2.craft", s); paint(); });
    el.addEventListener("click", e => {
      const a = e.target.dataset.act, del = e.target.dataset.del;
      if (a === "example") { F.forEach(f => { el.querySelector(`[data-f="${f.id}"]`).value = f.ph; }); const s = {}; F.forEach(f => s[f.id] = f.ph); Store.set("w2.craft", s); paint(); }
      if (a === "copy") copy(build());
      if (a === "save") { const txt = build(); if (!txt) return toast("Write your prompt first"); const nf = el.querySelector("#cr-name"); const name = nf.value.trim() || val("a").slice(0, 50) || "Untitled prompt"; nf.value = ""; const L = Store.get("library", []); L.push({ name, text: txt, date: new Date().toLocaleDateString("en-GB") }); Store.set("library", L); paintLib(); toast("Saved to your Prompt Library"); }
      if (a === "export") { const L = Store.get("library", []); download("my-prompt-library.md", "# My CRAFT Prompt Library\n\n" + L.map(p => `## ${p.name} (${p.date})\n\n${p.text}\n\n**Iterations and ACRE notes:**\n\n`).join("\n")); }
      if (del !== undefined) { const L = Store.get("library", []); L.splice(+del, 1); Store.set("library", L); paintLib(); }
    });
    paint(); paintLib();
  };

  /* ---------------- Week 3: ACRE evaluator ---------------- */
  W.acre = (el) => {
    const lenses = [
      ["Accuracy", "Are facts, figures, dates and citations correct and verifiable?"],
      ["Completeness", "Does it cover what learners need? What is missing?"],
      ["Relevance", "Does it fit my outcomes, level and context?"],
      ["Equity", "Who is represented, and how? Could any learner be excluded or stereotyped?"]
    ];
    const d = Store.get("w3.acre", { s: {}, n: {} });
    el.innerHTML = `<div class="tool"><h3>ACRE Evaluator <span class="pill">Decision rule built in</span></h3>
      <label for="acre-what">What are you evaluating?</label><input type="text" id="acre-what" data-x="what" value="${esc(d.what || "")}" placeholder="e.g. AI-generated case study on consent">
      ${lenses.map((l, i) => `<div class="item"><b>${l[0]}</b> <span class="hint">${l[1]}</span>
        <div class="scale" role="group" aria-label="${l[0]} score">${[1, 2, 3, 4].map(v => `<button data-l="${i}" data-v="${v}" aria-pressed="${d.s[i] == v}">${v}</button>`).join("")}</div>
        <label for="acre-n${i}" class="sr">${l[0]} notes</label><input type="text" id="acre-n${i}" data-n="${i}" value="${esc(d.n[i] || "")}" placeholder="Evidence or issue"></div>`).join("")}
      <div class="result" aria-live="polite"></div>
      <div class="row"><button class="btn small" data-act="dl">Download this evaluation</button><button class="btn small ghost" data-act="reset">Start a new evaluation</button></div></div>`;
    const res = el.querySelector(".result");
    function paint() {
      const s = d.s, n = Object.keys(s).length;
      if (n < 4) { res.innerHTML = `<h4>Score all four lenses</h4><p>1 = unusable · 2 = major issues · 3 = minor fixes · 4 = ready as is</p>`; return; }
      let dec, why;
      if (s[0] <= 2 || s[3] <= 2) { dec = s[0] == 1 || s[3] == 1 ? "Discard" : "Revise before use"; why = "Accuracy or Equity scored 2 or lower. These two lenses cannot be traded off against the others."; }
      else if (Object.values(s).every(v => v == 4)) { dec = "Use as is"; why = "All four lenses are at 4. Keep a note of what you verified."; }
      else { dec = "Use with minor revisions"; why = "Fix the lower-scoring lenses, then use."; }
      res.innerHTML = `<h4>${dec}</h4><p>${why}</p>`;
    }
    el.addEventListener("click", e => {
      const b = e.target.closest("button[data-l]");
      if (b) { d.s[b.dataset.l] = +b.dataset.v; Store.set("w3.acre", d); b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); paint(); }
      if (e.target.dataset.act === "dl") download("acre-evaluation.md", `# ACRE evaluation: ${d.what || ""}\n\n| Lens | Score | Evidence |\n|---|---|---|\n${lenses.map((l, i) => `| ${l[0]} | ${d.s[i] || ""} | ${d.n[i] || ""} |`).join("\n")}\n\n**Decision:** ${res.querySelector("h4").textContent}\n`);
      if (e.target.dataset.act === "reset") { Store.set("w3.acre", { s: {}, n: {} }); W.acre(el); }
    });
    el.addEventListener("input", e => { if (e.target.dataset.n !== undefined) d.n[e.target.dataset.n] = e.target.value; if (e.target.dataset.x) d.what = e.target.value; Store.set("w3.acre", d); });
    paint();
  };

  /* ---------------- Week 3: spot the bias ---------------- */
  W.spotbias = (el) => {
    const spots = {
      a: "Names: every character has the same cultural background. Ask for names that reflect your learners.",
      b: "Household assumption: a two-parent family with a car is presented as the norm.",
      c: "Invented statistic: no source is given. Accuracy fails until verified — it almost certainly cannot be.",
      d: "Deficit framing: one group is cast as needing to 'catch up' rather than described by its strengths.",
      e: "Gendered roles: caring work is given to the mother and technical work to the father."
    };
    const found = new Set(Store.get("w3.spots", []));
    el.innerHTML = `<div class="tool"><h3>Spot the reef <span class="pill mango">Find 5 issues</span></h3>
      <p class="sub">An AI produced this reading passage for an international foundation class. Select every phrase that fails ACRE.</p>
      <div class="passage">
        <button class="spot" data-s="a">Emily and Jack Thompson</button> spend every weekend the same way.
        <button class="spot" data-s="b">Their parents drive them to the library in the family car</button> each Saturday morning.
        <button class="spot" data-s="c">Studies show that 87% of successful students read for two hours every weekend.</button>
        Their teacher says that pupils from <button class="spot" data-s="d">poorer neighbourhoods need to catch up with children like Emily and Jack</button>.
        After lunch, <button class="spot" data-s="e">Mum bakes while Dad fixes the computer</button>, and the children finish their homework.
      </div>
      <div class="fbs" aria-live="polite"></div></div>`;
    const fbs = el.querySelector(".fbs");
    function paint() {
      el.querySelectorAll(".spot").forEach(s => s.classList.toggle("found", found.has(s.dataset.s)));
      fbs.innerHTML = [...found].map(k => `<div class="fb">${esc(spots[k])}</div>`).join("") + (found.size === 5 ? `<div class="result"><h4>All five found</h4><p>Now write the CRAFT Threshold that would have prevented each one.</p></div>` : `<p><b>${found.size} of 5</b> found.</p>`);
    }
    el.addEventListener("click", e => { const s = e.target.closest(".spot"); if (!s) return; found.add(s.dataset.s); Store.set("w3.spots", [...found]); paint(); });
    paint();
  };

  /* ---------------- Week 4: CARE decision lab ---------------- */
  W.care = (el) => {
    const cases = [
      ["The feedback assistant", "A lecturer with 180 students wants AI to draft first-round feedback on lab reports. Students have not been told."],
      ["The detector flag", "A detector marks a multilingual student's essay as '92% AI'. The student says they used only a grammar checker."],
      ["The accessibility shortcut", "A department proposes AI-generated captions and summaries for all lecture recordings instead of a captioning service."],
      ["The ban", "A colleague proposes banning all AI use in first-year courses to protect foundational skills."],
      ["My own case", "Describe a real decision you face."]
    ];
    const S = [
      { id: "consider", t: "Consider", q: "What is proposed, and why? Who is affected — students, staff, families, the institution, the community? Whose voice is missing?" },
      { id: "analyse", t: "Analyse", q: "Benefits and harms for each stakeholder. Legal, privacy, integrity, equity, environmental and labour issues. Who has least power to object?" },
      { id: "reflect", t: "Reflect", q: "Which values and principles apply (respect, beneficence, justice; your institution's)? What assumptions are you bringing?" },
      { id: "evaluate", t: "Evaluate", q: "Option A, Option B, your decision, how you will monitor it, and when you will review it." }
    ];
    const d = Store.get("w4.care", { c: 0, step: 0 });
    el.innerHTML = `<div class="tool"><h3>CARE Decision Lab <span class="pill">4 stages</span></h3>
      <label for="care-case">Choose a case</label><select id="care-case">${cases.map((c, i) => `<option value="${i}" ${d.c == i ? "selected" : ""}>${esc(c[0])}</option>`).join("")}</select>
      <p class="fb case-text"></p>
      <div class="stepper" role="tablist" aria-label="CARE stages">${S.map((s, i) => `<button role="tab" data-step="${i}" aria-selected="${d.step == i}">${i + 1}. ${s.t}</button>`).join("")}</div>
      <div class="stage"></div>
      <div class="row"><button class="btn small ghost" data-act="prev">Back</button><button class="btn small" data-act="next">Next stage</button><button class="btn blue small" data-act="dl">Download decision record</button></div></div>`;
    const stage = el.querySelector(".stage"), ct = el.querySelector(".case-text");
    function paint() {
      ct.textContent = cases[d.c][1];
      el.querySelectorAll("[data-step]").forEach(b => b.setAttribute("aria-selected", b.dataset.step == d.step));
      const s = S[d.step], k = `${d.c}.${s.id}`;
      stage.innerHTML = `<label for="care-t">${s.t} <span class="hint">${s.q}</span></label><textarea id="care-t" rows="6" data-k="${k}">${esc(d[k] || "")}</textarea>`;
    }
    el.addEventListener("change", e => { if (e.target.id === "care-case") { d.c = +e.target.value; d.step = 0; Store.set("w4.care", d); paint(); } });
    el.addEventListener("input", e => { const k = e.target.dataset.k; if (k) { d[k] = e.target.value; Store.set("w4.care", d); } });
    el.addEventListener("click", e => {
      const st = e.target.dataset.step, a = e.target.dataset.act;
      if (st !== undefined) { d.step = +st; }
      if (a === "next") d.step = Math.min(3, d.step + 1);
      if (a === "prev") d.step = Math.max(0, d.step - 1);
      if (a === "dl") { download("care-decision-record.md", `# CARE decision record: ${cases[d.c][0]}\n\n${cases[d.c][1]}\n\n` + S.map(s => `## ${s.t}\n\n${(d[`${d.c}.${s.id}`] || "_(blank)_")}\n`).join("\n") + `\n---\nAI Literacy, Pedagogy & Leadership · CARE framework by Dr. Rohan Jowallah\n`); return; }
      if (st !== undefined || a) { Store.set("w4.care", d); paint(); }
    });
    paint();
  };

  /* ---------------- Week 5: SAMR sorter ---------------- */
  W.samr = (el) => {
    const L = ["Substitution", "Augmentation", "Modification", "Redefinition"];
    const items = [
      ["AI writes the quiz you would have written yourself.", 0, "Same task, new tool, no functional change."],
      ["AI produces the same quiz at three reading levels.", 1, "Same task, with a functional improvement."],
      ["Students run ACRE on an AI answer, find its errors and write a better one.", 2, "The task itself is redesigned around critique."],
      ["Students interview an AI persona of a historical figure, then compare its account with primary sources and analyse what the model gets wrong and why.", 3, "A task that was not possible before."],
      ["AI drafts feedback that you edit before returning it.", 1, "The feedback task is the same, made faster and more consistent."],
      ["Nursing students rehearse a difficult conversation with an AI role-play patient, then debrief against a rubric.", 2, "Practice is restructured into repeatable simulation with reflection. Some would argue Redefinition — discuss it at your check-in."]
    ];
    const saved = Store.get("w5.samr", {});
    el.innerHTML = `<div class="tool"><h3>Where on SAMR? <span class="pill">Sorter</span></h3>
      <p class="sub">Higher is not always better. Choose the level each use sits at.</p>
      ${items.map((it, i) => `<div class="item" data-i="${i}"><div>${esc(it[0])}</div><div class="choice" role="group" aria-label="SAMR level">${L.map((l, j) => `<button data-v="${j}">${l}</button>`).join("")}</div><div class="fb" hidden></div></div>`).join("")}</div>`;
    function paint() {
      el.querySelectorAll(".item").forEach(r => { const i = r.dataset.i, v = saved[i], it = items[i], fb = r.querySelector(".fb");
        r.querySelectorAll("button").forEach(b => { b.className = ""; b.setAttribute("aria-pressed", b.dataset.v == v); if (v !== undefined && b.dataset.v == v) b.className = v == it[1] ? "right" : "wrong"; });
        if (v !== undefined) { fb.hidden = false; fb.textContent = (v == it[1] ? "Agreed: " : `Most would say ${L[it[1]]}: `) + it[2]; } });
    }
    el.addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; saved[b.closest(".item").dataset.i] = +b.dataset.v; Store.set("w5.samr", saved); paint(); });
    paint();
  };

  /* ---------------- Week 5: AI use level finder ---------------- */
  W.aias = (el) => {
    const Q = [
      { q: "What must this assessment prove?", o: [["Foundational skill done unaided (e.g. basic writing, calculation, recall)", 1], ["The student's own ideas and planning, with their own final product", 2], ["Writing or problem-solving developed with support and reflection", 3], ["Judgement in directing, critiquing and improving AI-assisted work", 4], ["Creativity in doing something new with AI", 5]] },
      { q: "Where is it completed?", o: [["Supervised, in class", 0], ["Unsupervised, at home", 1]] },
      { q: "Do all students have equal access to an approved AI tool?", o: [["Yes", 1], ["No, or not sure", 0]] }
    ];
    const LV = {
      1: ["Level 1 · No AI", "Run it under supervised conditions. A level 1 rule on an unsupervised take-home task cannot be relied on."],
      2: ["Level 2 · AI for planning", "AI may help brainstorm and outline. The final product is the student's. Ask for a short planning log."],
      3: ["Level 3 · AI collaboration", "AI may help draft and refine; the student evaluates, edits and discloses. Assess the process and reflection, not only the product."],
      4: ["Level 4 · Full AI", "AI may be used throughout. Assess the student's direction, critique and judgement — for example, an annotated ACRE review of the AI's work."],
      5: ["Level 5 · AI exploration", "Students use AI creatively to do something new. Assess originality, method and critical reflection."]
    };
    const a = Store.get("w5.aias", {});
    el.innerHTML = `<div class="tool"><h3>AI Use Level Finder <span class="pill blue">Based on levelled AI assessment scales</span></h3>
      ${Q.map((q, i) => `<div class="item"><b>${esc(q.q)}</b><div class="choice" role="group">${q.o.map((o, j) => `<button data-q="${i}" data-j="${j}" aria-pressed="${a[i] == j}">${esc(o[0])}</button>`).join("")}</div></div>`).join("")}
      <div class="result" aria-live="polite"></div></div>`;
    const res = el.querySelector(".result");
    function paint() {
      if (Object.keys(a).length < 3) { res.innerHTML = `<h4>Answer all three questions</h4>`; return; }
      let lvl = Q[0].o[a[0]][1]; const supervised = a[1] == 0, access = a[2] == 0;
      let note = LV[lvl][1];
      if (lvl === 1 && !supervised) note = "Your outcome needs unaided work, but the task is unsupervised. Either move it into class, add an oral check, or redesign for Level 2 with a planning log.";
      if (lvl >= 3 && !access) note += " Equity warning: not every student has equal access. Provide an approved tool for all, or offer a non-AI route of equal value.";
      res.innerHTML = `<h4>${LV[lvl][0]}</h4><p>${note}</p><p class="hint">Bring this recommendation to your check-in. Your consultant will test it against your programme's rules.</p>`;
    }
    el.addEventListener("click", e => { const b = e.target.closest("button[data-q]"); if (!b) return; a[b.dataset.q] = +b.dataset.j; Store.set("w5.aias", a); b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); paint(); });
    paint();
  };

  /* ---------------- Week 6: UDL planner ---------------- */
  W.udl = (el) => {
    const fields = [
      { id: "act", label: "The activity or assessment", type: "input" },
      { id: "eng", label: "Engagement", hint: "Choice, relevance, belonging — e.g. AI-generated scenarios set in students' own communities" },
      { id: "rep", label: "Representation", hint: "Audio versions, simplified summaries, glossaries, translations, visual organisers" },
      { id: "exp", label: "Action and expression", hint: "Ways to respond in writing, audio, video or diagram; AI-supported drafting with disclosure" }
    ];
    const barriers = ["A paid tier is needed for the feature I rely on", "Some students have weak or costly internet", "Some students use phones, not laptops", "I have not tested it with a screen reader", "It performs poorly in local languages or Creole", "Students must create an account that collects personal data"];
    el.innerHTML = `<div class="tool"><h3>UDL × AI Planner <span class="pill">Inclusion check</span></h3><div class="ff"></div>
      <h4 style="font:1.3rem var(--head);margin:1.2rem 0 .3rem">Barrier scan</h4><p class="hint">Tick every statement that is true for your design.</p>
      <div class="bars-list">${barriers.map((b, i) => `<label class="check" style="font-weight:400"><input type="checkbox" data-b="${i}" ${Store.get("w6.bar", {})[i] ? "checked" : ""}> ${esc(b)}</label>`).join("<br>")}</div>
      <div class="result" aria-live="polite"></div>
      <div class="row"><button class="btn small" data-act="dl">Download plan</button></div></div>`;
    const get = fieldForm(el.querySelector(".ff"), "w6.udl", fields);
    const res = el.querySelector(".result");
    const paint = () => { const b = Store.get("w6.bar", {}); const n = Object.values(b).filter(Boolean).length;
      res.innerHTML = n ? `<h4>${n} barrier${n > 1 ? "s" : ""} to remove</h4><p>For each, provide an equal alternative or an institution-funded route. No student should need to pay, own a laptop or give up personal data to take part.</p>` : `<h4>No barriers ticked</h4><p>Test it anyway — with a screen reader, on a phone, on a slow connection.</p>`; };
    el.addEventListener("change", e => { if (e.target.dataset.b !== undefined) { const b = Store.get("w6.bar", {}); b[e.target.dataset.b] = e.target.checked; Store.set("w6.bar", b); paint(); } });
    el.addEventListener("click", e => { if (e.target.dataset.act === "dl") { const b = Store.get("w6.bar", {}); download("udl-ai-plan.md", mdFrom("UDL × AI plan", fields, get()) + `\n## Barriers to remove\n\n${barriers.filter((x, i) => b[i]).map(x => "- " + x).join("\n") || "_None ticked_"}\n`); } });
    paint();
  };

  /* ---------------- Week 7: Kotter ladder + canvas ---------------- */
  W.kotter = (el) => {
    const steps = ["Create urgency grounded in student needs, not fear", "Build a guiding coalition that includes sceptics", "Form a shared vision for AI in your context", "Communicate it often and plainly", "Remove barriers: time, tool access, unclear policy", "Generate short-term wins and share them", "Consolidate gains and widen the circle", "Anchor practice in policy, workload and promotion"];
    const d = Store.get("w7.kotter", {});
    el.innerHTML = `<div class="tool"><h3>Change Ladder <span class="pill">Kotter's eight steps</span></h3><p class="sub">For each rung, note one concrete action in your department.</p>
      ${steps.map((s, i) => `<div class="item"><label for="k${i}" style="margin:0">${i + 1}. ${esc(s)}</label><input type="text" id="k${i}" data-k="${i}" value="${esc(d[i] || "")}"></div>`).join("")}
      <div class="row"><span class="prog-k"></span></div></div>`;
    const p = el.querySelector(".prog-k");
    const paint = () => { const n = steps.filter((s, i) => (Store.get("w7.kotter", {})[i] || "").trim()).length; p.innerHTML = `<b>${n} of 8</b> rungs planned.`; };
    el.addEventListener("input", e => { const k = e.target.dataset.k; if (k === undefined) return; const x = Store.get("w7.kotter", {}); x[k] = e.target.value; Store.set("w7.kotter", x); paint(); });
    paint();
  };
  const CANVAS = [
    { id: "goal", label: "Goal", hint: "What will change for students?" },
    { id: "act", label: "Actions and timeline" },
    { id: "res", label: "Resources and support needed" },
    { id: "ppl", label: "Allies and sceptics to involve" },
    { id: "risk", label: "Risks and mitigations" },
    { id: "meas", label: "Measures of impact", hint: "Learning, equity, integrity, practice, student voice" },
    { id: "rev", label: "Review date", type: "input" }
  ];
  W.canvas = (el) => {
    el.innerHTML = `<div class="tool"><h3>Implementation Canvas <span class="pill mango">Bring to check-in</span></h3><div class="ff"></div>
      <div class="row"><button class="btn small" data-act="dl">Download canvas</button></div></div>`;
    const get = fieldForm(el.querySelector(".ff"), "w7.canvas", CANVAS);
    el.addEventListener("click", e => { if (e.target.dataset.act === "dl") download("implementation-canvas.md", mdFrom("Implementation canvas", CANVAS, get())); });
  };

  /* ---------------- Week 8: 12-month plan ---------------- */
  const PLAN = [
    { id: "goals", label: "Three goals for the next 12 months" },
    { id: "courses", label: "Courses and assessments affected" },
    { id: "students", label: "How I will build students' AI literacy" },
    { id: "measures", label: "Success measures" },
    { id: "challenges", label: "Anticipated challenges and supports" },
    { id: "pd", label: "My own development commitments" },
    { id: "cop", label: "My community of practice", hint: "Who, how often, first topic" }
  ];
  W.plan = (el) => {
    el.innerHTML = `<div class="tool"><h3>My 12-Month AI Integration Plan <span class="pill">Final</span></h3><div class="ff"></div>
      <div class="row"><button class="btn small" data-act="dl">Download plan</button></div></div>`;
    const get = fieldForm(el.querySelector(".ff"), "w8.plan", PLAN);
    el.addEventListener("click", e => { if (e.target.dataset.act === "dl") download("my-ai-integration-plan.md", mdFrom("My 12-month AI integration plan", PLAN, get())); });
  };

  window.WIDGETS = W;
})();
