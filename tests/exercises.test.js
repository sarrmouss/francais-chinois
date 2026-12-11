import test from "node:test";
import assert from "node:assert/strict";
import { seededRng, makeChoice, makeReorder, makeMatch, buildSession } from "../src/exercises.js";

const mk = (i, fr = "mot" + i) => ({ id: "x-" + i, fr, pinyin: "p" + i, zh: "z" + i });
const pool = [1, 2, 3, 4, 5, 6].map((i) => mk(i));

test("seededRng est reproductible et dans [0,1[", () => {
  const a = seededRng(7), b = seededRng(7);
  for (let i = 0; i < 20; i++) { const v = a(); assert.equal(v, b()); assert.ok(v >= 0 && v < 1); }
});
test("makeChoice : 4 options distinctes dont la bonne", () => {
  const e = makeChoice(pool[0], pool, seededRng(1), "listen-zh");
  assert.equal(e.options.length, 4);
  assert.equal(new Set(e.options.map((o) => o.id)).size, 4);
  assert.equal(e.options[e.answerIndex].id, pool[0].id);
});
test("makeChoice avec peu de candidats", () => {
  const e = makeChoice(pool[0], pool.slice(0, 2), seededRng(1), "zh-fr");
  assert.equal(e.options.length, 2);
});
test("makeReorder : null pour moins de 3 mots, permutation sinon", () => {
  assert.equal(makeReorder(mk(1, "Merci"), seededRng(1)), null);
  const r = makeReorder(mk(2, "Je suis de Shanghai"), seededRng(1));
  assert.deepEqual(r.answer, ["Je", "suis", "de", "Shanghai"]);
  assert.deepEqual([...r.tokens].sort(), [...r.answer].sort());
  assert.notDeepEqual(r.tokens, r.answer);
});
test("makeMatch : listes de même longueur sans doublon", () => {
  const m = makeMatch(pool, seededRng(3));
  assert.equal(m.left.length, 4); assert.equal(m.right.length, 4);
  assert.equal(new Set(m.left.map((i) => i.id)).size, 4);
});
test("buildSession : dues d'abord, plafond 10", () => {
  const many = Array.from({ length: 30 }, (_, i) => mk(i, "un deux trois " + i));
  const s = buildSession(many, ["x-20"], seededRng(5));
  assert.ok(s.length <= 10 && s.length > 0);
  const first = s[0];
  assert.equal(first.itemId ?? first.left?.[0]?.id, "x-20");
});
