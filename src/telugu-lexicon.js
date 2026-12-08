"use strict";
const languageUtil = typeof module !== "undefined" && module.exports
  ? require("./telugu-language.js")
  : (typeof globalThis !== "undefined" ? globalThis.TeluguLanguage : null);
const LANGUAGE_CODES = new Set(["te", "kn", "ta", "tcy", "ml", "proto-dravidian"]);
const ETYMOLOGY_CLASSES = new Set(["dravidian", "sanskrit_tatsama", "sanskrit_tadbhava", "perso_arabic", "english", "coinage", "unknown"]);
const EVIDENCE_RELATIONSHIPS = new Set(["same_language_attested", "dravidian_cognate", "semantic_equivalent", "loan", "reconstruction", "coinage", "uncertain"]);
const REVIEW_STATUSES = new Set(["needs_review", "in_review", "verified", "contested", "rejected"]);
const EVIDENCE_STATUSES = new Set(["not_assessed", "provisional", "verified", "contested", "rejected", "not_found"]);
const CANDIDATE_KINDS = new Set(["attested_telugu", "dravidian_cognate", "semantic_equivalent", "coinage", "reconstruction", "unclassified"]);
const NATIVE_STATUSES = new Set(["candidate", "not_native", "uncertain"]);
const isObject = value => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const isText = value => typeof value === "string" && value.normalize("NFC").trim().length > 0;
const isSlug = value => typeof value === "string" && /^[a-z0-9][a-z0-9-]*$/.test(value);

function validateEvidence(evidence, at = "evidence") {
  const errors = [];
  if (!isObject(evidence)) return [at + " must be an object"];
  if (!LANGUAGE_CODES.has(evidence.language)) errors.push(at + ".language is unsupported");
  if (!isText(evidence.form)) errors.push(at + ".form is required");
  if (!EVIDENCE_RELATIONSHIPS.has(evidence.relationship)) errors.push(at + ".relationship is invalid");
  if (!EVIDENCE_STATUSES.has(evidence.status)) errors.push(at + ".status is invalid");
  if (!Array.isArray(evidence.sourceRefs)) errors.push(at + ".sourceRefs must be an array");
  else if (evidence.status === "verified" && evidence.sourceRefs.length === 0) errors.push(at + " verified evidence requires at least one source reference");
  return errors;
}

/** Structural validation only; this does not establish a linguistic claim. */
function validateTeluguEntry(entry) {
  const errors = [];
  if (!isObject(entry)) return { valid: false, errors: ["entry must be an object"] };
  if (!isSlug(entry.id)) errors.push("id must be a stable lowercase slug");
  if (!isText(entry.lemma)) errors.push("lemma is required");
  else {
    const result = languageUtil.validateTeluguText(entry.lemma);
    if (!result.valid) errors.push("lemma is not valid Telugu text: " + result.reason);
  }
  if (!isText(entry.gloss)) errors.push("gloss is required");
  if (!isText(entry.category)) errors.push("category is required");
  if (!isObject(entry.etymology) || !ETYMOLOGY_CLASSES.has(entry.etymology.classification)) errors.push("etymology.classification is invalid");
  if (!Array.isArray(entry.candidates)) errors.push("candidates must be an array");
  else {
    const ids = new Set();
    entry.candidates.forEach((candidate, index) => {
      const at = "candidates[" + index + "]";
      if (!isObject(candidate)) { errors.push(at + " must be an object"); return; }
      if (!isSlug(candidate.id)) errors.push(at + ".id must be a stable lowercase slug");
      else if (ids.has(candidate.id)) errors.push(at + ".id is duplicated");
      else ids.add(candidate.id);
      if (!isText(candidate.form)) errors.push(at + ".form is required");
      else {
        const result = languageUtil.validateTeluguText(candidate.form);
        if (!result.valid) errors.push(at + ".form is not valid Telugu text: " + result.reason);
      }
      if (!CANDIDATE_KINDS.has(candidate.kind)) errors.push(at + ".kind is invalid");
      if (!REVIEW_STATUSES.has(candidate.reviewStatus)) errors.push(at + ".reviewStatus is invalid");
      if (!NATIVE_STATUSES.has(candidate.nativeStatus)) errors.push(at + ".nativeStatus is invalid");
      if (!Array.isArray(candidate.evidence)) errors.push(at + ".evidence must be an array");
      else candidate.evidence.forEach((evidence, evidenceIndex) => errors.push(...validateEvidence(evidence, at + ".evidence[" + evidenceIndex + "]")));
      if (candidate.nativeStatus === "candidate" && candidate.reviewStatus === "verified" &&
          !["dravidian", "coinage"].includes(candidate.etymologyClassification)) {
        errors.push(at + " cannot be approved as native without verified Dravidian etymology or Dravidian-root coinage");
      }
    });
  }
  if (entry.sourceRefs !== undefined && (!Array.isArray(entry.sourceRefs) || entry.sourceRefs.some(ref => !isText(ref)))) errors.push("sourceRefs must be an array of non-empty reference IDs");
  return { valid: errors.length === 0, errors };
}

const teluguLexiconModelApi = { LANGUAGE_CODES: [...LANGUAGE_CODES], ETYMOLOGY_CLASSES: [...ETYMOLOGY_CLASSES], validateEvidence, validateTeluguEntry };
if (typeof module !== "undefined" && module.exports) module.exports = teluguLexiconModelApi;
else if (typeof globalThis !== "undefined") globalThis.TeluguLexiconModel = teluguLexiconModelApi;
