import test from "node:test";
import assert from "node:assert/strict";
import { loadProgress, saveProgress, emptyProgress } from "../src/storage.js";

const mem = (init) => { let v = init; return { getItem: () => v ?? null, setItem: (_k, x) => { v = x; } }; };

test("progression vide si rien en stockage", () => {
  assert.deepEqual(loadProgress(mem()), emptyProgress());
});
test("aller-retour save puis load", () => {
  const s = mem();
  const p = { done: { l01: true }, cards: { "l01-1": { due: 5, interval: 1, ease: 2, reps: 1 } }, unlocked: true };
  assert.equal(saveProgress(p, s), true);
  assert.deepEqual(loadProgress(s), p);
});
test("JSON corrompu donne une progression vide", () => {
  assert.deepEqual(loadProgress(mem("{pas du json")), emptyProgress());
});
test("stockage qui lève une exception", () => {
  const bad = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); } };
  assert.deepEqual(loadProgress(bad), emptyProgress());
  assert.equal(saveProgress(emptyProgress(), bad), false);
});
test("forme invalide est nettoyée", () => {
  assert.deepEqual(loadProgress(mem('{"done":5}')), emptyProgress());
});
test("absence de stockage (undefined) ne plante pas", () => {
  assert.deepEqual(loadProgress(undefined), emptyProgress());
  assert.equal(saveProgress(emptyProgress(), undefined), false);
});
