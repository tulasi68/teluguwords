"use strict";

/**
 * Telugu script and text utilities.
 *
 * These helpers intentionally do not infer Telugu morphology or generate
 * replacement words. Those require independently sourced linguistic rules.
 */

const TELUGU_SCRIPT_RE = /[\u0C00-\u0C7F]/u;
const TELUGU_LETTER_RE = /[\u0C05-\u0C39\u0C58-\u0C5A\u0C60-\u0C61]/u;
const TELUGU_TOKEN_RE = /[\u0C00-\u0C63\u0C70-\u0C7F]+/gu;
const FORBIDDEN_KANNADA_RE = /[\u0C80-\u0CFF]/u;
const OTHER_INDIC_SCRIPT_RE = /[\u0900-\u097F\u0B80-\u0BFF\u0D80-\u0DFF]/u;

function normalizeTeluguText(value) {
  return String(value ?? "")
    .normalize("NFC")
    .replace(/[\u200B-\u200D\uFEFF]/gu, "")
    .trim();
}

function containsTeluguScript(value) {
  return TELUGU_SCRIPT_RE.test(String(value ?? ""));
}

function containsTeluguLetter(value) {
  return TELUGU_LETTER_RE.test(String(value ?? ""));
}

function containsKannadaScript(value) {
  return FORBIDDEN_KANNADA_RE.test(String(value ?? ""));
}

/**
 * Accept Telugu text with ordinary whitespace, punctuation, and numbers.
 * Require at least one Telugu letter and reject Kannada-script characters.
 */
function validateTeluguText(value, { allowMixedScript = false } = {}) {
  const text = normalizeTeluguText(value);
  if (!text) return { valid: false, reason: "empty" };
  if (!containsTeluguLetter(text)) return { valid: false, reason: "no_telugu_letters" };
  if (!allowMixedScript && containsKannadaScript(text)) {
    return { valid: false, reason: "contains_kannada_script" };
  }
  if (!allowMixedScript && OTHER_INDIC_SCRIPT_RE.test(text)) {
    return { valid: false, reason: "contains_non_telugu_script" };
  }
  return { valid: true, reason: null };
}

/** Extract Telugu orthographic runs; this is not morphological analysis. */
function tokenizeTelugu(text) {
  return normalizeTeluguText(text).match(TELUGU_TOKEN_RE) || [];
}

const teluguLanguageApi = {
  normalizeTeluguText,
  containsTeluguScript,
  containsTeluguLetter,
  containsKannadaScript,
  validateTeluguText,
  tokenizeTelugu
};

if (typeof module !== "undefined" && module.exports) module.exports = teluguLanguageApi;
else if (typeof globalThis !== "undefined") globalThis.TeluguLanguage = teluguLanguageApi;
