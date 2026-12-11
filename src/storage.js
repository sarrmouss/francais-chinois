// Stockage de la progression (localStorage). Ne lève jamais d'exception.
const KEY = "fcz.progress.v1";

export function emptyProgress() {
  return { done: {}, cards: {}, unlocked: false };
}

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

function defaultStorage() {
  try { return globalThis.localStorage; } catch { return undefined; }
}

export function loadProgress(storage = defaultStorage()) {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return emptyProgress();
    const p = JSON.parse(raw);
    if (!isObj(p) || !isObj(p.done) || !isObj(p.cards) || typeof p.unlocked !== "boolean") return emptyProgress();
    return p;
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress, storage = defaultStorage()) {
  try {
    if (!storage) return false;
    storage.setItem(KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
