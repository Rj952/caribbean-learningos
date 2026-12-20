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
  const A = { session: null, enrol: null, cohort: null, checkins: new Set(), admin: false, content: {} };
  const active = () => !!(A.enrol && A.enrol.status === "active" && A.cohort && A.cohort.status === "active");
  const pathWeeks = () => (A.cohort && A.cohort.weeks ? [...A.cohort.weeks].sort((a, b) => a - b) : []);
  const prevWeek = n => { const w = pathWeeks().filter(x => x < n); return w.length ? w[w.length - 1] : null; };
  const inPath = n => pathWeeks().includes(n);
  const isOpen = n => A.admin || (active() && inPath(n) && (prevWeek(n) === null || A.checkins.has(prevWeek(n))));
  async function loadAccount() {
    A.session = null; A.enrol = null; A.cohort = null; A.checkins = new Set(); A.admin = false; A.content = {};
    if (!sb) return paintNav();
    const { data } = await sb.auth.getSession(); A.session = data.session;
    if (!A.session) return paintNav();
    const uid = A.session.user.id;
    let { data: e } = await sb.from("alpl_enrolments").select("*").eq("user_id", uid).maybeSingle();
    if (!e) { // account created before email confirmation: join the cohort now
      const pend = S.get("pendingJoin");
      if (pend && pend.email && pend.email.toLowerCase() === (A.session.user.email || "").toLowerCase()) {
        const { data: msg } = await sb.rpc("alpl_join", { p_code: pend.code, p_name: pend.name, p_role: pend.role, p_country: pend.country });
        if (msg === "ok") { S.set("pendingJoin", null); ({ data: e } = await sb.from("alpl_enrolments").select("*").eq("user_id", uid).maybeSingle()); }
      }
    }
    A.enrol = e || null;
    if (A.enrol) { const { data: c } = await sb.rpc("alpl_my_cohort"); A.cohort = c || null; ((c && c.checkins) || []).forEach(w => A.checkins.add(w)); }
    const { data: adm } = await sb.rpc("alpl_is_admin"); A.admin = adm === true;
    paintNav();
  }
  function paintNav() {
    const a = document.getElementById("nav-account"); if (!a) return;
    a.textContent = A.admin ? "Consultant desk" : A.session ? "My cohort" : "Sign in";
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
  const registerCTA = () => `<div class="panel sun regcta"><div><p class="kicker">For institutions</p><h3 style="font-size:1.8rem">Build your institution's pathway</h3>
      <p style="margin:.3rem 0">Choose your level of improvement and your goals. ${esc(C.pricing.institution)}.</p><p class="hint" style="margin:0">${esc(C.pricing.note)}</p></div>
      <a class="btn blue" href="#/institutions">Start your pathway</a></div>`;

  async function home() {
    setNav("home");
    const next = C.weeks.find(w => isOpen(w.n) && pct(w.n) < 100) || C.weeks[0];
    main.innerHTML = `
    <section class="hero"><div class="sun" aria-hidden="true"></div><div class="wrap">
      <p class="kicker">An eight-week course for educators and academic leaders</p>
      <h1>From first prompt to <em>leading</em> <span class="mark-sun">AI in teaching</span></h1>
      <p class="lede">${esc(C.strap)}. Delivered by Dr. Jowallah to institutional cohorts, hands-on, aligned with EDUCAUSE, AAC&amp;U, OLC, UNESCO and other international frameworks, and kept current every week.</p>
      <div class="actions"><a class="btn" href="#/week/${next.n}">${active() ? "Continue the voyage" : "Preview Port 1"}</a>${active() ? "" : `<a class="btn ghost" href="#/institutions">For institutions</a>`}<a class="btn ghost" href="#/pulse">Today's Live Pulse</a></div>
      <div class="hero-stats"><div><b>8</b>ports (weeks)</div><div><b>2+</b>people per institutional cohort</div><div><b>Weekly</b>content updates</div><div><b>24h</b>Live Pulse</div></div>
    </div><svg class="wave" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 Q 150 0 300 50 T 600 50 T 900 50 T 1200 50 V90 H0Z" fill="#19B4F0"/></svg></section>

    <section class="chart-sec"><div class="wrap grid g2" style="align-items:center">
      <div><p class="kicker">Meet your guide</p><h2>A word from <span class="mark">Dr. Jowallah</span></h2>
        <p>Watch the introduction to hear how the voyage works, who it is for, and what you will be able to do by the end.</p>
        <p class="update-note"><b>Always current.</b> ${esc(C.updateCycle)}</p></div>
      <div>${yt(C.introVideo.youtube, C.introVideo.title)}</div></div>
      <div class="wrap" style="margin-top:3rem"><p class="kicker">Your voyage chart</p><h2>Eight ports. A <span class="mark">lighthouse</span> between each.</h2>
      <p style="max-width:62ch">Anyone may preview the first port. Institutional cohorts explore their chosen ports in full; at every lighthouse Dr. Jowallah reviews the cohort's work and opens the next port.</p>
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
      <ol><li><b>Your institution builds its pathway.</b> A level of improvement, goals, and a cohort of two or more.</li><li><b>Explore the port.</b> Watch, learn, use the tools, discuss and reflect.</li><li><b>Check in.</b> One button sends your progress to your consultant.</li><li><b>Sail on.</b> After the check-in, the next port opens in your account.</li></ol>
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
  const nextOf = n => { const w = pathWeeks().filter(x => x > n); return w.length ? w[0] : null; };
  function lighthouse(n) {
    const done = A.checkins.has(n), last = !nextOf(n), name = (A.enrol && A.enrol.full_name) || "";
    const steps = STEPS.filter(s => doneSet(n)[s[0]]).map(s => s[1]).join(", ") || "none yet";
    const refl = (S.get("reflect.w" + n, "") || "").slice(0, 600);
    const subj = encodeURIComponent(`Check-in request · Week ${n} · AI Literacy, Pedagogy & Leadership`);
    const body = encodeURIComponent(`Dear Dr. Jowallah,\n\nI would like to book my Week ${n} check-in.\n\nName: ${name}\nSteps completed: ${steps}\n\nMy reflection so far:\n${refl || "(not yet written)"}\n\nQuestions I would like to discuss:\n\n\nThank you.`);
    return `<div class="lighthouse"><div class="beam" aria-hidden="true"></div>
      <p class="kicker" style="color:var(--lagoon)">Lighthouse ${n} · consultant check-in</p>
      <h2 style="font-size:2rem">${done ? (last ? "Voyage complete" : "Check-in complete") : last ? "Your final check-in" : `Check in to sail on to Port ${nextOf(n)}`}</h2>
      ${done ? `<p>${nextOf(n) ? `Port ${nextOf(n)} is open. <a style="color:var(--sun)" href="#/week/${nextOf(n)}">Continue to Week ${nextOf(n)}</a>.` : `<a style="color:var(--sun)" href="#/complete">Open your completion record</a>.`}</p>`
        : `<p>${esc((A.content[n] && A.content[n].checkin) || "")}</p><div class="row"><a class="btn" href="mailto:${C.consultantEmail}?subject=${subj}&body=${body}">Request my check-in</a></div>
      <p class="hint" style="color:var(--salt)">Check-ins are held with your cohort. Afterwards, Dr. Jowallah opens the next port for everyone in it. Reload this page to see it. If the button does not open your email, write to ${esc(C.consultantEmail)}.</p>`}</div>`;
  }
  function wall(n) {
    const signedIn = !!A.session, st = A.enrol && A.enrol.status;
    let h, p, cta;
    if (!signedIn) { h = "You have reached the end of the free preview"; p = "The full course is delivered to institutional cohorts by Dr. Jowallah. Build your institution's pathway, or sign in if your cohort has already started."; cta = `<a class="btn" href="#/institutions">Build your pathway</a><a class="btn ghost" href="#/account">Sign in</a>`; }
    else if (!A.enrol) { h = "Join your institution's cohort"; p = "You are signed in. Enter the cohort code from your institution's course lead to join."; cta = `<a class="btn" href="#/account">Enter cohort code</a>`; }
    else if (st === "suspended" || (A.cohort && A.cohort.status === "closed")) { h = "Access paused"; p = `Please contact ${esc(C.consultantEmail)}.`; cta = ""; }
    else if (!A.cohort || A.cohort.status !== "active") { h = "Your cohort has not started yet"; p = "Dr. Jowallah opens the course for your whole cohort when your institution's agreement is in place."; cta = `<a class="btn" href="#/account">My cohort</a>`; }
    else if (!inPath(n) && n <= 8) { h = "This port is not in your institution's pathway"; p = "Your institution chose the ports that match its goals. Speak to your course lead or Dr. Jowallah to add it."; cta = `<a class="btn" href="#/account">See your pathway</a>`; }
    else if (n > 8) { h = "Your completion record opens after your final check-in"; p = "Book your Week 8 check-in to finish the voyage."; cta = `<a class="btn" href="#/week/8/checkin">Go to check-in 8</a>`; }
    else { const pw = prevWeek(n); h = `Port ${n} opens after your cohort's check-in`; p = "Dr. Jowallah opens this port for the whole cohort after the check-in on the previous port."; cta = pw ? `<a class="btn" href="#/week/${pw}/checkin">Go to check-in ${pw}</a>` : ""; }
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

  /* ---------- account: sign in, join a cohort, cohort dashboard ---------- */
  function account() {
    setNav("account");
    if (!sb) { main.innerHTML = `<div class="wrap" style="padding:3rem 0"><div class="empty">Sign-in is temporarily unavailable. Please email ${esc(C.consultantEmail)}.</div></div>`; return; }
    if (A.session && A.enrol) return status();
    const signedIn = !!A.session;
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)">Cohort members</p><h1>${signedIn ? "Join your cohort" : "Sign in or join your cohort"}</h1>
      <p style="max-width:62ch">The course is delivered by Dr. Jowallah to institutional cohorts. Your institution's course lead gives you a cohort code. Institutions without a cohort yet can <a style="color:var(--sun)" href="#/institutions">build a pathway</a>.</p></div></header>
      <div class="wrap" style="padding:2.4rem 0 3rem"><div class="grid g2">
      <div class="panel"><h2 style="font-size:1.9rem">I have a cohort code</h2>
        <form id="join" novalidate>
          <label for="j-code">Cohort code</label><input id="j-code" type="text" autocomplete="off" spellcheck="false" style="text-transform:uppercase;letter-spacing:.08em">
          <label for="j-name">Full name</label><input id="j-name" type="text" autocomplete="name">
          ${signedIn ? "" : `<label for="j-email">Email</label><input id="j-email" type="email" autocomplete="email">
          <label for="j-pass">Create a password <span class="hint">at least 10 characters</span></label><input id="j-pass" type="password" autocomplete="new-password" minlength="10">`}
          <label for="j-role">Your role</label><input id="j-role" type="text" placeholder="e.g. lecturer, instructional designer, head of department">
          <label for="j-country">Country</label><input id="j-country" type="text" autocomplete="country-name">
          <label class="check" style="margin-top:1rem;font-weight:400"><input type="checkbox" id="j-terms"> I agree to the course terms: the course is taught only by Dr. Jowallah, and its content is for my own professional learning. I will not copy, share, teach or reuse it.</label>
          <div class="row"><button class="btn" type="submit">Join my cohort</button></div><p class="msg-j" aria-live="polite"></p></form></div>
      ${signedIn ? `<div class="panel salt"><h2 style="font-size:1.6rem">Signed in</h2><p>${esc(A.session.user.email)}</p><button class="btn ghost small" id="out">Sign out</button></div>` : `
      <div class="panel salt"><h2 style="font-size:1.9rem">Already a member?</h2>
        <form id="login" novalidate><label for="l-email">Email</label><input id="l-email" type="email" autocomplete="email">
          <label for="l-pass">Password</label><input id="l-pass" type="password" autocomplete="current-password">
          <div class="row"><button class="btn blue" type="submit">Sign in</button><button class="btn ghost small" type="button" id="magic">Email me a sign-in link</button><button class="btn ghost small" type="button" id="forgot">Forgot password</button></div>
          <p class="msg-l" aria-live="polite"></p></form></div>`}
      </div></div>`;
    const v = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
    const jm = main.querySelector(".msg-j");
    document.getElementById("join").addEventListener("submit", async e => {
      e.preventDefault();
      const j = { code: v("j-code").toUpperCase(), name: v("j-name"), role: v("j-role"), country: v("j-country") };
      if (j.code.length < 4) { jm.textContent = "Please enter your cohort code."; return; }
      if (j.name.length < 2) { jm.textContent = "Please enter your full name."; return; }
      if (!document.getElementById("j-terms").checked) { jm.textContent = "Please agree to the course terms."; return; }
      jm.textContent = "Working…";
      if (!signedIn) {
        const email = v("j-email"), pass = document.getElementById("j-pass").value;
        if (!/^\S+@\S+\.\S+$/.test(email)) { jm.textContent = "Please enter a valid email."; return; }
        if (pass.length < 10) { jm.textContent = "Your password needs at least 10 characters."; return; }
        const { data, error } = await sb.auth.signUp({ email, password: pass, options: { emailRedirectTo: location.origin + location.pathname + "#/account", data: { full_name: j.name } } });
        if (error) { jm.textContent = error.message; return; }
        if (!data.session) { S.set("pendingJoin", { email, ...j }); jm.textContent = "Almost done: confirm your email address from the message we sent, then sign in here. You will join your cohort automatically."; return; }
        A.session = data.session;
      }
      const { data: msg, error } = await sb.rpc("alpl_join", { p_code: j.code, p_name: j.name, p_role: j.role, p_country: j.country });
      if (error) { jm.textContent = "Joining is not available yet. Please contact " + C.consultantEmail + "."; return; }
      if (msg !== "ok") { jm.textContent = msg; return; }
      toast("Welcome aboard"); await loadAccount(); status();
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
    const e = A.enrol, c = A.cohort || {}, L = C.levels.find(l => l.id === c.level) || {};
    const goals = c.goals || [], achieved = goals.filter(g => g.done).length;
    const stLabel = c.status === "active" ? "Cohort active" : c.status === "closed" ? "Cohort closed" : "Cohort starting soon";
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)">My cohort</p><h1>${esc(c.institution || e.institution || "")}</h1>
      <p>${esc(e.full_name)} · <span class="pill ${c.status === "active" ? "blue" : "mango"}">${stLabel}</span> · ${esc(L.name || "")} pathway · ${esc(c.members || 0)} of ${esc(c.seats || 0)} members joined</p></div></header>
      <div class="wrap" style="padding:2.4rem 0 3rem"><div class="grid g2">
      <div class="panel sun"><h2 style="font-size:1.7rem">Our goals</h2><p class="hint">${achieved} of ${goals.length} achieved · confirmed by Dr. Jowallah</p>
        ${goals.map(g => `<p style="margin:.35rem 0">${g.done ? "✔" : "○"} ${esc(g.text)}</p>`).join("") || "<p>Your goals are being agreed.</p>"}</div>
      <div class="panel"><h2 style="font-size:1.7rem">Our pathway</h2>${pathWeeks().map(n => `<p style="margin:.25rem 0">${isOpen(n) ? "●" : "○"} <a href="#/week/${n}">Week ${n}: ${esc(C.weeks[n - 1].title)}</a>${A.checkins.has(n) ? " · checked in" : ""}</p>`).join("") || "<p>Your pathway is being set up.</p>"}
        <p class="hint" style="margin-top:1rem">${esc(C.updateCycle)}</p><button class="btn ghost small" id="out">Sign out</button></div></div></div>`;
    document.getElementById("out").onclick = signOut;
  }

  /* ---------- consultant desk ---------- */
  const newCode = inst => { const base = (inst || "COHORT").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6) || "COHORT"; const r = crypto.getRandomValues(new Uint32Array(1))[0] % 9000 + 1000; return base + "-" + r; };
  async function admin() {
    setNav("account");
    if (!A.admin) { main.innerHTML = `<div class="wrap" style="padding:3rem 0"><div class="empty">This page is for the course consultant. <a href="#/account">Sign in</a>.</div></div>`; return; }
    const [{ data: enq, error: enqErr }, { data: cos }, { data: mem }, { data: cks }, { data: wks }] = await Promise.all([
      sb.from("alpl_enquiries").select("*").order("created_at", { ascending: false }),
      sb.from("alpl_cohorts").select("*").order("created_at", { ascending: false }),
      sb.from("alpl_enrolments").select("user_id,full_name,email,role,status,cohort_id"),
      sb.from("alpl_cohort_checkins").select("cohort_id,week"),
      sb.from("alpl_weeks").select("week,updated_at").order("week")]);
    const ck = new Set((cks || []).map(c => c.cohort_id + ":" + c.week));
    const lvName = id => (C.levels.find(l => l.id === id) || {}).name || id;
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)">Consultant desk</p><h1>Institutions &amp; cohorts</h1>
      <p><b style="color:var(--sun)">${(enq || []).filter(x => x.status === "new").length}</b> new enquiries · <b style="color:var(--sun)">${(cos || []).filter(x => x.status === "active").length}</b> active cohorts · <b style="color:var(--sun)">${(mem || []).length}</b> members</p></div></header>
      <div class="wrap" id="desk" style="padding:2rem 0 3rem">
      ${enqErr ? `<div class="empty">The institution tables are not set up yet. Approve the pending database change.</div>` : ""}
      <div class="tool"><h3>Enquiries from the Pathway Builder</h3><div class="scroll"><table class="vocab admin"><thead><tr><th scope="col">Institution</th><th scope="col">Pathway</th><th scope="col">Goals</th><th scope="col">Status</th><th scope="col"></th></tr></thead><tbody>
      ${(enq || []).map(q => `<tr data-q="${esc(q.id)}"><td><b>${esc(q.institution)}</b><br><small>${esc(q.contact_name)} · ${esc(q.role || "")}<br><a href="mailto:${esc(q.email)}">${esc(q.email)}</a> · ${esc(q.country || "")}</small><br><small>${fmtDate(q.created_at)}</small></td>
        <td>${esc(lvName(q.level))}<br><small>Weeks ${esc((q.weeks || []).join(", "))} · ${esc(q.cohort_size)} people · ${esc(q.start_when || "")}</small>${q.message ? `<br><small>${esc(q.message)}</small>` : ""}</td>
        <td><small>${(q.goals || []).map(esc).join("<br>")}</small></td>
        <td><select data-qs="1" aria-label="Enquiry status">${["new", "in_discussion", "contracted", "declined"].map(s => `<option ${q.status === s ? "selected" : ""} value="${s}">${s.replace("_", " ")}</option>`).join("")}</select></td>
        <td><button class="btn small" data-mk="${esc(q.id)}">Create cohort</button></td></tr>`).join("") || `<tr><td colspan="5">No enquiries yet.</td></tr>`}</tbody></table></div></div>

      <div class="tool" id="newco"><h3>New cohort</h3><form id="cf" class="grid g2" novalidate>
        <div><label for="c-inst">Institution</label><input id="c-inst" type="text"></div>
        <div><label for="c-seats">Seats <span class="hint">minimum 2</span></label><input id="c-seats" type="number" min="2" value="2"></div>
        <div><label for="c-level">Level</label><select id="c-level">${C.levels.map(l => `<option value="${l.id}">${esc(l.name)}</option>`).join("")}</select></div>
        <div><label for="c-weeks">Weeks <span class="hint">comma-separated</span></label><input id="c-weeks" type="text" value="1,2,3,4,5,6"></div>
        <div style="grid-column:1/-1"><label for="c-goals">Goals <span class="hint">one per line</span></label><textarea id="c-goals" rows="4"></textarea></div>
        <input type="hidden" id="c-enq"><div class="row" style="grid-column:1/-1"><button class="btn" type="submit">Create cohort and code</button><span class="cfm" aria-live="polite"></span></div></form></div>

      ${(cos || []).map(c => { const m = (mem || []).filter(x => x.cohort_id === c.id); return `<div class="tool" data-co="${esc(c.id)}"><h3>${esc(c.institution)} <span class="pill">${esc(c.code)}</span></h3>
        <p class="sub">${esc(lvName(c.level))} · weeks ${esc(c.weeks.join(", "))} · ${m.length} of ${c.seats} seats used</p>
        <div class="row"><label for="cs-${esc(c.id)}" style="margin:0">Cohort status</label><select id="cs-${esc(c.id)}" data-cs="1">${["pending", "active", "closed"].map(s => `<option ${c.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>
          <label for="seat-${esc(c.id)}" style="margin:0">Seats</label><input id="seat-${esc(c.id)}" type="number" min="2" value="${c.seats}" data-seats="1" style="width:6rem"></div>
        <p style="margin:1rem 0 .3rem"><b>Check-ins</b> <span class="hint">tick after you meet the cohort; it opens the next port for all members</span></p>
        <div class="ckgrid">${[...c.weeks].sort((a, b) => a - b).map(w => `<label class="ck"><input type="checkbox" data-ck="${w}" ${ck.has(c.id + ":" + w) ? "checked" : ""}><span>${w}</span></label>`).join("")}</div>
        <p style="margin:1rem 0 .3rem"><b>Goals</b> <span class="hint">tick when achieved; members see progress</span></p>
        ${(c.goals || []).map((g, i) => `<label class="check" style="font-weight:400;display:flex"><input type="checkbox" data-goal="${i}" ${g.done ? "checked" : ""}> ${esc(g.text)}</label>`).join("") || "<p class='hint'>No goals set.</p>"}
        <details style="margin-top:1rem"><summary><b>Members (${m.length})</b></summary>${m.map(x => `<p style="margin:.3rem 0" data-u="${esc(x.user_id)}">${esc(x.full_name)} · <small>${esc(x.email)} · ${esc(x.role || "")}</small> <select data-ms="1" aria-label="Member status">${["active", "suspended"].map(s => `<option ${x.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></p>`).join("") || "<p>No members yet. Give the institution's course lead the code above.</p>"}</details></div>`; }).join("")}

      <div class="tool"><h3>Weekly content update <span class="pill">Members-only content</span></h3>
        <p class="sub">Choose a week, edit its content and save. Members see the change at once, with the update date shown.</p>
        <label for="cw">Week</label><select id="cw">${(wks || []).map(w => `<option value="${w.week}">Week ${w.week} · updated ${fmtDate(w.updated_at)}</option>`).join("")}</select>
        <label for="cj">Content (JSON)</label><textarea id="cj" rows="18" spellcheck="false" style="font-family:monospace;font-size:.85rem"></textarea>
        <div class="row"><button class="btn" id="csave">Save this week</button><span class="cmsg" aria-live="polite"></span></div></div>
      <p><button class="btn ghost small" id="out">Sign out</button></p></div>`;
    document.getElementById("out").onclick = signOut;
    const val = id => document.getElementById(id).value.trim();
    // enquiries
    const desk = document.getElementById("desk");
    desk.addEventListener("change", async e => {
      const t = e.target;
      if (t.dataset.qs) { const id = t.closest("tr").dataset.q; const { error } = await sb.from("alpl_enquiries").update({ status: t.value }).eq("id", id); toast(error ? error.message : "Enquiry updated"); return; }
      const box = t.closest("[data-co]"); if (!box) return; const co = box.dataset.co;
      if (t.dataset.cs) { const { error } = await sb.from("alpl_cohorts").update({ status: t.value }).eq("id", co); toast(error ? error.message : `Cohort ${t.value}`); }
      if (t.dataset.seats) { const { error } = await sb.from("alpl_cohorts").update({ seats: Math.max(2, +t.value || 2) }).eq("id", co); toast(error ? error.message : "Seats saved"); }
      if (t.dataset.ck) { const w = +t.dataset.ck; const { error } = t.checked ? await sb.from("alpl_cohort_checkins").insert({ cohort_id: co, week: w }) : await sb.from("alpl_cohort_checkins").delete().eq("cohort_id", co).eq("week", w); toast(error ? error.message : t.checked ? `Check-in ${w} recorded` : `Check-in ${w} removed`); }
      if (t.dataset.goal !== undefined) { const c = (cos || []).find(x => x.id === co); c.goals[+t.dataset.goal].done = t.checked; const { error } = await sb.from("alpl_cohorts").update({ goals: c.goals }).eq("id", co); toast(error ? error.message : "Goal updated"); }
      if (t.dataset.ms) { const u = t.closest("[data-u]").dataset.u; const { error } = await sb.from("alpl_enrolments").update({ status: t.value }).eq("user_id", u); toast(error ? error.message : "Member updated"); }
    });
    desk.addEventListener("click", e => {
      const id = e.target.dataset.mk; if (!id) return; const q = (enq || []).find(x => x.id === id); if (!q) return;
      document.getElementById("c-inst").value = q.institution; document.getElementById("c-seats").value = q.cohort_size; document.getElementById("c-level").value = q.level;
      document.getElementById("c-weeks").value = (q.weeks || []).join(","); document.getElementById("c-goals").value = (q.goals || []).join("\n"); document.getElementById("c-enq").value = q.id;
      document.getElementById("newco").scrollIntoView();
    });
    document.getElementById("c-level").onchange = e => { const L = C.levels.find(l => l.id === e.target.value); if (L && L.weeks.length) document.getElementById("c-weeks").value = L.weeks.join(","); };
    document.getElementById("cf").addEventListener("submit", async e => {
      e.preventDefault(); const fm = main.querySelector(".cfm");
      const weeks = [...new Set(val("c-weeks").split(/[^0-9]+/).map(Number).filter(n => n >= 1 && n <= 8))].sort((a, b) => a - b);
      if (val("c-inst").length < 2 || !weeks.length) { fm.textContent = "Add the institution and at least one week."; return; }
      const row = { institution: val("c-inst"), seats: Math.max(2, +val("c-seats") || 2), level: val("c-level"), weeks, goals: val("c-goals").split("\n").map(x => x.trim()).filter(Boolean).map(text => ({ text, done: false })), code: newCode(val("c-inst")), enquiry_id: val("c-enq") || null };
      const { error } = await sb.from("alpl_cohorts").insert(row);
      if (error) { fm.textContent = error.message; return; }
      if (row.enquiry_id) await sb.from("alpl_enquiries").update({ status: "contracted" }).eq("id", row.enquiry_id);
      toast(`Cohort created · code ${row.code}`); admin();
    });
    // content editor
    const cw = document.getElementById("cw"), cj = document.getElementById("cj"), cm = main.querySelector(".cmsg");
    const loadW = async () => { const { data } = await sb.from("alpl_weeks").select("content").eq("week", +cw.value).maybeSingle(); cj.value = data ? JSON.stringify(data.content, null, 2) : ""; cm.textContent = ""; };
    cw.onchange = loadW; if (cw.value) await loadW();
    document.getElementById("csave").onclick = async () => {
      let obj; try { obj = JSON.parse(cj.value); } catch (x) { cm.textContent = "That is not valid JSON: " + x.message; return; }
      const { error } = await sb.from("alpl_weeks").update({ content: obj }).eq("week", +cw.value);
      cm.textContent = error ? error.message : "Saved. Members now see the updated week."; A.content = {};
    };
  }

  /* ---------- institutions: pathway builder ---------- */
  function institutions() {
    setNav("institutions");
    const d = S.get("pathway", { level: "practice", weeks: [], goals: [], size: 2 });
    main.innerHTML = `<header class="pulse-head"><div class="wrap"><p class="kicker" style="color:var(--lagoon)">For institutions</p><h1>Build your institution's pathway</h1>
      <p style="max-width:64ch">The course is delivered by Dr. Jowallah to institutional cohorts of two or more. Your institution decides the level of improvement it wants and the goals it is working towards; the cohort then works towards them together, with a check-in at every stage.</p></div></header>
      <div class="wrap" style="padding:2.4rem 0 3rem"><div class="wk-layout" style="padding:0;grid-template-columns:minmax(0,1fr)">
      <form id="pw" novalidate>
        <h2 style="font-size:2rem">1. Choose your level of improvement</h2>
        <div class="levels" role="radiogroup" aria-label="Level of improvement">${C.levels.map(l => `<label class="level"><input type="radio" name="lv" value="${l.id}" ${d.level === l.id ? "checked" : ""}><h3>${esc(l.name)}</h3><div class="wk">${l.weeks.length ? "Weeks " + l.weeks[0] + "–" + l.weeks[l.weeks.length - 1] : "You choose the weeks"}</div><p style="margin:.4rem 0 0">${esc(l.blurb)}</p></label>`).join("")}</div>
        <div id="custom" style="margin-top:1rem" ${d.level === "custom" ? "" : "hidden"}><p><b>Choose your ports</b></p><div class="wkpick">${C.weeks.map(w => `<label><input type="checkbox" data-wk="${w.n}" ${d.weeks.includes(w.n) ? "checked" : ""}> ${w.n}. ${esc(w.title)}</label>`).join("")}</div></div>
        <h2 style="font-size:2rem;margin-top:2.4rem">2. Choose the goals you are working towards</h2>
        <div class="goals">${C.goals.map((g, i) => `<label><input type="checkbox" data-goal="${i}" ${d.goals.includes(i) ? "checked" : ""}> ${esc(g)}</label>`).join("")}</div>
        <label for="pw-own">Your own goal <span class="hint">optional</span></label><input id="pw-own" type="text" value="${esc(d.own || "")}">
        <h2 style="font-size:2rem;margin-top:2.4rem">3. Your cohort and contact</h2>
        <div class="grid g2">
          <div><label for="pw-size">Cohort size <span class="hint">minimum 2</span></label><input id="pw-size" type="number" min="2" max="500" value="${esc(d.size || 2)}"></div>
          <div><label for="pw-when">Preferred start</label><input id="pw-when" type="text" placeholder="e.g. next semester" value="${esc(d.when || "")}"></div>
          <div><label for="pw-inst">Institution</label><input id="pw-inst" type="text" autocomplete="organization" value="${esc(d.inst || "")}"></div>
          <div><label for="pw-country">Country</label><input id="pw-country" type="text" autocomplete="country-name" value="${esc(d.country || "")}"></div>
          <div><label for="pw-name">Your name</label><input id="pw-name" type="text" autocomplete="name" value="${esc(d.name || "")}"></div>
          <div><label for="pw-role">Your role</label><input id="pw-role" type="text" value="${esc(d.role || "")}"></div>
          <div><label for="pw-email">Email</label><input id="pw-email" type="email" autocomplete="email" value="${esc(d.email || "")}"></div>
        </div>
        <label for="pw-msg">Anything Dr. Jowallah should know <span class="hint">optional</span></label><textarea id="pw-msg" rows="4">${esc(d.msg || "")}</textarea>
        <div class="panel deep summary" style="margin-top:2rem" aria-live="polite"></div>
        <div class="row"><button class="btn" type="submit">Send my pathway to Dr. Jowallah</button></div><p class="msg-p" aria-live="polite"></p>
      </form></div></div>`;
    const f = document.getElementById("pw"), sum = main.querySelector(".summary"), msg = main.querySelector(".msg-p");
    const val = id => document.getElementById(id).value.trim();
    const state = () => {
      const level = (f.querySelector("input[name=lv]:checked") || {}).value || "practice";
      const L = C.levels.find(l => l.id === level);
      const weeks = level === "custom" ? [...f.querySelectorAll("[data-wk]:checked")].map(x => +x.dataset.wk) : L.weeks;
      const goals = [...f.querySelectorAll("[data-goal]:checked")].map(x => +x.dataset.goal);
      return { level, L, weeks, goals, own: val("pw-own"), size: Math.max(2, +val("pw-size") || 2), when: val("pw-when"), inst: val("pw-inst"), country: val("pw-country"), name: val("pw-name"), role: val("pw-role"), email: val("pw-email"), msg: val("pw-msg") };
    };
    const paint = () => {
      const st = state(); document.getElementById("custom").hidden = st.level !== "custom";
      S.set("pathway", { ...st, L: undefined });
      const gl = st.goals.map(i => C.goals[i]).concat(st.own ? [st.own] : []);
      sum.innerHTML = `<h3 style="font-size:1.6rem">Your pathway at a glance</h3><dl>
        <dt>Level</dt><dd>${esc(st.L.name)}</dd>
        <dt>Ports</dt><dd>${st.weeks.length ? st.weeks.map(n => esc(C.weeks[n - 1].title)).join(" · ") : "Choose at least one port"}</dd>
        <dt>Check-ins</dt><dd>${st.weeks.length} with Dr. Jowallah, one after each port</dd>
        <dt>Live sessions</dt><dd>${st.L.workshops} facilitated workshop${st.L.workshops > 1 ? "s" : ""}${st.level === "leadership" ? " and a showcase review" : ""}</dd>
        <dt>Cohort</dt><dd>${st.size} participants</dd>
        <dt>Goals</dt><dd>${gl.length ? gl.map(esc).join("; ") : "Choose at least one goal"}</dd></dl>`;
    };
    f.addEventListener("input", paint); f.addEventListener("change", paint); paint();
    f.addEventListener("submit", async e => {
      e.preventDefault(); const st = state();
      if (!st.weeks.length) { msg.textContent = "Please choose at least one port."; return; }
      if (!st.goals.length && !st.own) { msg.textContent = "Please choose at least one goal."; return; }
      if (st.inst.length < 2 || st.name.length < 2 || !/^\S+@\S+\.\S+$/.test(st.email)) { msg.textContent = "Please add your institution, your name and a valid email."; return; }
      const goals = st.goals.map(i => C.goals[i]).concat(st.own ? [st.own] : []);
      msg.textContent = "Sending…";
      let saved = false;
      if (sb) { const { error } = await sb.from("alpl_enquiries").insert({ institution: st.inst, contact_name: st.name, email: st.email, role: st.role, country: st.country, cohort_size: st.size, level: st.level, weeks: st.weeks, goals, start_when: st.when, message: st.msg }); saved = !error; }
      if (saved) { msg.textContent = "Thank you. Your pathway has been sent. Dr. Jowallah will reply by email to agree your cohort and contract."; toast("Pathway sent"); return; }
      const body = encodeURIComponent(`Institution: ${st.inst}\nContact: ${st.name} (${st.role})\nEmail: ${st.email}\nCountry: ${st.country}\nCohort size: ${st.size}\nLevel: ${st.L.name}\nPorts: ${st.weeks.join(", ")}\nGoals:\n- ${goals.join("\n- ")}\nPreferred start: ${st.when}\n\n${st.msg}`);
      msg.innerHTML = `Almost there: <a href="mailto:${esc(C.consultantEmail)}?subject=${encodeURIComponent("Institutional pathway enquiry · " + st.inst)}&body=${body}">send your pathway by email</a> to ${esc(C.consultantEmail)}.`;
    });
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
    const lastW = pathWeeks().slice(-1)[0];
    if (!(active() && lastW && A.checkins.has(lastW))) { main.innerHTML = `<div class="wrap" style="padding:3rem 0">${wall(9)}</div>`; return; }
    main.innerHTML = `<div class="wrap" style="padding:3rem 0"><div class="cert"><div class="stamp" style="position:absolute;right:24px;top:24px">Voyage complete</div>
      <p class="kicker">Completion record</p><h1>AI Literacy, Pedagogy &amp; Leadership</h1><p>This records that</p>
      <p class="name">${esc(A.enrol.full_name)}</p><p>of ${esc(A.cohort.institution)} completed the ${esc((C.levels.find(l => l.id === A.cohort.level) || {}).name || "")} pathway: ${pathWeeks().length} ports, each with a consultant check-in.</p>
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
    if (p[0] === "institutions") return institutions();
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
