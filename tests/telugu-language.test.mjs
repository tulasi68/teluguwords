import test from "node:test";
import assert from "node:assert/strict";
import language from "../src/telugu-language.js";

test("normalizes Telugu text with NFC and trims whitespace", () => {
  assert.equal(language.normalizeTeluguText("  తెలుగు  "), "తెలుగు");
});

test("recognizes Telugu script and letters", () => {
  assert.equal(language.containsTeluguScript("తెలుగు"), true);
  assert.equal(language.containsTeluguLetter("తెలుగు"), true);
  assert.equal(language.containsTeluguScript("ಕನ್ನಡ"), false);
});

test("rejects empty, non-Telugu, and Kannada-script input", () => {
  assert.deepEqual(language.validateTeluguText("  "), { valid: false, reason: "empty" });
  assert.deepEqual(language.validateTeluguText("English"), { valid: false, reason: "no_telugu_letters" });
  assert.deepEqual(language.validateTeluguText("తెలుగు ಕನ್ನಡ"), { valid: false, reason: "contains_kannada_script" });
});

test("rejects mixed Telugu with Tamil, Sinhala or Devanagari script", () => {
  assert.deepEqual(language.validateTeluguText("తేන්పు"), { valid: false, reason: "contains_non_telugu_script" });
  assert.deepEqual(language.validateTeluguText("తెలుగు தமிழ்"), { valid: false, reason: "contains_non_telugu_script" });
});

test("allows punctuation, digits, and spaces alongside Telugu", () => {
  assert.deepEqual(language.validateTeluguText("తెలుగు 123!"), { valid: true, reason: null });
});

test("tokenizes Telugu-script runs without inventing morphology", () => {
  assert.deepEqual(language.tokenizeTelugu("తెలుగు భాష 123 తెలుగు!"), ["తెలుగు", "భాష", "తెలుగు"]);
});

test("mixed-script allowance is explicit rather than the default", () => {
  assert.deepEqual(language.validateTeluguText("తెలుగు ಕನ್ನಡ", { allowMixedScript: true }), { valid: true, reason: null });
});
