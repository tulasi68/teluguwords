import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createTeluguRewriter } = require("../src/telugu-rewriter.js");

test("rewrites exact approved source words and preserves punctuation and spacing", () => {
  const rewriter = createTeluguRewriter([
    { lemma: "పాలు", sourceWordAsSupplied: "క్షీరం" },
    { lemma: "పాము", sourceWordAsSupplied: "సర్పం / నాగం" }
  ]);
  const result = rewriter.rewrite("క్షీరం తాగు! సర్పం, నాగం.");
  assert.equal(result.text, "పాలు తాగు! పాము, పాము.");
  assert.equal(result.replacements, 3);
  assert.deepEqual(result.changes, [
    { source: "క్షీరం", target: "పాలు", count: 1 },
    { source: "సర్పం", target: "పాము", count: 1 },
    { source: "నాగం", target: "పాము", count: 1 }
  ]);
});

test("leaves ambiguous source words unchanged and reports them", () => {
  const rewriter = createTeluguRewriter([
    { lemma: "కూడు", sourceWordAsSupplied: "భోజనం" },
    { lemma: "తిండి", sourceWordAsSupplied: "భోజనం" }
  ]);
  const result = rewriter.rewrite("భోజనం సిద్ధమైంది.");
  assert.equal(result.text, "భోజనం సిద్ధమైంది.");
  assert.equal(result.replacements, 0);
  assert.deepEqual(result.ambiguous, ["భోజనం"]);
});

test("does not rewrite words that are already dictionary target forms", () => {
  const rewriter = createTeluguRewriter([
    { lemma: "పాలు", sourceWordAsSupplied: "క్షీరం" },
    { lemma: "క్షీరం", sourceWordAsSupplied: "పదార్థం" }
  ]);
  assert.equal(rewriter.rewrite("పాలు మరియు క్షీరం").text, "పాలు మరియు క్షీరం");
});

test("does not rewrite unknown words or non-Telugu text", () => {
  const rewriter = createTeluguRewriter([
    { lemma: "నీరు", sourceWordAsSupplied: "జలం" }
  ]);
  assert.equal(rewriter.rewrite("Hello, తెలుగు మాట.").text, "Hello, తెలుగు మాట.");
});

test("applies a user-selected equivalent for an ambiguous word", () => {
  const rewriter = createTeluguRewriter([
    { lemma: "కూడు", sourceWordAsSupplied: "భోజనం" },
    { lemma: "తిండి", sourceWordAsSupplied: "భోజనం" }
  ]);
  const result = rewriter.rewrite("భోజనం సిద్ధమైంది.", { "భోజనం": "తిండి" });
  assert.equal(result.text, "తిండి సిద్ధమైంది.");
  assert.equal(result.replacements, 1);
  assert.deepEqual(result.ambiguous, []);
  assert.deepEqual(result.changes, [
    { source: "భోజనం", target: "తిండి", count: 1 }
  ]);
});

test("the live Telugu vocabulary rewrites the supplied example", async () => {
  const { readFileSync } = await import("node:fs");
  const entries = JSON.parse(readFileSync(new URL("../telugu-lexicon/entries.json", import.meta.url), "utf8"));
  const rewriter = createTeluguRewriter(entries);
  assert.equal(rewriter.rewrite("క్షీరం తాగండి.").text, "పాలు తాగండి.");
});
