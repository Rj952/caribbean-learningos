/* Lesson Plan Builder — pure functions, no DOM.
 * Output follows the Universal Lesson Planning skill conceptualised by Dr Rohan Jowallah: a compact plan of about
 * 1.5–2 pages in eight parts, British English, constructive alignment, [CHECK] on anything to verify.
 * Builds a full lesson plan from a selection (objectives, subject, level, lesson model, class, resources,
 * assessment, Caribbean context …). Every choice can be replaced by the teacher's own words.
 * Plan structure follows Dr. Jowallah's quality lesson plan framework: snapshot, objectives, alignment map,
 * key concepts and language, lesson sequence, activities, assessment, differentiation and UDL,
 * misconceptions, teacher notes and reflection, materials, research basis, follow-up. */
import { bloomLevel, matchStrategies, matchMisconceptions, cite, DATA } from "./engine.js";
import { planAdjustments } from "./sen.js";

/* Turn an objective into a clause: "Learners will be able to add fractions." -> "add fractions" */
export const clause = t => {
  t = String(t || "").trim().replace(/\.$/, "")
    .replace(/^(by the end of (the|this) (lesson|unit|session),?\s*)/i, "")
    .replace(/^(swbat|(the )?(learners?|students?|pupils?|children|child|participants?|candidates?)\s+(will|should|must|can)(\s+be\s+able\s+to)?)\s*:?\s*/i, "")
    .replace(/^(be able to|able to)\s+/i, "");
  return t.charAt(0).toLowerCase() + t.slice(1);
};
const bloomOf = t => { const w = clause(t).split(/\s+/); return bloomLevel(w[0]) !== "Understand" || /^(explain|describe|summari|classif|interpret|discuss|identify)/i.test(w[0]) ? bloomLevel(w[0]) : bloomLevel(w.slice(0, 3).join(" ")); };
const pick = (list, seed) => list[((seed % list.length) + list.length) % list.length];
const cap = s => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);

/* ---------- Subject families: what good teaching looks like in each area ---------- */
export const FAMILIES = {
  early: { label: "Early childhood", test: /early childhood|integrated early|infant|kindergarten|birth/i,
    hooks: ["a song or finger rhyme about {topic}", "a feely bag with an object linked to {topic}", "a picture-book page about {topic}", "a puppet who has a problem about {topic}"],
    activities: ["Learning centres: children rotate through a sand-and-water, building, book and art centre, each set up for {topic}", "Circle time: children share what they see, touch or hear, and the teacher models new words", "Play with a purpose: role-play corner (shop, clinic, kitchen) where children use the new words", "Movement game: children act out or sort objects as the teacher calls instructions", "Story and retell: read aloud, then children retell with puppets or pictures"],
    resources: ["real objects from home and the community", "picture cards", "puppets", "crayons, paper and clay", "outdoor space"],
    evidence: ["observation checklist during play", "photo or work-sample note for the child's portfolio", "child explains or shows the teacher (anecdotal record)"],
    language: "Model short, clear sentences; name objects and actions; accept home language and gently model Standard English." },
  literacy: { label: "Language and literacy", test: /english|language arts|literacy|communication studies|literature|reading|writing/i,
    hooks: ["a short Caribbean text (poem, folk tale or news snippet) about {topic}", "a picture or headline that sparks talk about {topic}", "a 'mystery word' from today's text", "an audio clip of a Caribbean storyteller"],
    activities: ["Before–during–after reading: predict from the title, read with a stop-and-think question, summarise in three sentences", "Shared then guided writing: model a paragraph aloud, write one together, learners write their own", "Word work: break key words into parts (prefix, root, suffix) and sort them", "Think–pair–share on a text-dependent question, with evidence from the text", "Reader's theatre or oral presentation using the target language feature", "Peer conference: partners check writing against a short checklist"],
    resources: ["a levelled reading passage", "word cards", "exercise books", "a short Caribbean text", "dictionary"],
    evidence: ["a written paragraph checked against the success criteria", "a short oral response with evidence from the text", "running record or fluency check for selected readers"],
    language: "Teach the subject words explicitly; use sentence frames; treat Jamaican or Trinidadian Creole as a bridge to Standard English, not an error to punish." },
  maths: { label: "Mathematics", test: /math|accounts|statistic|numeracy/i,
    hooks: ["a real price list from a Caribbean shop or market", "a puzzle or 'which one doesn't belong?' set", "a quick estimation challenge", "a data set from a local cricket match or rainfall record"],
    activities: ["Concrete–pictorial–abstract: start with objects (bottle caps, seeds), then drawings, then symbols", "Worked example then faded example: teacher solves one, learners complete a half-solved one, then solve alone", "Number talk: learners share different methods for one problem and compare them", "Problem-solving in groups: one rich task with more than one route to the answer", "Error analysis: learners find and fix the mistake in a worked solution", "Mini-whiteboard practice with instant feedback"],
    resources: ["counters or bottle caps", "mini-whiteboards or slates", "graph paper", "rulers", "price lists or local data"],
    evidence: ["exit ticket with two practice items and one explain-your-thinking question", "observation of methods during group work", "error-analysis task"],
    language: "Use precise terms (sum, product, factor, equation); ask learners to explain steps aloud using 'first, next, so'." },
  science: { label: "Science and agriculture", test: /science|biology|chemistry|physics|agricultur|environmental|ecology/i,
    hooks: ["a discrepant event or quick demonstration about {topic}", "a photo of a Caribbean ecosystem, crop or weather event", "a 'what would happen if …?' question", "a real object to examine (leaf, rock, seed, shell)"],
    activities: ["Predict–observe–explain: learners predict, watch or do a demonstration, then explain any surprise", "Guided investigation: plan a fair test, collect data, draw a conclusion", "Model building: draw or make a model and label how it works", "Station work: each group examines a different specimen or set-up", "Data interpretation: read a table or graph from a local study", "Claim–evidence–reasoning write-up"],
    resources: ["simple lab or kitchen equipment", "local specimens", "hand lenses", "data tables", "safety goggles where needed"],
    evidence: ["claim–evidence–reasoning paragraph", "investigation record (prediction, results, conclusion)", "labelled diagram"],
    language: "Distinguish everyday and scientific meanings (e.g. 'energy', 'weight'); use 'I predict … because …' and 'The evidence shows …'.",
    safety: "Check the activity for safety: goggles, handling of heat, chemicals and sharp items; know the first-aid procedure." },
  social: { label: "Social studies, history and geography", test: /social|history|geograph|caribbean studies|civic|econom|sociolog|law|government|citizenship|vcce/i,
    hooks: ["a historical photo or primary source about {topic}", "a map of the Caribbean linked to {topic}", "a short news story from the region", "a 'would you rather' dilemma about {topic}"],
    activities: ["Source analysis: who made it, when, why, and what it tells us (and what it leaves out)", "Map work: locate, label and explain a pattern across Caribbean territories", "Structured debate or four-corners discussion on a real issue", "Case study of a Caribbean community, followed by a decision-making task", "Timeline or cause-and-consequence chain", "Interview or survey of family and community members"],
    resources: ["maps or an atlas", "primary sources", "news clippings", "chart paper", "local census or statistics"],
    evidence: ["short argument using two pieces of evidence", "annotated map or timeline", "group presentation with a peer checklist"],
    language: "Teach discipline words (cause, consequence, perspective, migration, sovereignty); use frames such as 'One reason was … because …'." },
  business: { label: "Business and office studies", test: /business|accounting|office|entrepreneur|document preparation|tourism|management/i,
    hooks: ["a real receipt, invoice or advertisement from a Caribbean business", "a small-business scenario from the community", "a short video or story of a Caribbean entrepreneur", "a 'what would you do?' business decision"],
    activities: ["Case study of a local business with guided questions", "Role-play: customer and business, using the correct documents or procedures", "Hands-on task: complete a form, ledger or document to a standard", "Group business plan or marketing pitch", "Compare two options and justify a decision"],
    resources: ["sample business documents", "calculators", "computers if available", "case-study handout"],
    evidence: ["completed document checked against a standard", "short written justification of a decision", "pitch with a rubric"],
    language: "Use the correct business terms and formal register; model professional email and report language." },
  languages: { label: "Modern languages", test: /spanish|french|portuguese|mandarin|chinese|modern language|foreign language/i,
    hooks: ["a short song or video clip in the target language", "real items (menu, ticket, sign) from a Spanish- or French-speaking Caribbean neighbour", "a mystery object to describe", "a quick picture-vocabulary game"],
    activities: ["Present–practise–produce: model the phrase, drill in chorus and pairs, then use it in a role-play", "Information-gap pair task", "Listening for gist then for detail", "Total physical response for new vocabulary", "Short writing task: postcard or message to a pen-pal in Cuba, Haiti, Martinique or the Dominican Republic"],
    resources: ["flash cards", "audio clips", "realia", "dialogue cards"],
    evidence: ["role-play checked for accuracy and fluency", "short listening quiz", "written message against a checklist"],
    language: "Keep the lesson mainly in the target language; use gestures and pictures; recycle vocabulary across the lesson." },
  arts: { label: "Visual and performing arts", test: /visual|music|drama|dance|perform|art\b|arts/i,
    hooks: ["a work by a Caribbean artist, musician or playwright", "a rhythm, beat or short performance", "a 'look closely' image", "a costume, instrument or craft object"],
    activities: ["Look–think–respond: describe, interpret and judge a Caribbean work", "Skill demonstration then practice (technique, rhythm, movement)", "Create and refine: learners make a short piece, get peer feedback, improve it", "Rehearse and perform in groups", "Reflective sketchbook or journal entry"],
    resources: ["art materials or instruments", "images or recordings of Caribbean works", "open space for movement", "sketchbooks"],
    evidence: ["work in progress checked against criteria", "performance with peer feedback", "reflective journal entry"],
    language: "Use the subject vocabulary (tone, texture, tempo, dynamics, blocking); invite personal response with reasons." },
  health: { label: "Physical education, health and family life", test: /physical education|sport|hfle|health and family|family life|food, nutrition|nutrition|wellness/i,
    hooks: ["a short warm-up game", "a scenario young people face", "a food label or menu", "a question box of anonymous questions"],
    activities: ["Warm-up, skill demonstration, drill, small-sided game, cool-down", "Scenario role-play with decision-making steps", "Values continuum: learners stand on a line to show their view and explain", "Food or fitness log analysis", "Goal setting with a simple action plan"],
    resources: ["cones, balls, open space", "scenario cards", "food labels", "first-aid kit"],
    evidence: ["skill checklist", "decision-making task", "personal goal plan"],
    language: "Use respectful, inclusive language; set ground rules for sensitive topics; let learners pass.",
    safety: "Check space and equipment; plan for heat, hydration and any learner health needs; follow the school's policy for sensitive topics." },
  ict: { label: "Information and communication technology", test: /information|ict|computer|digital|coding|programming/i,
    hooks: ["a real app, website or digital problem from daily life", "an unplugged puzzle (algorithm or sorting game)", "a short video of Caribbean tech innovators", "a broken piece of code to fix"],
    activities: ["Unplugged activity first, then on screen", "Live demonstration then step-by-step practice", "Pair programming or pair work (driver and navigator)", "Mini-project with a clear brief", "Digital citizenship discussion: safety, privacy, AI use"],
    resources: ["computers or phones if available", "unplugged cards", "worksheets", "projector"],
    evidence: ["working file or product checked against the brief", "short explanation of steps", "practical checklist"],
    language: "Define technical terms on first use; have learners describe processes step by step." },
  technical: { label: "Technical and vocational (TVET)", test: /technology|technical|industrial|resource and|building|electrical|mechanical|clothing|textile|cosmetology|cookery|food preparation|hospitality|welding|construction|automotive|cvq|nvq|craft|agri.*mech/i,
    hooks: ["a finished product or tool from industry", "a workplace photo or short video", "a 'what went wrong?' faulty job", "a real job advertisement listing the skill"],
    activities: ["Tell–show–do–check: explain, demonstrate to industry standard, learners practise, assessor checks", "Workplace simulation with real tools and timings", "Safety briefing and hazard spotting", "Practical task with a step-by-step job sheet", "Portfolio entry: photo, notes and supervisor sign-off"],
    resources: ["tools and equipment for the unit", "personal protective equipment", "job sheets", "the competency standard"],
    evidence: ["practical observation against the competency standard", "oral questioning on underpinning knowledge", "portfolio evidence"],
    language: "Use the trade terms of the occupational standard; link each step to workplace performance.",
    safety: "Complete a risk check before the practical; PPE on; tools checked; learners know emergency procedures." },
  religion: { label: "Religious, moral and values education", test: /religi|moral|values|ethics|character/i,
    hooks: ["a short story or parable about {topic}", "a real-life dilemma", "a quote from a Caribbean leader", "an image of a place of worship or festival in the region"],
    activities: ["Story and discussion with open questions", "Compare how different faiths in the Caribbean see {topic}", "Moral dilemma discussion in groups", "Reflective writing", "Community service idea linked to {topic}"],
    resources: ["story texts", "images", "discussion cards"],
    evidence: ["reflective paragraph", "contribution to discussion against criteria", "group poster"],
    language: "Model respectful talk about beliefs; use 'Some people believe … because …'." },
  general: { label: "General", test: /.*/,
    hooks: ["a real Caribbean example of {topic}", "a short question that links to learners' lives", "an image or object", "a quick quiz on what they already know"],
    activities: ["Explain and model with a worked example", "Guided practice in small groups", "Independent task", "Pair discussion and share", "Short presentation of learning"],
    resources: ["chalkboard or whiteboard", "exercise books", "a handout"],
    evidence: ["exit ticket", "observation during group work", "short written task"],
    language: "Teach key words explicitly and give sentence frames." }
};
export function familyOf(subject = "", level = "") {
  if (/early/i.test(level)) return "early";
  if (/technical|vocational|tvet/i.test(level)) return "technical";
  for (const [k, f] of Object.entries(FAMILIES)) if (k !== "general" && f.test.test(subject)) return k;
  return "general";
}

/* ---------- Lesson models ---------- */
export const MODELS = [
  { id: "gradual", name: "Gradual release (I do, we do, you do)", phases: [["Hook and retrieval", .12, "Retrieve prior learning and present the hook ({hook})."], ["I do — model", .2, "Model how to {c}, thinking aloud about each step."], ["We do — guided practice", .25, "Work through examples together; learners try steps while you question and correct."], ["You do — independent practice", .28, "Learners {c} on their own or in pairs."], ["Check and close", .15, "Exit ticket and quick recap against the success criteria."]] },
  { id: "5e", name: "5E inquiry (Engage, Explore, Explain, Elaborate, Evaluate)", phases: [["Engage", .1, "Spark curiosity with {hook}; draw out questions."], ["Explore", .25, "Learners investigate in groups before any explanation."], ["Explain", .2, "Learners share findings; you formalise the idea and the vocabulary."], ["Elaborate", .3, "Learners apply the idea to a new Caribbean context."], ["Evaluate", .15, "Learners show they can {c}; self-check against success criteria."]] },
  { id: "direct", name: "Explicit instruction (Rosenshine's principles)", phases: [["Daily review", .1, "Short review of previous learning."], ["Present new material in small steps", .2, "Teach one step at a time, with a worked example for each."], ["Guided practice with checks", .25, "Ask many questions; check every learner's response (mini-whiteboards)."], ["Independent practice", .3, "Learners {c} with high success; monitor and support."], ["Weekly/monthly review link", .15, "Recap and plan the spaced review."]] },
  { id: "cpa", name: "Concrete, pictorial, abstract (maths and science)", phases: [["Hook", .1, "Present {hook}."], ["Concrete", .25, "Learners use real objects to explore how to {c}."], ["Pictorial", .25, "Learners draw or use diagrams to represent the same idea."], ["Abstract", .25, "Learners use symbols, notation or formal terms."], ["Check", .15, "Exit ticket using all three representations."]] },
  { id: "bdr", name: "Before, during and after reading (literacy)", phases: [["Before", .2, "Activate background knowledge with {hook}; pre-teach key words; predict."], ["During", .35, "Read with stop-and-think questions; annotate evidence."], ["After", .3, "Summarise, respond and connect; learners {c}."], ["Share and close", .15, "Share responses; check against the success criteria."]] },
  { id: "jigsaw", name: "Cooperative learning (jigsaw)", phases: [["Hook and grouping", .1, "Present {hook}; form home groups."], ["Expert groups", .3, "Each expert group studies one part of the content."], ["Teach-back in home groups", .3, "Experts teach their part; the group builds the full picture."], ["Group task", .15, "Groups use all parts to {c}."], ["Individual check", .15, "Each learner completes a short individual check."]] },
  { id: "stations", name: "Station rotation", phases: [["Launch", .1, "Explain stations, timing and roles."], ["Station rotation", .65, "Groups rotate: teacher-led station, practice station, hands-on or creative station, and a reading/technology station."], ["Debrief and exit ticket", .25, "Bring learning together; learners show they can {c}."]] },
  { id: "pbl", name: "Problem- or project-based learning", phases: [["Present the problem", .15, "Present a real Caribbean problem linked to {topic} ({hook})."], ["Plan", .15, "Groups decide what they know and what they need to find out."], ["Investigate and create", .4, "Groups research and work on a product or solution."], ["Present", .15, "Groups present; peers give feedback against criteria."], ["Reflect", .15, "Individual reflection: what did I learn and how will I use it?"]] },
  { id: "flipped", name: "Flipped lesson", phases: [["Check pre-lesson learning", .15, "Quick quiz on the video or reading done at home (paper copy available for learners without internet)."], ["Clarify", .15, "Address questions and errors from the quiz."], ["Apply", .45, "Learners {c} in groups with your support."], ["Consolidate", .25, "Share, correct and close with an exit ticket."]] },
  { id: "discussion", name: "Socratic seminar or structured discussion", phases: [["Prepare", .15, "Learners read or view a stimulus and note questions."], ["Inner circle discussion", .3, "Half the class discusses open questions; the outer circle observes and notes."], ["Swap", .3, "Circles swap; the new inner circle builds on what was said."], ["Debrief", .25, "Class reflects on ideas and on how they discussed; learners {c} in writing."]] },
  { id: "play", name: "Play-based learning centres (early childhood)", phases: [["Welcome and circle time", .2, "Song or story ({hook}); introduce today's centres."], ["Centre play", .45, "Children choose centres set up for {topic}; adults play alongside and talk."], ["Tidy up and share", .2, "Children show or tell what they made or found."], ["Closing song", .15, "Recall today's new words together."]] },
  { id: "tsdc", name: "Tell, show, do, check (TVET / CBET)", phases: [["Tell", .15, "State the competency and the workplace standard; safety briefing."], ["Show", .2, "Demonstrate the task to industry standard, step by step."], ["Do", .4, "Learners practise; you coach and correct."], ["Check", .25, "Assess against the standard; record portfolio evidence."]] },
  { id: "experiential", name: "Experiential or field learning", phases: [["Brief", .15, "Explain the purpose, safety and recording sheet."], ["Experience", .4, "Learners observe or work in the field, lab, kitchen or community."], ["Reflect", .2, "What happened? What did you notice?"], ["Generalise and apply", .25, "Link the experience to the concept; learners {c}."]] }
];
export function suggestedModel(family) {
  return { early: "play", literacy: "bdr", maths: "cpa", science: "5e", technical: "tsdc", languages: "gradual", social: "jigsaw", arts: "gradual", health: "gradual", ict: "gradual", business: "pbl", religion: "discussion" }[family] || "gradual";
}

/* ---------- Choice lists (every list also accepts the teacher's own words) ---------- */
export const DURATIONS = [30, 35, 40, 45, 60, 70, 80, 90, 120];
export const CLASS_PROFILES = ["Mixed ability", "Learners reading below grade level", "Learners who speak Creole or Patois at home", "Learners with special educational needs", "Gifted and talented learners", "Large class (40 or more)", "Multigrade class", "Learners new to the school or country"];
export const RESOURCE_SETTINGS = ["Low resource (board, paper, local materials)", "Some technology (one projector or teacher's phone)", "Devices for learners", "Lab, workshop or kitchen", "Outdoor or community space"];
export const ASSESSMENTS = ["Exit ticket", "Short quiz", "Performance task", "Observation checklist", "Peer assessment", "Self-assessment", "Oral questioning", "Portfolio evidence", "Project or product", "Past-paper style question (CSEC/CAPE/PEP/SEA/CEE)"];
export const GROUPINGS = ["Whole class", "Pairs", "Small groups of 3–4", "Groups of 5–6", "Individual", "Mixed: whole class, then groups, then individual"];
export const CONTEXTS = ["Hurricane and climate resilience", "Caribbean heritage and history", "Local market and small business", "Farming and food security", "Tourism and the blue economy", "Health and wellness", "Music, sport and culture", "Technology and AI in daily life", "Family and community", "Migration and the diaspora"];
export const CROSS_LINKS = ["Language and literacy", "Mathematics", "Science", "Social studies", "Visual and performing arts", "ICT", "HFLE", "Religious and values education", "TVET and careers"];

/* ---------- Building a plan ---------- */
function split(total, phases) {
  let used = 0;
  return phases.map(([name, share, text], i) => {
    const m = i === phases.length - 1 ? total - used : Math.max(3, Math.round(total * share));
    used += m; return { name, minutes: m, text };
  });
}
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/* sel: { country, level, subject, grade, topic, objectives:[{text, code?, source?, page?, url?}], model, duration,
 *        profiles:[], resources:[], assessment, grouping, context, cross, prior, notes, teacher, school, seed } */
export function buildPlan(sel) {
  const seed = Number(sel.seed) || 0;
  const objs = (sel.objectives || []).filter(o => o && String(o.text || "").trim()).slice(0, 4);
  if (!objs.length) objs.push({ text: sel.topic ? `explain the key ideas of ${sel.topic}` : "meet the lesson objective set by the teacher" });
  const fam = familyOf(sel.subject, sel.level), F = FAMILIES[fam];
  const model = MODELS.find(m => m.id === sel.model) || (sel.model ? null : MODELS.find(m => m.id === suggestedModel(fam)));
  const approach = model ? model.name : String(sel.model);
  const duration = Math.max(15, Math.min(240, Number(sel.duration) || 60));
  const rawTopic = sel.topic || objs[0].strand || sel.subject || "the topic";
  const topic = sel.topic ? rawTopic : rawTopic.replace(/\s*\(.*?\)/g, "").replace(/^(module|unit|section|term|strand|theme)\s*[\w.]+\s*[:\-–]\s*/i, "").replace(/^[A-Z][a-z]/, m => m.toLowerCase());
  const c = clause(objs[0].text);
  const cs = c.split(" ").length > 9 ? "meet objective 1" : c;
  const hook = fill(pick(F.hooks, seed), { topic });
  const ctx = sel.context || pick(CONTEXTS, seed + objs[0].text.length);
  const lowRes = !sel.resources?.length || sel.resources.some(r => /low resource|board, paper/i.test(r));
  const mctx = { text: objs.map(o => o.text).join(" "), topic, subject: sel.subject, level: sel.level };
  const strategy = matchStrategies(DATA.strategies, mctx, 1)[0];
  const miscon = matchMisconceptions(DATA.misconceptions, mctx, 1);
  const acts = [0, 1, 2].map(i => fill(pick(F.activities, seed + i), { topic })).filter((v, i, a) => a.indexOf(v) === i);
  const assess = sel.assessment || F.evidence[0];
  const assessShort = cap(assess.split(/ with | \(|:| checked | against /)[0]);
  const grouping = sel.grouping || (/large/i.test((sel.profiles || []).join(" ")) ? "groups of 5–6" : "small groups of 3–4");
  const title = sel.title || `${sel.subject || "Lesson"}${sel.grade ? " · " + sel.grade : ""}: ${cap(topic)}`;
  const prof = (sel.profiles || []).join(" ").toLowerCase();
  const S = [];

  // 1. Lesson information
  const std = objs.filter(o => o.source).map(o => `${o.code ? o.code + " " : ""}${o.source}${o.page ? ", p. " + o.page : ""} [CHECK wording against the official document]`);
  S.push({ h: "1. Lesson information", rows: [
    ["Subject, level, time", `${sel.subject || "[subject]"} — ${cap(topic)} · ${[sel.level, sel.grade].filter(Boolean).join(", ") || "[level]"} · ${duration} min · ${sel.learners ? sel.learners + " learners" : "[number of learners]"}`],
    ["Curriculum standard", std.length ? std.join("; ") : (sel.country ? `${sel.country} curriculum: [CHECK — add the official standard]` : "[CHECK — add the official standard]")],
    ["Prior knowledge", sel.prior || `[What learners already know about ${topic}]`],
    ["Resources and needs", `${[...new Set([...(sel.resources || []), ...F.resources.slice(0, 3)])].join("; ")} · ${(sel.profiles || []).join("; ") || "Mixed ability"}${lowRes ? " · every activity works with a board, paper and local materials" : ""}`],
    ["Approach", `${approach}${strategy ? ` (supported by: ${strategy.name})` : ""}; ${grouping}; Caribbean context: ${ctx}`]
  ] });

  // 2. Objectives and success criteria (2–4, measurable, Bloom-informed; cognitive, affective, psychomotor where relevant)
  const list = objs.map(o => ({ text: cap(clause(o.text)), bloom: bloomOf(o.text), domain: "Cognitive" }));
  if (list.length < 2) {
    const extra = { technical: ["Psychomotor", "carry out the task safely and to the workplace standard"], health: ["Psychomotor", "perform the skill with correct technique"], arts: ["Psychomotor", "use the technique with control"], science: ["Psychomotor", "handle equipment safely and record observations accurately"], early: ["Affective", "take turns and share materials during play"] }[fam] || ["Affective", `value how ${topic} matters in Caribbean life by giving one example`];
    list.push({ text: cap(extra[1]), bloom: extra[0] === "Affective" ? "Value" : "Perform", domain: extra[0], suggested: true });
  }
  S.push({ h: "2. Learning objectives and success criteria", lead: "By the end of the lesson, learners will be able to:",
    items: list.map(o => `${o.text} (${o.domain} — ${o.bloom})${o.suggested ? " [suggested]" : ""}`),
    note: "Success criteria — I can " + list.map(o => clause(o.text)).concat("explain how I know my work is right").join("; ") + "." });

  // 3. Key content and resources
  S.push({ h: "3. Key content and resources", items: [
    `Key concepts and vocabulary: what learners must understand about ${topic} to ${c}; [4–6 subject words], each taught with an example and a non-example.`,
    `Example: ${cap(ctx.toLowerCase())} — ${hook}.`,
    ...(miscon.length ? miscon.map(m => `Misconception: ${m.misconception} Address it: ${m.address}`) : ["Misconception: [one or two common errors with this objective]"]),
    ...(lowRes ? [] : ["Technology: use it only where it helps; keep a paper alternative."])
  ] });

  // 4. Timed teaching and learning sequence (five adaptable stages; timings sum to the lesson)
  const st = split(duration, [["Introduction / Hook", .12], ["Development / Teach", .23], ["Practice / Explore", .28], ["Application / Assess", .25], ["Closure / Reflect", .12]].map(([n, s]) => [n, s, ""]));
  const mp = model ? model.phases.map(p => fill(p[2], { c, hook, topic })) : [];
  const mid = mp.length > 2 ? mp.slice(1, -1).join(" ") : "";
  const rows = [
    [`Recall prior learning; present ${hook}; share objectives.`, "Answer recall questions; predict; ask questions.", `What do you already know about ${topic}?`, "Responses to recall questions"],
    [model && model.id !== "gradual" && mid && mid.split(" ").length < 35 ? mid.replace(c, cs) : `Explain the key idea; model how to ${cs} with a worked example; check understanding.`, "Listen, note key words, answer check questions.", `Why does this step matter? What would happen if …?`, "Mini-whiteboard answers"],
    [`Set up: ${acts[0]}. Circulate, question and support.`, `Work in ${grouping}; ${acts[1] ? acts[1].charAt(0).toLowerCase() + acts[1].slice(1) : "practise together"}.`, "How did you decide? Can you show another way?", "Observation; group work"],
    [`Set the task: learners ${cs} on their own; collect the ${assessShort.toLowerCase()}.`, "Complete the task; check it against the success criteria.", "How do you know your answer is right?", assessShort],
    ["Summarise; address errors seen; preview next lesson.", "State one thing learned and one question.", "What will you remember from today?", "Exit comments"]
  ];
  S.push({ h: `4. Teaching and learning sequence (${duration} minutes)`, table: { head: ["Stage (min)", "Teacher", "Learners", "Key questions", "Evidence"], rows: st.map((p, i) => [`${p.name} (${p.minutes})`, ...rows[i]]), widths: [1500, 3200, 2200, 1800, 1380] } });

  // 5. Differentiation and inclusion
  S.push({ h: "5. Differentiation and inclusion", items: [
    `Support: worked example, word bank and sentence frames; shorter task, same objective. Expected level: main task as planned.${prof.includes("large") ? " Large class: fixed groups with roles (leader, recorder, timekeeper, reporter)." : ""}`,
    `Challenge: apply the idea to a new context (${pick(CONTEXTS, seed + 3).toLowerCase()}) and explain what changes.`,
    `Additional needs: ${prof.includes("special") ? "chunk instructions, visual prompts, extra time; follow any IEP" : "spoken and written instructions, extra time, choice of response"}. UDL: real Caribbean examples and choice; ideas shown visually, orally and hands-on; learning shown by writing, speaking, drawing or making.`,
    "Language: Creole is a bridge — learners may talk ideas through first, then use Standard English with sentence frames.",

    ...(prof.includes("multigrade") ? ["Multigrade: same topic, tiered tasks; older learners act as peer tutors."] : []),
    ...planAdjustments(sel.sen || [], seed).map(t => "Learning support — " + t),
    ...(F.safety ? ["Safety: " + F.safety] : [])
  ] });

  // 6. Assessment and feedback
  S.push({ h: "6. Assessment and feedback", rows: [
    ["Diagnostic and formative", `Recall questions on ${topic} at the start; questioning, observation and mini-whiteboard checks during practice.`],
    ["End of lesson", `${assessShort} on objective 1${list.length > 1 ? " (others by observation)" : ""}.`],
    ["Question and success", `"Show how to ${c}. Explain each step." Success: correct ${list[0].bloom === "Remember" ? "recall" : "reasoning"} with subject vocabulary and evidence. Expected response: [model answer — CHECK].`],
    ["Feedback", pick(["Oral feedback during practice; written comment on the exit task (one strength, one next step).", "Peer feedback using the success criteria (one star, one step), then teacher check."], seed)]
  ] });

  // 7. Extension and remediation
  S.push({ h: "7. Extension and remediation", items: [
    `Support: re-teach with a different example and a guided practice sheet; check again next lesson.`,
    `Extension: ${acts[2] || "an open-ended problem"} — at a harder level.`,
    `Authentic application: ${pick([`find an example of ${topic} at home or in the community and explain it`, `use today's learning in a short task linked to ${ctx.toLowerCase()}`], seed)}.`
  ] });

  // 8. Teacher reflection
  S.push({ h: "8. Teacher reflection", items: ["(1) To what extent did learners achieve the objectives? (2) Which strategies worked, and which learners needed more support? (3) What will I adjust for the next lesson?"] });

  return { title, family: fam, familyLabel: F.label, model: model?.id || "custom", duration, sections: S };
}

/* Blocks for the .docx writer. */
export function planToBlocks(plan) {
  const b = [{ h: 1, text: plan.title }];
  for (const s of plan.sections) {
    b.push({ h: 2, text: s.h });
    if (s.rows) b.push({ table: { rows: s.rows, widths: [2400, 7680] } });
    if (s.lead) b.push({ p: s.lead });
    if (s.table) b.push({ table: s.table });
    (s.items || []).forEach(t => b.push({ bullet: t }));
    if (s.note) b.push({ p: s.note, bold: !s.items || s.h.startsWith("2.") ? false : true });
    (s.after || []).forEach(t => b.push({ bullet: t }));
  }
  return b;
}

/* How many distinct plans the builder can produce from the catalogue alone (before free-text choices). */
export function possibilities(objectiveCount) {
  return { ready: objectiveCount, combos: objectiveCount * MODELS.length * DURATIONS.length * ASSESSMENTS.length * CONTEXTS.length };
}
