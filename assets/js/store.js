/* Caribbean LearningOS — on-device storage.
 * Everything a teacher creates stays in this browser (localStorage). Nothing is uploaded.
 * The optional AI key is kept apart: sessionStorage by default, localStorage only if the teacher asks. */
import { STARTER_OBJECTIVES } from "./engine.js";

const KEY = "clos:v1";
const EMPTY = { objectives: [], lessons: [], assessments: [], analyses: {}, interventions: [], resources: [], judgements: [], library: [], profile: {}, prefs: {} };

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch (e) { /* storage blocked or corrupt: start clean */ }
  return { ...structuredClone(EMPTY), objectives: STARTER_OBJECTIVES.map(o => ({ ...o })) };
}

export function get() { return state; }

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

export function update(fn) { fn(state); return save(); }

export function upsert(list, item) {
  const arr = state[list];
  const i = arr.findIndex(x => x.id === item.id);
  if (i >= 0) arr[i] = item; else arr.unshift(item);
  return save();
}

export function remove(list, id) { state[list] = state[list].filter(x => x.id !== id); return save(); }

export function usage() {
  const raw = localStorage.getItem(KEY) || "";
  return Math.round(raw.length / 1024);
}

export function exportAll() { return JSON.stringify({ app: "Caribbean LearningOS", exported: new Date().toISOString(), data: state }, null, 2); }

export function importAll(text) {
  const parsed = JSON.parse(text);
  const data = parsed.data || parsed;
  if (!Array.isArray(data.lessons) || !Array.isArray(data.objectives)) throw new Error("This is not a LearningOS backup file.");
  state = { ...EMPTY, ...data };
  return save();
}

export function eraseAll() {
  localStorage.removeItem(KEY); localStorage.removeItem("clos:ai"); sessionStorage.removeItem("clos:ai");
  state = { ...structuredClone(EMPTY), objectives: STARTER_OBJECTIVES.map(o => ({ ...o })) };
  save();
}

/* AI settings */
export function getAI() {
  try { return JSON.parse(sessionStorage.getItem("clos:ai") || localStorage.getItem("clos:ai") || "null"); } catch { return null; }
}
export function setAI(cfg, remember) {
  sessionStorage.removeItem("clos:ai"); localStorage.removeItem("clos:ai");
  if (!cfg) return;
  (remember ? localStorage : sessionStorage).setItem("clos:ai", JSON.stringify(cfg));
}
