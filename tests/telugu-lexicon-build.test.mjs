import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import vm from "node:vm";

test("Telugu lexicon validator works in a browser-like environment", () => {
  const language = readFileSync(new URL("../src/telugu-language.js", import.meta.url), "utf8");
  const lexicon = readFileSync(new URL("../src/telugu-lexicon.js", import.meta.url), "utf8");
  const languageContext = {};
  vm.runInNewContext(language, languageContext);
  const context = { TeluguLanguage: languageContext.TeluguLanguage };
  vm.runInNewContext(lexicon, context);
  const entry = {
    id: "neeru",
    lemma: "నీరు",
    gloss: "water",
    category: "everyday",
    etymology: { classification: "unknown" },
    sourceRefs: [],
    candidates: [{
      id: "neeru-candidate",
      form: "నీరు",
      kind: "attested_telugu",
      reviewStatus: "needs_review",
      nativeStatus: "uncertain",
      evidence: []
    }]
  };
  assert.equal(context.TeluguLexiconModel.validateTeluguEntry(entry).valid, true);
});

test("repository Telugu lexicon source passes its dedicated validator", () => {
  const output = execFileSync(process.execPath, ["scripts/validate-telugu-lexicon.mjs"], { encoding: "utf8" });
  const manifest = JSON.parse(readFileSync(new URL("../telugu-lexicon/manifest.json", import.meta.url), "utf8"));
  const entries = JSON.parse(readFileSync(new URL("../telugu-lexicon/entries.json", import.meta.url), "utf8"));
  const pending = JSON.parse(readFileSync(new URL("../telugu-lexicon/pending-review.json", import.meta.url), "utf8"));
  assert.match(output, new RegExp("validation passed: " + manifest.entryCount + " entries"));
  assert.equal(manifest.entryCount, 4660);
  assert.equal(entries.length, 4660);
  assert.equal(manifest.pendingCount, 0);
  assert.equal(pending.length, 0);
  assert.equal(manifest.sourceRowCount, 4662);
  assert.equal(manifest.skippedRows, 2);
  assert.equal(manifest.skippedCandidates, 1);
  assert.ok(entries.every(entry => entry.primaryCandidateReviewStatus === "needs_review"));
  assert.ok(entries.every(entry => entry.primaryCandidateNativeStatus === "uncertain"));
  assert.ok(entries.every(entry => entry.etymology.classification === "unknown"));
  assert.ok(entries.every(entry => entry.candidates.every(candidate =>
    candidate.reviewStatus === "needs_review" && candidate.nativeStatus === "uncertain"
  )));
});
