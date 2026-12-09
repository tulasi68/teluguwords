/**
 * Import the authoritative root TeluguWords.csv into the Telugu-owned corpus.
 * Usage: node scripts/import-categorized-csv.mjs [path/to.csv]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const csvPath = path.resolve(process.argv[2] || path.join(root, "TeluguWords.csv"));
const dataDir = path.join(root, "telugu-lexicon");
const outEntries = path.join(dataDir, "entries.json");
const outManifest = path.join(dataDir, "manifest.json");

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += char;
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  if (field.length || row.length) { row.push(field.replace(/\r$/, "")); rows.push(row); }
  return rows;
}
function normalize(value) { return String(value || "").normalize("NFC").trim(); }
function isValidTelugu(value) {
  return /[\u0C05-\u0C39\u0C58-\u0C5A\u0C60-\u0C61]/u.test(value) &&
    !/[\u0C80-\u0CFF\u0900-\u097F\u0B80-\u0BFF\u0D80-\u0DFF]/u.test(value);
}
function cleanForms(value, stats) {
  const forms = [], seen = new Set();
  for (let form of String(value || "").split(/[,/|]/)) {
    form = normalize(form).replace(/^["']|["']$/g, "");
    if (!form || seen.has(form)) continue;
    if (isValidTelugu(form)) { forms.push(form); seen.add(form); }
    else if (/[\u0C00-\u0C7F]/u.test(form)) stats.skippedCandidates++;
  }
  return forms;
}

const rows = parseCsv(fs.readFileSync(csvPath, "utf8"));
const expected = ["Entry ID", "Telugu Word / Equivalent", "English Meaning", "Native Dravidian / Achcha Telugu Equivalent", "Category / Domain"];
const headers = (rows[0] || []).map((value, index) => normalize(index === 0 ? value.replace(/^\uFEFF/, "") : value));
if (JSON.stringify(headers) !== JSON.stringify(expected)) throw new Error("Unexpected CSV header.");
const column = Object.fromEntries(headers.map((header, index) => [header, index]));
const ids = new Set(), entries = [];
const stats = { skippedRows: 0, skippedCandidates: 0 };
for (const row of rows.slice(1).filter(item => item.some(value => normalize(value)))) {
  if (row.length !== headers.length) throw new Error("Malformed CSV row: " + row[column["Entry ID"]]);
  const id = normalize(row[column["Entry ID"]]);
  if (!/^\d+$/.test(id) || ids.has(id)) throw new Error("Missing or duplicate Entry ID: " + id);
  ids.add(id);
  const source = normalize(row[column["Telugu Word / Equivalent"]]);
  const gloss = normalize(row[column["English Meaning"]]) || "—";
  const forms = cleanForms(row[column["Native Dravidian / Achcha Telugu Equivalent"]], stats);
  const lemma = forms.length ? forms[0] : source.split("/")[0].trim();
  const alternatives = forms.slice(1);
  if (!isValidTelugu(lemma)) { stats.skippedRows++; continue; }
  entries.push({
    id: "entry-" + id,
    lemma,
    gloss,
    category: normalize(row[column["Category / Domain"]]) || "Uncategorized",
    etymology: { classification: "unknown", note: "Imported from TeluguWords.csv. No etymological claim is made; review required." },
    sourceRefs: [],
    candidates: alternatives.map((form, index) => ({
      id: "entry-" + id + "-alt-" + String(index + 1).padStart(2, "0"),
      form, kind: "unclassified", reviewStatus: "needs_review", nativeStatus: "uncertain",
      etymologyClassification: "unknown", evidence: []
    })),
    sourceWordAsSupplied: source,
    primaryCandidateReviewStatus: "needs_review",
    primaryCandidateNativeStatus: "uncertain",
    editorialNote: "Bulk CSV import of Achcha Telugu equivalents. Forms are user-supplied and require linguistic verification."
  });
}
const manifest = {
  schemaVersion: 1, language: "te", entryCount: entries.length,
  entriesFile: "entries.json", referencesFile: "references.json",
  pendingFile: "pending-review.json", pendingCount: 0,
  importBatch: "teluguwords-csv-" + new Date().toISOString().slice(0, 10),
  sourceFile: path.relative(root, csvPath).replace(/\\/g, "/"),
  sourceRowCount: rows.length - 1, ...stats
};
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(outEntries, JSON.stringify(entries, null, 2) + "\n", "utf8");
fs.writeFileSync(outManifest, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log("Imported " + entries.length + " Telugu entries from " + (rows.length - 1) + " source rows.");
console.log("Skipped " + stats.skippedRows + " invalid rows and " + stats.skippedCandidates + " invalid candidate forms.");
