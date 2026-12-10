/* Caribbean LearningOS offline cache: the app's own files only. It never sees your saved work (that lives in localStorage). */
const CACHE = "learningos-v30";
const FILES = ["./", "index.html", "manifest.webmanifest", "assets/icon.svg", "assets/css/learningos.css",
  "assets/js/app.js", "assets/js/engine.js", "assets/js/data/strategies.js", "assets/js/data/misconceptions.js", "assets/js/data/atlas.js", "assets/js/data/library.js", "assets/js/data/edudata.js", "assets/js/data/tvet.js", "assets/js/data/exams.js", "assets/js/data/curriculum.js", "assets/js/data/funding.js", "assets/js/data/subjects.js", "assets/js/data/institutions.js", "assets/js/data/basemap.js", "assets/js/store.js", "assets/js/ai.js", "assets/js/docx.js", "assets/js/lessonplans.js", "assets/js/sen.js", "assets/js/learn.js", "assets/js/learnview.js", "assets/js/cloud.js", "assets/js/config.js", "assets/js/tools.js",
  "assets/fonts/gloock-400.woff2", "assets/fonts/atkinson-400-normal.woff2", "assets/fonts/atkinson-700-normal.woff2", "assets/fonts/atkinson-400-italic.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
/* Network first, so teachers always get the newest version online; cached copy when offline. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  /* Revalidate with the server every time, so a fixed file reaches teachers at once instead of after the browser's 10-minute cache. */
  const req = e.request.mode === "navigate" ? e.request : new Request(e.request, { cache: "no-cache" });
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(hit => hit || caches.match("index.html"))));
});
