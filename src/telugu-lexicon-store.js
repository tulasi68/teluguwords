"use strict";

function createTeluguLexiconStore(options = {}) {
  const baseUrl = String(options.baseUrl || "./telugu-lexicon/").replace(/\/?$/, "/");
  const fetcher = options.fetch || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
  const model = options.model || (typeof globalThis !== "undefined" ? globalThis.TeluguLexiconModel : null);
  let loadPromise = null;
  let entries = [];
  let references = [];
  let pendingCount = 0;
  let byId = new Map();

  if (!fetcher) throw new Error("A fetch implementation is required.");
  if (!model || typeof model.validateTeluguEntry !== "function") {
    throw new Error("Load the Telugu language and lexicon modules before the store.");
  }

  async function getJson(file) {
    const response = await fetcher(baseUrl + file, { cache: "no-cache" });
    if (!response || !response.ok) {
      const status = response && response.status ? " (" + response.status + ")" : "";
      throw new Error("Telugu lexicon request failed" + status + ": " + file);
    }
    return response.json();
  }

  async function load() {
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const manifest = await getJson("manifest.json");
      if (!manifest || manifest.schemaVersion !== 1 || manifest.language !== "te" ||
          manifest.entriesFile !== "entries.json" || manifest.referencesFile !== "references.json" ||
          !Number.isInteger(manifest.entryCount) || manifest.entryCount < 0 ||
          (manifest.pendingFile && (!Number.isInteger(manifest.pendingCount) || manifest.pendingCount < 0))) {
        throw new Error("Unsupported or incomplete Telugu lexicon manifest.");
      }
      const [entryData, referenceData, pendingData, featuredData] = await Promise.all([
        getJson(manifest.entriesFile),
        getJson(manifest.referencesFile),
        manifest.pendingFile ? getJson(manifest.pendingFile) : Promise.resolve([]),
        manifest.featuredEntriesFile ? getJson(manifest.featuredEntriesFile) : Promise.resolve([])
      ]);
      if (!Array.isArray(entryData) || entryData.length !== manifest.entryCount) {
        throw new Error("Telugu lexicon entry count does not match its manifest.");
      }
      if (!Array.isArray(referenceData)) throw new Error("Telugu reference registry must be an array.");
      if (!Array.isArray(featuredData) ||
          (Number.isInteger(manifest.featuredEntryCount) && featuredData.length !== manifest.featuredEntryCount)) {
        throw new Error("Featured Telugu entry count does not match its manifest.");
      }
      if (!Array.isArray(pendingData) || pendingData.length !== (manifest.pendingCount || 0)) {
        throw new Error("Telugu pending-review count does not match its manifest.");
      }

      const referenceIds = new Set();
      for (const reference of referenceData) {
        if (!reference || typeof reference.id !== "string" || !reference.id.trim() ||
            typeof reference.title !== "string" || !reference.title.trim() ||
            referenceIds.has(reference.id)) {
          throw new Error("Telugu reference registry contains an invalid or duplicate reference.");
        }
        referenceIds.add(reference.id);
      }

      const nextById = new Map();
      for (const entry of [...featuredData, ...entryData]) {
        const validation = model.validateTeluguEntry(entry);
        if (!validation.valid) throw new Error("Invalid Telugu lexicon entry " + (entry && entry.id || "(unknown)") + ": " + validation.errors.join("; "));
        if (nextById.has(entry.id)) throw new Error("Duplicate Telugu lexicon entry ID: " + entry.id);
        const usedRefs = [
          ...(entry.sourceRefs || []),
          ...entry.candidates.flatMap(candidate => candidate.evidence.flatMap(item => item.sourceRefs || []))
        ];
        for (const refId of usedRefs) {
          if (!referenceIds.has(refId)) throw new Error("Unknown Telugu lexicon reference: " + refId);
        }
        nextById.set(entry.id, Object.freeze({ ...entry }));
      }
      entries = [...nextById.values()];
      references = referenceData.map(reference => Object.freeze({ ...reference }));
      pendingCount = pendingData.length;
      byId = nextById;
      return getSnapshot();
    })().catch(error => {
      loadPromise = null;
      throw error;
    });
    return loadPromise;
  }

  function getSnapshot() {
    return Object.freeze({
      language: "te",
      entryCount: entries.length,
      pendingCount,
      entries: [...entries],
      references: [...references]
    });
  }

  async function search(query = "") {
    await load();
    const needle = String(query ?? "").normalize("NFC").trim().toLocaleLowerCase();
    if (!needle) return [...entries];
    return entries.filter(entry =>
      [entry.lemma, entry.gloss, entry.category, entry.sourceWordAsSupplied, entry.transliteration, ...(entry.candidates || []).map(candidate => candidate.form)].some(value =>
        String(value || "").normalize("NFC").toLocaleLowerCase().includes(needle)
      )
    );
  }

  async function getById(id) {
    await load();
    return byId.get(String(id)) || null;
  }

  async function getReferences() {
    await load();
    return [...references];
  }

  return { load, search, getById, getReferences, getSnapshot };
}

const teluguLexiconStoreApi = { createTeluguLexiconStore };
if (typeof module !== "undefined" && module.exports) module.exports = teluguLexiconStoreApi;
else if (typeof globalThis !== "undefined") globalThis.TeluguLexiconStore = teluguLexiconStoreApi;
