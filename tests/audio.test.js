import test from "node:test";
import assert from "node:assert/strict";
import { audioUrl, pickRecorderMime } from "../src/audio.js";

test("audioUrl normal et lent", () => {
  assert.equal(audioUrl("l01-1", "normal"), "audio/l01-1.mp3?v=3");
  assert.equal(audioUrl("l01-1", "slow"), "audio/l01-1_slow.mp3?v=3");
});
test("pickRecorderMime : webm seul", () => {
  assert.equal(pickRecorderMime((m) => m.startsWith("audio/webm")), "audio/webm;codecs=opus");
});
test("pickRecorderMime : mp4 seul (iOS Safari)", () => {
  assert.equal(pickRecorderMime((m) => m === "audio/mp4"), "audio/mp4");
});
test("pickRecorderMime : aucun support", () => {
  assert.equal(pickRecorderMime(() => false), null);
});
