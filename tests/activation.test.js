import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCode, isValidCode, makeCode } from "../src/activation.js";
import { seededRng } from "../src/exercises.js";

const SALT = "sel-test";
test("un code généré est valide", () => {
  const c = makeCode(seededRng(1), SALT);
  assert.match(c, /^FR-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal(isValidCode(c, SALT), true);
});
test("changer un caractère invalide le code", () => {
  const c = makeCode(seededRng(2), SALT);
  const bad = c.slice(0, 4) + (c[4] === "A" ? "B" : "A") + c.slice(5);
  assert.equal(isValidCode(bad, SALT), false);
});
test("minuscules, espaces et tirets absents acceptés", () => {
  const c = makeCode(seededRng(3), SALT);
  assert.equal(isValidCode(c.toLowerCase().replaceAll("-", " "), SALT), true);
  assert.equal(isValidCode(c.replaceAll("-", ""), SALT), true);
  assert.equal(isValidCode(c.slice(3), SALT), true);
});
test("autre sel, chaîne vide ou trop courte : invalide", () => {
  const c = makeCode(seededRng(4), SALT);
  assert.equal(isValidCode(c, "autre"), false);
  assert.equal(isValidCode("", SALT), false);
  assert.equal(isValidCode("FR-AB", SALT), false);
});
test("normalizeCode", () => { assert.equal(normalizeCode(" fr-ab cd "), "FRABCD"); });
test("1000 codes distincts", () => {
  const rng = seededRng(99); const s = new Set();
  for (let i = 0; i < 1000; i++) s.add(makeCode(rng, SALT));
  assert.equal(s.size, 1000);
});
