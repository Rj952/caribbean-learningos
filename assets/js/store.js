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

const hooks = new Set();
export function onSave(fn) { hooks.add(fn); }
export function save() {
  hooks.forEach(f => { try { f(state); } catch { /* sync is best-effort */ } });
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

/* Combine this device's workspace with the copy saved in the teacher's account.
 * Lists are joined by id (the newer copy of an item wins); nothing is thrown away. */
export function merge(remote) {
  if (!remote || typeof remote !== "object") return;
  const stamp = x => String(x?.updated || x?.saved || x?.created || "");
  for (const [k, v] of Object.entries(remote)) {
    if (k === "prefs" || k === "profile") { state[k] = { ...(v || {}), ...(state[k] || {}) }; continue; }
    if (Array.isArray(v)) {
      const mine = Array.isArray(state[k]) ? state[k] : [];
      const byId = new Map(mine.map(x => [x?.id, x]));
      for (const x of v) { const m = byId.get(x?.id); if (!m || stamp(x) > stamp(m)) byId.set(x?.id, x); }
      state[k] = [...byId.values()];
    } else if (v && typeof v === "object") state[k] = { ...v, ...(state[k] || {}) };
    else if (state[k] === undefined) state[k] = v;
  }
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* full */ }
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
