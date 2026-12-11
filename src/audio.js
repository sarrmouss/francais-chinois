// Lecture des sons et enregistrement de la voix de l'élève.
export function audioUrl(itemId, speed) {
  return speed === "slow" ? `audio/${itemId}_slow.mp3` : `audio/${itemId}.mp3`;
}

export function pickRecorderMime(isTypeSupported) {
  for (const m of ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg"]) {
    if (isTypeSupported(m)) return m;
  }
  return null;
}

let current = null;

// À appeler depuis un geste de l'utilisateur (iOS). La promesse peut rejeter : l'appelant l'ignore.
export function playItem(itemId, speed = "normal") {
  if (current) { current.pause(); current = null; }
  const a = new Audio(audioUrl(itemId, speed));
  current = a;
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
