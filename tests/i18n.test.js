import test from "node:test";
import assert from "node:assert/strict";
import { DICT, t, setLang, getLang, pick } from "../src/i18n.js";

test("chaque clé existe en chinois ET en français", () => {
  for (const [k, v] of Object.entries(DICT)) { assert.ok(v.zh, `${k} zh`); assert.ok(v.fr, `${k} fr`); }
});
test("t() remplace les variables et suit la langue", () => {
  setLang("zh"); assert.equal(t("done_of", { n: 2, total: 15 }), "已完成 2 / 15 课");
  setLang("fr"); assert.equal(t("done_of", { n: 2, total: 15 }), "2 / 15 leçons terminées");
  assert.equal(getLang(), "fr"); setLang("zh");
});
test("pick() choisit le titre selon la langue", () => {
  setLang("fr"); assert.equal(pick("问候", "Salutations"), "Salutations");
  setLang("zh"); assert.equal(pick("问候", "Salutations"), "问候");
});
test("clé inconnue : renvoie la clé", () => { assert.equal(t("nope"), "nope"); });
