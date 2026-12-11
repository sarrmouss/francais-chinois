import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const content = JSON.parse(readFileSync(new URL("../content/lessons.json", import.meta.url), "utf8"));
const SITUATIONS = ["presentation", "chiffres-prix", "deplacements", "travail-chantier", "urgences"];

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
