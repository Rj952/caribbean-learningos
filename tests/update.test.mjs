// Run: node tests/update.test.mjs — expiry rules for the 48-hour update.
import { deadlineOf, expired, relevantTo, instNames, mentions } from "../scripts/update.mjs";
import assert from "node:assert/strict";
let pass = 0, fail = 0;
const t = (n, f) => { try { f(); pass++; console.log("  ✓", n); } catch (e) { fail++; console.log("  ✗", n, e.message); } };
t("reads 'Deadline: 15 January 2025'", () => assert.equal(deadlineOf("Chevening scholarships — Deadline: 15 January 2025"), "2025-01-15"));
t("reads 'apply by March 3, 2099'", () => assert.equal(deadlineOf("Teachers grant, apply by March 3, 2099"), "2099-03-03"));
t("past deadline is expired", () => assert.equal(expired({ deadline: "2020-01-01", title: "x" }), true));
t("future deadline kept", () => assert.equal(expired({ deadline: "2099-01-01", title: "x" }), false));
t("'closed' calls removed", () => assert.equal(expired({ title: "Applications closed for UWI bursary" }), true));
t("off-topic headline rejected", () => assert.equal(relevantTo("Caribbean higher education", { title: "Clear policies needed for police body cameras" }), false));
t("scholarship headline kept", () => assert.equal(relevantTo("Scholarships", { title: "Nottingham Developing Solutions Master's Scholarships 2027" }), true));
t("consul honour rejected as scholarship", () => assert.equal(relevantTo("Scholarships", { title: "Honorary Consul of Jamaica receives honor" }), false));
t("'Caribbean Sea' is not the SEA exam", () => assert.equal(relevantTo("Caribbean schools", { title: "US military launches another boat strike in Caribbean Sea" }), false));
t("SEA exam headline kept", () => assert.equal(relevantTo("Caribbean schools", { title: "SEA results released for 2026" }), true));
t("award news is not an open call", () => assert.equal(relevantTo("Scholarships", { title: "Sirleyah James Honoured With Vera James Memorial Scholarship" }), false));
t("business funding is not education funding", () => assert.equal(relevantTo("Funding and grants", { title: "Jamaica uses European funding to bring its small businesses online" }), false));
t("school grant kept", () => assert.equal(relevantTo("Funding and grants", { title: "New grant opens for primary school literacy projects" }), true));
t("sport never in briefing", () => assert.equal(relevantTo("Caribbean schools", { title: "Schoolboy football: Kingston College win Manning Cup" }), false));
t("US politics never in briefing", () => assert.equal(relevantTo("Global higher education", { title: "The Democrats have a chance to rebuild US higher education" }), false));
t("AI item must be about education", () => assert.equal(relevantTo("AI in education", { title: "AI chip stocks surge" }), false));
t("AI education item kept", () => assert.equal(relevantTo("AI in education", { title: "Over 64% of teachers use artificial intelligence to support lessons", source: "UNESCO" }), true));
t("'Caribbean Sea' cruise story rejected", () => assert.equal(relevantTo("Caribbean schools", { title: "Margaritaville at Sea to offer Caribbean-inspired whiskey" }), false));
t("old film rejected", () => assert.equal(relevantTo("Caribbean schools", { title: "Jewels of the Caribbean Sea (1994)" }), false));
t("US state news kept out of global section", () => assert.equal(relevantTo("Global higher education", { title: "Oregon's higher education system is under strain", source: "Axios" }), false));
t("international higher-ed news kept", () => assert.equal(relevantTo("Global higher education", { title: "Nearly 30m at stake for universities with most EU students", source: "Times Higher Education" }), true));
t("Caribbean AI section needs a Caribbean link", () => assert.equal(relevantTo("AI in Caribbean education", { title: "AI tools in Texas classrooms", source: "KXAN" }), false));
t("Caribbean AI story kept", () => assert.equal(relevantTo("AI in Caribbean education", { title: "Jamaica schools pilot AI tutoring for students", source: "Jamaica Gleaner" }), true));
{
  const uwi = { name: "The University of the West Indies", aliases: ["UWI", "Mona", "UWI Mona"] };
  const inter = { name: "Universidad Interamericana", aliases: ["Inter", "UIPR"] };
  const n = instNames(uwi), m = instNames(inter);
  assert.ok(mentions("UWI opens new medical school", n));
  assert.ok(!mentions("Mona Lisa exhibit draws crowds", n));
  assert.ok(!mentions("International students rise in Canada", m));
  assert.ok(mentions("UIPR launches teacher programme", m));
  console.log("institution matching ok");
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);

