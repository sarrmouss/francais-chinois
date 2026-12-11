import { h, clear } from "./dom.js";
import { canOpenLesson } from "../app.js";
import { dueItems } from "../srs.js";

export function render(root, ctx) {
  const { content, progress } = ctx;
  const due = dueItems(progress.cards, Date.now()).length;
  const total = content.lessons.length, done = Object.keys(progress.done).length;
  clear(root).append(...[
    h("header", { class: "hero" }, h("h1", {}, "法语入门"), h("p", {}, "在非洲工作和生活的第一个月 · 已完成 ", `${done}/${total}`)),
    due ? h("a", { class: "btn primary block", href: "#/review" }, `复习 · ${due} 个词需要复习`) : null,
    ...content.situations.map((s) => h("section", { class: "situation" },
      h("h2", {}, s.zh, h("small", {}, " " + s.fr)),
      ...content.lessons.filter((l) => l.situation === s.id).sort((a, b) => a.order - b.order).map((l) => {
        const open = canOpenLesson(l, progress);
        return h("a", { class: "lesson" + (open ? "" : " locked"), href: open ? `#/lesson/${l.id}` : "#/unlock" },
          h("span", {}, `${l.order}. ${l.titleZh}`), h("small", {}, l.titleFr),
          h("span", { class: "badge" }, progress.done[l.id] ? "✓" : open ? "" : "🔒"));
      }))),
    progress.unlocked ? null : h("a", { class: "btn block", href: "#/unlock" }, "🔑 输入激活码，解锁全部课程")].filter(Boolean));
}
