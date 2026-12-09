import assert from "node:assert/strict";
import * as LP from "../assets/js/lessonplans.js";
import { setData } from "../assets/js/engine.js";
import PACK from "../assets/js/data/curriculum.js";
import STRATEGIES from "../assets/js/data/strategies.js";
import MISCONCEPTIONS from "../assets/js/data/misconceptions.js";
import SUBJECTS from "../assets/js/data/subjects.js";
setData({ strategies: STRATEGIES, misconceptions: MISCONCEPTIONS });
let pass = 0, fail = 0; const t = (n, f) => { try { f(); pass++; } catch (e) { fail++; console.log("FAIL", n, e.message); } };
t("every curriculum objective builds a full plan", () => {
  const fams = {};
  for (const o of PACK) {
    const p = LP.buildPlan({ country: o.jurisdiction, level: o.level, subject: o.subject, grade: o.grade, objectives: [o] });
    assert.equal(p.sections.length, 8); assert.ok(p.sections[1].items.length >= 2 && p.sections[1].items.length <= 5); assert.ok(p.sections[1].items[0].length > 10); fams[p.family] = (fams[p.family] || 0) + 1;
  }
  assert.ok(PACK.length >= 2000); console.log("families:", JSON.stringify(fams));
});
t("every catalogue subject maps to a family and builds with a teacher's own objective", () => {
  for (const s of SUBJECTS) { const p = LP.buildPlan({ subject: s.subject, level: s.level, objectives: [{ text: "Describe one key idea" }] }); assert.equal(p.sections[3].table.rows.length, 5); }
});
t("teacher's own model, length and lists are used", () => {
  const p = LP.buildPlan({ subject: "Mathematics", objectives: [{ text: "Add fractions with unlike denominators" }], model: "Lesson study cycle", duration: "50", profiles: ["Large class (40 or more)", "Twins in class"], resources: ["Bottle caps"] });
  const txt = JSON.stringify(p);
  assert.ok(txt.includes("Lesson study cycle")); assert.ok(txt.includes("50 minutes")); assert.ok(txt.includes("Twins in class")); assert.ok(txt.includes("Bottle caps"));
});
t("timings add up to the lesson length for every model", () => {
  for (const m of LP.MODELS) for (const d of [30, 45, 80]) {
    const p = LP.buildPlan({ subject: "Science", objectives: [{ text: "Compare osmosis with diffusion" }], model: m.id, duration: d });
    const sum = p.sections[3].table.rows.reduce((a, r) => a + Number(r[0].match(/\((\d+)\)$/)[1]), 0); assert.equal(sum, d, m.id + " " + d);
  }
});
t("TVET and early childhood get their own models", () => {
  assert.equal(LP.buildPlan({ subject: "Commercial Food Preparation", level: "Technical and vocational", objectives: [{ text: "Prepare a stock" }] }).model, "tsdc");
  assert.equal(LP.buildPlan({ subject: "Early childhood development", level: "Early childhood", objectives: [{ text: "Name colours" }] }).model, "play");
});
t("over 2,000 possibilities", () => { const p = LP.possibilities(PACK.length); assert.ok(p.ready >= 2000 && p.combos > 1e6); });
t("word export blocks", () => { const b = LP.planToBlocks(LP.buildPlan({ subject: "English A", objectives: [{ text: "Write a persuasive essay" }] })); assert.equal(b[0].h, 1); assert.equal(b.filter(x => x.h === 2).length, 8); assert.ok(b.some(x => x.table?.head?.length === 5)); });
t("British English and the [CHECK] flag", () => {
  const txt = JSON.stringify(LP.buildPlan({ subject: "Science", objectives: [PACK[2000]] }));
  assert.ok(!/\b(color|organize|summarize|analyze|behavior|center)\b/i.test(txt)); assert.ok(txt.includes("[CHECK"));
});
t("own objective lead-ins are stripped", () => assert.ok(JSON.stringify(LP.buildPlan({ objectives: [{ text: "Learners will be able to use fractions to share mangoes" }] })).includes("Use fractions to share mangoes")));
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
