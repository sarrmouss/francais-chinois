import test from "node:test";
import assert from "node:assert/strict";
import "../src/range.js"; // classic script : définit globalThis.parseRange (aussi chargé par sw.js via importScripts)

const p = (h, size) => globalThis.parseRange(h, size);

test("bytes=a-b", () => assert.deepEqual(p("bytes=0-1023", 5000), { start: 0, end: 1023 }));
test("bytes=a- (jusqu'à la fin)", () => assert.deepEqual(p("bytes=100-", 5000), { start: 100, end: 4999 }));
test("bytes=-n (les n derniers octets)", () => assert.deepEqual(p("bytes=-500", 5000), { start: 4500, end: 4999 }));
test("fin au-delà de la taille : ramenée à la taille", () => assert.deepEqual(p("bytes=0-99999", 5000), { start: 0, end: 4999 }));
test("début hors fichier : null", () => assert.equal(p("bytes=6000-", 5000), null));
test("en-tête absent ou invalide : null", () => {
  assert.equal(p(null, 5000), null);
  assert.equal(p("items=0-1", 5000), null);
  assert.equal(p("bytes=a-b", 5000), null);
  assert.equal(p("bytes=10-5", 5000), null);
});
