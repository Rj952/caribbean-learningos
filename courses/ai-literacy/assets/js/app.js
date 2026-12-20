/* AI Literacy, Pedagogy & Leadership — app
   Created by Dr. Rohan Jowallah. All rights reserved.
   Public visitors see the course map, frameworks, standards, Live Pulse and a
   short Week 1 preview. Full weekly content is served from the course
   database only to registered, approved participants, one week at a time. */
(function () {
  "use strict";
  const C = window.COURSE, S = window.Store, W = window.WIDGETS, esc = window.esc, toast = window.toast;
  const main = document.getElementById("main");
  document.getElementById("yr").textContent = new Date().getFullYear();
  const STEPS = [["watch", "Watch"], ["learn", "Learn"], ["try", "Try"], ["discuss", "Discuss"], ["reflect", "Reflect"], ["read", "Read"]];
  const MAX_AGE = { news: 21, policy: 60, practice: 60, research: 180 };
  const CAT = { news: "News", research: "New research", policy: "Policy & legislation", practice: "Practice & ideas" };

  /* ---------- course database + account ---------- */
  const sb = window.supabase && C.supabase ? window.supabase.createClient(C.supabase.url, C.supabase.key) : null;
  const A = { session: null, enrol: null, checkins: new Set(), admin: false, content: {} };
  const active = () => !!(A.enrol && A.enrol.status === "active");
  const isOpen = n => A.admin || (active() && (n === 1 || A.checkins.has(n - 1)));
  async function loadAccount() {
    A.session = null; A.enrol = null; A.checkins = new Set(); A.admin = false; A.content = {};
    if (!sb) return paintNav();
    const { data } = await sb.auth.getSession(); A.session = data.session;
    if (!A.session) return paintNav();
    const uid = A.session.user.id;
    let { data: e } = await sb.from("alpl_enrolments").select("*").eq("user_id", uid).maybeSingle();
    if (!e) { // registration made before email confirmation: finish it now
      const pend = S.get("pendingReg");
      if (pend && pend.email && pend.email.toLowerCase() === (A.session.user.email || "").toLowerCase()) {
        const r = await sb.from("alpl_enrolments").insert({ ...pend.row, user_id: uid, email: A.session.user.email }).select().maybeSingle();
        if (!r.error) { e = r.data; S.set("pendingReg", null); }
      }
    }
    A.enrol = e || null;
    const { data: c } = await sb.from("alpl_checkins").select("week").eq("user_id", uid);
    (c || []).forEach(r => A.checkins.add(r.week));
    const { data: adm } = await sb.rpc("alpl_is_admin"); A.admin = adm === true;
    paintNav();
  }
  function paintNav() {
    const a = document.getElementById("nav-account"); if (!a) return;
    a.textContent = A.admin ? "Consultant desk" : A.session ? "My account" : "Register / Sign in";
    a.setAttribute("href", A.admin ? "#/admin" : "#/account");
  }
  async function weekContent(n) {
    if (A.content[n]) return A.content[n];
    if (!sb || !A.session) return null;
    const { data } = await sb.from("alpl_weeks").select("content,updated_at").eq("week", n).maybeSingle();
    if (data) A.content[n] = { ...data.content, updated_at: data.updated_at };
    return A.content[n] || null;
  }

  const doneSet = n => S.get("done.w" + n, {});
  const pct = n => Math.round(100 * STEPS.filter(s => doneSet(n)[s[0]]).length / STEPS.length);

  /* ---------- live pulse ---------- */
  let PULSE = null;
  async function pulse() {
    if (PULSE) return PULSE;
    try {
      const j = await (await fetch("data/pulse.json", { cache: "no-store" })).json(); const now = Date.now();
      j.items = (j.items || []).filter(it => { const t = Date.parse(it.date); if (isNaN(t)) return false; const age = (now - t) / 864e5; return age >= -1 && age <= (MAX_AGE[it.category] || 30); })
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
      PULSE = j;
    } catch (e) { PULSE = { items: [], generated_at: null }; }
    return PULSE;
  }
  const fmtDate = d => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const card = it => `<article class="pulse-card"><span><span class="pill ${it.category === "research" ? "blue" : it.category === "policy" ? "mango" : ""}">${esc(CAT[it.category] || it.category)}</span>${it.region && it.region !== "Global" ? ` <span class="pill ghostpill">${esc(it.region)}</span>` : ""}</span>
    <a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)}</a><span class="src">${esc(it.source || "")} · ${fmtDate(it.date)}</span></article>`;
  const yt = (v, title) => v ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v)}" title="${esc(title)}" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
    : `<div class="video"><div class="soon"><b>${esc(title)}</b><span>Dr. Jowallah's video is in production.</span></div></div>`;
  function setNav(k) { document.querySelectorAll("[data-nav]").forEach(a => { if (a.dataset.nav === k) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); }

  /* ---------- home ---------- */
  function voyageSVG() {
    const W_ = 1200, H = 430, xs = C.weeks.map((_, i) => 90 + i * 146), ys = xs.map((x, i) => 215 + Math.sin(i * 1.15) * 95);
    let d = `M 0 ${ys[0] + 20}`; xs.forEach((x, i) => { d += i ? ` S ${x - 73} ${ys[i]} ${x} ${ys[i]}` : ` L ${x} ${ys[i]}`; }); d += ` L ${W_} ${ys[7] - 10}`;
    const ports = C.weeks.map((w, i) => {
      const open = isOpen(w.n), p = pct(w.n), done = open && p === 100, top = i % 2 === 0;
      const fill = done ? "#FFD21F" : open ? "#FFF4C9" : "#19B4F0";
      return `<g class="port" tabindex="0" role="link" aria-label="Week ${w.n}: ${esc(w.title)}. ${open ? (done ? "Complete" : p + "% done") : "Opens with registration and check-ins"}" data-n="${w.n}">
        <circle class="ring" cx="${xs[i]}" cy="${ys[i]}" r="34" fill="${fill}" stroke="#071A5C" stroke-width="5" ${open ? "" : 'stroke-dasharray="7 6"'}/>
        <text x="${xs[i]}" y="${ys[i] + 12}" text-anchor="middle" font-size="34" fill="#071A5C" style="font-family:Gloock,Georgia,serif">${w.n}</text>
        <text x="${xs[i]}" y="${top ? ys[i] - 52 : ys[i] + 66}" text-anchor="middle" font-size="15" fill="#FFF4C9">${esc(w.port)}</text>
        ${open ? "" : `<text x="${xs[i]}" y="${top ? ys[i] - 72 : ys[i] + 86}" text-anchor="middle" font-size="12" fill="#FFD21F">in the fog</text>`}</g>`;
    }).join("");
    const houses = xs.slice(0, 7).map((x, i) => {
      const lx = x + 73, ly = (ys[i] + ys[i + 1]) / 2 + (i % 2 ? 58 : -58), lit = A.checkins.has(i + 1);
      return `<g aria-hidden="true"><path d="M ${lx - 9} ${ly + 22} L ${lx - 6} ${ly - 8} L ${lx + 6} ${ly - 8} L ${lx + 9} ${ly + 22} Z" fill="#FFF4C9" stroke="#071A5C" stroke-width="3"/>
        <rect x="${lx - 6}" y="${ly + 2}" width="12" height="5" fill="#1740E0"/><rect x="${lx - 8}" y="${ly - 16}" width="16" height="8" fill="${lit ? "#FFD21F" : "#071A5C"}" stroke="#071A5C" stroke-width="3"/>
        ${lit ? `<path d="M ${lx + 8} ${ly - 12} L ${lx + 46} ${ly - 26} L ${lx + 46} ${ly + 2} Z" fill="#FFD21F" opacity=".55"/>` : ""}</g>`;
    }).join("");
    let sq = ""; for (let k = 0; k < 14; k++) sq += `<rect x="${1080 + (k % 7) * 14}" y="${30 + Math.floor(k / 7) * 14}" width="9" height="9" fill="#FFD21F" opacity="${0.35 + (k % 7) / 10}"/>`;
    return `<svg class="voyage" viewBox="0 0 ${W_} ${H}" role="group" aria-label="Course voyage chart: eight ports with a consultant lighthouse between each">
      <defs><pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#19B4F0" stroke-opacity=".25"/></pattern></defs>
      <rect width="${W_}" height="${H}" fill="url(#g)"/><circle cx="1150" cy="40" r="120" fill="#FFD21F" opacity=".18"/>${sq}
      <path d="${d}" fill="none" stroke="#071A5C" stroke-width="14" stroke-linecap="round" opacity=".6"/><path d="${d}" fill="none" stroke="#FFD21F" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>
      ${houses}${ports}<text x="24" y="${H - 22}" font-size="14" fill="#FFF4C9">Lighthouses = check-ins with your consultant</text></svg>`;
  }
  const registerCTA = () => `<div class="panel sun regcta"><div><p class="kicker">Enrolment</p><h3 style="font-size:1.8rem">Register to sail the full voyage</h3>
      <p style="margin:.3rem 0">Individual: <b>${esc(C.pricing.individual)}</b> · Institutions: <b>${esc(C.pricing.institution)}</b></p><p class="hint" style="margin:0">${esc(C.pricing.note)}</p></div>
      <a class="btn blue" href="#/account">Register now</a></div>`;

  async function home() {
    setNav("home");
    const next = C.weeks.find(w => isOpen(w.n) && pct(w.n) < 100) || C.weeks[0];
    main.innerHTML = `
    <section class="hero"><div class="sun" aria-hidden="true"></div><div class="wrap">
      <p class="kicker">An eight-week course for educators and academic leaders</p>
      <h1>From first prompt to <em>leading</em> <span class="mark-sun">AI in teaching</span></h1>
      <p class="lede">${esc(C.strap)}. Hands-on and consultant-guided, aligned with EDUCAUSE, AAC&amp;U, OLC, UNESCO and other international frameworks, and kept current every week.</p>
      <div class="actions"><a class="btn" href="#/week/${next.n}">${active() ? "Continue the voyage" : "Preview Port 1"}</a>${active() ? "" : `<a class="btn ghost" href="#/account">Register</a>`}<a class="btn ghost" href="#/pulse">Today's Live Pulse</a></div>
      <div class="hero-stats"><div><b>8</b>ports (weeks)</div><div><b>7</b>consultant check-ins</div><div><b>Weekly</b>content updates</div><div><b>24h</b>Live Pulse</div></div>
    </div><svg class="wave" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 Q 150 0 300 50 T 600 50 T 900 50 T 1200 50 V90 H0Z" fill="#19B4F0"/></svg></section>

    <section class="chart-sec"><div class="wrap grid g2" style="align-items:center">
      <div><p class="kicker">Meet your guide</p><h2>A word from <span class="mark">Dr. Jowallah</span></h2>
        <p>Watch the introduction to hear how the voyage works, who it is for, and what you will be able to do by the end.</p>
        <p class="update-note"><b>Always current.</b> ${esc(C.updateCycle)}</p></div>
      <div>${yt(C.introVideo.youtube, C.introVideo.title)}</div></div>
      <div class="wrap" style="margin-top:3rem"><p class="kicker">Your voyage chart</p><h2>Eight ports. A <span class="mark">lighthouse</span> between each.</h2>
      <p style="max-width:62ch">Anyone may preview the first port. Registered participants explore each port in full; at every lighthouse your consultant reviews your work and opens the next port for you.</p>
      ${voyageSVG()}
      <div class="legend"><span><i style="background:#FFD21F"></i>Complete</span><span><i style="background:#FFF4C9"></i>Open to you</span><span><i style="background:#19B4F0;border-style:dashed"></i>In the fog</span></div></div></section>

    <section class="books"><div class="wrap">
      <p class="kicker" style="color:var(--lagoon)">The book behind the course</p>
      ${C.books.filter(b => b.main).map(b => `<div class="book-main"><div class="cover" aria-hidden="true"><span>${esc(b.year)}</span><b>AI Literacy, Pedagogy &amp; Leadership</b><i>Dr. Rohan Jowallah</i></div>
        <div><h2>${b.u ? `<a href="${esc(b.u)}" target="_blank" rel="noopener">${esc(b.title)}</a>` : esc(b.title)}</h2><p>${esc(b.role)} The course and its frameworks, CRAFT, ACRE and CARE, are the original work of Dr. Rohan Jowallah and are taught only by him.</p></div></div>`).join("")}
      <h3 style="font-size:1.5rem;color:var(--sun);margin-top:2rem">Also by Dr. Jowallah</h3>
      <div class="grid g3">${C.books.filter(b => !b.main).map(b => `<div class="book-small"><b>${b.u ? `<a href="${esc(b.u)}" target="_blank" rel="noopener">${esc(b.title)}</a>` : esc(b.title)}</b><small>${b.editor ? "Edited volume" : esc(b.year)}</small><p>${esc(b.role)}</p></div>`).join("")}</div>
    </div></section>

    <section class="band-sun"><div class="wrap">
      <p class="kicker">The instruments on board</p><h2 style="font-size:clamp(2rem,4.5vw,3.2rem)">Four frameworks, one cycle</h2>
      <p style="max-width:62ch">CARE decides <i>whether</i>. CRAFT shapes the <i>request</i>. ACRE checks the <i>result</i>. SAMR judges the <i>impact</i> on learning.</p>
      <div class="grid g4">${C.frameworks.map(f => `<div class="fw"><h3>${f.key}</h3><div class="name">${esc(f.name)}</div><q>${esc(f.q)}</q><div class="when"><b>${esc(f.when)}</b> · ${esc(f.owner)}</div></div>`).join("")}</div>
    </div></section>

    <section><div class="wrap"><p class="kicker">Built on international standards</p><h2 style="font-size:clamp(2rem,4.5vw,3rem)">Aligned with the frameworks <span class="mark">institutions already trust</span></h2>
      <div class="badges">${C.standards.map(s => `<span class="std">${esc(s.body)}</span>`).join("")}</div>
      <p><a class="btn ghost small" href="#/standards">See the full alignment</a></p>
      ${active() ? "" : registerCTA()}</div></section>

    <section class="lh"><div class="wrap grid g2">
      <div><p class="kicker" style="color:var(--lagoon)">Why a consultant-guided course</p><h2>You never sail <span class="mark-sun">alone</span></h2>
        <p>AI changes too quickly, and every institution is too different, for a course to be followed blindly. At every lighthouse, Dr. Jowallah reviews your work, tailors the next port to your context, and answers the questions no website can.</p></div>
      <ol><li><b>Register and enrol.</b> Your place is confirmed once your fee is received.</li><li><b>Explore the port.</b> Watch, learn, use the tools, discuss and reflect.</li><li><b>Check in.</b> One button sends your progress to your consultant.</li><li><b>Sail on.</b> After the check-in, the next port opens in your account.</li></ol>
    </div></section>

    <section><div class="wrap"><p class="kicker"><span class="beat" aria-hidden="true"></span>Live Pulse · refreshed every 24 hours</p>
      <h2 style="font-size:clamp(2rem,4.5vw,3rem)">What changed in AI and education <span class="mark">this week</span></h2>
      <div class="grid g3" id="pulse-home"><p>Loading the latest…</p></div>
      <p style="margin-top:1.4rem"><a class="btn blue" href="#/pulse">Open the full Live Pulse</a></p></div></section>`;
    main.querySelectorAll(".port").forEach(g => { const go = () => location.hash = "#/week/" + g.dataset.n; g.addEventListener("click", go); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
    const P = await pulse(), box = document.getElementById("pulse-home");
    if (box) box.innerHTML = P.items.length ? P.items.slice(0, 6).map(card).join("") : `<div class="empty">Fresh items appear here within 24 hours.</div>`;
  }

  /* ---------- week ---------- */
  function lighthouse(n) {
    const done = A.checkins.has(n), last = n === 8, name = (A.enrol && A.enrol.full_name) || "";
    const steps = STEPS.filter(s => doneSet(n)[s[0]]).map(s => s[1]).join(", ") || "none yet";
    const refl = (S.get("reflect.w" + n, "") || "").slice(0, 600);
    const subj = encodeURIComponent(`Check-in request · Week ${n} · AI Literacy, Pedagogy & Leadership`);
    const body = encodeURIComponent(`Dear Dr. Jowallah,\n\nI would like to book my Week ${n} check-in.\n\nName: ${name}\nSteps completed: ${steps}\n\nMy reflection so far:\n${refl || "(not yet written)"}\n\nQuestions I would like to discuss:\n\n\nThank you.`);
    return `<div class="lighthouse"><div class="beam" aria-hidden="true"></div>
      <p class="kicker" style="color:var(--lagoon)">Lighthouse ${n} · consultant check-in</p>
      <h2 style="font-size:2rem">${done ? (last ? "Voyage complete" : "Check-in complete") : last ? "Your final check-in" : `Check in to sail on to Port ${n + 1}`}</h2>
      ${done ? `<p>${last ? `<a style="color:var(--sun)" href="#/complete">Open your completion record</a>.` : `Port ${n + 1} is open. <a style="color:var(--sun)" href="#/week/${n + 1}">Continue to Week ${n + 1}</a>.`}</p>`
        : `<p>${esc((A.content[n] && A.content[n].checkin) || "")}</p><div class="row"><a class="btn" href="mailto:${C.consultantEmail}?subject=${subj}&body=${body}">Request my check-in</a></div>
      <p class="hint" style="color:var(--salt)">After your check-in, Dr. Jowallah opens the next port in your account. Reload this page to see it. If the button does not open your email, write to ${esc(C.consultantEmail)}.</p>`}</div>`;
  }
  function wall(n) {
    const signedIn = !!A.session, st = A.enrol && A.enrol.status;
    let h, p, cta;
    if (!signedIn) { h = "You have reached the end of the free preview"; p = "Register to continue this port and sail the full eight-week voyage with your consultant."; cta = `<a class="btn" href="#/account">Register or sign in</a>`; }
    else if (!A.enrol) { h = "Complete your registration"; p = "You are signed in, but your enrolment form is not finished."; cta = `<a class="btn" href="#/account">Finish registration</a>`; }
    else if (st === "pending") { h = "Your place is reserved"; p = "Your enrolment opens as soon as your fee is confirmed. See your account for payment options."; cta = `<a class="btn" href="#/account">Payment and status</a>`; }
    else if (st === "suspended") { h = "Access paused"; p = `Please contact ${esc(C.consultantEmail)}.`; cta = ""; }
    else if (n > 8) { h = "Your completion record opens after your final check-in"; p = "Book your Week 8 check-in to finish the voyage."; cta = `<a class="btn" href="#/week/8/checkin">Go to check-in 8</a>`; }
    else { h = `Port ${n} opens after check-in ${n - 1}`; p = "Book your check-in from the previous port. Your consultant opens this port after you meet."; cta = `<a class="btn" href="#/week/${n - 1}/checkin">Go to check-in ${n - 1}</a>`; }
    return `<div class="lighthouse" style="margin:2rem 0"><div class="beam" aria-hidden="true"></div><p class="kicker" style="color:var(--lagoon)">Members only</p><h2 style="font-size:2rem">${h}</h2><p>${p}</p><div class="row">${cta}</div></div>`;
  }

  async function week(n) {
    const meta = C.weeks[n - 1]; if (!meta) return home();
    setNav("");
    const head = `<header class="wk-head"><div class="num" aria-hidden="true">${n}</div><div class="wrap">
      <div class="meta"><span class="pill">${esc(meta.module)}</span><span class="pill blue">${esc(meta.port)}</span>${meta.due ? `<span class="pill mango">Due: ${esc(meta.due)}</span>` : ""}</div>
      <h1>${esc(meta.title)}</h1><p class="hook">${esc(meta.hook)}</p>${meta.live ? `<p style="position:relative"><b style="color:var(--sun)">Live:</b> ${esc(meta.live)}</p>` : ""}</div></header>`;
    const objectives = `<div class="panel sun" style="margin-bottom:1.4rem"><h3 style="font-size:1.4rem">By the end of this port you will be able to</h3><ul class="objectives">${meta.objectives.map(o => `<li>${esc(o)}</li>`).join("")}</ul></div>`;

    if (!isOpen(n)) {
      // Public preview: Week 1 Watch and the start of Learn only. Nothing else is in the page.
      const prev = n === 1 && meta.preview ? `<section class="step"><h2><span class="ico" aria-hidden="true">▶</span>Watch</h2>${yt(meta.video.youtube, meta.video.title)}</section>
        <section class="step"><h2><span class="ico" aria-hidden="true">✎</span>Learn <span class="pill ghostpill">Preview</span></h2>${objectives}${meta.preview.map(l => `<div class="learn-card"><h3>${esc(l.h)}</h3><p>${esc(l.p)}</p></div>`).join("")}
          <div class="learn-card fade" aria-hidden="true"><h3>Three more lessons, a vocabulary guide, tools and readings…</h3><p>Register to continue.</p></div></section>`
        : `<div class="fog-veil"><h2>This port is still in the fog</h2>${objectives}</div>`;
      main.innerHTML = head + `<div class="wrap" style="padding:2rem 0 3rem">${prev}${wall(n)}</div>`;
      return;
    }
    main.innerHTML = head + `<div class="wrap" style="padding:3rem 0"><p>Loading your port…</p></div>`;
    const w = await weekContent(n);
    if (!w) { main.innerHTML = head + `<div class="wrap">${wall(n)}</div>`; return; }
    const D = doneSet(n), tick = k => `<div class="donebar"><label class="check"><input type="checkbox" data-done="${k}" ${D[k] ? "checked" : ""}> I have finished this step</label></div>`;
    main.innerHTML = head + `<div class="wrap wk-layout">
      <nav class="wk-rail" aria-label="Steps this week">${STEPS.map(s => `<a href="#/week/${n}/${s[0]}" class="${D[s[0]] ? "done" : ""}"><span class="dot"></span>${s[1]}</a>`).join("")}
        <a href="#/week/${n}/checkin"><span class="dot" style="border-radius:3px"></span>Check-in</a>
        <div class="prog" aria-hidden="true"><i style="width:${pct(n)}%"></i></div><small class="pc">${pct(n)}% of this port</small>
        ${w.updated_at ? `<small style="margin-top:.6rem">Content updated ${fmtDate(w.updated_at)}</small>` : ""}</nav>
      <div>
        <section class="step" id="s-watch"><h2><span class="ico" aria-hidden="true">▶</span>Watch</h2>${yt(w.video && w.video.youtube, (w.video && w.video.title) || meta.video.title)}${tick("watch")}</section>
        <section class="step" id="s-learn"><h2><span class="ico" aria-hidden="true">✎</span>Learn</h2>${objectives}
          ${(w.learn || []).map(l => `<div class="learn-card"><h3>${esc(l.h)}</h3><p>${esc(l.p)}</p></div>`).join("")}
          ${w.vocab ? `<table class="vocab"><caption class="sr">Key vocabulary</caption><thead><tr><th scope="col">Term</th><th scope="col">Plain meaning</th></tr></thead><tbody>${w.vocab.map(v => `<tr><td><b>${esc(v[0])}</b></td><td>${esc(v[1])}</td></tr>`).join("")}</tbody></table>` : ""}${tick("learn")}</section>
        <section class="step" id="s-try"><h2><span class="ico" aria-hidden="true">⚙</span>Try</h2>${(w.tools || []).map(t => `<div data-tool="${esc(t)}"></div>`).join("")}
          <div class="panel salt"><h3 style="font-size:1.4rem">Hands-on task</h3><p style="margin:0">${esc(w.task)}</p></div>${tick("try")}</section>
        <section class="step" id="s-discuss"><h2><span class="ico" aria-hidden="true">❝</span>Discuss</h2>
          <div class="panel deep"><h3 style="font-size:1.4rem">Cohort discussion</h3><p style="margin:0">${esc(w.discuss)}</p><p class="hint" style="color:var(--lagoon);margin:.6rem 0 0">Post in your cohort space. Your consultant joins the discussion each week.</p></div>${tick("discuss")}</section>
        <section class="step" id="s-reflect"><h2><span class="ico" aria-hidden="true">☼</span>Reflect</h2>
          <label for="refl">${esc(w.reflect)} <span class="hint">150–250 words · saved in your Logbook</span></label>
          <textarea id="refl" rows="8">${esc(S.get("reflect.w" + n, ""))}</textarea><p class="hint wc" aria-live="polite"></p>${tick("reflect")}</section>
        <section class="step" id="s-read"><h2><span class="ico" aria-hidden="true">❖</span>Read</h2>
          <h3 style="font-size:1.5rem">Core readings</h3>${(w.readings || []).map(r => `<a class="reading" href="${esc(r.u)}" target="_blank" rel="noopener"><b>${esc(r.t)}</b><small>${esc(r.a)}</small></a>`).join("")}
          <h3 style="font-size:1.5rem;margin-top:1.6rem"><span class="beat" aria-hidden="true"></span>Fresh this week from the Live Pulse</h3><div class="grid g2" id="fresh"><p>Loading…</p></div>${tick("read")}</section>
        <section class="step" id="s-checkin">${lighthouse(n)}</section>
      </div></div>`;
    main.querySelectorAll("[data-tool]").forEach(el => W[el.dataset.tool] && W[el.dataset.tool](el, w));
    const ta = main.querySelector("#refl"), wc = main.querySelector(".wc");
    const count = () => { wc.textContent = `${(ta.value.trim().match(/\S+/g) || []).length} words`; };
    ta.addEventListener("input", () => { S.set("reflect.w" + n, ta.value); count(); }); count();
    const P = await pulse(), fresh = document.getElementById("fresh");
    if (fresh) { const m = P.items.filter(it => (it.tags || []).some(t => (meta.tags || []).includes(t))).slice(0, 4); fresh.innerHTML = m.length ? m.map(card).join("") : `<div class="empty">New items matching this port arrive with the daily update.</div>`; }
    const sub = location.hash.split("/")[3]; if (sub) { const t = document.getElementById("s-" + sub); if (t) t.scrollIntoView(); }
  }
  function onDone(e) {
    const k = e.target.dataset.done; if (!k || !location.hash.startsWith("#/week/")) return; const n = +location.hash.split("/")[2];
    const d = doneSet(n); d[k] = e.target.checked; S.set("done.w" + n, d);
    const link = main.querySelector(`.wk-rail a[href="#/week/${n}/${k}"]`); if (link) link.classList.toggle("done", e.target.checked);
    main.querySelector(".wk-rail .prog i").style.width = pct(n) + "%"; main.querySelector(".wk-rail .pc").textContent = pct(n) + "% of this port";
    if (pct(n) === 100) toast(`Port ${n} explored — time to check in`);
  }
  main.addEventListener("change", onDone);

  /* ---------- account: register, sign in, status ---------- */
  function account() {
    setNav("account");
    if (!sb) { main.innerHTML = `<div class="wrap" style="padding:3rem 0"><div class="empty">Registration is temporarily unavailable. Please email ${esc(C.consultantEmail)}.</div></div>`; return; }
    if (A.session && A.enrol) return status();
    const signedIn = !!A.session;
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)">Enrolment</p><h1>${signedIn ? "Finish your registration" : "Join the voyage"}</h1>
      <p style="max-width:60ch">${esc(C.pricing.note)}</p><p>Individual: <b style="color:var(--sun)">${esc(C.pricing.individual)}</b> · Institutions: <b style="color:var(--sun)">${esc(C.pricing.institution)}</b></p></div></header>
      <div class="wrap" style="padding:2.4rem 0 3rem"><div class="grid g2">
      <div class="panel"><h2 style="font-size:1.9rem">${signedIn ? "Your details" : "Register"}</h2>
        <form id="reg" novalidate>
          <label for="r-name">Full name</label><input id="r-name" type="text" autocomplete="name" required>
          ${signedIn ? "" : `<label for="r-email">Email</label><input id="r-email" type="email" autocomplete="email" required>
          <label for="r-pass">Create a password <span class="hint">at least 10 characters</span></label><input id="r-pass" type="password" autocomplete="new-password" minlength="10" required>`}
          <label for="r-inst">Institution or organisation</label><input id="r-inst" type="text" autocomplete="organization">
          <label for="r-role">Your role</label><input id="r-role" type="text" placeholder="e.g. lecturer, instructional designer, head of department">
          <label for="r-country">Country</label><input id="r-country" type="text" autocomplete="country-name">
          <label for="r-plan">Enrolment type</label><select id="r-plan"><option value="individual">Individual</option><option value="institution">Part of an institutional cohort</option></select>
          <label for="r-pay">How will you pay?</label><select id="r-pay">${C.payment.cardLink ? `<option value="card">Card</option>` : ""}${C.payment.paypalLink ? `<option value="paypal">PayPal</option>` : ""}${C.payment.invoice ? `<option value="invoice">Invoice or bank transfer</option>` : ""}</select>
          <label class="check" style="margin-top:1rem;font-weight:400"><input type="checkbox" id="r-terms"> I agree to the course terms: the content is for my own professional learning and may not be copied, shared or reused.</label>
          <div class="row"><button class="btn" type="submit">${signedIn ? "Complete registration" : "Register"}</button></div><p class="msg-r" aria-live="polite"></p>
        </form></div>
      ${signedIn ? `<div class="panel salt"><h2 style="font-size:1.6rem">Signed in</h2><p>${esc(A.session.user.email)}</p><button class="btn ghost small" id="out">Sign out</button></div>` : `
      <div class="panel salt"><h2 style="font-size:1.9rem">Already registered?</h2>
        <form id="login" novalidate><label for="l-email">Email</label><input id="l-email" type="email" autocomplete="email">
          <label for="l-pass">Password</label><input id="l-pass" type="password" autocomplete="current-password">
          <div class="row"><button class="btn blue" type="submit">Sign in</button><button class="btn ghost small" type="button" id="magic">Email me a sign-in link</button><button class="btn ghost small" type="button" id="forgot">Forgot password</button></div>
          <p class="msg-l" aria-live="polite"></p></form></div>`}
      </div></div>`;
    const v = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
    const regMsg = main.querySelector(".msg-r");
    document.getElementById("reg").addEventListener("submit", async e => {
      e.preventDefault();
      if (!v("r-name")) { regMsg.textContent = "Please enter your full name."; return; }
      if (!document.getElementById("r-terms").checked) { regMsg.textContent = "Please agree to the course terms."; return; }
      const row = { full_name: v("r-name"), institution: v("r-inst"), role: v("r-role"), country: v("r-country"), plan: v("r-plan"), payment_method: v("r-pay") || "invoice", consent_terms: true };
      regMsg.textContent = "Working…";
      if (!signedIn) {
        const email = v("r-email"), pass = document.getElementById("r-pass").value;
        if (!/^\S+@\S+\.\S+$/.test(email)) { regMsg.textContent = "Please enter a valid email."; return; }
        if (pass.length < 10) { regMsg.textContent = "Your password needs at least 10 characters."; return; }
        const { data, error } = await sb.auth.signUp({ email, password: pass, options: { emailRedirectTo: location.origin + location.pathname + "#/account", data: { full_name: row.full_name } } });
        if (error) { regMsg.textContent = error.message; return; }
        if (!data.session) { S.set("pendingReg", { email, row }); regMsg.textContent = "Almost done: check your email and confirm your address, then sign in here to complete your registration."; return; }
        A.session = data.session;
      }
      const { error: e2 } = await sb.from("alpl_enrolments").insert({ ...row, user_id: A.session.user.id, email: A.session.user.email });
      if (e2) { regMsg.textContent = "We could not save your registration: " + e2.message; return; }
      toast("Registration received"); await loadAccount(); status();
    });
    if (!signedIn) {
      const lm = main.querySelector(".msg-l");
      document.getElementById("login").addEventListener("submit", async e => {
        e.preventDefault(); lm.textContent = "Signing in…";
        const { error } = await sb.auth.signInWithPassword({ email: v("l-email"), password: document.getElementById("l-pass").value });
        if (error) { lm.textContent = error.message; return; }
        await loadAccount(); if (A.admin) location.hash = "#/admin"; else account();
      });
      document.getElementById("magic").onclick = async () => { if (!v("l-email")) { lm.textContent = "Enter your email first."; return; } const { error } = await sb.auth.signInWithOtp({ email: v("l-email"), options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname + "#/account" } }); lm.textContent = error ? error.message : "Check your email for a sign-in link."; };
      document.getElementById("forgot").onclick = async () => { if (!v("l-email")) { lm.textContent = "Enter your email first."; return; } const { error } = await sb.auth.resetPasswordForEmail(v("l-email"), { redirectTo: location.origin + location.pathname + "#/account" }); lm.textContent = error ? error.message : "If that address is registered, a reset link is on its way."; };
    } else document.getElementById("out").onclick = signOut;
  }
  async function signOut() { await sb.auth.signOut(); await loadAccount(); location.hash = "#/"; }
  function status() {
    setNav("account");
    const e = A.enrol, st = e.status;
    const pay = st !== "pending" ? "" : `<div class="panel sun"><h2 style="font-size:1.7rem">Complete your payment</h2>
      <p>Your place is reserved. Access to the full course opens as soon as your fee is confirmed.</p>
      <div class="row">${C.payment.cardLink ? `<a class="btn blue" href="${esc(C.payment.cardLink)}" target="_blank" rel="noopener">Pay by card</a>` : ""}${C.payment.paypalLink ? `<a class="btn" href="${esc(C.payment.paypalLink)}" target="_blank" rel="noopener">Pay with PayPal</a>` : ""}</div>
      ${C.payment.invoice ? `<p><b>Invoice or bank transfer:</b> Dr. Jowallah will send an invoice to ${esc(e.email)}. Institutions may request a single invoice for a cohort.</p>` : ""}
      <p class="hint">Questions about fees: ${esc(C.consultantEmail)}</p></div>`;
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)">My account</p><h1>${esc(e.full_name)}</h1>
      <p>Status: <span class="pill ${st === "active" ? "blue" : "mango"}">${st === "active" ? "Enrolled" : st === "pending" ? "Awaiting payment confirmation" : "Paused"}</span></p></div></header>
      <div class="wrap" style="padding:2.4rem 0 3rem"><div class="grid g2">${pay}
      <div class="panel"><h2 style="font-size:1.7rem">Your voyage</h2>${C.weeks.map(w => `<p style="margin:.25rem 0">${isOpen(w.n) ? "●" : "○"} <a href="#/week/${w.n}">Week ${w.n}: ${esc(w.title)}</a>${A.checkins.has(w.n) ? " · checked in" : ""}</p>`).join("")}
        <p class="hint" style="margin-top:1rem">${esc(C.updateCycle)}</p><button class="btn ghost small" id="out">Sign out</button></div></div></div>`;
    document.getElementById("out").onclick = signOut;
  }

  /* ---------- consultant desk ---------- */
  async function admin() {
    setNav("account");
    if (!A.admin) { main.innerHTML = `<div class="wrap" style="padding:3rem 0"><div class="empty">This page is for the course consultant. <a href="#/account">Sign in</a>.</div></div>`; return; }
    const { data: rows } = await sb.from("alpl_enrolments").select("*").order("created_at", { ascending: false });
    const { data: cks } = await sb.from("alpl_checkins").select("user_id,week");
    const { data: wks } = await sb.from("alpl_weeks").select("week,updated_at").order("week");
    const ck = new Set((cks || []).map(c => c.user_id + ":" + c.week));
    const pend = (rows || []).filter(r => r.status === "pending").length;
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)">Consultant desk</p><h1>Enrolments &amp; check-ins</h1>
      <p><b style="color:var(--sun)">${(rows || []).length}</b> registered · <b style="color:var(--sun)">${pend}</b> awaiting payment confirmation</p></div></header>
      <div class="wrap" style="padding:2rem 0 3rem">
      <div class="tool"><h3>Participants</h3><p class="sub">Set status to <b>active</b> once payment is received. Tick a check-in after you meet: it opens the next week for that participant.</p>
      <div class="scroll"><table class="vocab admin"><thead><tr><th scope="col">Participant</th><th scope="col">Plan · payment</th><th scope="col">Status</th><th scope="col">Check-ins</th></tr></thead><tbody>
      ${(rows || []).map(r => `<tr data-u="${esc(r.user_id)}"><td><b>${esc(r.full_name)}</b><br><small>${esc(r.email)}</small><br><small>${esc([r.role, r.institution, r.country].filter(Boolean).join(" · "))}</small></td>
        <td>${esc(r.plan)} · ${esc(r.payment_method || "")}<br><label class="sr" for="ref-${esc(r.user_id)}">Payment reference</label><input id="ref-${esc(r.user_id)}" type="text" data-ref="1" value="${esc(r.payment_ref || "")}" placeholder="Payment ref"></td>
        <td><select data-status="1" aria-label="Status for ${esc(r.full_name)}">${["pending", "active", "suspended"].map(s => `<option ${r.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td>
        <td><div class="ckgrid">${[1, 2, 3, 4, 5, 6, 7, 8].map(w => `<label class="ck"><input type="checkbox" data-ck="${w}" ${ck.has(r.user_id + ":" + w) ? "checked" : ""}><span>${w}</span></label>`).join("")}</div></td></tr>`).join("") || `<tr><td colspan="4">No registrations yet.</td></tr>`}
      </tbody></table></div></div>
      <div class="tool"><h3>Weekly content update <span class="pill">Members-only content</span></h3>
        <p class="sub">Choose a week, edit its content and save. Participants see the change at once, with the update date shown.</p>
        <label for="cw">Week</label><select id="cw">${(wks || []).map(w => `<option value="${w.week}">Week ${w.week} · updated ${fmtDate(w.updated_at)}</option>`).join("")}</select>
        <label for="cj">Content (JSON)</label><textarea id="cj" rows="18" spellcheck="false" style="font-family:monospace;font-size:.85rem"></textarea>
        <div class="row"><button class="btn" id="csave">Save this week</button><span class="cmsg" aria-live="polite"></span></div></div>
      <p><button class="btn ghost small" id="out">Sign out</button></p></div>`;
    document.getElementById("out").onclick = signOut;
    main.querySelector("tbody").addEventListener("change", async e => {
      const tr = e.target.closest("tr[data-u]"); if (!tr) return; const u = tr.dataset.u;
      if (e.target.dataset.status) { const st = e.target.value; const { error } = await sb.from("alpl_enrolments").update({ status: st, approved_at: st === "active" ? new Date().toISOString() : null }).eq("user_id", u); toast(error ? error.message : "Status saved"); }
      if (e.target.dataset.ref) { const { error } = await sb.from("alpl_enrolments").update({ payment_ref: e.target.value }).eq("user_id", u); toast(error ? error.message : "Reference saved"); }
      if (e.target.dataset.ck) { const w = +e.target.dataset.ck; const { error } = e.target.checked ? await sb.from("alpl_checkins").insert({ user_id: u, week: w }) : await sb.from("alpl_checkins").delete().eq("user_id", u).eq("week", w); toast(error ? error.message : e.target.checked ? (w < 8 ? `Check-in ${w} recorded — Week ${w + 1} open` : "Final check-in recorded") : `Check-in ${w} removed`); }
    });
    const cw = document.getElementById("cw"), cj = document.getElementById("cj"), cm = main.querySelector(".cmsg");
    const loadW = async () => { const { data } = await sb.from("alpl_weeks").select("content").eq("week", +cw.value).maybeSingle(); cj.value = data ? JSON.stringify(data.content, null, 2) : ""; cm.textContent = ""; };
    cw.onchange = loadW; if (cw.value) await loadW();
    document.getElementById("csave").onclick = async () => {
      let obj; try { obj = JSON.parse(cj.value); } catch (x) { cm.textContent = "That is not valid JSON: " + x.message; return; }
      const { error } = await sb.from("alpl_weeks").update({ content: obj }).eq("week", +cw.value);
      cm.textContent = error ? error.message : "Saved. Participants now see the updated week."; A.content = {};
    };
  }

  /* ---------- other pages ---------- */
  async function pulsePage() {
    setNav("pulse"); const P = await pulse();
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)"><span class="beat" aria-hidden="true"></span>Refreshed every 24 hours</p>
      <h1>Live Pulse</h1><p style="max-width:62ch">News, new peer-reviewed research, policy and legislation, and emerging practice on AI in education from around the world. Older items drop off automatically, so nothing here is out of date.</p>
      <p>${P.generated_at ? `Last refreshed <b style="color:var(--sun)">${new Date(P.generated_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</b>` : ""}</p></div></header>
      <div class="wrap" style="padding-bottom:3rem"><div class="filters" role="group" aria-label="Filter by type"><button class="btn small" data-c="all">Everything</button>${Object.entries(CAT).map(([k, v]) => `<button class="btn small ghost" data-c="${k}">${v}</button>`).join("")}</div>
      <label for="pq">Search</label><input id="pq" type="text" placeholder="e.g. assessment, Jamaica, AI Act, UNESCO">
      <p class="hint" id="pcount" aria-live="polite"></p><div class="grid g3" id="plist"></div></div>`;
    let cat = "all";
    const paint = () => { const q = document.getElementById("pq").value.toLowerCase();
      const L = P.items.filter(it => (cat === "all" || it.category === cat) && (!q || (it.title + " " + (it.source || "") + " " + (it.region || "")).toLowerCase().includes(q)));
      document.getElementById("pcount").textContent = `${L.length} item${L.length === 1 ? "" : "s"}`;
      document.getElementById("plist").innerHTML = L.length ? L.map(card).join("") : `<div class="empty">Nothing matches yet.</div>`;
      main.querySelectorAll("[data-c]").forEach(b => b.classList.toggle("ghost", b.dataset.c !== cat)); };
    main.querySelector(".filters").addEventListener("click", e => { if (e.target.dataset.c) { cat = e.target.dataset.c; paint(); } });
    document.getElementById("pq").addEventListener("input", paint); paint();
  }
  function frameworks() {
    setNav("frameworks");
    main.innerHTML = `<section class="band-sun"><div class="wrap"><p class="kicker">Reference</p><h1 style="font-size:clamp(2.4rem,6vw,4.4rem)">The <span class="mark">instruments</span></h1>
      <div class="grid g2">${C.frameworks.map(f => `<div class="fw"><h3>${f.key}</h3><div class="name">${esc(f.name)}</div><q>${esc(f.q)}</q><div class="when"><b>${esc(f.when)}</b> · developed by ${esc(f.owner)}</div></div>`).join("")}</div></div></section>
      <section><div class="wrap"><h2 style="font-size:2.4rem">Four domains of AI literacy</h2><p>From the Stanford Teaching Commons AI literacy framework.</p><div class="grid g4">${C.domains.map(d => `<div class="domain"><h3>${esc(d.name)}</h3><p>${esc(d.text)}</p></div>`).join("")}</div>
      <p style="margin-top:2rem">Each framework is taught in depth inside the course with interactive tools: CRAFT in Week 2, ACRE in Week 3, CARE in Week 4 and SAMR in Week 5.</p></div></section>`;
  }
  function standards() {
    setNav("standards");
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)">International alignment</p><h1>Standards on board</h1>
      <p style="max-width:64ch">This course maps to the AI literacy and quality frameworks used by universities, professional bodies and governments. Alignment means the course content addresses each framework's expectations; it is not an endorsement by these organisations.</p>
      <p class="update-note"><b style="color:var(--sun)">Kept current.</b> ${esc(C.updateCycle)}</p></div></header>
      <div class="wrap" style="padding:2.4rem 0 3rem"><div class="scroll"><table class="vocab std-table"><thead><tr><th scope="col">Body</th><th scope="col">Framework</th><th scope="col">What it expects</th><th scope="col">Where the course meets it</th></tr></thead><tbody>
      ${C.standards.map(s => `<tr><td><b>${esc(s.body)}</b></td><td>${s.u ? `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.item)}</a>` : esc(s.item)}</td><td>${esc(s.what)}</td><td>${esc(s.course)}</td></tr>`).join("")}
      </tbody></table></div>${active() ? "" : registerCTA()}</div>`;
  }
  function journal() {
    setNav("journal");
    const conf = [1, 4, 8].map(p => S.get("conf.w" + p, {}));
    const avg = c => { const v = Object.values(c); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : "–"; };
    main.innerHTML = `<section class="pulse-head"><div class="wrap"><h1>My Logbook</h1><p>Your reflections, confidence and saved work — stored only in this browser.</p></div></section>
      <div class="wrap" style="padding:2.4rem 0">
      <div class="grid g2"><div class="panel"><h2 style="font-size:1.8rem">Confidence over the voyage</h2>
        <p class="hint">Averages — Week 1: <b>${avg(conf[0])}</b> · Week 4: <b>${avg(conf[1])}</b> · Week 8: <b>${avg(conf[2])}</b></p>
        <div class="bars">${window.CONF.map((c, i) => `<div class="bar"><span>${esc(c)}</span><span class="track">${[0, 1, 2].map(k => `<i class="w${[1, 4, 8][k]}" style="width:${(conf[k][i] || 0) * 20}%" title="Week ${[1, 4, 8][k]}: ${conf[k][i] || "–"}"></i>`).join("")}</span></div>`).join("")}</div></div>
      <div class="panel salt"><h2 style="font-size:1.8rem">Progress</h2>${C.weeks.map(w => `<p style="margin:.3rem 0"><a href="#/week/${w.n}">Week ${w.n}: ${esc(w.title)}</a> — ${isOpen(w.n) ? pct(w.n) + "%" : "in the fog"}</p>`).join("")}
        <p class="hint">Prompt Library: ${S.get("library", []).length} saved prompt(s).</p></div></div>
      <h2 style="font-size:2.2rem;margin-top:2.4rem">Reflections</h2>
      ${C.weeks.map(w => { const r = S.get("reflect.w" + w.n, ""); return r ? `<div class="learn-card"><h3>Week ${w.n}</h3><p style="white-space:pre-wrap">${esc(r)}</p></div>` : ""; }).join("") || `<div class="empty">No reflections yet.</div>`}
      <div class="row"><button class="btn" id="exp">Download my portfolio (.md)</button><button class="btn ghost" id="bak">Back up everything (.json)</button><label class="btn ghost" for="imp" style="margin:0">Restore a backup</label><input id="imp" type="file" accept=".json" class="sr"></div></div>`;
    document.getElementById("exp").onclick = () => {
      const md = `# Participation & Reflection Portfolio\n\n**${(A.enrol && A.enrol.full_name) || ""}** · AI Literacy, Pedagogy & Leadership\n\n## Confidence\n\n| Statement | Wk 1 | Wk 4 | Wk 8 |\n|---|---|---|---|\n${window.CONF.map((c, i) => `| ${c} | ${conf[0][i] || ""} | ${conf[1][i] || ""} | ${conf[2][i] || ""} |`).join("\n")}\n\n` +
        C.weeks.map(w => `## Week ${w.n} reflection\n\n${S.get("reflect.w" + w.n, "_(not written)_")}\n`).join("\n");
      window.downloadText("my-portfolio.md", md);
    };
    document.getElementById("bak").onclick = () => window.downloadText("course-backup.json", JSON.stringify(S.all(), null, 1));
    document.getElementById("imp").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { localStorage.setItem("alpl.v1", JSON.stringify(JSON.parse(t))); toast("Backup restored"); journal(); } catch (x) { toast("That file is not a course backup"); } }); };
  }
  function complete() {
    setNav("");
    if (!(active() && A.checkins.has(8))) { main.innerHTML = `<div class="wrap" style="padding:3rem 0">${wall(9)}</div>`; return; }
    main.innerHTML = `<div class="wrap" style="padding:3rem 0"><div class="cert"><div class="stamp" style="position:absolute;right:24px;top:24px">Voyage complete</div>
      <p class="kicker">Completion record</p><h1>AI Literacy, Pedagogy &amp; Leadership</h1><p>This records that</p>
      <p class="name">${esc(A.enrol.full_name)}</p><p>completed all eight ports and seven consultant check-ins.</p>
      <p style="margin-top:2rem"><b>Dr. Rohan Jowallah, Ed.D., FHEA</b><br>Course designer and consultant</p></div>
      <p class="row"><button class="btn" id="prt">Print or save as PDF</button></p><p class="hint">A formal certificate is issued by your consultant.</p></div>`;
    document.getElementById("prt").onclick = () => window.print();
  }

  /* ---------- router ---------- */
  function route() {
    const p = (location.hash || "#/").slice(2).split("/"); window.scrollTo(0, 0);
    if (p[0] === "week") return week(+p[1]);
    if (p[0] === "pulse") return pulsePage();
    if (p[0] === "frameworks") return frameworks();
    if (p[0] === "standards") return standards();
    if (p[0] === "journal") return journal();
    if (p[0] === "account") return account();
    if (p[0] === "admin") return admin();
    if (p[0] === "complete") return complete();
    return home();
  }
  const go = () => Promise.resolve(route()).then(() => { const p = location.hash.split("/"); main.dataset.wk = p[1] === "week" ? p[2] : ""; });
  window.addEventListener("hashchange", () => { const p = location.hash.split("/"); if (p[1] === "week" && p[3] && +p[2] === +(main.dataset.wk || 0) && document.getElementById("s-" + p[3])) { document.getElementById("s-" + p[3]).scrollIntoView(); return; } go(); });
  let booted = false;
  if (sb) sb.auth.onAuthStateChange(ev => { if (booted && (ev === "SIGNED_IN" || ev === "SIGNED_OUT")) loadAccount().then(go); });
  main.innerHTML = `<div class="wrap" style="padding:3rem 0"><p>Loading…</p></div>`;
  loadAccount().catch(() => {}).finally(() => { booted = true; go(); });
})();
