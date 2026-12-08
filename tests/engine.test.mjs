// Run: node tests/engine.test.mjs   (no dependencies)
import * as E from "../assets/js/engine.js";
import { validateSections } from "../assets/js/ai.js";
import assert from "node:assert/strict";

let pass = 0, fail = 0;
const t = (name, fn) => { try { fn(); pass++; console.log("  ✓", name); } catch (e) { fail++; console.log("  ✗", name, "\n    ", e.message); } };

console.log("Curriculum provenance");
t("starter objectives are unverified and carry no invented codes", () => {
  for (const o of E.STARTER_OBJECTIVES) { assert.equal(o.status, "unverified"); assert.equal(o.code, ""); assert.match(o.source, /Not taken from an official/); }
});

console.log("Lesson generation");
const obj = E.STARTER_OBJECTIVES[0];
const input = { topic: "Fractions", subject: "Mathematics", grade: "Grade 4", duration: 50, classSize: 38, technology: "None" };
t("timing always sums to the lesson duration", () => {
  for (const d of [15, 37, 50, 60, 75, 90, 240]) assert.equal(E.timing(d).reduce((a, b) => a + b.minutes, 0), d);
});
t("generateLesson fills every required output section", () => {
  const l = E.generateLesson(input, obj);
  for (const [k] of E.LESSON_SECTIONS) assert.ok(l.sections[k].text.length > 20, k);
  assert.equal(l.sections.misconceptions.prov, "check");
});
t("large class gets group work; no-tech class gets a low-resource note", () => {
  const a = E.generateSection("activities", input, obj, 0);
  assert.match(a, /groups of five or six/); assert.match(a, /Low-resource/);
});
t("regenerating one section leaves the others untouched", () => {
  const l = E.generateLesson(input, obj); l.sections.outcomes.text = "TEACHER EDIT";
  const r = E.regenerate(l, "prior");
  assert.equal(r.sections.outcomes.text, "TEACHER EDIT");
  assert.notEqual(r.sections.prior.text, l.sections.prior.text);
});
t("version history snapshots and restores", () => {
  let l = E.snapshot(E.generateLesson(input, obj), "v1");
  l.sections.outcomes.text = "changed"; l = E.snapshot(l, "v2");
  assert.equal(l.versions.length, 2);
  const r = E.restore(l, 1);
  assert.notEqual(r.sections.outcomes.text, "changed");
});
t("Bloom detection", () => {
  assert.equal(E.bloomLevel("Write a persuasive argument"), "Create");
  assert.equal(E.bloomLevel("Compare common fractions"), "Analyse");
  assert.equal(E.bloomLevel("Explain how hurricanes affect"), "Understand");
});

console.log("Assessment");
t("item frames align to the objective and use the requested types", () => {
  const a = E.generateAssessment(obj, ["mcq", "tf", "extended"]);
  assert.deepEqual(a.items.map(i => i.type), ["mcq", "tf", "extended"]);
  assert.ok(a.items[0].stem.includes("represent and compare"));
  assert.equal(a.rubric.length, 4);
});
t("CSV parsing with MAX row and blanks", () => {
  const p = E.parseScoresCSV("Learner,Q1,Q2\nMAX,1,4\nAB,1,3\nCD,,2");
  assert.deepEqual(p.maxes, [1, 4]); assert.equal(p.scores[1].values[0], null);
});
t("CSV rejects non-numeric scores", () => assert.throws(() => E.parseScoresCSV("L,Q1\nA,x")));

const rows = [];
for (let i = 0; i < 30; i++) rows.push({ learner: "L" + i, values: [i >= 10 ? 1 : 0, i % 2, Math.min(4, Math.floor(i / 6)), i > 25 ? 1 : 0] });
const an = E.itemAnalysis(rows, [1, 1, 4, 1], ["Obj A", "Obj A", "Obj B", "Obj B"]);
t("difficulty p computed correctly", () => { assert.equal(an.items[0].p, 0.67); assert.equal(an.items[1].p, 0.5); });
t("discrimination high for a good item, much lower for a weakly related one", () => {
  assert.ok(an.items[0].D > 0.8); assert.ok(an.items[0].D - an.items[1].D > 0.4);
});
t("hard item flagged", () => assert.match(an.items[3].flag, /Hard/));
t("mastery by objective", () => {
  const a = an.objectives.find(o => o.objective === "Obj A");
  assert.equal(a.mastery, Math.round(((20 + 15) / 60) * 100) / 100);
});
t("reliability reported for n>=10, k>=3", () => assert.equal(typeof an.reliability, "number"));
t("small samples carry warnings and no reliability", () => {
  const s = E.itemAnalysis(rows.slice(0, 5), [1, 1, 4, 1]);
  assert.equal(s.reliability, null); assert.ok(s.warnings.some(w => /rough indication/.test(w)));
});
t("Cronbach's alpha matches a hand-worked example", () => {
  const a = E.cronbachAlpha([[1, 1, 1], [1, 1, 0], [0, 1, 0], [0, 0, 0]]);
  assert.equal(Math.round(a * 1000) / 1000, 0.75);
});

console.log("Intervention");
t("gaps found only below threshold, with evidence", () => {
  const g = E.findGaps(an, 0.55); // Obj A = 0.58, Obj B lower
  assert.deepEqual(g.map(x => x.objective), ["Obj B"]);
  assert.match(g[0].evidence, /from 30 learner/);
});
t("recommendation waits for teacher approval and avoids labels", () => {
  const iv = E.recommendIntervention(E.findGaps(an, 0.6)[0]);
  assert.equal(iv.status, "awaiting approval"); assert.match(iv.why, /not a label/);
});
t("progress verdict", () => {
  assert.equal(E.interventionProgress({ baseline: 40, reassessment: 70 }).verdict, "Clear improvement");
  assert.equal(E.interventionProgress({ baseline: 40, reassessment: null }), null);
});

console.log("Learning Coach assistance levels");
t("level 0 refuses all help", () => assert.equal(E.coachResponse(0, "hint", {}).allowed, false));
t("level 2 gives hints but not worked examples or solutions", () => {
  assert.equal(E.coachResponse(2, "hint", { hint: "h" }).text, "h");
  assert.equal(E.coachResponse(2, "worked", {}).allowed, false);
  assert.equal(E.coachResponse(2, "solution", {}).allowed, false);
});
t("only level 5 shows the answer", () => {
  for (let l = 0; l < 5; l++) assert.equal(E.coachResponse(l, "solution", {}).allowed, false);
  assert.equal(E.coachResponse(5, "solution", { answer: "42" }).allowed, true);
});

console.log("Safety");
t("HTML escaping", () => assert.equal(E.esc('<img src=x onerror="a">'), "&lt;img src=x onerror=&quot;a&quot;&gt;"));
t("AI output validation drops missing or junk sections", () => {
  const v = validateSections({ outcomes: "A properly long outcome text", prior: "", extra: "x".repeat(50) }, ["outcomes", "prior"]);
  assert.deepEqual(Object.keys(v), ["outcomes"]);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
