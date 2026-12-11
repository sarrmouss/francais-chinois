// Analyse d'un en-tête HTTP Range (script classique : chargé par sw.js via importScripts, et par les tests).
// Safari/iOS exige des réponses 206 pour lire un audio : le service worker doit donc savoir découper un fichier.
(function (root) {
  root.parseRange = function parseRange(header, size) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(header ?? "").trim());
    if (!m || (m[1] === "" && m[2] === "")) return null;
    let start, end;
    if (m[1] === "") { start = Math.max(0, size - Number(m[2])); end = size - 1; }
    else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
    if (start >= size || end < start) return null;
    return { start, end };
  };
})(globalThis);
