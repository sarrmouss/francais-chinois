// Téléchargement de l'audio pour le hors-ligne (même nom de cache que sw.js).
export const AUDIO_CACHE = "fcz-audio-v1";

export async function downloadAudio(urls, onProgress = () => {}) {
  if (!("caches" in globalThis)) throw new Error("unsupported");
  const cache = await caches.open(AUDIO_CACHE);
  let done = 0, failed = 0;
  for (const u of urls) {
    try { if (!(await cache.match(u))) await cache.add(u); } catch { failed += 1; }
    done += 1; onProgress(done, urls.length);
  }
  return { done, failed };
}
