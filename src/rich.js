// "**x**" => <strong>x</strong>, le reste est échappé.
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function richToHtml(text) {
  const parts = String(text).split("**");
  // nombre pair de morceaux = un ** non fermé : on le laisse en texte
  if (parts.length % 2 === 0) return esc(text);
  return parts.map((p, i) => (i % 2 ? `<strong>${esc(p)}</strong>` : esc(p))).join("");
}
