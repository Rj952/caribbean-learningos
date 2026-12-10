/* Caribbean LearningOS — accounts and sync (Supabase), with no third-party library.
 * Sign-up/sign-in by email and password (Google when enabled in Supabase), session kept in this browser,
 * the teacher's workspace (lesson plans, objectives, assessments, analyses, interventions) synced to their account.
 * Row-level security on the server means each person can only ever read and write their own rows. */
import { CLOUD } from "./config.js";

const KEY = "clos:auth";
const base = () => CLOUD.url.replace(/\/$/, "");
const SITE = () => location.origin + location.pathname;
export const enabled = () => !!(CLOUD.url && CLOUD.key);
export const googleOn = () => enabled() && !!CLOUD.google;
const T = name => (CLOUD.prefix || "") + name;

let session = null;
try { session = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { session = null; }
const listeners = new Set();
export function onChange(fn) { listeners.add(fn); }
function setSession(s) {
  session = s;
  try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch { /* private mode */ }
  listeners.forEach(f => { try { f(s); } catch { /* ignore */ } });
}
export const user = () => session?.user || null;
export const signedIn = () => !!session?.access_token;

async function call(path, { method = "GET", body, auth = false, headers = {} } = {}) {
  const h = { apikey: CLOUD.key, "Content-Type": "application/json", ...headers };
  if (auth) { await fresh(); if (session) h.Authorization = "Bearer " + session.access_token; }
  const r = await fetch(base() + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) throw new Error(friendly(data, r.status));
  return data;
}
function friendly(d, status) {
  const m = String(d?.msg || d?.error_description || d?.message || d?.error || "");
  if (/invalid login credentials/i.test(m)) return "That email and password don't match. Try again, or reset your password.";
  if (/email not confirmed/i.test(m)) return "Please confirm your email first: open the link we sent you.";
  if (/already registered|already been registered/i.test(m)) return "This email already has an account. Sign in, or use 'Forgot password?' on the sign-in page to set a new password.";
  if (/password should be|weak/i.test(m)) return "Please choose a longer password (at least 8 characters).";
  if (/sending (confirmation|recovery|magic link) email|not authorized|email_address_not_authorized/i.test(m)) return "We couldn't send the email just now. Please try again later, or contact rohanjowallah@gmail.com.";
  if (/rate limit|too many/i.test(m) || status === 429) return "Too many attempts. Please wait a minute and try again.";
  return m || "Something went wrong (" + status + "). Please try again.";
}
function keep(t) {
  return { access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at || (Math.floor(Date.now() / 1000) + (t.expires_in || 3600)), user: t.user || session?.user || null };
}
async function fresh() {
  if (!session?.refresh_token) return;
  if (session.expires_at - 60 > Date.now() / 1000) return;
  try { setSession(keep(await call("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: session.refresh_token } }))); }
  catch { setSession(null); }
}

export async function signUp({ email, password, name, role, country, school }) {
  const d = await call("/auth/v1/signup?redirect_to=" + encodeURIComponent(SITE()), { method: "POST", body: { email, password, data: { app: "learningos", name, los_role: role, country, school } } });
  if (d?.access_token) { setSession(keep(d)); touchProfile(); return { signedIn: true }; }
  return { confirm: true };
}
export async function signIn(email, password) {
  setSession(keep(await call("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } })));
  touchProfile(); return user();
}
export function google() { location.href = `${base()}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(SITE())}`; }
export async function resetPassword(email) { await call("/auth/v1/recover?redirect_to=" + encodeURIComponent(SITE()), { method: "POST", body: { email } }); }
export async function newPassword(password) { await call("/auth/v1/user", { method: "PUT", auth: true, body: { password } }); }
export async function signOut() { try { await call("/auth/v1/logout", { method: "POST", auth: true }); } catch { /* already gone */ } setSession(null); }

/* After a confirmation, recovery or Google link, Supabase returns to the site with tokens in the address.
 * Read them before the page router sees them. Returns "signup" | "recovery" | "magiclink" | null. */
export async function handleReturn() {
  const h = location.hash.slice(1);
  if (!/(^|&)(access_token|error_description)=/.test(h)) return null;
  const p = new URLSearchParams(h);
  history.replaceState(null, "", location.pathname + location.search + "#/account");
  if (p.get("error_description")) throw new Error(p.get("error_description"));
  const s = keep({ access_token: p.get("access_token"), refresh_token: p.get("refresh_token"), expires_in: Number(p.get("expires_in") || 3600) });
  setSession(s);
  try { session.user = await call("/auth/v1/user", { auth: true }); setSession(session); touchProfile(); } catch { /* keep tokens */ }
  return p.get("type") || "signin";
}

/* ---------- Data ---------- */
const rest = (path, opts = {}) => call("/rest/v1/" + path, { ...opts, auth: true, headers: { Prefer: "return=representation", ...(opts.headers || {}) } });

export async function saveProfile(p) {
  const u = user(); if (!u) return null;
  return rest(`${T("profiles")}?on_conflict=id`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: { id: u.id, email: u.email, ...p, last_seen: new Date().toISOString() } });
}
/* Called after each sign-in: keeps the members list current. */
export function touchProfile() {
  const u = user(); if (!u) return; const m = u.user_metadata || {};
  saveProfile({ name: m.name || m.full_name || null, role: m.los_role || null, country: m.country || null, school: m.school || null }).catch(() => {});
}

export async function pull() {
  const u = user(); if (!u) return null;
  return (await rest(`${T("workspaces")}?user_id=eq.${u.id}&select=data,updated_at`))?.[0] || null;
}
export async function push(data) {
  const u = user(); if (!u) return null;
  return rest(`${T("workspaces")}?on_conflict=user_id`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: { user_id: u.id, data, updated_at: new Date().toISOString() } });
}

/* Share a lesson plan with a colleague: anyone with the link can open it (the link is unguessable). */
export async function sharePlan(title, blocks) {
  const r = await rest(T("shared_plans"), { method: "POST", body: { owner: user().id, title, blocks } });
  return r?.[0]?.id;
}
export async function sharedPlan(id) {
  const h = { apikey: CLOUD.key, "Content-Type": "application/json" }; if (session) h.Authorization = "Bearer " + session.access_token;
  const r = await fetch(`${base()}/rest/v1/rpc/${T("shared_plan")}`, { method: "POST", headers: h, body: JSON.stringify({ p_id: id }) });
  return r.ok ? (await r.json())[0] || null : null;
}

/* ---------- Admin (Dr. Jowallah). The database only answers these for accounts listed as admins. ---------- */
export async function isAdmin() { if (!signedIn()) return false; try { return !!(await rest(`rpc/${T("is_admin")}`, { method: "POST", body: {} })); } catch { return false; } }
export const adminMembers = () => rest(`${T("profiles")}?select=*&order=created_at.desc`);
export const adminVisits = since => rest(`${T("visits")}?select=user_id,page,at&at=gte.${encodeURIComponent(since)}&order=at.desc&limit=5000`);
export const adminShared = () => rest(`${T("shared_plans")}?select=id,title,owner,created_at&order=created_at.desc`);
export const adminUpdateMember = (id, fields) => rest(`${T("profiles")}?id=eq.${id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: fields });
export const adminRemoveMember = id => rest(`${T("profiles")}?id=eq.${id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
export const deleteShared = id => rest(`${T("shared_plans")}?id=eq.${id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
export const myShared = () => { const u = user(); return u ? rest(`${T("shared_plans")}?select=id,title,created_at&owner=eq.${u.id}&order=created_at.desc`) : Promise.resolve([]); };

/* Light usage record: which page a signed-in member opened (no content, no device fingerprinting). */
const seen = new Set();
export function visit(page) {
  if (!signedIn() || seen.has(page)) return; seen.add(page);
  rest(T("visits"), { method: "POST", headers: { Prefer: "return=minimal" }, body: { user_id: user().id, page } }).catch(() => {});
}
