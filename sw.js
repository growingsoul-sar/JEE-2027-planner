const CACHE_PREFIX = "jee-planner-";
const CACHE_NAME = "jee-planner-v7";
const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./firebase-config.js",
  "./manifest.webmanifest",
  "./icon.svg?v=4",
  "./avatars/aurora.svg",
  "./avatars/orbit.svg",
  "./avatars/focus.svg",
  "./avatars/mountain.svg"
];

async function fetchAppFile(cache, path) {
  const url = new URL(path, self.registration.scope);
  const response = await fetch(url.href, { cache: "no-store" });
  if (!response.ok) throw new Error(`Could not fetch ${url.pathname} (${response.status}).`);
  const previous = await cache.match(url.href);
  const changed = !previous || await previous.clone().text() !== await response.clone().text();
  await cache.put(url.href, response.clone());
  return changed;
}

async function refreshAppCache() {
  const cache = await caches.open(CACHE_NAME);
  const changes = await Promise.all(APP_FILES.map((path) => fetchAppFile(cache, path)));
  return changes.some(Boolean);
}

self.addEventListener("install", (event) => {
  event.waitUntil(refreshAppCache());
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  if (event.data === "CHECK_FOR_UPDATES" && event.ports?.[0]) {
    const port = event.ports[0];
    event.waitUntil(
      refreshAppCache()
        .then((changed) => port.postMessage({ ok: true, changed }))
        .catch((error) => port.postMessage({ ok: false, error: error.message }))
    );
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request, { cache: "no-store" })
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        return cached || (request.mode === "navigate" ? caches.match("./index.html") : Response.error());
      })
  );
});
