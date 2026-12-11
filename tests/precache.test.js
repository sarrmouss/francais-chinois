import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listPrecache, versionOf } from "../scripts/build-precache.mjs";

const root = new URL("..", import.meta.url).pathname;

test("listPrecache contient l'essentiel et exclut audio/tests/scripts", () => {
  const files = listPrecache(root);
  for (const f of ["index.html", "content/lessons.json", "src/app.js", "manifest.webmanifest", "styles.css"]) assert.ok(files.includes(f), f);
  for (const f of files) assert.ok(!/^(audio|tests|scripts|docs|node_modules|\.git)\//.test(f), f);
});
test("la version change quand lessons.json change", () => {
  const d = mkdtempSync(join(tmpdir(), "pc-"));
  mkdirSync(join(d, "content"));
  writeFileSync(join(d, "index.html"), "x"); writeFileSync(join(d, "content/lessons.json"), "a");
  const v1 = versionOf(d, listPrecache(d));
  writeFileSync(join(d, "content/lessons.json"), "b");
  assert.notEqual(versionOf(d, listPrecache(d)), v1);
});

test("precache.json est à jour (lancer npm run build sinon)", async () => {
  const { readFileSync } = await import("node:fs");
  const pc = JSON.parse(readFileSync(join(root, "precache.json"), "utf8"));
  const files = listPrecache(root);
  assert.deepEqual(pc.files, files);
  assert.equal(pc.version, versionOf(root, files));
});

test("sw.js embarque la version du precache (sinon le navigateur ne le met jamais à jour)", async () => {
  const { readFileSync } = await import("node:fs");
  const pc = JSON.parse(readFileSync(join(root, "precache.json"), "utf8"));
  assert.match(readFileSync(join(root, "sw.js"), "utf8"), new RegExp(`const VERSION = "${pc.version}";`));
});
