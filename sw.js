// Service worker : shell en cache à l'installation (un échec de fichier n'annule pas l'installation),
// audio en cache d'abord puis réseau avec mise en cache à la volée.
importScripts("src/range.js"); // parseRange
const VERSION = "b61701e1db"; // estampillé par `npm run build` : change sw.js à chaque version => le navigateur le met à jour
const PRE = "fcz-pre-";
const AUDIO = "fcz-audio-v2"; // identique à src/offline.js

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
    for (const k of await caches.keys()) if (k.startsWith("fcz-audio-") && k !== AUDIO) await caches.delete(k); // ancienne voix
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
      const key = url.href; // clé sans en-tête Range
      let res = await cache.match(key);
      if (!res) {
        res = await fetch(key); // fichier complet (quelques Ko)
        if (res.ok) cache.put(key, res.clone());
      }
      const range = req.headers.get("range");
      if (!res.ok || !range) return res;
      // Safari/iOS exige une réponse 206 pour lire un audio : on découpe le fichier.
      const buf = await res.arrayBuffer();
      const r = parseRange(range, buf.byteLength);
      if (!r) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${buf.byteLength}` } });
      return new Response(buf.slice(r.start, r.end + 1), { status: 206, headers: {
        "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes",
        "Content-Range": `bytes ${r.start}-${r.end}/${buf.byteLength}`, "Content-Length": String(r.end - r.start + 1) } });
    })());
    return;
  }
  // Appli (HTML/JS/CSS) : réseau d'abord => toujours la dernière version en ligne ; le cache ne sert qu'hors ligne.
  event.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: "no-cache" });
      if (res.ok) { const c = await caches.open(PRE + VERSION); c.put(req, res.clone()); }
      return res;
    } catch {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === "navigate") return (await caches.match("index.html")) ?? (await caches.match("./"));
      throw new Error("offline");
    }
  })());
});
