import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import vm from "node:vm";

test("Telugu lexicon validator works in a browser-like environment", () => {
  const language = readFileSync(new URL("../src/telugu-language.js", import.meta.url), "utf8");
  const lexicon = readFileSync(new URL("../src/telugu-lexicon.js", import.meta.url), "utf8");
  const context = {};
  vm.runInNewContext("(function () {\\n" + language + "\\n})();", context);
  vm.runInNewContext("(function () {\\n" + lexicon + "\\n})();", context);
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
  assert.match(output, /validation passed: 0 entries/);
});
