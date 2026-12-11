import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const content = JSON.parse(readFileSync(new URL("../content/lessons.json", import.meta.url), "utf8"));
const SITUATIONS = ["sons", "presentation", "chiffres-prix", "deplacements", "travail-chantier", "urgences"];

test("lessons.json est valide", () => {
  const ids = content.situations.map((s) => s.id);
  for (const s of SITUATIONS) assert.ok(ids.includes(s), `situation manquante: ${s}`);
  const seen = new Set();
  for (const l of content.lessons) {
    assert.ok(ids.includes(l.situation), `situation inconnue pour ${l.id}`);
    for (const it of l.items) {
      for (const k of ["fr", "pinyin", "zh"]) assert.ok(it[k] && it[k].trim(), `${it.id}.${k} vide`);
      assert.ok(!seen.has(it.id), `id dupliqué ${it.id}`);
      seen.add(it.id);
    }
  }
  const free = content.lessons.filter((l) => l.free).map((l) => l.order).sort();
  assert.deepEqual(free, [1, 2]);
});

test("couverture du contenu", () => {
  const per = {};
  for (const l of content.lessons) {
    per[l.situation] = (per[l.situation] || 0) + 1;
    assert.ok(l.items.length >= 6 && l.items.length <= 12, `${l.id}: ${l.items.length} items`);
    if (!l.free) assert.ok(l.order > 2, `${l.id} payante avec order <= 2`);
  }
  for (const s of SITUATIONS) assert.ok((per[s] || 0) >= 3, `${s}: moins de 3 leçons`);
  const total = content.lessons.reduce((a, l) => a + l.items.length, 0);
  assert.ok(total >= 140 && total <= 230, `total items ${total}`);
});
