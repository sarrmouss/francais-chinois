// Usage : node scripts/make-codes.mjs <nombre> <salt>
import { randomInt } from "node:crypto";
import { makeCode } from "../src/activation.js";

const [count, salt] = [Number(process.argv[2]), process.argv[3]];
if (!count || !salt) { console.error("Usage : node scripts/make-codes.mjs <nombre> <salt>"); process.exit(1); }
const rng = () => randomInt(0, 2 ** 31) / 2 ** 31;
const seen = new Set();
while (seen.size < count) seen.add(makeCode(rng, salt));
console.log([...seen].join("\n"));
