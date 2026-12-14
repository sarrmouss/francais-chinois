import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { audioUrl } from "../src/audio.js";

const content = JSON.parse(readFileSync(new URL("../content/lessons.json", import.meta.url), "utf8"));

test("chaque item a ses deux MP3 (normal et lent)", () => {
  for (const l of content.lessons) for (const it of l.items) for (const sp of ["normal", "slow"]) {
    const p = new URL("../" + audioUrl(it.id, sp), import.meta.url);
    assert.ok(statSync(p).size > 1000, `${p.pathname} manquant ou trop petit`);
  }
});

const reading = JSON.parse(readFileSync(new URL("../content/reading.json", import.meta.url), "utf8"));
test("chaque élément de lecture a ses deux MP3", () => {
  const ids = [...reading.letters, ...reading.grid.cells, ...reading.words, ...reading.texts].map((x) => x.id);
  for (const id of ids) for (const sp of ["normal", "slow"]) {
    const p = new URL("../" + audioUrl(id, sp), import.meta.url);
    assert.ok(statSync(p).size > 1000, `${p.pathname} manquant ou trop petit`);
  }
});
