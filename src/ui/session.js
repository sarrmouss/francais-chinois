// Exécute une suite d'exercices et rapporte le résultat par item (réussi du premier coup ou non).
import { h, rich, clear } from "./dom.js";
import { playItem } from "../audio.js";

const play = (id, speed) => { try { playItem(id, speed).catch(() => {}); } catch { /* son indisponible */ } };

export function runSession({ root, exercises, itemsById, title, onDone }) {
  const results = {};
  let idx = 0;

  const header = (n) => h("div", { class: "bar" },
    h("div", { class: "bar-title" }, title),
    h("div", { class: "bar-count" }, `${n + 1} / ${exercises.length}`),
    h("div", { class: "progress" }, h("div", { class: "progress-fill", style: `width:${(n / exercises.length) * 100}%` })));

  function finish() { onDone(results); }
  function next() { idx += 1; idx >= exercises.length ? finish() : show(); }
  function nextBtn() { return h("button", { class: "btn primary", onclick: next }, idx + 1 >= exercises.length ? "完成" : "继续"); }
  function mark(id, ok) { if (ok === false) results[id] = false; else if (results[id] === undefined) results[id] = true; }

  function show() {
    const ex = exercises[idx];
    clear(root).append(header(idx));
    const body = h("div", { class: "card" });
    root.append(body);
    if (ex.type === "choice") choice(ex, body);
    else if (ex.type === "reorder") reorder(ex, body);
    else match(ex, body);
  }

  function choice(ex, body) {
    const item = itemsById.get(ex.itemId);
    const feedback = h("div", { class: "feedback" });
    if (ex.mode === "listen-zh") {
      body.append(h("div", { class: "prompt" }, "听一听，选择意思"),
        h("button", { class: "btn big-play", onclick: () => play(item.id, "normal") }, "▶ 播放"),
        h("button", { class: "btn small", onclick: () => play(item.id, "slow") }, "🐢 慢速"));
    } else {
      body.append(h("div", { class: "prompt" }, "选择对应的法语"), h("div", { class: "zh-big" }, item.zh));
    }
    const list = h("div", { class: "options" });
    ex.options.forEach((opt, i) => {
      const label = ex.mode === "listen-zh" ? h("span", {}, opt.zh) : h("span", {}, h("b", {}, opt.fr), h("br"), rich(opt.pinyin, "small"));
      const b = h("button", { class: "option" }, label);
      b.addEventListener("click", () => {
        if (i === ex.answerIndex) {
          mark(item.id, true);
          b.classList.add("correct");
          feedback.textContent = "正确！";
          list.querySelectorAll("button").forEach((x) => (x.disabled = true));
          play(item.id, "normal");
          body.append(nextBtn());
        } else {
          mark(item.id, false);
          b.classList.add("wrong"); b.disabled = true;
          feedback.textContent = "再试一次";
        }
      });
      list.append(b);
    });
    body.append(list, feedback);
    if (ex.mode === "listen-zh") play(item.id, "normal");
  }

  function reorder(ex, body) {
    const item = itemsById.get(ex.itemId);
    let picked = [];
    const feedback = h("div", { class: "feedback" });
    const answerEl = h("div", { class: "answer-row" });
    const poolEl = h("div", { class: "token-row" });
    const checkBtn = h("button", { class: "btn primary", onclick: check }, "检查");
    function draw() {
      clear(answerEl); clear(poolEl);
      picked.forEach((t, i) => answerEl.append(h("button", { class: "token", onclick: () => { picked.splice(i, 1); draw(); } }, t.word)));
      ex.tokens.forEach((w, i) => { if (!picked.some((p) => p.i === i)) poolEl.append(h("button", { class: "token", onclick: () => { picked.push({ word: w, i }); draw(); } }, w)); });
    }
    function check() {
      if (picked.map((p) => p.word).join(" ") === ex.answer.join(" ")) {
        mark(item.id, true); feedback.textContent = "正确！"; checkBtn.remove(); play(item.id, "normal"); body.append(nextBtn());
      } else { mark(item.id, false); feedback.textContent = "再试一次"; picked = []; draw(); }
    }
    body.append(h("div", { class: "prompt" }, "把单词排成正确的句子"), h("div", { class: "zh-big" }, item.zh),
      h("button", { class: "btn small", onclick: () => play(item.id, "normal") }, "▶ 播放"), answerEl, poolEl, checkBtn, feedback);
    draw();
  }

  function match(ex, body) {
    const feedback = h("div", { class: "feedback" });
    let sel = null, matched = 0;
    const L = h("div", { class: "col" }), R = h("div", { class: "col" });
    const bt = new Map();
    ex.left.forEach((it) => {
      const b = h("button", { class: "option" }, it.fr);
      b.addEventListener("click", () => { L.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel")); sel = it; b.classList.add("sel"); play(it.id, "normal"); });
      L.append(b); bt.set("l" + it.id, b);
    });
    ex.right.forEach((it) => {
      const b = h("button", { class: "option" }, it.zh);
      b.addEventListener("click", () => {
        if (!sel) return;
        if (sel.id === it.id) {
          mark(it.id, true);
          const lb = bt.get("l" + it.id); lb.classList.add("correct"); lb.disabled = true; b.classList.add("correct"); b.disabled = true;
          sel = null; matched += 1; feedback.textContent = "";
          if (matched === ex.left.length) body.append(nextBtn());
        } else { mark(sel.id, false); feedback.textContent = "不对，再试一次"; }
      });
      R.append(b);
    });
    body.append(h("div", { class: "prompt" }, "连线：法语 ↔ 中文"), h("div", { class: "cols" }, L, R), feedback);
  }

  if (!exercises.length) return finish();
  show();
}
