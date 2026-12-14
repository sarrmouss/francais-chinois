import { h, clear } from "./dom.js";
import { playSafe } from "../audio.js";

// Page de contrôle des sons (#/check) : écouter chaque son, marquer ✓ ou ✗.
// Les ✗ sont gardés dans localStorage (clé fcz.check) et listés en bas pour être envoyés.
const KEY = "fcz.check";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* stockage indisponible */ } };

export function checkItems(reading) {
  const abc = "abcdefghijklmnopqrstuvwxyz".split("");
  const names = [...Array(9)].map((_, i) => `p01-${i + 1}`).concat([...Array(9)].map((_, i) => `p02-${i + 1}`), [...Array(8)].map((_, i) => `p03-${i + 1}`));
  return [
    { title: "Alphabet — nom des lettres", rows: names.map((id, i) => ({ id, label: abc[i].toUpperCase() })) },
    { title: "Lettres — mot d'exemple", rows: reading.letters.map((l) => ({ id: l.id, label: `${l.letter.toUpperCase()} — ${l.fr}` })) },
    { title: "Tableau des syllabes", rows: reading.grid.cells.map((c) => ({ id: c.id, label: c.fr })) },
    { title: "20 mots", rows: reading.words.map((w) => ({ id: w.id, label: w.fr })) },
    { title: "Textes", rows: reading.texts.map((x) => ({ id: x.id, label: x.fr })) },
  ];
}

export function render(root, ctx) {
  const groups = checkItems(ctx.content.reading);
  const marks = load();
  const total = groups.reduce((n, g) => n + g.rows.length, 0);

  const summary = h("div", { class: "card" });
  function refresh() {
    const bad = Object.keys(marks).filter((k) => marks[k] === "ko");
    const ok = Object.values(marks).filter((v) => v === "ok").length;
    clear(summary).append(
      h("div", { class: "prompt" }, `✓ ${ok} · ✗ ${bad.length} · ${total - ok - bad.length} à écouter`),
      h("div", {}, bad.length ? "Mauvais : " + bad.join(", ") : "Aucun son marqué ✗."),
      h("button", { class: "btn small", onclick: async () => {
        try { await navigator.clipboard.writeText(bad.join(", ")); } catch { /* copie refusée */ }
      } }, "Copier la liste ✗"),
      h("button", { class: "btn small", onclick: () => { for (const k of Object.keys(marks)) delete marks[k]; save(marks); ctx.redraw(); } }, "Tout effacer"));
  }

  function row(r) {
    const el = h("div", { class: "chk-row" });
    const draw = () => {
      el.className = "chk-row " + (marks[r.id] || "");
      clear(el).append(
        h("span", { class: "chk-label" }, r.label),
        h("button", { class: "btn small", "aria-label": "Lire", onclick: () => playSafe(r.id, "normal") }, "▶"),
        h("button", { class: "btn small", "aria-label": "Lire lentement", onclick: () => playSafe(r.id, "slow") }, "🐢"),
        h("button", { class: "btn small chk-ok", "aria-label": "Bon", onclick: () => set("ok") }, "✓"),
        h("button", { class: "btn small chk-ko", "aria-label": "Mauvais", onclick: () => set("ko") }, "✗"));
    };
    const set = (v) => { if (marks[r.id] === v) delete marks[r.id]; else marks[r.id] = v; save(marks); draw(); refresh(); };
    draw();
    return el;
  }

  clear(root).append(
    h("div", { class: "bar" }, h("a", { href: "#/", class: "back" }, "←"), h("div", { class: "bar-title" }, "Contrôle des sons")),
    summary,
    ...groups.flatMap((g) => [h("h2", {}, `${g.title} (${g.rows.length})`), ...g.rows.map(row)]));
  refresh();
}
