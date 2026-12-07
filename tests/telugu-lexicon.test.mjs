import test from "node:test";
import assert from "node:assert/strict";
import lexicon from "../src/telugu-lexicon.js";

const validEntry = () => ({
  id: "neeru", lemma: "నీరు", gloss: "water", category: "everyday-life",
  etymology: { classification: "dravidian", note: "Pending independent source review." },
  sourceRefs: ["dictionary-1"],
  candidates: [{
    id: "neeru-attested", form: "నీరు", kind: "attested_telugu",
    reviewStatus: "needs_review", nativeStatus: "uncertain",
    evidence: [{ language: "te", form: "నీరు", relationship: "same_language_attested", status: "not_assessed", sourceRefs: [] }]
  }]
});

test("accepts a structurally valid Telugu entry without claiming it is verified", () => {
  assert.deepEqual(lexicon.validateTeluguEntry(validEntry()), { valid: true, errors: [] });
});
test("requires Telugu script for lemma and candidate forms", () => {
  const entry = validEntry(); entry.lemma = "water";
  assert.equal(lexicon.validateTeluguEntry(entry).valid, false);
});
test("does not allow unsupported evidence language codes", () => {
  const entry = validEntry(); entry.candidates[0].evidence[0].language = "xx";
  assert.ok(lexicon.validateTeluguEntry(entry).errors.some(x => x.includes("language is unsupported")));
});
test("verified evidence requires a source reference", () => {
  const entry = validEntry(); entry.candidates[0].evidence[0].status = "verified";
  assert.ok(lexicon.validateTeluguEntry(entry).errors.some(x => x.includes("verified evidence requires")));
});
test("does not approve Sanskrit-derived candidate as native", () => {
  const entry = validEntry(); Object.assign(entry.candidates[0], { reviewStatus: "verified", nativeStatus: "candidate", etymologyClassification: "sanskrit_tatsama" });
  assert.ok(lexicon.validateTeluguEntry(entry).errors.some(x => x.includes("cannot be approved as native")));
});
test("accepts a verified Dravidian-root coinage as a native candidate", () => {
  const entry = validEntry(); Object.assign(entry.candidates[0], { reviewStatus: "verified", nativeStatus: "candidate", etymologyClassification: "coinage" });
  assert.deepEqual(lexicon.validateTeluguEntry(entry), { valid: true, errors: [] });
});
test("allows comparative cognate evidence from another Dravidian language", () => {
  const entry = validEntry(); entry.candidates[0].evidence.push({ language: "kn", form: "ನೀರು", relationship: "dravidian_cognate", status: "provisional", sourceRefs: ["comparative-source"] });
  assert.deepEqual(lexicon.validateTeluguEntry(entry), { valid: true, errors: [] });
});
