// Générateur d'exercices (logique pure, sans DOM).
export function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeChoice(item, pool, rng, mode) {
  const others = shuffle(pool.filter((p) => p.id !== item.id), rng).slice(0, 3);
  const options = shuffle([item, ...others], rng);
  return { mode, itemId: item.id, options, answerIndex: options.findIndex((o) => o.id === item.id) };
}

export function makeReorder(item, rng) {
  const answer = item.fr.split(/\s+/).filter(Boolean);
  if (answer.length < 3) return null;
  let tokens = shuffle(answer, rng);
  for (let i = 0; i < 10 && tokens.join(" ") === answer.join(" "); i++) tokens = shuffle(answer, rng);
  if (tokens.join(" ") === answer.join(" ")) tokens = [...answer.slice(1), answer[0]];
  return { itemId: item.id, tokens, answer };
}

export function makeMatch(items, rng, size = 4) {
  const left = shuffle(items, rng).slice(0, size);
  return { left, right: shuffle(left, rng) };
}

export function buildSession(items, dueIds, rng) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const due = dueIds.map((id) => byId.get(id)).filter(Boolean);
  const rest = shuffle(items.filter((i) => !dueIds.includes(i.id)), rng);
  const ordered = [...due, ...rest].slice(0, 10);
  const out = [];
  ordered.forEach((it, k) => {
    const r = k % 3;
    if (r === 0) out.push({ type: "choice", ...makeChoice(it, items, rng, "listen-zh") });
    else if (r === 1) out.push({ type: "choice", ...makeChoice(it, items, rng, "zh-fr") });
    else {
      const re = makeReorder(it, rng);
      out.push(re ? { type: "reorder", ...re } : { type: "choice", ...makeChoice(it, items, rng, "listen-zh") });
    }
  });
  if (items.length >= 4 && out.length < 10) out.push({ type: "match", ...makeMatch(items, rng) });
  return out.slice(0, 10);
}
