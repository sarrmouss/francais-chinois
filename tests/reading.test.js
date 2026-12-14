import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => JSON.parse(readFileSync(new URL("../content/" + f, import.meta.url), "utf8"));
const R = read("reading.json"), lessons = read("lessons.json");
const lessonItemIds = new Set(lessons.lessons.flatMap((l) => l.items.map((i) => i.id)));

test("sections de lecture : 4 sections, seule la première est gratuite", () => {
  assert.deepEqual(R.sections.map((s) => s.id), ["r01", "r02", "r03", "r04"]);
  assert.deepEqual(R.sections.filter((s) => s.free).map((s) => s.id), ["r01"]);
});

test("identifiants uniques, sans collision avec les leçons", () => {
  const ids = [...R.letters, ...R.grid.cells, ...R.words, ...R.texts].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(!lessonItemIds.has(id), `collision ${id}`);
});

test("lettres : nom de lettre existant, notes zh et fr, mélange pareil / différent", () => {
  for (const l of R.letters) {
    assert.ok(lessonItemIds.has(l.nameId), `${l.id}: nameId ${l.nameId} inconnu`);
    for (const k of ["fr", "pinyin", "zh", "noteZh", "noteFr"]) assert.ok(l[k]?.trim(), `${l.id}.${k} vide`);
    assert.ok(l.fr.includes(l.letter) || l.letter === "h" || l.letter === "x", `${l.id}: la lettre n'apparaît pas dans le mot`);
  }
  assert.ok(R.letters.filter((l) => l.same).length >= 6);
  assert.ok(R.letters.filter((l) => !l.same).length >= 12);
});

test("grille : toutes les combinaisons consonne x voyelle, une seule fois", () => {
  const { consonants, vowels, cells } = R.grid;
  assert.equal(cells.length, consonants.length * vowels.length);
  for (const c of consonants) for (const v of vowels) assert.equal(cells.filter((x) => x.fr === c + v).length, 1, c + v);
  for (const x of cells) assert.ok(x.pinyin.trim());
});

test("mots : un segment de pinyin par syllabe, 20 mots", () => {
  assert.equal(R.words.length, 20);
  for (const w of R.words) {
    assert.equal(w.py.length, w.syl.length, w.id);
    assert.equal(w.pinyin, w.py.join("-"));
    assert.equal(w.fr, w.syl.join("").length ? w.fr : "", w.id);
    assert.ok(w.zh.trim());
  }
});

test("textes : les mots reconstituent la phrase", () => {
  assert.ok(R.texts.length >= 6);
  for (const tx of R.texts) {
    const rebuilt = tx.tokens.map((k) => k.w).join(" ");
    const norm = (s) => s.replace(/\s*[:!]\s*/g, " ").replace(/\s+/g, " ").trim();
    assert.equal(norm(tx.fr), norm(rebuilt), tx.id);
    for (const k of tx.tokens) assert.ok(k.p && k.zh, `${tx.id} ${k.w}`);
  }
});
