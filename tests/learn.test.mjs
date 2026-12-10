/* Tests for the Learner Studio engine. Run: node tests/learn.test.mjs */
import assert from "node:assert/strict";
import * as L from "../assets/js/learn.js";
import { setData } from "../assets/js/engine.js";
import PACK from "../assets/js/data/curriculum.js";
import MISCONCEPTIONS from "../assets/js/data/misconceptions.js";
setData({ misconceptions: MISCONCEPTIONS, strategies: [] });

let pass = 0, fail = 0;
const t = (name, fn) => { try { fn(); pass++; } catch (e) { fail++; console.error("✗", name, "\n ", e.message); } };
const cat = L.buildCatalogue(PACK);

t("every track has subjects and every unit is a real objective", () => {
  for (const tr of L.TRACKS) {
    assert.ok(cat[tr.id].subjects.length > 0, tr.id);
    for (const s of cat[tr.id].subjects) for (const u of s.units) assert.ok(PACK.includes(u));
  }
});
t("CSEC merges duplicate subject names and has Mathematics modules", () => {
  const names = cat.csec.subjects.map(s => s.name);
  assert.ok(names.includes("English A") && !names.includes("English A (English Language)"));
  const m = cat.csec.subjects.find(s => s.name === "Mathematics");
  assert.ok(m.modules.length >= 5 && m.units.length >= 30);
  assert.equal(L.findSubject(cat, m.id), m);
});
t("no unit is counted twice across a track", () => {
  for (const tr of Object.values(cat)) { const ids = tr.subjects.flatMap(s => s.units.map(u => u.id)); assert.equal(new Set(ids).size, ids.length); }
});
t("study unit carries source, steps and checks; exam practice only on CSEC/CAPE", () => {
  const s = cat.csec.subjects.find(x => x.name === "Mathematics"), u = L.studyUnit(s.units[0], "csec", s.name);
  assert.ok(u.source && u.steps.length === 5 && u.checks.length >= 4);
  assert.ok(u.checks.some(c => c.kind === "Exam style"));
  const p = cat["jm-pri"].subjects[0], pu = L.studyUnit(p.units[0], "jm-pri", p.name);
  assert.ok(!pu.checks.some(c => c.kind === "Exam style"));
  assert.ok(!/undefined/.test(JSON.stringify(pu)));
});
t("instant feedback rewards key words, example and reasoning, and never claims accuracy", () => {
  const s = cat.csec.subjects.find(x => x.name === "Biology"), u = L.studyUnit(s.units[0], "csec", s.name);
  const weak = L.autoFeedback("idk", u), strong = L.autoFeedback(`${u.keyWords.join(" ")} because this shows the process. For example, in a school garden after rain the plants grow, so that the soil holds water, therefore the roots take it in. This means the plant is healthy because it gets what it needs, as a result it grows well over the season and the farmer is happy with the crop he grows.`, u);
  assert.ok(weak.score <= 1 && strong.score >= 7, `${weak.score} ${strong.score}`);
  assert.match(strong.note, /cannot tell/);
});
t("maths working counts as an example", () => {
  const s = cat.csec.subjects.find(x => x.name === "Mathematics"), u = L.studyUnit(s.units[1], "csec", s.name);
  assert.equal(L.autoFeedback("2^3 = 2 × 2 × 2 = 8", u).parts.find(p => p.key === "example").got, 2);
});
t("mastery levels and grown-up sign-off", () => {
  const s = cat.csec.subjects.find(x => x.name === "Physics"), prog = {};
  s.units.forEach((u, i) => { if (i < Math.ceil(s.units.length * 0.65)) prog[u.id] = { conf: 3, best: 7, at: "2026-12-10" }; });
  const m = L.mastery(s, prog, []);
  assert.equal(m.earned.name, "Applying"); assert.equal(m.confirmed, 1); assert.ok(m.canMoveUp);
  const m2 = L.mastery(s, prog, [{ subject: s.id, level: 4 }]);
  assert.equal(m2.confirmed, 4); assert.ok(!m2.canMoveUp);
  assert.equal(L.unitStatus({ conf: 3, best: 2 }), "growing"); assert.equal(L.unitStatus({ checked: true }), "secure");
});
t("placement finds the weakest module to start", () => {
  const s = cat.csec.subjects.find(x => x.name === "Mathematics"), items = L.diagnosticItems(s);
  assert.ok(items.length >= 6 && items.length <= 12);
  const ans = Object.fromEntries(items.map((it, i) => [it.id, i === items.length - 1 ? 0 : 3]));
  const r = L.placement(s, ans);
  assert.equal(r.start.id, items[items.length - 1].module); assert.equal(r.answered, items.length);
});
t("13-week term: 12 teaching weeks, consolidation, returns at +3 and +10 weeks", () => {
  const s = cat.csec.subjects.find(x => x.name === "Chemistry"), p = L.termPlan(s);
  assert.equal(p.weeks.length, 13); assert.ok(p.weeks[12].consolidation && p.weeks[12].fresh.length === 0);
  assert.deepEqual(p.weeks[3].review.map(u => u.id), p.weeks[0].fresh.map(u => u.id));
  assert.ok(p.weeks[10].review.some(u => p.weeks[0].fresh.some(f => f.id === u.id)));
  assert.equal(p.weeks[5].cycle, 3);
});
t("family report covers only subjects the learner has touched", () => {
  const s = cat.csec.subjects.find(x => x.name === "Mathematics");
  const r = L.familyReport(cat, { units: { [s.units[0].id]: { conf: 3, best: 7, at: new Date().toISOString() } } });
  assert.equal(r.subjects.length, 1); assert.equal(r.subjects[0].name, "Mathematics"); assert.equal(r.daysActive, 1);
});
t("maths notation becomes MathML", () => {
  assert.match(L.toMathML("(x+1)/(2)"), /<mfrac><mrow><mi>x<\/mi><mo>\+<\/mo><mn>1<\/mn><\/mrow><mrow><mn>2<\/mn><\/mrow><\/mfrac>/);
  assert.match(L.toMathML("x^2"), /<msup><mi>x<\/mi><mn>2<\/mn><\/msup>/);
  assert.match(L.toMathML("sqrt(16)=4"), /<msqrt><mn>16<\/mn><\/msqrt><mo>=<\/mo><mn>4<\/mn>/);
  assert.match(L.toMathML("[[1,2],[3,4]]"), /<mtable><mtr><mtd><mn>1<\/mn><\/mtd><mtd><mn>2<\/mn><\/mtd><\/mtr><mtr>/);
  assert.match(L.toMathML("2pi r"), /<mi>π<\/mi>/);
  assert.ok(!/<script/i.test(L.toMathML("<script>alert(1)</script>")));
  assert.match(L.toMathML("a <= b"), /≤/);
});

t("maths is pulled out of sentences for the preview", () => {
  assert.deepEqual(L.mathBits("Example: 3/4 + 2^2 = 4.75 because 2^2 = 4"), ["3/4 + 2^2 = 4.75", "2^2 = 4"]);
  assert.deepEqual(L.mathBits("I think powers are fun"), []);
  assert.deepEqual(L.mathBits("sqrt(16) = 4"), ["sqrt(16) = 4"]);
});
t("daily review: due after a day, spaced out by Got it, reset by Forgot", () => {
  const s = cat.csec.subjects.find(x => x.name === "Mathematics"), id = s.units[0].id;
  const day0 = new Date("2026-12-01T10:00:00Z");
  const lr = { units: { [id]: { conf: 2, at: day0.toISOString() } } };
  assert.equal(L.dueUnits(cat, lr, day0).due, 0);
  assert.equal(L.dueUnits(cat, lr, new Date("2026-12-02T11:00:00Z")).due, 1);
  const p1 = L.applyReview(lr.units[id], "got", new Date("2026-12-02T11:00:00Z"));
  assert.equal(p1.rev.box, 1); assert.ok(p1.rev.due.startsWith("2026-12-05"));
  const p2 = L.applyReview(p1, "forgot", new Date("2026-12-05T11:00:00Z"));
  assert.equal(p2.rev.box, 0); assert.equal(p2.conf, 1);
  assert.equal(L.applyReview(p1, "hard", new Date("2026-12-05T11:00:00Z")).rev.box, 1);
});
t("mock paper spreads questions across modules and marks by rubric", () => {
  const s = cat.csec.subjects.find(x => x.name === "Mathematics"), paper = L.mockPaper(s, "csec", { questions: 6, seed: 42 });
  assert.equal(paper.questions.length, 6); assert.ok(new Set(paper.questions.map(q => q.module)).size >= 5);
  assert.ok(paper.minutes >= 15 && paper.totalMarks > 0);
  const unitFor = q => L.studyUnit(s.units.find(u => u.id === q.id), "csec", s.name);
  const blank = L.markMock(paper, {}, unitFor); assert.equal(blank.got, 0);
  const full = L.markMock(paper, Object.fromEntries(paper.questions.map(q => [q.n, "Working: 2^3 = 8 because 2 × 2 × 2 = 8, so the power is 8. This means the numbers compute correctly, therefore the answer is right and complete with an example."])), unitFor);
  assert.ok(full.got > 0 && full.pct <= 100 && full.weakest);
});
console.log(`learn: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
