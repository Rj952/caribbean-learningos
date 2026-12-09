#!/usr/bin/env node
// Checks every outside link the app shows. Dead links get an Internet Archive copy where one exists;
// the rest are marked unavailable so the app never sends teachers to a 404.
// Writes data/linkcheck.json { checked, ok, fixed, dead, links: { url: { status, archive? } } } and docs/broken-links.md.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; CaribbeanLearningOS-linkcheck/1.0; +https://github.com/Rj952/caribbean-learningos)' };
// Collect exact link strings from the data (walking the objects, so links with spaces or brackets stay whole).
const found = new Set();
const walk = v => { if (typeof v === 'string') { if (/^https?:\/\//.test(v.trim())) found.add(v.trim()); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
for (const f of readdirSync('assets/js/data').filter(f => f.endsWith('.js'))) walk((await import('../assets/js/data/' + f)).default);
for (const f of ['data/briefing.json', 'data/opportunities.json'].filter(existsSync)) walk(JSON.parse(readFileSync(f, 'utf8')));
const urls = [...found].filter(u => !/web\.archive\.org|news\.google\.com/.test(u));
const enc = u => { try { return new URL(u).href; } catch { return encodeURI(u); } };
const prev = existsSync('data/linkcheck.json') ? JSON.parse(readFileSync('data/linkcheck.json')).links || {} : {};
const out = {};
async function status(u) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(enc(u), { method, redirect: 'follow', headers: UA, signal: AbortSignal.timeout(20000) });
      if (r.ok || [401, 403, 429].includes(r.status)) return r.status; // 401/403/429 = page exists but blocks bots
      if (method === 'GET') return r.status;
    } catch (e) { if (method === 'GET') return 0; } // 0 = no answer (timeout, bot block): treated as unknown, not dead
  }
}
async function archive(u) {
  try {
    const r = await fetch('https://archive.org/wayback/available?url=' + encodeURIComponent(u), { headers: UA, signal: AbortSignal.timeout(20000) });
    const j = await r.json(); const s = j?.archived_snapshots?.closest;
    return s?.available && /^2\d\d$/.test(String(s.status)) ? s.url.replace(/^http:/, 'https:') : '';
  } catch { return ''; }
}
let i = 0;
async function worker() {
  while (i < urls.length) {
    const u = urls[i++];
    const st = await status(u);
    const dead = st === 404 || st === 410; // only "not found" / "gone" count as dead
    out[u] = { status: st };
    if (dead) out[u].archive = prev[u]?.archive || await archive(enc(u));
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
const dead = Object.entries(out).filter(([, v]) => v.status === 404 || v.status === 410);
const unknown = Object.entries(out).filter(([, v]) => !v.status || v.status >= 500).map(([u, v]) => `- ${u} (${v.status || 'no answer'})`);
const fixed = dead.filter(([, v]) => v.archive), unfixed = dead.filter(([, v]) => !v.archive);
writeFileSync('data/linkcheck.json', JSON.stringify({ checked: new Date().toISOString(), total: urls.length, ok: urls.length - dead.length, fixed: fixed.length, dead: unfixed.length,
  links: Object.fromEntries(dead) }, null, 1) + '\n');
writeFileSync('docs/broken-links.md', `# Link check — ${new Date().toISOString().slice(0, 10)}\n\n${urls.length} outside links checked. ${urls.length - dead.length} work. ${fixed.length} were dead and now point to an Internet Archive copy. ${unfixed.length} are dead with no saved copy and are shown as unavailable in the app.\n\n## Dead, no archive copy (need a new source)\n\n${unfixed.map(([u, v]) => `- ${u} (${v.status || 'no response'})`).join('\n') || 'None.'}\n\n## Dead, replaced by an archive copy\n\n${fixed.map(([u, v]) => `- ${u} → ${v.archive}`).join('\n') || 'None.'}\n\n## No answer this time (kept; checked again in 48 hours)\n\n${unknown.join('\n') || 'None.'}\n`);
console.log(`Links: ${urls.length} checked, ${dead.length} dead, ${fixed.length} fixed from the archive, ${unfixed.length} unavailable.`);
