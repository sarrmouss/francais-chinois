import { t } from "./i18n.js";
// Lecture des sons et enregistrement de la voix de l'élève.
// ?v= : à incrémenter quand les MP3 changent (contourne les anciens caches du navigateur).
const AUDIO_V = 2;
export function audioUrl(itemId, speed) {
  return `audio/${itemId}${speed === "slow" ? "_slow" : ""}.mp3?v=${AUDIO_V}`;
}

export function pickRecorderMime(isTypeSupported) {
  for (const m of ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg"]) {
    if (isTypeSupported(m)) return m;
  }
  return null;
}

let current = null;

function toast(text, ms) {
  if (typeof document === "undefined") return;
  document.getElementById("audio-error")?.remove();
  const t = document.createElement("div");
  t.id = "audio-error"; t.className = "toast"; t.textContent = text;
  document.body.append(t); setTimeout(() => t.remove(), ms);
}

// À appeler depuis un geste de l'utilisateur (iOS). La promesse peut rejeter : l'appelant l'ignore.
export function playItem(itemId, speed = "normal") {
  if (current) { current.pause(); current = null; }
  const a = new Audio(audioUrl(itemId, speed));
  current = a;
  a.addEventListener("playing", () => toast(t("playing"), 1200));
  a.addEventListener("error", () => toast(t("play_error", { c: a.error?.code ?? "?" }), 5000));
  return a.play();
}

export async function createRecorder() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    throw { code: "unsupported" };
  }
  const mime = pickRecorderMime((m) => MediaRecorder.isTypeSupported(m));
  if (!mime) throw { code: "unsupported" };
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    throw { code: "denied" };
  }
  const rec = new MediaRecorder(stream, { mimeType: mime });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  return {
    mime,
    start() { chunks.length = 0; rec.start(); },
    stop() {
      return new Promise((resolve) => {
        rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); resolve(new Blob(chunks, { type: mime })); };
        rec.stop();
      });
    },
  };
}

// Lecture sûre : si le son ne peut pas être joué, affiche un message au lieu d'échouer en silence.
export function playSafe(itemId, speed = "normal") {
  const fail = () => toast(t("cannot_play"), 4000);
  try { playItem(itemId, speed).catch(fail); } catch { fail(); }
}
