import { h, clear } from "./dom.js";
import { isValidCode } from "../activation.js";
import { SALT } from "../config.js";

export function render(root, ctx) {
  const msg = h("div", { class: "feedback" });
  const input = h("input", { class: "code", type: "text", placeholder: "FR-XXXX-XXXX-XXXX", autocapitalize: "characters", autocomplete: "off", spellcheck: "false" });
  const submit = () => {
    if (isValidCode(input.value, SALT)) {
      ctx.progress.unlocked = true; ctx.save(); ctx.go("#/");
    } else msg.textContent = "激活码不正确，请检查后重新输入。";
  };
  clear(root).append(
    h("div", { class: "bar" }, h("a", { href: "#/", class: "back" }, "← 返回"), h("div", { class: "bar-title" }, "解锁全部课程")),
    h("div", { class: "card" },
      h("p", {}, "前两课免费。输入激活码即可解锁全部课程，并可离线学习。"),
      input, h("button", { class: "btn primary", onclick: submit }, "激活"), msg));
  input.addEventListener("keydown", (e) => e.key === "Enter" && submit());
}
