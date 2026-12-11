import { t } from "../i18n.js";
import { h, clear } from "./dom.js";
import { dueItems, review as srsReview } from "../srs.js";
import { buildSession, seededRng } from "../exercises.js";
import { runSession } from "./session.js";

export function render(root, ctx) {
  const all = ctx.content.lessons.flatMap((l) => l.items);
  const byId = new Map(all.map((i) => [i.id, i]));
  const dueIds = dueItems(ctx.progress.cards, Date.now()).filter((id) => byId.has(id)).slice(0, 10);
  if (!dueIds.length) {
    clear(root).append(h("div", { class: "card center" }, h("div", { class: "zh-big" }, t("nothing_to_review")),
      h("button", { class: "btn primary", onclick: () => ctx.go("#/") }, t("go_home"))));
    return;
  }
  const due = dueIds.map((id) => byId.get(id));
  const learned = Object.keys(ctx.progress.cards).map((id) => byId.get(id)).filter((x) => x && !dueIds.includes(x.id));
  const pool = [...due, ...learned.slice(0, 6)];
  const dueSet = new Set(dueIds);
  const exercises = buildSession(pool, dueIds, seededRng(Date.now() & 0x7fffffff)).filter((e) => e.itemId && dueSet.has(e.itemId));
  runSession({
    root, exercises, itemsById: byId, title: t("review_title"),
    onDone: (results) => {
      const now = Date.now();
      for (const id of dueIds) {
        const ok = results[id] !== false;
        ctx.progress.cards[id] = srsReview(ctx.progress.cards[id], ok ? "good" : "again", now);
      }
      ctx.save();
      clear(root).append(h("div", { class: "card center" }, h("div", { class: "zh-big" }, t("review_done")),
        h("button", { class: "btn primary", onclick: () => ctx.go("#/") }, t("go_home"))));
    },
  });
}
