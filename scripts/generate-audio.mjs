// Génère audio/<id>.mp3 et audio/<id>_slow.mp3 pour chaque item de content/lessons.json.
// Usage : node scripts/generate-audio.mjs [--only <lessonId>]
// Voix actuelle : edge-tts fr-FR-DeniseNeural (féminine), générée sur le PC via un script dédié ; espeak-ng reste le repli hors ligne.
// Pour une meilleure voix : définir TTS_CMD, une commande shell qui lit le texte sur stdin
// et écrit un WAV sur stdout ; la variable SPEED vaut "normal" ou "slow".
//   ex. TTS_CMD='piper --model fr_FR-siwis-medium.onnx --output_file -'
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";

const root = new URL("../", import.meta.url).pathname;
const content = JSON.parse(readFileSync(root + "content/lessons.json", "utf8"));
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
mkdirSync(root + "audio", { recursive: true });

// Texte prononçable : retire les marques d'écriture ("(e)", "…", " / ").
const speakable = (fr) => fr.replace(/\(e\)/gi, "").replace(/…/g, "").replace(/\s*\/\s*/g, ", ").replace(/\s+/g, " ").trim();
const rate = { normal: 150, slow: 100 };

let made = 0;
for (const lesson of content.lessons) {
  if (only && lesson.id !== only) continue;
  for (const item of lesson.items) {
    for (const speed of ["normal", "slow"]) {
      const out = `${root}audio/${item.id}${speed === "slow" ? "_slow" : ""}.mp3`;
      if (existsSync(out)) continue;
      const text = speakable(item.say ?? item.fr);
      const tts = process.env.TTS_CMD ?? `espeak-ng -v fr -s ${rate[speed]} -p 45 --stdout`;
      execSync(`${tts} | ffmpeg -loglevel error -y -i - -af "loudnorm=I=-14:TP=-1:LRA=7" -ac 1 -ar 24000 -b:a 56k "${out}"`, {
        input: text, env: { ...process.env, SPEED: speed }, stdio: ["pipe", "inherit", "inherit"],
      });
      made++;
    }
  }
}
console.log(`${made} fichiers générés`);
