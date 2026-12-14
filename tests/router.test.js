import test from "node:test";
import assert from "node:assert/strict";
import { parseRoute, canOpenLesson } from "../src/app.js";

test("parseRoute", () => {
  assert.deepEqual(parseRoute(""), { name: "home" });
  assert.deepEqual(parseRoute("#/"), { name: "home" });
  assert.deepEqual(parseRoute("#/lesson/l03"), { name: "lesson", id: "l03" });
  assert.deepEqual(parseRoute("#/review"), { name: "review" });
  assert.deepEqual(parseRoute("#/read"), { name: "read", id: "r01" });
  assert.deepEqual(parseRoute("#/read/r03"), { name: "read", id: "r03" });
  assert.deepEqual(parseRoute("#/check"), { name: "check" });
  assert.deepEqual(parseRoute("#/unlock"), { name: "unlock" });
  assert.deepEqual(parseRoute("#/nimporte/quoi"), { name: "home" });
});
test("canOpenLesson", () => {
  const free = { free: true }, paid = { free: false };
  assert.equal(canOpenLesson(free, { unlocked: false }, false), true);
  assert.equal(canOpenLesson(paid, { unlocked: false }, false), false);
  assert.equal(canOpenLesson(paid, { unlocked: true }, false), true);
});
test("importer app.js ne touche pas au DOM", () => { assert.equal(typeof document, "undefined"); });

test("canOpenLesson : mode tout gratuit ouvre toutes les leçons", () => {
  assert.equal(canOpenLesson({ free: false }, { unlocked: false }, true), true);
  assert.equal(canOpenLesson({ free: false }, { unlocked: false }, false), false);
});
