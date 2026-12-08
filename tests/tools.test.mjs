// Run: node tests/tools.test.mjs
import * as T from "../assets/js/tools.js";
import assert from "node:assert/strict";
let pass = 0, fail = 0;
const t = (n, f) => { try { f(); pass++; console.log("  ✓", n); } catch (e) { fail++; console.log("  ✗", n, "\n    ", e.message); } };
const easy = "The cat sat on the mat. It was a hot day. The dog ran to the sea.";
const hard = "Photosynthesis is the biochemical process through which chlorophyll-containing organisms transform electromagnetic radiation into chemical energy, consequently sustaining the overwhelming majority of terrestrial ecosystems.";
t("syllables", () => { assert.equal(T.syllables("cat"), 1); assert.equal(T.syllables("hurricane"), 3); });
t("readability ranks easy below hard", () => { assert.ok(T.readability(easy).grade < 3); assert.ok(T.readability(hard).grade > 12); });
t("long sentences and hard words flagged", () => { const r = T.readability(hard); assert.equal(r.longSentences.length, 1); assert.ok(r.hardWords.includes("photosynthesis")); });
t("key terms by frequency", () => assert.equal(T.keyTerms("Mangroves protect coasts. Mangroves store carbon. Fish breed in mangroves.")[0], "mangroves"));
t("word parts", () => { assert.match(T.wordParts("rebuilding"), /re-/); assert.match(T.wordParts("hopeless"), /-less/); });
t("questions from text include gap fill and inference", () => {
  const q = T.questionsFromText("Hurricanes form over warm ocean water in the Atlantic. Jamaica prepares shelters before each hurricane season begins in June. Strong winds damage crops and homes across the island.", 6);
  assert.ok(q.some(x => x.type === "Gap fill")); assert.ok(q.some(x => /Inference/.test(x.type)));
});
t("rubric shape", () => { const r = T.buildRubric(["Use of evidence", ""], T.LEVEL_SETS["Not yet–Mastered (3)"]); assert.equal(r.length, 1); assert.equal(r[0].levels.length, 3); });
t("report comment has strength and next step", () => { const c = T.reportComment({ name: "Kemar", area: "fractions", level: 1 }); assert.match(c, /Kemar is developing/); assert.match(c, /next step/); });
t("TaRL parses names and numbers and groups", () => {
  const g = T.tarlGroups(T.parseTarl("AB, Word\nCD, 3\nEF, letter\nGH, 0"), "reading");
  assert.deepEqual(g.find(x => x.level === "Word").learners, ["AB"]); assert.deepEqual(g.find(x => x.level === "Paragraph").learners, ["CD"]);
  assert.deepEqual(g.find(x => x.level === "Letter").learners, ["EF"]); assert.deepEqual(g.find(x => x.level === "Beginner").learners, ["GH"]);
});
t("family letter is plain (≤ grade 7)", () => assert.ok(T.readability(T.familyLetter({ topic: "fractions" })).grade <= 7));
t("SBA disclosure lists uses", () => assert.match(T.aiDisclosure({ uses: ["Checking grammar and spelling"] }), /☑ Checking grammar/));
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
