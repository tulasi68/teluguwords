/**
 * Convert TeluguWords_categorized.csv into telugu-lexicon/entries.json
 * Usage: node scripts/import-categorized-csv.mjs [path/to/csv]
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const csvPath = process.argv[2] || path.join(root, 'telugu-lexicon/imports/TeluguWords_categorized.csv');
const outEntries = path.join(root, 'telugu-lexicon/entries.json');
const outManifest = path.join(root, 'telugu-lexicon/manifest.json');

function nfc(s) { return String(s || '').normalize('NFC').trim(); }

function cleanForms(s) {
  if (!s) return [];
  const parts = s.split(/[,/|]/);
  const out = [];
  const seen = new Set();
  for (let p of parts) {
    p = nfc(p).replace(/^["']|["']$/g, '');
    if (!p || seen.has(p)) continue;
    if (/[\u0C00-\u0C7F]/.test(p)) {
      out.push(p);
      seen.add(p);
    }
  }
  return out;
}

function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const row = {};
    let field = '';
    let inQuote = false;
    let col = 0;
    const line = lines[i];
    for (let j = 0; j < line.length; j++) {
      const c = line[j];
      if (c === '"') { inQuote = !inQuote; continue; }
      if (c === ',' && !inQuote) {
        row[headers[col]] = field;
        field = '';
        col++;
        continue;
      }
      field += c;
    }
    row[headers[col]] = field;
    rows.push(row);
  }
  return rows;
}

const text = fs.readFileSync(csvPath, 'utf8');
const rows = parseCsv(text);
const entries = [];
let skipped = 0;
for (const r of rows) {
  const eid = (r['Entry ID'] || '').trim();
  const source = nfc(r['Telugu Word / Equivalent']);
  const gloss = nfc(r['English Meaning']) || '—';
  const natives = cleanForms(r['Native Dravidian / Achcha Telugu Equivalent']);
  const category = nfc(r['Category / Domain']) || 'Uncategorized';
  let lemma, alts;
  if (natives.length) {
    lemma = natives[0];
    alts = natives.slice(1);
  } else if (/[\u0C00-\u0C7F]/.test(source)) {
    lemma = source.split('/')[0].trim();
    alts = [];
  } else {
    skipped++;
    continue;
  }
  const candidates = alts.map((form, i) => ({
    id: `entry-${eid}-alt-${String(i + 1).padStart(2, '0')}`,
    form,
    kind: 'unclassified',
    reviewStatus: 'needs_review',
    nativeStatus: 'uncertain',
    etymologyClassification: 'unknown',
    evidence: []
  }));
  entries.push({
    id: `entry-${eid}`,
    lemma,
    gloss,
    category,
    etymology: {
      classification: 'unknown',
      note: 'Imported from TeluguWords_categorized.csv. No etymological claim is made; review required.'
    },
    sourceRefs: [],
    candidates,
    sourceWordAsSupplied: source,
    primaryCandidateReviewStatus: 'needs_review',
    primaryCandidateNativeStatus: 'uncertain',
    editorialNote: 'Bulk CSV import of Achcha Telugu equivalents. Forms are user-supplied and require linguistic verification.'
  });
}

fs.writeFileSync(outEntries, JSON.stringify(entries, null, 2), 'utf8');
const manifest = {
  schemaVersion: 1,
  language: 'te',
  entryCount: entries.length,
  entriesFile: 'entries.json',
  referencesFile: 'references.json',
  pendingFile: 'pending-review.json',
  pendingCount: 0,
  importBatch: 'telugu-categorized-csv-2026-12'
};
fs.writeFileSync(outManifest, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`Wrote ${entries.length} entries (skipped ${skipped}) to ${outEntries}`);
