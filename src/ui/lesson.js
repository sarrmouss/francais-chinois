import { t, pick } from "../i18n.js";
import { h, rich, clear } from "./dom.js";
import { playSafe, createRecorder } from "../audio.js";
import { buildSession, seededRng } from "../exercises.js";
import { review as srsReview } from "../srs.js";
import { runSession } from "./session.js";

const play = playSafe;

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
    const recBtn = h("button", { class: "btn small" }, t("record"));
    recBtn.addEventListener("click", async () => {
      try {
        if (!recorder) recorder = await createRecorder();
        if (!recording) { recorder.start(); recording = true; recBtn.textContent = t("stop"); note.textContent = t("repeat_after"); return; }
        recording = false; recBtn.textContent = t("record");
        const blob = await recorder.stop(); recorder = null;
        const mine = new Audio(URL.createObjectURL(blob));
        note.textContent = t("hear_yours_then_model");
        mine.addEventListener("ended", () => play(it.id, "normal"));
        mine.play().catch(() => play(it.id, "normal"));
      } catch (e) {
        recording = false; recorder = null; recBtn.textContent = t("record");
        note.textContent = e?.code === "denied" ? t("mic_denied") : t("mic_unsupported");
      }
    });
    root.append(
      h("div", { class: "bar" }, h("a", { href: "#/", class: "back" }, t("back")), h("div", { class: "bar-title" }, pick(lesson.titleZh, lesson.titleFr)), h("div", { class: "bar-count" }, `${i + 1} / ${lesson.items.length}`)),
      h("div", { class: "card study" },
        h("div", { class: "fr-big" }, it.fr), rich(it.pinyin, "div", "pinyin-big"), h("div", { class: "zh-big" }, it.zh),
        h("div", { class: "row play-row" }, h("button", { class: "btn big-play", "aria-label": t("play"), onclick: () => play(it.id, "normal") }, t("play_btn"))),
        h("div", { class: "row" },
          h("button", { class: "btn small", onclick: () => play(it.id, "slow") }, t("slow")), recBtn),
        note,
        h("div", { class: "row nav" },
          h("button", { class: "btn", disabled: i === 0, onclick: () => { i -= 1; learnCard(); } }, t("prev")),
          h("button", { class: "btn primary", onclick: () => { if (i + 1 < lesson.items.length) { i += 1; learnCard(); } else practice(); } }, i + 1 < lesson.items.length ? t("next") : t("start_practice")))));
    play(it.id, "normal");
  }

  function practice() {
    const exercises = buildSession(lesson.items, [], seededRng(Date.now() & 0x7fffffff));
    runSession({
      root, exercises, itemsById, title: pick(lesson.titleZh, lesson.titleFr),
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
          h("div", { class: "zh-big" }, t("lesson_done")),
          h("p", {}, wrong ? t("lesson_wrong", { n: wrong }) : t("lesson_perfect")),
          h("button", { class: "btn primary", onclick: () => ctx.go("#/") }, t("go_home"))));
      },
    });
  }

  learnCard();
}
