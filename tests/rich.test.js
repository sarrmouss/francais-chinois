import test from "node:test";
import assert from "node:assert/strict";
import { richToHtml } from "../src/rich.js";

test("gras", () => assert.equal(richToHtml("**b**ōng"), "<strong>b</strong>ōng"));
test("échappement HTML", () => assert.equal(richToHtml("a<b **c**"), "a&lt;b <strong>c</strong>"));
test("texte sans balise", () => assert.equal(richToHtml("sā-lǖ"), "sā-lǖ"));
test("gras non fermé reste du texte", () => assert.equal(richToHtml("a **b"), "a **b"));
