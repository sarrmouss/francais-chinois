import { t, pick } from "../i18n.js";
import { h, rich, clear } from "./dom.js";
import { playSafe } from "../audio.js";
import { seededRng } from "../exercises.js";
import { canOpenLesson } from "../app.js";

// Chapitre « Lire » : 4 sections pour un vrai débutant.
//   r01 lettres (pareil / différent du pinyin) · r02 tableau de syllabes · r03 20 mots · r04 textes réels.
const play = playSafe;

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function markDone(ctx, id) {
  ctx.progress.read = ctx.progress.read || {};
  if (!ctx.progress.read[id]) { ctx.progress.read[id] = true; ctx.save(); }
}

const header = (sec, right = "") => h("div", { class: "bar" },
  h("a", { href: "#/", class: "back" }, t("back")),
  h("div", { class: "bar-title" }, pick(sec.zh, sec.fr)),
  h("div", { class: "bar-count" }, right));

const bigPlay = (id) => h("button", { class: "btn big-play", "aria-label": t("play"), onclick: () => play(id, "normal") }, t("play_btn"));
const slowBtn = (id) => h("button", { class: "btn small", onclick: () => play(id, "slow") }, t("slow"));

// ── Mini-quiz commun : questions = [{ prompt, head?, audioId?, options: [{ label, ok }] }] ──────────
function runQuiz({ root, sec, questions, onDone, again }) {
  let i = 0, good = 0;
  function show() {
    const q = questions[i];
    let missed = false;
    const fb = h("div", { class: "feedback" });
    const list = h("div", { class: "options" });
    q.options.forEach((o) => {
      const b = h("button", { class: "option" }, o.label);
      b.addEventListener("click", () => {
        if (o.ok) {
          if (!missed) good += 1;
          b.classList.add("correct");
          fb.textContent = t("correct");
          list.querySelectorAll("button").forEach((x) => (x.disabled = true));
          if (q.audioId) play(q.audioId, "normal");
          body.append(h("button", { class: "btn primary", onclick: next }, i + 1 >= questions.length ? t("finish") : t("go")));
        } else { missed = true; b.classList.add("wrong"); b.disabled = true; fb.textContent = t("try_again"); }
      });
      list.append(b);
    });
    const body = h("div", { class: "card" }, h("div", { class: "prompt" }, q.prompt), q.head ?? null, list, fb);
    clear(root).append(
      h("div", { class: "bar" }, h("div", { class: "bar-title" }, pick(sec.zh, sec.fr)), h("div", { class: "bar-count" }, `${i + 1} / ${questions.length}`),
        h("div", { class: "progress" }, h("div", { class: "progress-fill", style: `width:${(i / questions.length) * 100}%` }))),
      body);
    if (q.autoplay && q.audioId) play(q.audioId, "normal");
  }
  function next() { i += 1; i >= questions.length ? finish() : show(); }
  function finish() {
    onDone(good, questions.length);
    clear(root).append(h("div", { class: "card center" },
      h("div", { class: "zh-big" }, t("quiz_done", { n: good, total: questions.length })),
      h("div", { class: "row" },
        h("button", { class: "btn", onclick: again }, t("quiz_again")),
        h("button", { class: "btn primary", onclick: () => { location.hash = "#/"; } }, t("go_home")))));
  }
  show();
}

// ── r01 : lettres ──────────────────────────────────────────────────────────────────────────────────
function lettersView(root, ctx, sec) {
  const { letters } = ctx.content.reading;
  let filter = "all", selected = null;
  const seen = new Set();
  const countEl = h("div", { class: "bar-count" });
  const detail = h("div", { class: "card detail" });
  const chips = h("div", { class: "chips" });
  const grid = h("div", { class: "tiles" });

  function paintDetail() {
    const l = selected;
    if (!l) { detail.replaceChildren(h("div", { class: "muted center" }, t("pick_letter"))); return; }
    detail.replaceChildren(
      h("div", { class: "d-top" },
        h("div", { class: "d-letter" }, l.letter.toUpperCase() + l.letter),
        h("div", { class: "d-badge " + (l.same ? "same" : "diff") }, l.same ? t("same_badge") : t("diff_badge"))),
      h("p", { class: "d-note" }, pick(l.noteZh, l.noteFr)),
      h("div", { class: "d-word" }, h("b", {}, l.fr), rich(l.pinyin, "span", "pinyin-big"), h("span", { class: "d-zh" }, l.zh)),
      h("div", { class: "row" },
        h("button", { class: "btn small", onclick: () => play(l.nameId, "normal") }, t("letter_name")),
        h("button", { class: "btn small primary", onclick: () => play(l.id, "normal") }, t("word_play")),
        h("button", { class: "btn small", onclick: () => play(l.id, "slow") }, t("slow_short"))));
  }
  function paintChips() {
    chips.replaceChildren(...[["all", "f_all"], ["diff", "f_diff"], ["same", "f_same"]].map(([k, key]) =>
      h("button", { class: "chip2" + (filter === k ? " on" : ""), onclick: () => { filter = k; paintChips(); paintGrid(); } }, t(key))));
  }
  function paintGrid() {
    grid.replaceChildren(...letters.filter((l) => filter === "all" || (filter === "same") === l.same).map((l) =>
      h("button", { class: "tile " + (l.same ? "same" : "diff") + (selected === l ? " sel" : "") + (seen.has(l.id) ? " seen" : ""), onclick: () => select(l) },
        h("b", {}, l.letter.toUpperCase() + l.letter))));
  }
  function select(l) {
    selected = l; seen.add(l.id);
    countEl.textContent = t("seen_n", { n: seen.size, total: letters.length });
    if (seen.size === letters.length) markDone(ctx, sec.id);
    paintDetail(); paintGrid(); play(l.id, "normal");
  }
  countEl.textContent = t("seen_n", { n: 0, total: letters.length });
  paintDetail(); paintChips(); paintGrid();
  clear(root).append(
    h("div", { class: "bar" }, h("a", { href: "#/", class: "back" }, t("back")), h("div", { class: "bar-title" }, pick(sec.zh, sec.fr)), countEl),
    h("p", { class: "intro" }, t("read_intro_letters")), detail, chips, grid);
}

// ── r02 : tableau de syllabes ──────────────────────────────────────────────────────────────────────
function gridView(root, ctx, sec) {
  const { consonants, vowels, cells, hints } = ctx.content.reading.grid;
  const byKey = new Map(cells.map((c) => [c.c + c.v, c]));
  let selected = null;
  const detail = h("div", { class: "card detail center" });
  const table = h("div", { class: "syl-grid", style: `--cols:${vowels.length}` });

  function paintDetail() {
    if (!selected) { detail.replaceChildren(h("div", { class: "muted" }, pick("点一个格子", "Touche une case"))); return; }
    detail.replaceChildren(
      h("div", { class: "fr-big" }, selected.fr), rich(selected.pinyin, "div", "pinyin-big"),
      h("div", { class: "row" }, h("button", { class: "btn small primary", onclick: () => play(selected.id, "normal") }, t("play_btn")), slowBtn(selected.id)));
  }
  function paintTable() {
    const els = [h("span", { class: "sg-h" })];
    vowels.forEach((v) => els.push(h("span", { class: "sg-h" }, v)));
    consonants.forEach((c) => {
      els.push(h("span", { class: "sg-h" }, c));
      vowels.forEach((v) => {
        const cell = byKey.get(c + v);
        els.push(h("button", { class: "sg-c" + (selected === cell ? " sel" : ""), onclick: () => { selected = cell; paintDetail(); paintTable(); play(cell.id, "normal"); } }, c + v));
      });
    });
    table.replaceChildren(...els);
  }
  function quiz() {
    const rng = seededRng(Date.now() & 0x7fffffff);
    const qs = shuffle(cells, rng).slice(0, 8).map((cell) => {
      const near = shuffle(cells.filter((x) => x !== cell && (x.c === cell.c || x.v === cell.v)), rng).slice(0, 3);
      const options = shuffle([cell, ...near], rng).map((o) => ({ ok: o === cell, label: h("span", {}, h("b", {}, o.fr), h("br"), rich(o.pinyin, "small")) }));
      return { prompt: t("q_listen_syl"), head: bigPlay(cell.id), audioId: cell.id, autoplay: true, options };
    });
    runQuiz({ root, sec, questions: qs, onDone: () => markDone(ctx, sec.id), again: quiz });
  }
  paintDetail(); paintTable();
  clear(root).append(header(sec), h("p", { class: "intro" }, t("read_intro_grid")), detail, table,
    h("ul", { class: "hints" }, ...hints.map((x) => h("li", {}, pick(x.zh, x.fr)))),
    h("button", { class: "btn primary block", onclick: quiz }, t("quiz_start")));
}

// ── r03 : 20 mots ──────────────────────────────────────────────────────────────────────────────────
function wordsView(root, ctx, sec) {
  const { words } = ctx.content.reading;
  let selected = null;
  const detail = h("div", { class: "card detail center" });
  const list = h("div", { class: "signs" });

  function paintDetail() {
    if (!selected) { detail.replaceChildren(h("div", { class: "muted" }, pick("点一个词", "Touche un mot"))); return; }
    const w = selected;
    const info = h("div", { class: "syl-info" }, " ");
    const syl = h("div", { class: "syls" }, ...w.syl.map((s, k) => h("button", { class: "sy k" + (k % 2), onclick: () => { info.replaceChildren(rich(w.py[k], "span", "pinyin-big")); } }, s)));
    detail.replaceChildren(h("div", { class: "sign big" }, w.fr), syl, info, rich(w.pinyin, "div", "pinyin-big"), h("div", { class: "zh-big" }, w.zh),
      h("div", { class: "row" }, h("button", { class: "btn small primary", onclick: () => play(w.id, "normal") }, t("play_btn")), slowBtn(w.id)));
  }
  function paintList() {
    list.replaceChildren(...words.map((w) => h("button", { class: "sign" + (selected === w ? " sel" : ""), onclick: () => { selected = w; paintDetail(); paintList(); play(w.id, "normal"); detail.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }, w.fr)));
  }
  function quiz() {
    const rng = seededRng(Date.now() & 0x7fffffff);
    const qs = shuffle(words, rng).slice(0, 10).map((w, k) => {
      const others = shuffle(words.filter((x) => x !== w), rng).slice(0, 3);
      if (k % 2 === 0) {
        const options = shuffle([w, ...others], rng).map((o) => ({ ok: o === w, label: h("span", { class: "sign-opt" }, o.fr) }));
        return { prompt: t("q_listen_word"), head: bigPlay(w.id), audioId: w.id, autoplay: true, options };
      }
      const options = shuffle([w, ...others], rng).map((o) => ({ ok: o === w, label: h("span", {}, o.zh) }));
      return { prompt: t("q_word_zh"), head: h("div", { class: "sign big" }, w.fr), audioId: w.id, options };
    });
    runQuiz({ root, sec, questions: qs, onDone: () => markDone(ctx, sec.id), again: quiz });
  }
  paintDetail(); paintList();
  clear(root).append(header(sec), h("p", { class: "intro" }, t("read_intro_words")), detail, list,
    h("button", { class: "btn primary block", onclick: quiz }, t("quiz_start")));
}

// ── r04 : textes du quotidien ──────────────────────────────────────────────────────────────────────
function textsView(root, ctx, sec) {
  const { texts } = ctx.content.reading;
  const played = new Set();
  const cards = texts.map((tx) => {
    const bubble = h("div", { class: "bubble" }, t("text_open"));
    const played1 = () => { played.add(tx.id); if (played.size === texts.length) markDone(ctx, sec.id); };
    const toks = tx.tokens.map((k) => h("button", { class: "tok", onclick: () => { bubble.replaceChildren(rich(k.p, "span", "pinyin-big"), h("span", { class: "d-zh" }, " " + k.zh)); } }, k.w));
    return h("div", { class: "card text-card" },
      h("div", { class: "toks" }, ...toks), bubble,
      h("div", { class: "muted tz" }, tx.zh),
      h("div", { class: "row" },
        h("button", { class: "btn small primary", onclick: () => { play(tx.id, "normal"); played1(); } }, t("play_btn")),
        h("button", { class: "btn small", onclick: () => { play(tx.id, "slow"); played1(); } }, t("slow"))));
  });
  clear(root).append(header(sec), h("p", { class: "intro" }, t("read_intro_texts")), ...cards);
}

export function render(root, ctx, route) {
  const secs = ctx.content.reading.sections;
  const sec = secs.find((s) => s.id === route.id);
  if (!sec) return ctx.go("#/");
  if (!canOpenLesson(sec, ctx.progress)) return ctx.go("#/unlock");
  ({ r01: lettersView, r02: gridView, r03: wordsView, r04: textsView })[sec.id](root, ctx, sec);
}
