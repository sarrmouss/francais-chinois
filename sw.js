// Service worker : shell en cache à l'installation (un échec de fichier n'annule pas l'installation),
// audio en cache d'abord puis réseau avec mise en cache à la volée.
const PRE = "fcz-pre-";
const AUDIO = "fcz-audio-v1"; // identique à src/offline.js

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    try {
      const { version, files } = await (await fetch("precache.json", { cache: "no-store" })).json();
      const cache = await caches.open(PRE + version);
      await Promise.all(["./", ...files].map((f) => cache.add(f).catch(() => {})));
    } catch { /* pas de precache.json : l'appli se mettra en cache à l'usage */ }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keep = (await (async () => { try { return (await (await fetch("precache.json", { cache: "no-store" })).json()).version; } catch { return null; } })());
    for (const k of await caches.keys()) if (k.startsWith(PRE) && keep && k !== PRE + keep) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes("/audio/")) {
    event.respondWith((async () => {
      const cache = await caches.open(AUDIO);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); }
    catch { if (req.mode === "navigate") return (await caches.match("index.html")) ?? (await caches.match("./")); throw new Error("offline"); }
  })());
});
