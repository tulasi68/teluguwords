import fs from "node:fs";
import path from "node:path";
import model from "../src/telugu-lexicon.js";

const root = process.cwd();
const dataDir = path.join(root, "telugu-lexicon");
const readJson = name => JSON.parse(fs.readFileSync(path.join(dataDir, name), "utf8"));
const errors = [];
const fail = message => errors.push(message);

try {
  const manifest = readJson("manifest.json");
  if (!manifest || manifest.schemaVersion !== 1 || manifest.language !== "te") {
    fail("manifest must declare schemaVersion 1 and language 'te'");
  }
  if (manifest.entriesFile !== "entries.json" || manifest.referencesFile !== "references.json") {
    fail("manifest must point only to the Telugu-owned entries.json and references.json files");
  }
  if (!Number.isInteger(manifest.entryCount) || manifest.entryCount < 0) {
    fail("manifest.entryCount must be a non-negative integer");
  }

  const entries = readJson(manifest.entriesFile || "entries.json");
  const references = readJson(manifest.referencesFile || "references.json");
  if (!Array.isArray(entries)) fail("entries.json must contain an array");
  if (!Array.isArray(references)) fail("references.json must contain an array");

  if (Array.isArray(entries) && Number.isInteger(manifest.entryCount) && entries.length !== manifest.entryCount) {
    fail(`manifest entryCount is ${manifest.entryCount}, but entries.json contains ${entries.length}`);
  }

  const referenceIds = new Set();
  if (Array.isArray(references)) {
    for (const [index, reference] of references.entries()) {
      if (!reference || !/^[a-z0-9][a-z0-9-]*$/.test(reference.id || "") || !String(reference.title || "").trim()) {
        fail(`references[${index}] requires a stable ID and title`);
        continue;
      }
      if (referenceIds.has(reference.id)) fail(`duplicate reference ID: ${reference.id}`);
      referenceIds.add(reference.id);
    }
  }

  const entryIds = new Set();
  if (Array.isArray(entries)) {
    for (const [index, entry] of entries.entries()) {
      const validation = model.validateTeluguEntry(entry);
      if (!validation.valid) {
        for (const error of validation.errors) fail(`entries[${index}] (${entry?.id || "unknown"}): ${error}`);
        continue;
      }
      if (entryIds.has(entry.id)) fail(`duplicate entry ID: ${entry.id}`);
      entryIds.add(entry.id);

      const usedRefs = [
        ...(entry.sourceRefs || []),
        ...entry.candidates.flatMap(candidate => candidate.evidence.flatMap(item => item.sourceRefs || []))
      ];
      for (const refId of usedRefs) {
        if (!referenceIds.has(refId)) fail(`entry ${entry.id} refers to unknown source ${refId}`);
      }
    }
  }
} catch (error) {
  fail(error?.message || String(error));
}

if (errors.length) {
  console.error("Telugu lexicon validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exitCode = 1;
} else {
  const manifest = readJson("manifest.json");
  console.log(`Telugu lexicon validation passed: ${manifest.entryCount} entries (empty corpus is valid).`);
}
