// Codes d'activation vérifiables hors ligne (checksum FNV-1a salé).
// Limite v1 assumée : sel lisible dans le client, code non à usage unique.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // 31 caractères, sans O/I/L/0/1

export function normalizeCode(raw) {
  return String(raw ?? "").toUpperCase().replace(/[\s-]+/g, "");
}

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function checksum(body, salt) {
  let h = fnv1a(salt + body);
  let out = "";
  for (let i = 0; i < 4; i++) { out += ALPHABET[h % ALPHABET.length]; h = Math.floor(h / ALPHABET.length); }
  return out;
}

const format = (body12) => `FR-${body12.slice(0, 4)}-${body12.slice(4, 8)}-${body12.slice(8, 12)}`;

export function makeCode(rng, salt) {
  let body = "";
  for (let i = 0; i < 8; i++) body += ALPHABET[Math.floor(rng() * ALPHABET.length)];
  return format(body + checksum(body, salt));
}

export function isValidCode(raw, salt) {
  let n = normalizeCode(raw);
  if (n.startsWith("FR")) n = n.slice(2);
  if (n.length !== 12) return false;
  if ([...n].some((ch) => !ALPHABET.includes(ch))) return false;
  const body = n.slice(0, 8);
  return checksum(body, salt) === n.slice(8);
}
