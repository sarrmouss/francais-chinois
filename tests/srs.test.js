import test from "node:test";
import assert from "node:assert/strict";
import { review, dueItems } from "../src/srs.js";

const D = 86400000, t = 1_000_000;
test("première réussite : intervalle 1 jour", () => {
  const c = review(undefined, "good", t);
  assert.equal(c.interval, 1); assert.equal(c.due, t + D);
});
test("deuxième réussite : intervalle 3 jours", () => {
  const c = review(review(undefined, "good", t), "good", t);
  assert.equal(c.interval, 3);
});
test("réussites suivantes : intervalle multiplié par ease", () => {
  let c = review(undefined, "good", t); c = review(c, "good", t);
  const c3 = review(c, "good", t);
  assert.equal(c3.interval, Math.round(3 * c.ease));
});
test("again remet reps à 0 et planifie dans 10 minutes", () => {
  const c = review(review(undefined, "good", t), "again", t);
  assert.equal(c.reps, 0); assert.equal(c.interval, 0); assert.equal(c.due, t + 600000);
});
test("again baisse ease sans passer sous 1.3", () => {
  let c; for (let i = 0; i < 20; i++) c = review(c, "again", t);
  assert.equal(c.ease, 1.3);
});
test("easy allonge plus que good", () => {
  assert.ok(review(undefined, "easy", t).interval > review(undefined, "good", t).interval);
});
test("dueItems trie et filtre", () => {
  const cards = { a: { due: 30 }, b: { due: 10 }, c: { due: 99 } };
  assert.deepEqual(dueItems(cards, 50), ["b", "a"]);
});
