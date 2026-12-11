# 法语入门 — Français pour débutants chinois

Appli web installable (PWA), hors-ligne, pour Chinois installés en Afrique pour le travail.

- Tests : `npm test`
- Servir en local : `python3 -m http.server 8080` puis ouvrir http://localhost:8080
- Après toute modification de fichier de l'appli : `npm run build` (régénère `precache.json`, sinon les téléphones ne se mettent pas à jour ; un test le vérifie)
- Audio : `node scripts/generate-audio.mjs` (n'écrase pas l'existant ; supprimer `audio/` pour tout régénérer).
  Moteur par défaut espeak-ng (voix robotique, provisoire). Meilleure voix : `TTS_CMD='<commande lisant le texte sur stdin et écrivant un WAV sur stdout>'`.
- Codes d'activation : changer `SALT` dans `src/config.js`, puis `node scripts/make-codes.mjs 100 <le même sel>`.
  Limite v1 : un code n'est pas à usage unique et le sel est lisible dans le code client.
- Publication : déposer le dossier tel quel sur un hébergement statique en HTTPS (le service worker l'exige, sauf sur localhost).
