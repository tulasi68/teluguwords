import test from "node:test";
import assert from "node:assert/strict";
import storeModule from "../src/telugu-lexicon-store.js";
import model from "../src/telugu-lexicon.js";

function fakeFetch(files) {
  return async url => {
    const key = String(url).replace(/^.*\//, "");
    if (!(key in files)) return { ok: false, status: 404 };
    return { ok: true, json: async () => structuredClone(files[key]) };
  };
}
const emptyFiles = {
  "manifest.json": { schemaVersion: 1, language: "te", entryCount: 0, entriesFile: "entries.json", referencesFile: "references.json" },
  "entries.json": [],
  "references.json": []
};

test("loads an intentionally empty Telugu corpus without fallback requests", async () => {
  const store = storeModule.createTeluguLexiconStore({ fetch: fakeFetch(emptyFiles), model });
  const result = await store.load();
  assert.equal(result.language, "te");
  assert.equal(result.entryCount, 0);
  assert.deepEqual(await store.search(""), []);
  assert.equal(await store.getById("missing"), null);
});

test("rejects a manifest for another language", async () => {
  const files = structuredClone(emptyFiles);
  files["manifest.json"].language = "kn";
  const store = storeModule.createTeluguLexiconStore({ fetch: fakeFetch(files), model });
  await assert.rejects(store.load(), /manifest/);
});

test("rejects entry counts that do not match the manifest", async () => {
  const files = structuredClone(emptyFiles);
  files["manifest.json"].entryCount = 1;
  const store = storeModule.createTeluguLexiconStore({ fetch: fakeFetch(files), model });
  await assert.rejects(store.load(), /entry count/);
});

test("rejects missing data files instead of silently falling back to Kannada data", async () => {
  const store = storeModule.createTeluguLexiconStore({ fetch: fakeFetch({ "manifest.json": emptyFiles["manifest.json"] }), model });
  await assert.rejects(store.load(), /request failed/);
});

test("rejects an entry with an unregistered evidence source", async () => {
  const files = structuredClone(emptyFiles);
  files["manifest.json"].entryCount = 1;
  files["entries.json"] = [{
    id: "neeru", lemma: "నీరు", gloss: "water", category: "everyday",
    etymology: { classification: "unknown" }, sourceRefs: ["missing-source"], candidates: []
  }];
  const store = storeModule.createTeluguLexiconStore({ fetch: fakeFetch(files), model });
  await assert.rejects(store.load(), /Unknown Telugu lexicon reference/);
});
