// Langue de l'interface : chinois (par défaut) ou français. Mémorisée dans localStorage.
export const DICT = {
  app_title: { zh: "法语入门", fr: "Français A1" },
  loading_error: { zh: "无法加载内容，请检查网络后重试。", fr: "Impossible de charger le contenu. Vérifie ta connexion et réessaie." },
  me: { zh: "我", fr: "Moi" },
  start_learning: { zh: "开始学习", fr: "Commencer" },
  keep_learning: { zh: "继续学习", fr: "Continuer" },
  go: { zh: "继续", fr: "Continuer" },
  review: { zh: "复习", fr: "Réviser" },
  review_n: { zh: "复习 · {n}", fr: "Réviser · {n}" },
  done_of: { zh: "已完成 {n} / {total} 课", fr: "{n} / {total} leçons terminées" },
  progress: { zh: "学习进度", fr: "Progression" },
  lessons_n: { zh: "{n} / {total} 课", fr: "{n} / {total} leçons" },
  words_learned: { zh: "已学单词 / {total}", fr: "Mots appris / {total}" },
  words_mastered: { zh: "已掌握", fr: "Maîtrisés" },
  words_due: { zh: "待复习", fr: "À réviser" },
  version: { zh: "版本 {v}", fr: "Version {v}" },
  download: { zh: "⬇ 下载课程音频，离线学习", fr: "⬇ Télécharger les sons pour apprendre hors ligne" },
  downloading: { zh: "正在下载 {d}/{t}", fr: "Téléchargement {d}/{t}" },
  downloaded_fail: { zh: "已下载，{n} 个文件失败，请连网后重试。", fr: "Terminé, {n} fichier(s) en échec. Connecte-toi et réessaie." },
  downloaded: { zh: "已下载，可以离线学习。", fr: "Téléchargé : tu peux apprendre hors ligne." },
  download_unsupported: { zh: "此设备不支持离线下载。", fr: "Cet appareil ne permet pas le mode hors ligne." },
  unlock_link: { zh: "🔑 输入激活码，解锁全部课程", fr: "🔑 Saisir un code pour tout débloquer" },
  tab_home: { zh: "首页", fr: "Accueil" },
  tab_lessons: { zh: "课程", fr: "Leçons" },
  tab_review: { zh: "复习", fr: "Réviser" },
  switch_lang: { zh: "切换语言", fr: "Changer de langue" },
  back: { zh: "← 返回", fr: "← Retour" },
  play: { zh: "播放", fr: "Écouter" },
  play_btn: { zh: "▶ 播放", fr: "▶ Écouter" },
  slow: { zh: "🐢 慢速", fr: "🐢 Lent" },
  record: { zh: "🎤 录音对比", fr: "🎤 M'enregistrer" },
  stop: { zh: "⏹ 停止", fr: "⏹ Arrêter" },
  repeat_after: { zh: "请跟读…", fr: "Répète…" },
  hear_yours_then_model: { zh: "先听你的，再听标准发音", fr: "Écoute-toi, puis la voix modèle" },
  mic_denied: { zh: "无法使用麦克风。可以跳过这一步，继续学习。", fr: "Micro inaccessible. Tu peux passer cette étape." },
  mic_unsupported: { zh: "此设备不支持录音。可以跳过这一步。", fr: "Enregistrement impossible sur cet appareil. Tu peux passer." },
  prev: { zh: "上一个", fr: "Précédent" },
  next: { zh: "下一个", fr: "Suivant" },
  start_practice: { zh: "开始练习", fr: "S'exercer" },
  lesson_done: { zh: "本课完成！🎉", fr: "Leçon terminée ! 🎉" },
  lesson_wrong: { zh: "有 {n} 个词需要多复习，已加入复习。", fr: "{n} mot(s) à revoir, ajouté(s) aux révisions." },
  lesson_perfect: { zh: "全部一次答对！", fr: "Tout juste du premier coup !" },
  go_home: { zh: "回到首页", fr: "Retour à l'accueil" },
  nothing_to_review: { zh: "现在没有需要复习的内容 👍", fr: "Rien à réviser pour l'instant 👍" },
  review_done: { zh: "复习完成！", fr: "Révision terminée !" },
  review_title: { zh: "复习", fr: "Révision" },
  unlock_title: { zh: "解锁全部课程", fr: "Tout débloquer" },
  unlock_text: { zh: "前两课免费。输入激活码即可解锁全部课程，并可离线学习。", fr: "Les deux premières leçons sont gratuites. Saisis un code pour débloquer toutes les leçons et apprendre hors ligne." },
  activate: { zh: "激活", fr: "Activer" },
  code_wrong: { zh: "激活码不正确，请检查后重新输入。", fr: "Code incorrect. Vérifie-le et réessaie." },
  finish: { zh: "完成", fr: "Terminer" },
  listen_choose: { zh: "听一听，选择意思", fr: "Écoute et choisis le sens" },
  choose_french: { zh: "选择对应的法语", fr: "Choisis le français correspondant" },
  correct: { zh: "正确！", fr: "Correct !" },
  try_again: { zh: "再试一次", fr: "Essaie encore" },
  wrong_try_again: { zh: "不对，再试一次", fr: "Raté, essaie encore" },
  order_words: { zh: "把单词排成正确的句子", fr: "Remets les mots dans l'ordre" },
  check: { zh: "检查", fr: "Vérifier" },
  match: { zh: "连线：法语 ↔ 中文", fr: "Associe : français ↔ chinois" },
  playing: { zh: "🔊 正在播放…", fr: "🔊 Lecture…" },
  play_error: { zh: "播放出错（代码 {c}）。请刷新页面后重试。", fr: "Erreur de lecture (code {c}). Recharge la page." },
  cannot_play: { zh: "无法播放声音。请检查音量是否打开、设备是否静音，然后重试。", fr: "Lecture impossible. Vérifie le volume et le mode silencieux, puis réessaie." },
  read_title: { zh: "读法语", fr: "Lire le français" },
  read_intro_letters: { zh: "你认识拼音，所以认识这些字母，但读音常常不一样。绿色 = 和拼音一样，橙色 = 不一样！点一个字母听一听。", fr: "Tu connais le pinyin, donc tu connais ces lettres, mais elles se lisent souvent autrement. Vert = comme en pinyin, orange = différent. Touche une lettre." },
  f_all: { zh: "全部", fr: "Toutes" }, f_diff: { zh: "不一样", fr: "Différentes" }, f_same: { zh: "一样", fr: "Pareilles" },
  same_badge: { zh: "✓ 和拼音一样", fr: "✓ Comme le pinyin" }, diff_badge: { zh: "⚠ 和拼音不一样", fr: "⚠ Différent du pinyin" },
  pick_letter: { zh: "点一个字母", fr: "Touche une lettre" },
  letter_name: { zh: "🔊 字母名", fr: "🔊 Nom de la lettre" }, word_play: { zh: "🔊 例词", fr: "🔊 Le mot" },
  seen_n: { zh: "已看 {n} / {total}", fr: "Vu {n} / {total}" },
  read_intro_grid: { zh: "和拼音表一样：辅音 + 元音。点格子听音。", fr: "Comme ton tableau de pinyin : consonne + voyelle. Touche une case pour écouter." },
  read_intro_words: { zh: "像认汉字一样，整个词一眼记住。点一个词看拼读。", fr: "Comme un caractère : retiens le mot d'un coup d'œil. Touche un mot pour le décomposer." },
  read_intro_texts: { zh: "招牌、价格、短信：点单词看拼音和意思，点喇叭听整句。", fr: "Panneaux, prix, messages : touche un mot pour voir pinyin et sens, le haut-parleur lit la phrase." },
  quiz_start: { zh: "开始测验", fr: "Faire le quiz" },
  q_listen_syl: { zh: "听音，选出你听到的音节", fr: "Écoute et choisis la syllabe" },
  q_listen_word: { zh: "听音，选出写的词", fr: "Écoute et choisis le mot écrit" },
  q_word_zh: { zh: "这个词是什么意思？", fr: "Que veut dire ce mot ?" },
  quiz_done: { zh: "测验完成：{n} / {total}", fr: "Quiz terminé : {n} / {total}" },
  quiz_again: { zh: "再来一次", fr: "Recommencer" },
  text_open: { zh: "点单词", fr: "Touche un mot" },
  slow_short: { zh: "🐢", fr: "🐢" },
};

let lang = "zh";
try { const s = globalThis.localStorage?.getItem("fcz.lang"); if (s === "zh" || s === "fr") lang = s; } catch { /* stockage indisponible */ }

export const getLang = () => lang;
export function setLang(l) {
  lang = l === "fr" ? "fr" : "zh";
  try { globalThis.localStorage?.setItem("fcz.lang", lang); } catch { /* ignoré */ }
  if (typeof document !== "undefined") document.documentElement.lang = lang === "fr" ? "fr" : "zh-Hans";
}
export function t(key, vars = {}) {
  const e = DICT[key];
  if (!e) return key;
  return e[lang].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
// Titre bilingue d'une leçon ou d'une situation : français si l'interface est en français.
export const pick = (zh, fr) => (lang === "fr" ? fr : zh);
