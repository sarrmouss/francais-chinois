// Révision espacée simplifiée (inspirée de SM-2).
const DAY = 86400000;
const TEN_MIN = 600000;

export function review(card, grade, now) {
  const c = card ?? { due: now, interval: 0, ease: 2.0, reps: 0 };
  if (grade === "again") {
    return { due: now + TEN_MIN, interval: 0, ease: Math.max(1.3, +(c.ease - 0.2).toFixed(2)), reps: 0 };
  }
  const ease = grade === "easy" ? +(c.ease + 0.15).toFixed(2) : c.ease;
  const reps = c.reps + 1;
  let interval;
  if (reps === 1) interval = grade === "easy" ? 3 : 1;
  else if (reps === 2) interval = grade === "easy" ? 5 : 3;
  else interval = Math.round(c.interval * ease * (grade === "easy" ? 1.3 : 1));
  return { due: now + interval * DAY, interval, ease, reps };
}

export function dueItems(cards, now) {
  return Object.entries(cards)
    .filter(([, c]) => c.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}
