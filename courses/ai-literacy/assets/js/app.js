/* AI Literacy, Pedagogy & Leadership — app
   Created by Dr. Rohan Jowallah. All rights reserved. */
(function () {
  "use strict";
  const C = window.COURSE, S = window.Store, W = window.WIDGETS, esc = window.esc;
  const main = document.getElementById("main");
  document.getElementById("yr").textContent = new Date().getFullYear();
  const STEPS = [["watch", "Watch"], ["learn", "Learn"], ["try", "Try"], ["discuss", "Discuss"], ["reflect", "Reflect"], ["read", "Read"]];
  const MAX_AGE = { news: 21, policy: 60, practice: 60, research: 180 }; // days; older items are never shown
  const CAT = { news: "News", research: "New research", policy: "Policy & legislation", practice: "Practice & ideas" };

  /* ---------- progress + gating ---------- */
  const unlocked = () => { const u = S.get("unlocked", [1]); return u.includes(1) ? u : [1, ...u]; };
  const isOpen = n => unlocked().includes(n);
  const doneSet = n => S.get("done.w" + n, {});
  const pct = n => Math.round(100 * STEPS.filter(s => doneSet(n)[s[0]]).length / STEPS.length);
  async function sha(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  async function tryCode(n, raw) {
    const code = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!code) return false;
    const h = await sha("alpl:" + code);
    if (h !== C.checkpointHashes[n]) return false;
    const u = unlocked(); if (!u.includes(n + 1)) u.push(n + 1);
    S.set("unlocked", u); S.set("checkin.w" + n, new Date().toISOString());
    return true;
  }

  /* ---------- live pulse data ---------- */
  let PULSE = null;
  async function pulse() {
    if (PULSE) return PULSE;
    try {
      const r = await fetch("data/pulse.json", { cache: "no-store" });
      const j = await r.json(); const now = Date.now();
      j.items = (j.items || []).filter(it => {
        const t = Date.parse(it.date); if (isNaN(t)) return false;
        const age = (now - t) / 864e5; return age >= -1 && age <= (MAX_AGE[it.category] || 30);
      }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
      PULSE = j;
    } catch (e) { PULSE = { items: [], generated_at: null, error: true }; }
    return PULSE;
  }
  const fmtDate = d => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const card = it => `<article class="pulse-card"><span><span class="pill ${it.category === "research" ? "blue" : it.category === "policy" ? "mango" : ""}">${esc(CAT[it.category] || it.category)}</span></span>
    <a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)}</a>
    <span class="src">${esc(it.source || "")} · ${fmtDate(it.date)}</span></article>`;

  /* ---------- views ---------- */
  function setNav(k) { document.querySelectorAll("[data-nav]").forEach(a => { if (a.dataset.nav === k) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); }

  function voyageSVG() {
    const W_ = 1200, H = 430, xs = C.weeks.map((_, i) => 90 + i * 146), ys = xs.map((x, i) => 215 + Math.sin(i * 1.15) * 95);
    let d = `M 0 ${ys[0] + 20}`; xs.forEach((x, i) => { d += i ? ` S ${x - 73} ${ys[i]} ${x} ${ys[i]}` : ` L ${x} ${ys[i]}`; }); d += ` L ${W_} ${ys[7] - 10}`;
    const ports = C.weeks.map((w, i) => {
      const open = isOpen(w.n), p = pct(w.n), done = p === 100, top = i % 2 === 0;
      const fill = done ? "#FFD21F" : open ? "#FFF4C9" : "#19B4F0";
      return `<g class="port" tabindex="0" role="link" aria-label="Week ${w.n}: ${esc(w.title)}. ${open ? (done ? "Complete" : p + "% done") : "Opens after check-in " + (w.n - 1)}" data-n="${w.n}">
        <circle class="ring" cx="${xs[i]}" cy="${ys[i]}" r="34" fill="${fill}" stroke="#071A5C" stroke-width="5" ${open ? "" : 'stroke-dasharray="7 6"'}/>
        <text x="${xs[i]}" y="${ys[i] + 12}" text-anchor="middle" font-size="34" fill="#071A5C" style="font-family:Gloock,Georgia,serif;font-weight:400">${w.n}</text>
        <text x="${xs[i]}" y="${top ? ys[i] - 52 : ys[i] + 66}" text-anchor="middle" font-size="15" fill="#FFF4C9">${esc(w.port)}</text>
        ${open ? "" : `<text x="${xs[i]}" y="${top ? ys[i] - 72 : ys[i] + 86}" text-anchor="middle" font-size="12" fill="#FFD21F">in the fog</text>`}
      </g>`;
    }).join("");
    const houses = xs.slice(0, 7).map((x, i) => {
      const lx = x + 73, ly = (ys[i] + ys[i + 1]) / 2 + (i % 2 ? 58 : -58), lit = isOpen(i + 2);
      return `<g aria-hidden="true"><path d="M ${lx - 9} ${ly + 22} L ${lx - 6} ${ly - 8} L ${lx + 6} ${ly - 8} L ${lx + 9} ${ly + 22} Z" fill="#FFF4C9" stroke="#071A5C" stroke-width="3"/>
        <rect x="${lx - 6}" y="${ly + 2}" width="12" height="5" fill="#1740E0"/><rect x="${lx - 8}" y="${ly - 16}" width="16" height="8" fill="${lit ? "#FFD21F" : "#071A5C"}" stroke="#071A5C" stroke-width="3"/>
        ${lit ? `<path d="M ${lx + 8} ${ly - 12} L ${lx + 46} ${ly - 26} L ${lx + 46} ${ly + 2} Z" fill="#FFD21F" opacity=".55"/>` : ""}</g>`;
    }).join("");
    let squares = ""; for (let k = 0; k < 14; k++) squares += `<rect x="${1080 + (k % 7) * 14}" y="${30 + Math.floor(k / 7) * 14}" width="9" height="9" fill="#FFD21F" opacity="${0.35 + (k % 7) / 10}"/>`;
    return `<svg class="voyage" viewBox="0 0 ${W_} ${H}" role="group" aria-label="Course voyage chart: eight ports with a consultant lighthouse between each">
      <defs><pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#19B4F0" stroke-opacity=".25" stroke-width="1"/></pattern></defs>
      <rect width="${W_}" height="${H}" fill="url(#g)"/><circle cx="1150" cy="40" r="120" fill="#FFD21F" opacity=".18"/>${squares}
      <path d="${d}" fill="none" stroke="#071A5C" stroke-width="14" stroke-linecap="round" opacity=".6"/>
      <path d="${d}" fill="none" stroke="#FFD21F" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>
      ${houses}${ports}
      <text x="24" y="${H - 22}" font-size="14" fill="#FFF4C9">Lighthouses = check-ins with your consultant</text></svg>`;
  }

  async function home() {
    setNav("home");
    const total = C.weeks.reduce((a, w) => a + pct(w.n), 0) / C.weeks.length, next = C.weeks.find(w => isOpen(w.n) && pct(w.n) < 100) || C.weeks.find(w => !isOpen(w.n)) || C.weeks[7];
    main.innerHTML = `
    <section class="hero"><div class="sun" aria-hidden="true"></div><div class="wrap">
      <p class="kicker">An eight-week course for educators and academic leaders</p>
      <h1>From first prompt to <em>leading</em> <span class="mark-sun">AI in teaching</span></h1>
      <p class="lede">${esc(C.strap)}. Hands-on, consultant-guided, and refreshed every 24 hours with the news, research and legislation shaping AI in education worldwide.</p>
      <div class="actions"><a class="btn" href="#/week/${next.n}">${total > 0 ? "Continue the voyage" : "Begin at Port 1"}</a><a class="btn ghost" href="#/pulse">See today's Live Pulse</a></div>
      <div class="hero-stats"><div><b>8</b>ports (weeks)</div><div><b>7</b>consultant check-ins</div><div><b>12</b>interactive tools</div><div><b>24h</b>update cycle</div></div>
    </div><svg class="wave" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 Q 150 0 300 50 T 600 50 T 900 50 T 1200 50 V90 H0Z" fill="#19B4F0"/></svg></section>

    <section class="chart-sec"><div class="wrap">
      <p class="kicker">Your voyage chart</p><h2>Eight ports. A <span class="mark">lighthouse</span> between each.</h2>
      <p style="max-width:60ch">You can explore each open port at your own pace. To sail on, you check in with your consultant, who reviews your work and gives you the code for the next port. Progress so far: <b>${Math.round(total)}%</b>.</p>
      ${voyageSVG()}
      <div class="legend"><span><i style="background:#FFD21F"></i>Complete</span><span><i style="background:#FFF4C9"></i>Open</span><span><i style="background:#19B4F0;border-style:dashed"></i>In the fog — opens after check-in</span></div>
    </div></section>

    <section class="band-sun"><div class="wrap">
      <p class="kicker">The instruments on board</p><h2 style="font-size:clamp(2rem,4.5vw,3.2rem)">Four frameworks, one cycle</h2>
      <p style="max-width:62ch">CARE decides <i>whether</i>. CRAFT shapes the <i>request</i>. ACRE checks the <i>result</i>. SAMR judges the <i>impact</i> on learning.</p>
      <div class="grid g4">${C.frameworks.map(f => `<div class="fw"><h3>${f.key}</h3><div class="name">${esc(f.name)}</div><q>${esc(f.q)}</q><div class="when"><b>${esc(f.when)}</b> · ${esc(f.owner)}</div></div>`).join("")}</div>
    </div></section>

    <section><div class="wrap"><p class="kicker">Four domains of AI literacy</p>
      <div class="grid g4">${C.domains.map(d => `<div class="domain"><h3>${esc(d.name)}</h3><p>${esc(d.text)}</p></div>`).join("")}</div></div></section>

    <section class="lh"><div class="wrap grid g2">
      <div><p class="kicker" style="color:var(--lagoon)">Why a consultant-guided course</p><h2>You never sail <span class="mark-sun">alone</span></h2>
        <p>AI changes too quickly, and every institution is too different, for a course to be followed blindly. At every lighthouse, Dr. Jowallah reviews your work, tailors the next port to your context, and answers the questions no website can.</p></div>
      <ol><li><b>Explore the port.</b> Watch, learn, try the tools, discuss and reflect.</li><li><b>Request a check-in.</b> One button sends a summary of your progress.</li><li><b>Meet your consultant.</b> Your work is reviewed and your next steps are set.</li><li><b>Receive your code.</b> The next port clears from the fog.</li></ol>
    </div></section>

    <section><div class="wrap"><p class="kicker"><span class="beat" aria-hidden="true"></span>Live Pulse · refreshed every 24 hours</p>
      <h2 style="font-size:clamp(2rem,4.5vw,3rem)">What changed in AI and education <span class="mark">this week</span></h2>
      <div class="grid g3" id="pulse-home"><p>Loading the latest…</p></div>
      <p style="margin-top:1.4rem"><a class="btn blue" href="#/pulse">Open the full Live Pulse</a></p></div></section>`;
    main.querySelectorAll(".port").forEach(g => { const go = () => location.hash = "#/week/" + g.dataset.n; g.addEventListener("click", go); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
    const P = await pulse(), box = document.getElementById("pulse-home");
    if (box) box.innerHTML = P.items.length ? P.items.slice(0, 6).map(card).join("") : `<div class="empty">The first daily update is on its way. Fresh items appear here within 24 hours.</div>`;
  }

  function lighthouse(n, mode) {
    // mode "after": shown at the end of week n (code n opens n+1). mode "locked": week n is closed, needs code n-1
    const codeFor = mode === "after" ? n : n - 1, already = mode === "after" && isOpen(n + 1);
    const last = codeFor === 8;
    const subj = encodeURIComponent(`Check-in request · Week ${codeFor} · AI Literacy, Pedagogy & Leadership`);
    const name = S.get("name", "");
    const done = STEPS.filter(s => doneSet(codeFor)[s[0]]).map(s => s[1]).join(", ") || "none yet";
    const refl = (S.get("reflect.w" + codeFor, "") || "").slice(0, 600);
    const body = encodeURIComponent(`Dear Dr. Jowallah,\n\nI would like to book my Week ${codeFor} check-in.\n\nName: ${name}\nSteps completed: ${done}\n\nMy reflection so far:\n${refl || "(not yet written)"}\n\nQuestions I would like to discuss:\n\n\nThank you.`);
    return `<div class="lighthouse"><div class="beam" aria-hidden="true"></div>
      <p class="kicker" style="color:var(--lagoon)">Lighthouse ${codeFor} · consultant check-in</p>
      <h2 style="font-size:2rem">${already ? "Check-in complete" : last ? "Your final check-in" : mode === "locked" ? `Port ${n} opens after check-in ${codeFor}` : `Check in to sail on to Port ${n + 1}`}</h2>
      ${already ? `<p>Port ${n + 1} is open. <a style="color:var(--sun)" href="#/week/${n + 1}">Continue to Week ${n + 1}</a>.</p>` : `
      <p>${esc(C.weeks[codeFor - 1].checkin)}</p>
      <div class="row"><a class="btn" href="mailto:${C.consultantEmail}?subject=${subj}&body=${body}">Request my check-in</a></div>
      <form class="row codeform" data-n="${codeFor}" style="margin-top:1.2rem"><label for="code${codeFor}" style="margin:0;color:var(--salt)">Code from your consultant</label>
        <input id="code${codeFor}" type="text" autocomplete="off" spellcheck="false" placeholder="e.g. WORD-0000"><button class="btn small" type="submit">Unlock</button></form>
      <p class="msg" aria-live="polite"></p>`}</div>`;
  }
  function bindCodeForms() {
    main.querySelectorAll(".codeform").forEach(f => f.addEventListener("submit", async e => {
      e.preventDefault(); const n = +f.dataset.n, msg = f.parentElement.querySelector(".msg");
      if (await tryCode(n, f.querySelector("input").value)) { msg.className = "msg good"; msg.textContent = n === 8 ? "Voyage complete — your completion record is open." : `Port ${n + 1} is clear of the fog.`; window.toast("Unlocked"); setTimeout(() => location.hash = n === 8 ? "#/complete" : "#/week/" + (n + 1), 900); }
      else { msg.className = "msg bad"; msg.textContent = "That code was not recognised. Check it with your consultant."; }
    }));
  }

  async function week(n) {
    const w = C.weeks[n - 1]; if (!w) return home();
    setNav("");
    const open = isOpen(n);
    const head = `<header class="wk-head"><div class="num" aria-hidden="true">${n}</div><div class="wrap">
      <div class="meta"><span class="pill">${esc(w.module)}</span><span class="pill blue">${esc(w.port)}</span>${w.due ? `<span class="pill mango">Due: ${esc(w.due)}</span>` : ""}</div>
      <h1>${esc(w.title)}</h1><p class="hook">${esc(w.hook)}</p>${w.live ? `<p style="position:relative"><b style="color:var(--sun)">Live:</b> ${esc(w.live)}</p>` : ""}</div></header>`;
    if (!open) {
      main.innerHTML = head + `<div class="wrap"><div class="fog-veil"><h2>This port is still in the fog</h2><p>Here is what waits for you:</p><ul class="objectives">${w.objectives.map(o => `<li>${esc(o)}</li>`).join("")}</ul></div>${lighthouse(n, "locked")}<p style="margin:2rem 0"><a href="#/week/${n - 1}">Back to Week ${n - 1}</a></p></div>`;
      bindCodeForms(); return;
    }
    const D = doneSet(n), tick = k => `<div class="donebar"><label class="check"><input type="checkbox" data-done="${k}" ${D[k] ? "checked" : ""}> I have finished this step</label></div>`;
    const vid = w.video.youtube ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(w.video.youtube)}" title="${esc(w.video.title)}" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
      : `<div class="video"><div class="soon"><b>${esc(w.video.title)}</b><span>Dr. Jowallah's video for this port is in production.</span></div></div>`;
    main.innerHTML = head + `<div class="wrap wk-layout">
      <nav class="wk-rail" aria-label="Steps this week">${STEPS.map(s => `<a href="#/week/${n}/${s[0]}" class="${D[s[0]] ? "done" : ""}"><span class="dot"></span>${s[1]}</a>`).join("")}
        <a href="#/week/${n}/checkin"><span class="dot" style="border-radius:3px"></span>Check-in</a>
        <div class="prog" aria-hidden="true"><i style="width:${pct(n)}%"></i></div><small>${pct(n)}% of this port</small></nav>
      <div>
        <section class="step" id="s-watch"><h2><span class="ico" aria-hidden="true">▶</span>Watch</h2>${vid}${tick("watch")}</section>
        <section class="step" id="s-learn"><h2><span class="ico" aria-hidden="true">✎</span>Learn</h2>
          <div class="panel sun" style="margin-bottom:1.4rem"><h3 style="font-size:1.4rem">By the end of this port you will be able to</h3><ul class="objectives">${w.objectives.map(o => `<li>${esc(o)}</li>`).join("")}</ul></div>
          ${w.learn.map(l => `<div class="learn-card"><h3>${esc(l.h)}</h3><p>${esc(l.p)}</p></div>`).join("")}
          ${w.vocab ? `<table class="vocab"><caption class="sr">Key vocabulary</caption><thead><tr><th scope="col">Term</th><th scope="col">Plain meaning</th></tr></thead><tbody>${w.vocab.map(v => `<tr><td><b>${esc(v[0])}</b></td><td>${esc(v[1])}</td></tr>`).join("")}</tbody></table>` : ""}
          ${tick("learn")}</section>
        <section class="step" id="s-try"><h2><span class="ico" aria-hidden="true">⚙</span>Try</h2>
          ${w.tools.map(t => `<div data-tool="${t}"></div>`).join("")}
          <div class="panel salt"><h3 style="font-size:1.4rem">Hands-on task</h3><p style="margin:0">${esc(w.task)}</p></div>${tick("try")}</section>
        <section class="step" id="s-discuss"><h2><span class="ico" aria-hidden="true">❝</span>Discuss</h2>
          <div class="panel deep"><h3 style="font-size:1.4rem">Cohort discussion</h3><p style="margin:0">${esc(w.discuss)}</p><p class="hint" style="color:var(--lagoon);margin:.6rem 0 0">Post in your cohort space. Your consultant joins the discussion each week.</p></div>${tick("discuss")}</section>
        <section class="step" id="s-reflect"><h2><span class="ico" aria-hidden="true">☼</span>Reflect</h2>
          <label for="refl">${esc(w.reflect)} <span class="hint">150–250 words · saved in your Logbook</span></label>
          <textarea id="refl" rows="8" data-refl="${n}">${esc(S.get("reflect.w" + n, ""))}</textarea><p class="hint wc" aria-live="polite"></p>${tick("reflect")}</section>
        <section class="step" id="s-read"><h2><span class="ico" aria-hidden="true">❖</span>Read</h2>
          <h3 style="font-size:1.5rem">Core readings</h3>${w.readings.map(r => `<a class="reading" href="${esc(r.u)}" target="_blank" rel="noopener"><b>${esc(r.t)}</b><small>${esc(r.a)}</small></a>`).join("")}
          <h3 style="font-size:1.5rem;margin-top:1.6rem"><span class="beat" aria-hidden="true"></span>Fresh from the Live Pulse</h3><div class="grid g2" id="fresh"><p>Loading…</p></div>${tick("read")}</section>
        <section class="step" id="s-checkin">${lighthouse(n, "after")}</section>
      </div></div>`;
    main.querySelectorAll("[data-tool]").forEach(el => W[el.dataset.tool] && W[el.dataset.tool](el, w));
    const ta = main.querySelector("#refl"), wc = main.querySelector(".wc");
    const count = () => { const c = (ta.value.trim().match(/\S+/g) || []).length; wc.textContent = `${c} words`; };
    ta.addEventListener("input", () => { S.set("reflect.w" + n, ta.value); count(); }); count();
    bindCodeForms();
    const P = await pulse(), fresh = document.getElementById("fresh");
    if (fresh) { const m = P.items.filter(it => (it.tags || []).some(t => w.tags.includes(t))).slice(0, 4); fresh.innerHTML = m.length ? m.map(card).join("") : `<div class="empty">New items matching this port arrive with the daily update.</div>`; }
    const sub = location.hash.split("/")[3]; if (sub) { const t = document.getElementById("s-" + sub); if (t) t.scrollIntoView(); }
  }
  function onDone(e) {
    const k = e.target.dataset.done; if (!k || !location.hash.startsWith("#/week/")) return; const n = +location.hash.split("/")[2];
    const d = doneSet(n); d[k] = e.target.checked; S.set("done.w" + n, d);
    const link = main.querySelector(`.wk-rail a[href="#/week/${n}/${k}"]`); if (link) link.classList.toggle("done", e.target.checked);
    main.querySelector(".wk-rail .prog i").style.width = pct(n) + "%"; main.querySelector(".wk-rail small").textContent = pct(n) + "% of this port";
    if (pct(n) === 100) window.toast(`Port ${n} explored — time to check in`);
  }

  async function pulsePage() {
    setNav("pulse");
    const P = await pulse();
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)"><span class="beat" aria-hidden="true"></span>Refreshed every 24 hours</p>
      <h1>Live Pulse</h1><p style="max-width:62ch">News, new peer-reviewed research, policy and legislation, and emerging practice on AI in education — gathered from around the world, with Caribbean and Global South sources included. Older items drop off automatically, so nothing here is out of date.</p>
      <p>${P.generated_at ? `Last refreshed <b style="color:var(--sun)">${new Date(P.generated_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</b>` : ""}</p></div></header>
      <div class="wrap" style="padding-bottom:3rem"><div class="filters" role="group" aria-label="Filter by type"><button class="btn small" data-c="all">Everything</button>${Object.entries(CAT).map(([k, v]) => `<button class="btn small ghost" data-c="${k}">${v}</button>`).join("")}</div>
      <label for="pq">Search</label><input id="pq" type="text" placeholder="e.g. assessment, Jamaica, EU AI Act, UNESCO">
      <p class="hint" id="pcount" aria-live="polite"></p><div class="grid g3" id="plist"></div></div>`;
    let cat = "all";
    const paint = () => {
      const q = document.getElementById("pq").value.toLowerCase();
      const L = P.items.filter(it => (cat === "all" || it.category === cat) && (!q || (it.title + " " + (it.source || "")).toLowerCase().includes(q)));
      document.getElementById("pcount").textContent = `${L.length} item${L.length === 1 ? "" : "s"}`;
      document.getElementById("plist").innerHTML = L.length ? L.map(card).join("") : `<div class="empty">Nothing matches yet. The next daily update may bring something.</div>`;
      main.querySelectorAll("[data-c]").forEach(b => b.classList.toggle("ghost", b.dataset.c !== cat));
    };
    main.querySelector(".filters").addEventListener("click", e => { if (e.target.dataset.c) { cat = e.target.dataset.c; paint(); } });
    document.getElementById("pq").addEventListener("input", paint); paint();
  }

  function frameworks() {
    setNav("frameworks");
    main.innerHTML = `<section class="band-sun"><div class="wrap"><p class="kicker">Reference</p><h1 style="font-size:clamp(2.4rem,6vw,4.4rem)">The <span class="mark">instruments</span></h1>
      <div class="grid g2">${C.frameworks.map(f => `<div class="fw"><h3>${f.key}</h3><div class="name">${esc(f.name)}</div><q>${esc(f.q)}</q><div class="when"><b>${esc(f.when)}</b> · developed by ${esc(f.owner)}</div></div>`).join("")}</div></div></section>
      <section><div class="wrap"><h2 style="font-size:2.4rem">Four domains of AI literacy</h2><div class="grid g4">${C.domains.map(d => `<div class="domain"><h3>${esc(d.name)}</h3><p>${esc(d.text)}</p></div>`).join("")}</div>
      <p style="margin-top:2rem">Each framework is taught in depth inside the course, with interactive tools: CRAFT in Week 2, ACRE in Week 3, CARE in Week 4, and SAMR in Week 5.</p></div></section>`;
  }

  function journal() {
    setNav("journal");
    const conf = [1, 4, 8].map(p => S.get("conf.w" + p, {}));
    const avg = c => { const v = Object.values(c); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : "–"; };
    main.innerHTML = `<section class="pulse-head"><div class="wrap"><h1>My Logbook</h1><p>Your reflections, confidence and saved work — stored only in this browser.</p>
      <label for="nm" style="color:var(--salt)">Your name (used on check-in emails and your completion record)</label><input id="nm" type="text" value="${esc(S.get("name", ""))}" style="max-width:420px"></div></section>
      <div class="wrap" style="padding:2.4rem 0">
      <div class="grid g2"><div class="panel"><h2 style="font-size:1.8rem">Confidence over the voyage</h2>
        <p class="hint">Averages — Week 1: <b>${avg(conf[0])}</b> · Week 4: <b>${avg(conf[1])}</b> · Week 8: <b>${avg(conf[2])}</b></p>
        <div class="bars">${window.CONF.map((c, i) => `<div class="bar"><span>${esc(c)}</span><span class="track">${[0, 1, 2].map(k => `<i class="w${[1, 4, 8][k]}" style="width:${(conf[k][i] || 0) * 20}%" title="Week ${[1, 4, 8][k]}: ${conf[k][i] || "–"}"></i>`).join("")}</span></div>`).join("")}</div>
        <p class="legend" style="font-size:.85rem"><span><i class="" style="background:var(--salt)"></i>Wk 1</span><span><i style="background:var(--lagoon)"></i>Wk 4</span><span><i style="background:var(--sun)"></i>Wk 8</span></p></div>
      <div class="panel salt"><h2 style="font-size:1.8rem">Progress</h2>${C.weeks.map(w => `<p style="margin:.3rem 0"><a href="#/week/${w.n}">Week ${w.n}: ${esc(w.title)}</a> — ${isOpen(w.n) ? pct(w.n) + "%" : "in the fog"}</p>`).join("")}
        <p class="hint">Prompt Library: ${S.get("library", []).length} saved prompt(s).</p></div></div>
      <h2 style="font-size:2.2rem;margin-top:2.4rem">Reflections</h2>
      ${C.weeks.map(w => { const r = S.get("reflect.w" + w.n, ""); return r ? `<div class="learn-card"><h3>Week ${w.n}: ${esc(w.reflect)}</h3><p style="white-space:pre-wrap">${esc(r)}</p></div>` : ""; }).join("") || `<div class="empty">No reflections yet.</div>`}
      <div class="row"><button class="btn" id="exp">Download my portfolio (.md)</button><button class="btn ghost" id="bak">Back up everything (.json)</button><label class="btn ghost" for="imp" style="margin:0">Restore a backup</label><input id="imp" type="file" accept=".json" class="sr"></div></div>`;
    document.getElementById("nm").addEventListener("input", e => S.set("name", e.target.value));
    document.getElementById("exp").onclick = () => {
      const md = `# Participation & Reflection Portfolio\n\n**${S.get("name", "")}** · AI Literacy, Pedagogy & Leadership\n\n## Confidence\n\n| Statement | Wk 1 | Wk 4 | Wk 8 |\n|---|---|---|---|\n${window.CONF.map((c, i) => `| ${c} | ${conf[0][i] || ""} | ${conf[1][i] || ""} | ${conf[2][i] || ""} |`).join("\n")}\n\n` +
        C.weeks.map(w => `## Week ${w.n} reflection\n\n*${w.reflect}*\n\n${S.get("reflect.w" + w.n, "_(not written)_")}\n`).join("\n");
      window.downloadText("my-portfolio.md", md);
    };
    document.getElementById("bak").onclick = () => window.downloadText("course-backup.json", JSON.stringify(S.all(), null, 1));
    document.getElementById("imp").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); localStorage.setItem("alpl.v1", JSON.stringify(o)); window.toast("Backup restored"); journal(); } catch (x) { window.toast("That file is not a course backup"); } }); };
  }

  function complete() {
    setNav("");
    if (!isOpen(9)) { main.innerHTML = `<div class="wrap" style="padding:3rem 0">${lighthouse(9, "locked")}</div>`; bindCodeForms(); return; }
    const when = S.get("checkin.w8"); const name = S.get("name", "");
    main.innerHTML = `<div class="wrap" style="padding:3rem 0"><div class="cert"><div class="stamp" style="position:absolute;right:24px;top:24px">Voyage complete</div>
      <p class="kicker">Completion record</p><h1>AI Literacy, Pedagogy &amp; Leadership</h1><p>This records that</p>
      <p class="name">${esc(name || "Add your name in My Logbook")}</p>
      <p>completed all eight ports and seven consultant check-ins${when ? `, finishing on ${fmtDate(when)}` : ""}.</p>
      <p style="margin-top:2rem"><b>Dr. Rohan Jowallah, Ed.D., FHEA</b><br>Course designer and consultant</p></div>
      <p class="row"><button class="btn" onclick="window.print()">Print or save as PDF</button></p>
      <p class="hint">A formal certificate is issued by your consultant.</p></div>`;
  }

  main.addEventListener("change", onDone);
  /* ---------- router ---------- */
  function route() {
    const h = location.hash || "#/", p = h.slice(2).split("/");
    window.scrollTo(0, 0);
    if (p[0] === "week") return week(+p[1]);
    if (p[0] === "pulse") return pulsePage();
    if (p[0] === "frameworks") return frameworks();
    if (p[0] === "journal") return journal();
    if (p[0] === "complete") return complete();
    return home();
  }
  window.addEventListener("hashchange", () => { const p = location.hash.split("/"); if (p[1] === "week" && p[3] && document.getElementById("s-" + p[3]) && +p[2] === +(main.dataset.wk || 0)) { document.getElementById("s-" + p[3]).scrollIntoView(); return; } Promise.resolve(route()).then(() => { main.dataset.wk = p[1] === "week" ? p[2] : ""; }); });
  Promise.resolve(route()).then(() => { const p = location.hash.split("/"); main.dataset.wk = p[1] === "week" ? p[2] : ""; });
})();
