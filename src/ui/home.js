import { h, clear } from "./dom.js";
import { canOpenLesson } from "../app.js";
import { dueItems } from "../srs.js";
import { downloadAudio } from "../offline.js";
import { audioUrl } from "../audio.js";
import { ALL_FREE } from "../config.js";

export function render(root, ctx) {
  const { content, progress } = ctx;
  const due = dueItems(progress.cards, Date.now()).length;
  const total = content.lessons.length, done = Object.keys(progress.done).length;
  const dlMsg = h("div", { class: "feedback" });
  const dl = h("button", { class: "btn block" }, "⬇ 下载课程音频，离线学习");
  dl.addEventListener("click", async () => {
    const urls = content.lessons.filter((l) => canOpenLesson(l, progress)).flatMap((l) => l.items)
      .flatMap((i) => [audioUrl(i.id, "normal"), audioUrl(i.id, "slow")]);
    dl.disabled = true;
    try {
      const r = await downloadAudio(urls, (d, t) => { dlMsg.textContent = `正在下载 ${d}/${t}`; });
      dlMsg.textContent = r.failed ? `已下载，${r.failed} 个文件失败，请连网后重试。` : "已下载，可以离线学习。";
    } catch { dlMsg.textContent = "此设备不支持离线下载。"; }
    dl.disabled = false;
  });
  fetch("precache.json", { cache: "no-store" }).then((r) => r.json()).then((j) => { const v = document.getElementById("ver"); if (v) v.textContent = "版本 " + j.version; }).catch(() => {});
  clear(root).append(...[
    h("header", { class: "hero" }, h("h1", {}, "法语入门"), h("p", {}, "在非洲工作和生活的第一个月"),
      h("div", { class: "progress" }, h("div", { class: "progress-fill", style: `width:${Math.round(100 * done / total)}%` })),
      h("div", { class: "bar-count" }, `已完成 ${done} / ${total} 课`)),
    due ? h("a", { class: "btn primary block", href: "#/review" }, `复习 · ${due} 个词需要复习`) : null,
    ...content.situations.map((s) => h("section", { class: "situation" },
      h("h2", {}, s.zh, h("small", {}, " " + s.fr)),
      ...content.lessons.filter((l) => l.situation === s.id).sort((a, b) => a.order - b.order).map((l) => {
        const open = canOpenLesson(l, progress);
        return h("a", { class: "lesson" + (open ? "" : " locked") + (progress.done[l.id] ? " done" : ""), href: open ? `#/lesson/${l.id}` : "#/unlock" },
          h("span", { class: "num" }, progress.done[l.id] ? "✓" : String(l.order)),
          h("span", { class: "name" }, h("b", {}, l.titleZh), h("small", {}, l.titleFr)),
          h("span", { class: "badge" }, open ? "" : "🔒"));
      }))),
    dl, dlMsg,
    h("footer", { class: "ver", id: "ver" }, "版本 …"),
    progress.unlocked || ALL_FREE ? null : h("a", { class: "btn block", href: "#/unlock" }, "🔑 输入激活码，解锁全部课程")].filter(Boolean));
}
