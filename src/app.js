import { t, setLang, getLang } from "./i18n.js";
import { ALL_FREE } from "./config.js";

// Point d'entrée : routage et démarrage. Les fonctions pures sont exportées pour les tests ;
// rien ne touche au DOM à l'import (start() est appelée depuis index.html).
export function parseRoute(hash) {
  const m = String(hash ?? "").replace(/^#\/?/, "").split("/");
  if (m[0] === "lesson" && m[1]) return { name: "lesson", id: m[1] };
  if (m[0] === "read") return { name: "read", id: m[1] || "r01" };
  if (m[0] === "check") return { name: "check" };
  if (m[0] === "review") return { name: "review" };
  if (m[0] === "unlock") return { name: "unlock" };
  return { name: "home" };
}

export function canOpenLesson(lesson, progress, allFree = ALL_FREE) {
  return Boolean(allFree || lesson.free || progress.unlocked);
}

export async function start() {
  const { loadProgress, saveProgress } = await import("./storage.js");
  const { render: home } = await import("./ui/home.js");
  const { render: lesson } = await import("./ui/lesson.js");
  const { render: review } = await import("./ui/review.js");
  const { render: unlock } = await import("./ui/unlock.js");
  const { render: read } = await import("./ui/read.js");
  const { render: check } = await import("./ui/check.js");
  const root = document.getElementById("app");
  let content;
  try {
    content = await (await fetch("content/lessons.json")).json();
    content.reading = await (await fetch("content/reading.json")).json();
  } catch {
    root.textContent = t("loading_error");
    return;
  }
  const progress = loadProgress();
  const screens = { home, lesson, review, unlock, read, check };
  const ctx = {
    content, progress,
    save: () => saveProgress(progress),
    go: (hash) => { location.hash = hash; },
  };
  const draw = () => {
    const route = parseRoute(location.hash);
    if (route.name === "lesson") {
      const l = content.lessons.find((x) => x.id === route.id);
      if (!l) return ctx.go("#/");
      if (!canOpenLesson(l, progress)) return ctx.go("#/unlock");
    }
    window.scrollTo(0, 0);
    screens[route.name](root, ctx, route);
  };
  ctx.redraw = draw;
  setLang(getLang()); // applique lang= sur <html>
  addEventListener("hashchange", draw);
  draw();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
