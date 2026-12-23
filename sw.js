const CACHE_NAME = "ochiengs-tools-offline-v54";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./css/styles.css?v=54",
  "./js/app.js?v=54",
  "./js/modules/design.js?v=54",
  "./js/modules/carousel.js?v=54",
  "./js/modules/resumeLinkedin.js?v=54",
  "./js/modules/marketing.js?v=54",
  "./js/modules/ochiengsNotes.js?v=54",
  "./js/utils/proStudioSuite.js?v=54",
  "./js/utils/designProTricks.js?v=54",
  "./js/utils/posterAudit.js?v=54",
  "./js/utils/studioStore.js?v=54"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first so GitHub Pages updates appear immediately online, with full offline fallback
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((m) => m || caches.match("./index.html")))
  );
});



















