import { t } from "../i18n.js";
import { h, clear } from "./dom.js";
import { isValidCode } from "../activation.js";
import { SALT } from "../config.js";

export function render(root, ctx) {
  const msg = h("div", { class: "feedback" });
  const input = h("input", { class: "code", type: "text", placeholder: "FR-XXXX-XXXX-XXXX", autocapitalize: "characters", autocomplete: "off", spellcheck: "false" });
  const submit = () => {
    if (isValidCode(input.value, SALT)) {
      ctx.progress.unlocked = true; ctx.save(); ctx.go("#/");
    } else msg.textContent = t("code_wrong");
  };
  clear(root).append(
    h("div", { class: "bar" }, h("a", { href: "#/", class: "back" }, t("back")), h("div", { class: "bar-title" }, t("unlock_title"))),
    h("div", { class: "card" },
      h("p", {}, t("unlock_text")),
      input, h("button", { class: "btn primary", onclick: submit }, t("activate")), msg));
  input.addEventListener("keydown", (e) => e.key === "Enter" && submit());
}
