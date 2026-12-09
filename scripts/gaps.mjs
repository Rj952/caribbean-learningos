#!/usr/bin/env node
// Lists catalogue subjects that have no objectives in LearningOS yet (used by the scheduled gap-filler).
// Usage: node scripts/gaps.mjs [limit]  → writes research/missing_subjects.json and prints a summary.
import { writeFileSync } from 'node:fs';
const S = (await import('../assets/js/data/subjects.js')).default;
const P = (await import('../assets/js/data/curriculum.js')).default;
const base = x => String(x || '').toLowerCase().replace(/\s*\(.*\)\s*/g, '').replace(/^(csec|cape)\s+/, '').split(/[–—-]/)[0].trim();
const has = x => P.some(o => o.jurisdiction === x.jurisdiction && (base(o.subject) === base(x.subject) || base(o.subject).startsWith(base(x.subject))));
const skip = /compilation|see CXC|timetable|All NSC|specialist programme|Pathway|Career Advancement|Ability Test|LSPE/i;
const missing = S.filter(x => !has(x) && !skip.test(x.subject) && x.url);
// Priority: national school subjects first, then CSEC, CAPE, then CVQ areas.
const rank = x => (x.jurisdiction !== 'CXC' ? 0 : x.level === 'Secondary' ? 1 : x.level === 'Sixth form' ? 2 : 3);
missing.sort((a, b) => rank(a) - rank(b));
writeFileSync('research/missing_subjects.json', JSON.stringify(missing, null, 1) + '\n');
const by = {}; missing.forEach(x => { const k = `${x.jurisdiction} ${x.level}`; by[k] = (by[k] || 0) + 1; });
console.log(`${missing.length} subjects without objectives`, by);
console.log('Next up:', missing.slice(0, Number(process.argv[2] || 8)).map(x => `${x.jurisdiction} ${x.subject}`).join('; '));
