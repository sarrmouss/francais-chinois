import { h, rich, clear } from "./dom.js";
import { playItem, createRecorder } from "../audio.js";
import { buildSession, seededRng } from "../exercises.js";
import { review as srsReview } from "../srs.js";
import { runSession } from "./session.js";

const play = (id, speed) => { try { playItem(id, speed).catch(() => {}); } catch { /* son indisponible */ } };

export function render(root, ctx, route) {
  const lesson = ctx.content.lessons.find((l) => l.id === route.id);
  const allItems = ctx.content.lessons.flatMap((l) => l.items);
  const itemsById = new Map(allItems.map((i) => [i.id, i]));
  let i = 0;

  function learnCard() {
    const it = lesson.items[i];
    clear(root);
    const note = h("div", { class: "feedback" });
    let recorder = null, recording = false;
    const recBtn = h("button", { class: "btn small" }, "🎤 录音对比");
    recBtn.addEventListener("click", async () => {
      try {
        if (!recorder) recorder = await createRecorder();
        if (!recording) { recorder.start(); recording = true; recBtn.textContent = "⏹ 停止"; note.textContent = "请跟读…"; return; }
        recording = false; recBtn.textContent = "🎤 录音对比";
        const blob = await recorder.stop(); recorder = null;
        const mine = new Audio(URL.createObjectURL(blob));
        note.textContent = "先听你的，再听标准发音";
        mine.addEventListener("ended", () => play(it.id, "normal"));
        mine.play().catch(() => play(it.id, "normal"));
      } catch (e) {
        recording = false; recorder = null; recBtn.textContent = "🎤 录音对比";
        note.textContent = e?.code === "denied" ? "无法使用麦克风。可以跳过这一步，继续学习。" : "此设备不支持录音。可以跳过这一步。";
      }
    });
    root.append(
      h("div", { class: "bar" }, h("a", { href: "#/", class: "back" }, "← 返回"), h("div", { class: "bar-title" }, lesson.titleZh), h("div", { class: "bar-count" }, `${i + 1} / ${lesson.items.length}`)),
      h("div", { class: "card study" },
        h("div", { class: "fr-big" }, it.fr), rich(it.pinyin, "div", "pinyin-big"), h("div", { class: "zh-big" }, it.zh),
        h("div", { class: "row" },
          h("button", { class: "btn big-play", onclick: () => play(it.id, "normal") }, "▶ 播放"),
          h("button", { class: "btn small", onclick: () => play(it.id, "slow") }, "🐢 慢速"), recBtn),
        note,
        h("div", { class: "row nav" },
          h("button", { class: "btn", disabled: i === 0, onclick: () => { i -= 1; learnCard(); } }, "上一个"),
          h("button", { class: "btn primary", onclick: () => { if (i + 1 < lesson.items.length) { i += 1; learnCard(); } else practice(); } }, i + 1 < lesson.items.length ? "下一个" : "开始练习"))));
    play(it.id, "normal");
  }

  function practice() {
    const exercises = buildSession(lesson.items, [], seededRng(Date.now() & 0x7fffffff));
    runSession({
      root, exercises, itemsById, title: lesson.titleZh,
      onDone: (results) => {
        const now = Date.now();
        for (const it of lesson.items) {
          const ok = results[it.id] !== false;
          ctx.progress.cards[it.id] = srsReview(ctx.progress.cards[it.id], ok ? "good" : "again", now);
        }
        ctx.progress.done[lesson.id] = true;
        ctx.save();
        const wrong = Object.values(results).filter((v) => v === false).length;
        clear(root).append(h("div", { class: "card center" },
          h("div", { class: "zh-big" }, "本课完成！🎉"),
          h("p", {}, wrong ? `有 ${wrong} 个词需要多复习，已加入复习。` : "全部一次答对！"),
          h("button", { class: "btn primary", onclick: () => ctx.go("#/") }, "回到首页")));
      },
    });
  }

  learnCard();
}
