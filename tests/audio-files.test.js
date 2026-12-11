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
