// Génère precache.json : liste des fichiers du "shell" de l'appli (hors audio) + version (hash du contenu).
// Usage : node scripts/build-precache.mjs
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_FILES = ["index.html", "styles.css", "manifest.webmanifest"];
const DIRS = [["content", /\.json$/], ["src", /\.js$/], ["icons", /\.png$/]];

function walk(dir, re, out, base) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, re, out, base);
    else if (re.test(name)) out.push(relative(base, p));
  }
}

export function listPrecache(root) {
  const out = ROOT_FILES.filter((f) => existsSync(join(root, f)));
  for (const [d, re] of DIRS) walk(join(root, d), re, out, root);
  return out.sort();
}

export function versionOf(root, files) {
  const h = createHash("sha1");
  for (const f of files) { h.update(f); h.update(readFileSync(join(root, f))); }
  return h.digest("hex").slice(0, 10);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const files = listPrecache(root);
  const version = versionOf(root, files);
  writeFileSync(join(root, "precache.json"), JSON.stringify({ version, files }, null, 1));
  // Estampille la version dans sw.js : sans ça sw.js reste identique et l'ancien cache est servi pour toujours.
  const swPath = join(root, "sw.js");
  writeFileSync(swPath, readFileSync(swPath, "utf8").replace(/const VERSION = "[^"]*";/, `const VERSION = "${version}";`));
  console.log(`precache.json : ${files.length} fichiers`);
}
