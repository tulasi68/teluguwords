"use strict";

const TELUGU_WORD_RE = /[\u0C00-\u0C7F]+/gu;
const SOURCE_SPLIT_RE = /[\/,;|]+/u;

function createTeluguRewriter(entries = []) {
  const targets = new Set();
  const sourceTargets = new Map();

  for (const entry of entries) {
    if (!entry || typeof entry.lemma !== "string" || !entry.lemma.trim()) continue;
    const target = entry.lemma.normalize("NFC").trim();
    targets.add(target);

    const sourceText = String(entry.sourceWordAsSupplied || "").normalize("NFC");
    for (const part of sourceText.split(SOURCE_SPLIT_RE)) {
      const source = part.trim();
      if (!source || !/^[\u0C00-\u0C7F]+$/u.test(source)) continue;
      if (!sourceTargets.has(source)) sourceTargets.set(source, new Set());
      sourceTargets.get(source).add(target);
    }
  }

  const unambiguous = new Map();
  const ambiguous = new Map();
  for (const [source, options] of sourceTargets) {
    if (targets.has(source)) continue;
    if (options.size === 1) unambiguous.set(source, [...options][0]);
    else if (options.size > 1) ambiguous.set(source, [...options].sort());
  }

  function rewrite(text, overrides = {}) {
    const original = String(text ?? "");
    const counts = new Map();
    const unresolved = new Set();
    let replacements = 0;

    const rewritten = original.replace(TELUGU_WORD_RE, word => {
      const token = word.normalize("NFC");
      let replacement = unambiguous.get(token);
      if (!replacement && ambiguous.has(token)) {
        const selected = overrides[token];
        if (selected && ambiguous.get(token).includes(selected)) replacement = selected;
        else unresolved.add(token);
      }
      if (replacement) {
        replacements += 1;
        counts.set(token, (counts.get(token) || 0) + 1);
        return replacement;
      }
      return word;
    });

    return {
      text: rewritten,
      replacements,
      changes: [...counts].map(([source, count]) => ({
        source,
        target: unambiguous.get(source) || overrides[source],
        count
      })),
      ambiguous: [...unresolved].sort(),
      ambiguousOptions: [...unresolved].sort().map(source => ({
        source,
        options: ambiguous.get(source)
      }))
    };
  }

  return { rewrite };
}

const teluguRewriterApi = { createTeluguRewriter };
if (typeof module !== "undefined" && module.exports) module.exports = teluguRewriterApi;
else if (typeof globalThis !== "undefined") globalThis.TeluguRewriter = teluguRewriterApi;
