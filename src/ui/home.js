import { t, pick, getLang, setLang } from "../i18n.js";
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
  const dl = h("button", { class: "btn block" }, t("download"));
  dl.addEventListener("click", async () => {
    const urls = content.lessons.filter((l) => canOpenLesson(l, progress)).flatMap((l) => l.items)
      .flatMap((i) => [audioUrl(i.id, "normal"), audioUrl(i.id, "slow")]);
    dl.disabled = true;
    try {
      const r = await downloadAudio(urls, (d, tt) => { dlMsg.textContent = t("downloading", { d, t: tt }); });
      dlMsg.textContent = r.failed ? t("downloaded_fail", { n: r.failed }) : t("downloaded");
    } catch { dlMsg.textContent = t("download_unsupported"); }
    dl.disabled = false;
  });
  fetch("precache.json", { cache: "no-store" }).then((r) => r.json()).then((j) => { const v = document.getElementById("ver"); if (v) v.textContent = t("version", { v: j.version }); }).catch(() => {});
  // Prochaine leçon = première ouverte et non terminée.
  const ordered = [...content.lessons].sort((a, b) => a.order - b.order);
  const next = ordered.find((l) => !progress.done[l.id] && canOpenLesson(l, progress)) ?? ordered[0];
  const totalWords = content.lessons.reduce((n, l) => n + l.items.length, 0);
  const cards = Object.values(progress.cards);
  const learned = cards.length, mastered = cards.filter((c) => c.interval >= 3).length;
  const pct = Math.round(100 * done / total), R = 44, C = 2 * Math.PI * R;
  const stat = (n, label, cls = "") => h("div", { class: "stat glass " + cls }, h("b", {}, String(n)), h("span", {}, label));
  const dashboard = () => h("section", { class: "dash" },
    h("div", { class: "ring glass" },
      h("div", { class: "ring-svg", html: `<svg viewBox="0 0 100 100" width="116" height="116"><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(79,70,229,.15)" stroke-width="9"/><circle class="ring-fg" cx="50" cy="50" r="${R}" fill="none" stroke="url(#rg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="--to:${C * (1 - done / total)}" transform="rotate(-90 50 50)"/><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b7dff"/><stop offset="1" stop-color="#4f46e5"/></linearGradient></defs></svg><div class="ring-num">${pct}%</div>` }),
      h("div", { class: "ring-text" }, h("b", {}, t("progress")), h("span", {}, t("lessons_n", { n: done, total })))),
    stat(learned, t("words_learned", { total: totalWords })), stat(mastered, t("words_mastered")), stat(due, t("words_due"), due ? "hot" : ""));
  const svg = (d) => h("span", { class: "ico", html: `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">${d}</svg>` });
  const mascot = h("div", { class: "mascot", html: `<svg viewBox="0 0 220 200" width="230" height="210" aria-hidden="true">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9a6ff"/><stop offset="1" stop-color="#5b4df0"/></linearGradient></defs>
      <path d="M40 40a30 30 0 0 1 30-30h80a30 30 0 0 1 30 30v82a30 30 0 0 1-30 30h-52l-30 30v-30h0a30 30 0 0 1-28-30z" fill="url(#g)"/>
      <ellipse cx="86" cy="80" rx="9" ry="16" fill="#fff"/><ellipse cx="134" cy="80" rx="9" ry="16" fill="#fff"/>
      <path d="M96 116q14 12 28 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    </svg>` });
  // Chapitre « Lire » : 4 sections, juste après les sons.
  const readSection = () => h("section", { class: "situation" },
    h("h2", {}, pick("读法语", "Lire le français"), h("small", {}, " " + pick("Lire", "读法语"))),
    ...content.reading.sections.map((r, k) => {
      const open = canOpenLesson(r, progress), isDone = Boolean(progress.read?.[r.id]);
      return h("a", { class: "lesson" + (open ? "" : " locked") + (isDone ? " done" : ""), href: open ? `#/read/${r.id}` : "#/unlock" },
        h("span", { class: "num" }, isDone ? "✓" : String(k + 1)),
        h("span", { class: "name" }, h("b", {}, pick(r.zh, r.fr)), h("small", {}, pick(r.fr, r.zh))),
        h("span", { class: "badge" }, open ? "" : "🔒"));
    }));
  clear(root).append(...[
    h("div", { class: "topbar" },
      h("button", { class: "circle flag", "aria-label": t("switch_lang"), onclick: () => { setLang(getLang() === "zh" ? "fr" : "zh"); ctx.redraw(); } }, getLang() === "zh" ? "🇨🇳" : "🇫🇷"),
      h("span", { class: "chip" }, t("app_title"), h("em", { class: "chip-badge" }, String(done))),
      h("span", { class: "circle me" }, t("me"))),
    h("section", { class: "hero" }, mascot,
      h("div", { class: "dots" }, h("i", {}), h("i", { class: "on" })),
      h("div", { class: "kicker" }, done ? t("keep_learning") : t("start_learning")),
      h("h1", {}, pick(next.titleZh, next.titleFr)),
      h("div", { class: "sub" }, pick(next.titleFr, next.titleZh)),
      h("div", { class: "progress" }, h("div", { class: "progress-fill", style: `width:${Math.round(100 * done / total)}%` })),
      h("div", { class: "bar-count" }, t("done_of", { n: done, total })),
      h("div", { class: "pills" },
        h("a", { class: "pill primary", href: `#/lesson/${next.id}` }, t("go")),
        h("a", { class: "pill", href: "#/review" }, due ? t("review_n", { n: due }) : t("review")))),
    dashboard(),
    h("div", { id: "lessons" }),
    ...content.situations.flatMap((s) => [h("section", { class: "situation" },
      h("h2", {}, pick(s.zh, s.fr), h("small", {}, " " + pick(s.fr, s.zh))),
      ...content.lessons.filter((l) => l.situation === s.id).sort((a, b) => a.order - b.order).map((l) => {
        const open = canOpenLesson(l, progress);
        return h("a", { class: "lesson" + (open ? "" : " locked") + (progress.done[l.id] ? " done" : ""), href: open ? `#/lesson/${l.id}` : "#/unlock" },
          h("span", { class: "num" }, progress.done[l.id] ? "✓" : String(l.order)),
          h("span", { class: "name" }, h("b", {}, pick(l.titleZh, l.titleFr)), h("small", {}, pick(l.titleFr, l.titleZh))),
          h("span", { class: "badge" }, open ? "" : "🔒"));
      })), ...(s.id === "sons" ? [readSection()] : [])]),
    dl, dlMsg,
    h("a", { class: "btn small", href: "#/check" }, "🔊 Contrôle des sons"),
    h("footer", { class: "ver", id: "ver" }, t("version", { v: "…" })),
    progress.unlocked || ALL_FREE ? null : h("a", { class: "btn block", href: "#/unlock" }, t("unlock_link")),
    h("nav", { class: "tabbar" },
      h("a", { class: "tab on", href: "#/", "aria-label": t("tab_home") }, svg('<path d="M12 3 3 10.5V21h6v-6h6v6h6V10.5z"/>')),
      h("a", { class: "tab", href: "#/", onclick: (e) => { e.preventDefault(); document.querySelector(".situation")?.scrollIntoView({ behavior: "smooth" }); }, "aria-label": t("tab_lessons") }, svg('<path d="M12 3 1 9l11 6 9-4.9V17h2V9zM5 13.2v4L12 21l7-3.8v-4L12 17z"/>')),
      h("a", { class: "tab", href: "#/review", "aria-label": t("tab_review") }, svg('<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>'), due ? h("em", { class: "tab-badge" }, String(due)) : null))].filter(Boolean));
}
