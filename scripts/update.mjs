#!/usr/bin/env node
// Caribbean LearningOS — 48-hour update (run by GitHub Actions; no dependencies, no paid services).
// Gathers education news headlines and scholarship/funding calls (title, link, source, date only — never article text),
// removes anything expired, and writes data/briefing.json, data/opportunities.json and feed.xml (for subscribers).
// Usage: node scripts/update.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const now = new Date(), today = now.toISOString().slice(0, 10);
const daysAgo = d => new Date(now - d * 864e5).toISOString().slice(0, 10);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = { 'User-Agent': 'CaribbeanLearningOS/1.0 (open education project; github.com/Rj952/caribbean-learningos)' };
const PLACES = '(Jamaica OR Caribbean OR CARICOM OR Barbados OR Trinidad OR Guyana OR Belize OR Bahamas OR "Saint Lucia" OR Grenada OR Dominica OR Antigua OR "St Vincent" OR "St Kitts" OR OECS)';

// Relevance: an item stays in a section only if its headline is really about that topic.
const RELEVANT = {
  'Caribbean higher education': /universit|college|tertiary|\bUWI\b|UTech|campus|lecturer|degree|graduat|student|academic|higher education|scholarship|research/i,
  'Caribbean schools': { test: t => /school|teacher|student|pupil|educat|classroom|exam|curriculum|literacy|numeracy|principal|ministry of education/i.test(t) || /\b(?:CXC|CSEC|CAPE|PEP|SEA|NCSE)\b/.test(t) },
  'TVET and skills': /TVET|HEART|vocational|skill|apprentic|training|technical|CVQ|NVQ|trade|certif|workforce/i,
  'Global higher education': /universit|college|higher education|tertiary|student|academic|campus|degree|research/i,
  'AI in Caribbean education': { test: t => /artificial intelligence|ChatGPT|generative|machine learning/i.test(t) || /\bAI\b/.test(t) },
  'AI in education': { test: t => /artificial intelligence|ChatGPT|generative|machine learning/i.test(t) || /\bAI\b/.test(t) },
  'Scholarships': /scholarship|fellowship|bursar|stipend|award.*(study|student)|study abroad/i,
  'Funding and grants': /(grant|funding|call for (proposals|applications)|fund\b).*(school|teacher|educat|research|student|universit|scholar|literacy)|(school|teacher|educat|research|student|universit|literacy).*(grant|funding|call for|fund\b)/i
};
export const OFFTOPIC = /\b(murder|vs\.?|FC|JWPL|JPL|ISSA|Manning Cup|daCosta Cup|champions?|championships?|premier league|semi-?finals?|quarter-?finals?|opener|cup|volleyball|netball|Fort Buchanan|National Guard|ROTC|murder|shoot|shot dead|gun|crash|police|court|trial|election|campaign|cricket|football|soccer|basketball|athlet|olympic|match|tournament|league|sport|obituar|military|army|navy|boat strike|strike on|airstrike|drug|cartel|killed|dies|death|war|troops|missile|Trump|Biden|Democrat|Republican|Congress|White House|Senate|Pentagon|immigration raid|deport|survivor|attack|stabb|whisk|cruise|film|movie)/i;
const EDUCATION = /school|teacher|student|pupil|educat|learn|classroom|curriculum|literacy|numeracy|universit|college|tertiary|campus|lecturer|academic|degree|scholarship|fellowship|bursar|TVET|vocational|apprentic|skills training|training programme|exam/i;
const EDU_ACRONYM = /\b(?:CXC|CSEC|CAPE|PEP|SEA|NCSE|UWI|UTech|HEART)\b/;
const NOT_A_CALL = /\b(honou?red|receives?|received|awarded to|wins?|winners?|recipients?|congratulat|celebrat|earns?|graduat(es|ed)|ceremony|attends?|boosts?|donat\w*|heads? to|in memory|land-grant|investigation|how to prepare|awards?|awarded|exhibit|keynote|gala|urges|to benefit)\b/i;
const CARIB = /Caribbean|CARICOM|OECS|Jamaica|Gleaner|Observer|Trinidad|Tobago|Barbados|Guyana|Bahamas|Belize|Lucia|Grenada|Dominica|Antigua|Kitts|Nevis|Vincent|Cayman|Bermuda|Turks|Virgin Islands|Anguilla|Montserrat|Suriname|Haiti|Cura[cç]ao|Aruba|UWI|UTech|CXC|Loop|Nationnews|Newsday|Kaieteur|Stabroek|JIS|Radio Jamaica|Nationwide|Tribune|Breaking Belize|St Lucia Times/i;
const US_STATES = /\b(Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|Wisconsin|Wyoming|Houston|Chicago|Phoenix|Tempe|AAUP|AFT|school district|school board)\b/;
const INTERNATIONAL_SOURCES = /UNESCO|UNICEF|Times Higher Education|University World News|OECD|World Bank|Conversation|Brookings|Commonwealth|IDB|ILO|Devdiscourse|EdTech|Caribbean|Jamaica|Gleaner|Observer|Trinidad|Barbados|Guyana|Bahamas|Belize|Lucia|Grenada|Dominica|Antigua|Kitts|Vincent|CARICOM|OECS|UWI|Global Partnership|GPE|Education International|Times Educational|Guardian|BBC|Reuters|Al Jazeera|Africa|Ghana|Nigeria|Kenya|India|Asia|Europe/i;
export const relevantTo = (name, i) => (name === 'AI in Caribbean education' ? CARIB.test(i.title + ' ' + (i.source || '')) : true) && (!['Global higher education', 'AI in education'].includes(name) || (INTERNATIONAL_SOURCES.test(i.source || '') && !US_STATES.test(i.title) && !/^US |U\.S\. /.test(i.title))) && (EDUCATION.test(i.title) || EDU_ACRONYM.test(i.title)) && (RELEVANT[name] ? RELEVANT[name].test(i.title) : true) && !OFFTOPIC.test(i.title) &&
  (!['Scholarships', 'Funding and grants'].includes(name) || !NOT_A_CALL.test(i.title));

// Google News RSS searches: reliable from GitHub's servers; titles end with " - Publisher".
const C = '(Jamaica OR Trinidad OR Barbados OR Caribbean OR CARICOM OR Guyana OR Bahamas OR OECS)';
const GNEWS = {
  'Caribbean higher education': [`(university OR "higher education" OR UWI OR UTech OR "tertiary education") ${C}`],
  'Caribbean schools': [`(schools OR teachers OR "Ministry of Education" OR CXC OR CSEC OR PEP OR SEA) ${C}`],
  'TVET and skills': [`(TVET OR "HEART/NSTA" OR "vocational training" OR apprenticeship OR CVQ OR "skills training") ${C}`],
  'Global higher education': ['"higher education" (UNESCO OR OECD OR "World Bank" OR international OR global OR Commonwealth)', 'universities international students policy -sports', 'site:universityworldnews.com higher education', 'site:timeshighereducation.com universities'],
  'AI in education': ['"artificial intelligence" education UNESCO OR OECD OR "World Bank"', '"AI literacy" schools curriculum', 'generative AI universities international', 'AI teachers classrooms policy'],
  'AI in Caribbean education': [`("artificial intelligence" OR AI OR ChatGPT OR "generative AI") (education OR school OR schools OR teachers OR students OR university) ${C}`, `AI (education OR schools OR university) (Jamaica OR Trinidad OR Barbados OR Guyana OR Bahamas OR "Saint Lucia")`],
  'Scholarships': [`(scholarship OR scholarships OR fellowship) ${C}`, '(scholarship OR fellowship) (Caribbean OR CARICOM OR "small island") students'],
  'Funding and grants': [`(grant OR "call for proposals" OR funding) (school OR teachers OR education OR research) ${C}`]
};
async function gnews(q, days) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:' + days + 'd')}&hl=en-JM&gl=JM&ceid=JM:en`;
  const items = await rss({ name: 'Google News', url });
  return items.map(i => { const m = i.title.match(/^(.*) - ([^-]{2,60})$/); return m ? { ...i, title: m[1].trim(), source: m[2].trim() } : i; });
}

const NEWS = [
  ['Caribbean higher education', `(university OR "higher education" OR UWI OR UTech OR "tertiary education" OR "community college") ${PLACES}`],
  ['Caribbean schools', `(school OR teachers OR "Ministry of Education" OR CXC OR CSEC OR CAPE OR "Primary Exit Profile" OR SEA) ${PLACES}`],
  ['TVET and skills', `(TVET OR "HEART/NSTA" OR "vocational training" OR apprenticeship OR CVQ OR "NVQ" OR "skills training") ${PLACES}`],
  ['Global higher education', '("higher education" OR universities) (domainis:universityworldnews.com OR domainis:timeshighereducation.com OR domainis:insidehighered.com OR domainis:theconversation.com OR domainis:unesco.org)'],
  ['AI in education', '("artificial intelligence" OR "generative AI" OR ChatGPT) (education OR teachers OR schools OR universities OR students)'],
  ['AI in Caribbean education', `("artificial intelligence" OR "generative AI" OR ChatGPT) (education OR teachers OR schools OR university OR students) ${PLACES}`]
];
const OPPS = [
  ['Scholarships', `(scholarship OR scholarships OR fellowship OR bursary) ${PLACES}`],
  ['Funding and grants', `(grant OR grants OR "call for proposals" OR funding) (education OR school OR teachers OR research) ${PLACES}`]
];

async function gdelt(query, timespan) {
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query + ' sourcelang:english')}&mode=artlist&format=json&maxrecords=60&timespan=${timespan}&sort=datedesc`;
  try {
    const r = await fetch(url, { headers: UA });
    const t = await r.text();
    if (!t.trim().startsWith('{')) console.log('GDELT said:', t.slice(0, 160));
    const j = t.trim().startsWith('{') ? JSON.parse(t) : { articles: [] };
    return (j.articles || []).filter(a => /^https:\/\//.test(a.url) && a.title).map(a => ({
      title: a.title.trim().slice(0, 200), url: a.url, source: a.domain || new URL(a.url).hostname,
      date: a.seendate ? `${a.seendate.slice(0, 4)}-${a.seendate.slice(4, 6)}-${a.seendate.slice(6, 8)}` : today
    }));
  } catch (e) { console.log('GDELT failed:', e.message); return []; } finally { await sleep(6000); }
}

/* Simple RSS/Atom reader (title, link, date only). */
async function rss(feed) {
  try {
    const r = await fetch(feed.url, { headers: UA, signal: AbortSignal.timeout(20000) });
    if (!r.ok) { console.log('Feed HTTP', r.status, feed.name); return []; }
    const x = await r.text();
    const items = x.match(/<(item|entry)[\s>][\s\S]*?<\/(item|entry)>/g) || [];
    const tag = (s, n) => { const m = s.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)<\\/${n}>`)); return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').trim() : ''; };
    return items.slice(0, 40).map(s => {
      let link = tag(s, 'link'); if (!link) { const m = s.match(/<link[^>]*href="([^"]+)"/); link = m ? m[1] : ''; }
      const d = new Date(tag(s, 'pubDate') || tag(s, 'updated') || tag(s, 'published') || now);
      return { title: decode(tag(s, 'title')).slice(0, 200), url: link, source: feed.name, date: isNaN(d) ? today : d.toISOString().slice(0, 10) };
    }).filter(i => i.title && /^https?:\/\//.test(i.url));
  } catch (e) { console.log('Feed failed:', feed.name, e.message); return []; }
}
const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));

/* Expiry: drop anything whose stated deadline has passed. */
const MONTHS = 'january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec';
// Names used to spot an institution in a headline. Short or shared names (UB, Mona, Inter…) are left out,
// and short acronyms must match exactly as whole words, so "Inter" never matches "international".
const VAGUE = new Set(['UB', 'UA', 'UH', 'UM', 'UO', 'UG', 'UCE', 'USC', 'CTC', 'UCC', 'Inter', 'Poly', 'Mona', 'Cave Hill', 'Galen', 'Mico', 'The Mico', 'Global Campus', 'La Católica', 'RUM', 'UCf', 'University of Technology', 'Inter', 'Galen University']);
export function instNames(it) { return [it.name.replace(/\s*\(.*?\)/g, ''), ...(it.aliases || [])].filter(n => n && n.length > 2 && !VAGUE.has(n)); }
export function mentions(title, names) {
  return names.some(n => n.length <= 6 ? new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z]|$)`).test(title) : title.toLowerCase().includes(n.toLowerCase()));
}

export function deadlineOf(text) {
  const t = String(text).toLowerCase();
  let m = t.match(new RegExp(`(?:deadline|closes?|closing date|apply by|due)[^0-9a-z]{0,12}(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTHS}),?\\s+(20\\d\\d)`));
  if (m) return iso(m[3], m[2], m[1]);
  m = t.match(new RegExp(`(?:deadline|closes?|closing date|apply by|due)[^0-9a-z]{0,12}(${MONTHS})\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)`));
  if (m) return iso(m[3], m[1], m[2]);
  return '';
}
function iso(y, mon, d) { const i = MONTHS.split('|').findIndex(x => mon.startsWith(x.slice(0, 3))); return `${y}-${String((i % 12) + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; }
export const expired = item => (item.deadline && item.deadline < today) || (item.title && /\b(closed|expired|deadline passed)\b/i.test(item.title));

function categorise(title) {
  const t = title.toLowerCase();
  if (/teacher|educator|lecturer|faculty|professional development|in-service/.test(t)) return 'Teacher development';
  if (/research|phd|postdoc|fellowship/.test(t) && /grant|fund|call/.test(t)) return 'Research funding';
  if (/school|classroom|community|ngo|project/.test(t) && /grant|fund/.test(t)) return 'Classroom funding';
  if (/scholarship|bursary|master|degree|undergraduate|postgraduate|study/.test(t)) return 'Student degrees';
  if (/grant|fund|call for proposals/.test(t)) return 'Research funding';
  return 'Student degrees';
}

if (process.argv[1] && process.argv[1].endsWith('update.mjs')) await main();

async function main() {
const feeds = existsSync('research/funding.json') ? JSON.parse(readFileSync('research/funding.json')).feeds || {} : {};
const dedupe = list => { const s = new Set(); return list.filter(i => { const k = i.url.replace(/[?#].*$/, '').replace(/\/$/, ''); if (s.has(k)) return false; s.add(k); return true; }); };

// ---- News briefing ----
const sections = []; const used = new Set();
for (const [name, q] of NEWS) {
  let items = [];
  for (const gq of GNEWS[name] || []) items.push(...await gnews(gq, 5));
  items.push(...await gdelt(q, '5d'));
  for (const f of (feeds.news || []).filter(f => f.verified && f.section === name)) items.push(...await rss(f));
  items = dedupe(items).filter(i => i.date >= daysAgo(5) && !expired(i) && relevantTo(name, i) && !used.has(i.title.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
  items.forEach(i => used.add(i.title.toLowerCase()));
  console.log(`${name}: ${items.length} items`);
  sections.push({ name, items });
}
const total = sections.reduce((a, s) => a + s.items.length, 0);
const briefing = {
  updated: now.toISOString(), edition: today, nextUpdate: new Date(+now + 864e5).toISOString().slice(0, 10),
  digest: [
    `${total} education stories from the past 5 days across ${sections.filter(s => s.items.length).length} areas.`,
    ...sections.filter(s => s.items.length).map(s => `${s.name}: ${s.items.length} stories; latest from ${s.items[0].source}.`)
  ],
  source: 'Headlines from the GDELT open news index and publishers\' own RSS feeds. Title, source, date and link only; read the full story at the source.',
  sections
};

// ---- News about each Caribbean institution (for the live map), last 5 days ----
if (existsSync('research/institutions.json')) {
  const inst = JSON.parse(readFileSync('research/institutions.json')).institutions || [];
  const pool = sections.flatMap(s => s.items);
  const out = {};
  for (const it of inst) {
    const names = instNames(it);
    let items = pool.filter(i => mentions(i.title, names));
    if (items.length < 3 && names.length) {
      const q = names.filter(n => n.length > 5).slice(0, 3).map(n => `"${n}"`).join(' OR ');
      if (q) items.push(...(await gnews(q, 5)).filter(i => mentions(i.title, names) && !OFFTOPIC.test(i.title)));
    }
    items = dedupe(items).filter((i, k, a) => a.findIndex(j => j.title === i.title) === k).filter(i => !OFFTOPIC.test(i.title) && i.date >= daysAgo(5)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    if (items.length) out[it.id] = items;
  }
  writeFileSync('data/institution_news.json', JSON.stringify({ updated: now.toISOString(), news: out }, null, 1) + '\n');
  console.log('Institution news:', Object.keys(out).length, 'institutions with stories');
}

// ---- Opportunities (calls found in the news and opportunity feeds) ----
let opps = [];
for (const [name, q] of OPPS) { const got = []; for (const gq of GNEWS[name] || []) got.push(...await gnews(gq, 30)); got.push(...await gdelt(q, '14d')); opps.push(...got.filter(i => relevantTo(name, i))); }
for (const f of (feeds.scholarships || []).filter(f => f.verified)) opps.push(...(await rss(f)).filter(i => relevantTo('Scholarships', i) || relevantTo('Funding and grants', i)));
opps = dedupe(opps).map(i => ({ ...i, deadline: deadlineOf(i.title), category: categorise(i.title) }))
  .filter(i => i.date >= daysAgo(30) && !expired(i)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 80);
const opportunities = { updated: now.toISOString(), edition: today, items: opps, note: 'Calls change often. Always confirm eligibility and the current deadline on the official page. Expired calls are removed automatically.' };

// Do not overwrite good data with nothing if every source failed this run.
const prevB = existsSync('data/briefing.json') ? JSON.parse(readFileSync('data/briefing.json')) : null;
if (total > 0 || !prevB) writeFileSync('data/briefing.json', JSON.stringify(briefing, null, 1) + '\n');
else { prevB.sections.forEach(s => { s.items = s.items.filter(i => i.date >= daysAgo(5)); }); writeFileSync('data/briefing.json', JSON.stringify(prevB, null, 1) + '\n'); }
const prevO = existsSync('data/opportunities.json') ? JSON.parse(readFileSync('data/opportunities.json')) : null;
if (opps.length || !prevO) writeFileSync('data/opportunities.json', JSON.stringify(opportunities, null, 1) + '\n');
else { prevO.items = prevO.items.filter(i => !expired(i) && i.date >= daysAgo(30)); writeFileSync('data/opportunities.json', JSON.stringify(prevO, null, 1) + '\n'); }

// ---- RSS feed for subscribers ----
const SITE = 'https://rj952.github.io/caribbean-learningos/';
const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const B = JSON.parse(readFileSync('data/briefing.json')), O = JSON.parse(readFileSync('data/opportunities.json'));
const entries = [
  ...B.sections.flatMap(s => s.items.slice(0, 6).map(i => ({ ...i, cat: s.name }))),
  ...O.items.slice(0, 20).map(i => ({ ...i, cat: 'Opportunity: ' + i.category }))
].sort((a, b) => b.date.localeCompare(a.date));
writeFileSync('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Caribbean LearningOS — Education Briefing</title><link>${SITE}#/news</link>
<description>Education news across the Caribbean and the world, plus scholarship and funding calls. Updated every 48 hours.</description>
<language>en</language><lastBuildDate>${now.toUTCString()}</lastBuildDate>
${entries.map(i => `<item><title>${x(i.title)}</title><link>${x(i.url)}</link><guid isPermaLink="true">${x(i.url)}</guid><category>${x(i.cat)}</category><source url="${SITE}feed.xml">${x(i.source)}</source><pubDate>${new Date(i.date + 'T12:00:00Z').toUTCString()}</pubDate></item>`).join('\n')}
</channel></rss>
`);
console.log(`Briefing: ${total} stories. Opportunities: ${O.items.length}. Feed: ${entries.length} items.`);
}
