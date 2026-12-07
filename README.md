# KannadaWords — ಕನ್ನಡ ದೇಸಿ

KannadaWords is the **main vocabulary and native-Kannada rewriting application**. It helps writers explore Sanskrit-derived Kannada vocabulary and choose suitable native Kannada / Dravidian alternatives, with attention to meaning, context, historical evidence and editorial confidence.

**Live application:** https://kannadawords.vercel.app/

This repository owns the curated vocabulary, its evidence and editorial workflow, and the main KannadaWords web application. It is the source of truth for vocabulary data.

## Two related projects — different jobs

KannadaWords and the browser extension are connected, but they are not the same product:

1. **KannadaWords (this repository):** the full vocabulary application. Users can search and study entries, compare alternatives and evidence, and use the existing **“ಅಚ್ಚ ಕನ್ನಡದಲ್ಲಿ ಮರುಹೇಳಿ” / “Rewrite in Native Kannada”** experience to rewrite selected passages.
2. **KannadaWords Browser Writing Assistant** ([separate repository](https://github.com/tulasi68/kannada-browser-extension)): a lightweight companion for supported browser editors. Its intended first workflow is word-level assistance: identify a word covered by the curated vocabulary, show its approved alternatives, and replace it only when the writer explicitly chooses one.

The extension is **not** the KannadaWords website, a second vocabulary project, a general grammar checker, or an automatic paragraph rewriter. It should reuse the vocabulary and approved suggestion data maintained here.

## Product principles

- Preserve meaning, sentence structure, punctuation and formatting.
- Never silently replace a writer's text. Replacement requires an explicit choice.
- Never invent a native equivalent. Use the curated vocabulary; show multiple alternatives when the entry is ambiguous.
- Keep editorial status and evidence visible where relevant. A contributor proposal or uncertain candidate must not be presented as verified.
- Keep the user's writing private. Local matching is preferred; do not transmit text merely because someone is typing.

## Relationship with the browser extension

The two projects have complementary responsibilities:

- This repository remains authoritative for vocabulary records, candidate alternatives, meanings, evidence, review status and the full-passage rewrite experience.
- The extension repository owns browser integration, editor detection, underlines, suggestion popovers and safe word-level replacement.
- The extension should consume a generated, versioned vocabulary payload or a stable shared data contract from this project. It must not maintain an independently curated or conflicting dictionary.
- The extension's first target is Chrome support for ordinary text inputs, textareas and compatible contenteditable editors. Complex editors require separate compatibility testing.
- The initial extension rollout is deliberately limited. Start with one or two editor types, validate them with real Kannada writing, and expand only after reliable behaviour is demonstrated.

The website's passage-rewriting feature and the extension's word-level assistant must remain distinct. Do not route every extension match through the paragraph rewrite service.

## Vocabulary, evidence and editorial standards

The vocabulary data is the foundation of the product. Preserve the existing data pipeline and its merged entries. Do not remove, replace, or silently reduce existing vocabulary records when developing the extension.

Where available, entries may include:

- Kannada source word and meaning
- Native Kannada alternatives
- Tamil and Tulu cognates
- Halegannada forms and historical evidence
- Proto-Dravidian reconstructions
- Source references, notes and editorial status
- Context, usage and grammatical information

These fields do not all have the same evidential status. The interface and engine must distinguish:

- **Attested / verified:** supported by reliable evidence and reviewed.
- **Provisional:** plausible, but further source verification is needed.
- **Contributor proposal:** submitted or suggested by a contributor and awaiting editorial review.
- **AI suggestion:** generated for a particular context and not independently verified.

A proposed alternative must not be described as an established historical form merely because it appears in the vocabulary data. A Proto-Dravidian reconstruction is not an attested Kannada word. Tamil or Tulu similarity alone does not prove a Kannada etymology.

When several alternatives are available, rank them for sentence meaning and natural usage, not simply by historical origin. Keep explanatory notes concise and do not overwhelm the writer.

## Technical direction

### Browser extension

The first target is **Chrome using Manifest V3**.

The extension should:

- Work on ordinary HTML text inputs, textareas and supported `contenteditable` editors.
- Detect relevant Kannada words as the user edits, without sending every keystroke to a server.
- Render underlines and suggestion popovers without corrupting the editor's document model, cursor, selection, undo history or formatting.
- Replace only the selected word when the user chooses an alternative.
- Support keyboard navigation, accessible labels and clear dismiss behaviour.
- Avoid running on browser-internal pages or sites where extensions are prohibited.
- Use editor-specific adapters for complex editors where ordinary DOM selection and replacement are not reliable.

Google Docs and other canvas/custom-editor experiences require dedicated compatibility work; support must not be claimed until tested. The extension does not automatically work inside native desktop applications or Android apps.

### Shared Kannada language engine

The long-term design is one shared engine used by both the website and extension:

- **Vocabulary data:** a versioned, read-only data source generated from the existing curated and merged KannadaWords records.
- **Matcher:** finds dictionary terms and inflected forms, respecting Kannada script boundaries.
- **Morphology:** analyses common suffixes and applies compatible inflections to alternatives.
- **Context ranking:** ranks alternatives according to meaning, usage, sentence context and editorial status.
- **Suggestion output:** returns the matched span, alternatives, confidence, evidence status and replacement text.

The engine should be testable independently of the website UI and extension UI. A vocabulary update should become available to both clients without requiring a new extension release for every word-list change.

### AI service

The existing Cloudflare Worker endpoint is:

`https://kannadawords-ai.tulasianand6.workers.dev/api/rewrite`

The existing Tab 4 experience builds a passage-specific lexicon from the live merged vocabulary before calling the Worker. Preserve its current request and response behaviour unless a tested migration is planned.

AI should be used selectively, for example when sentence context or inflection makes a local dictionary suggestion uncertain. It should not be called for every keystroke or every matched word. AI-generated suggestions must remain clearly distinguishable from reviewed dictionary alternatives.

Do not put provider secrets or model credentials in extension code. Keep inference and secrets on the server side.

### Privacy

- Analyse text locally wherever practical.
- Do not upload an entire document or page in the background.
- Send only the smallest necessary text span or sentence, and only after an explicit user action or a clearly explained opt-in contextual request.
- Never transmit text simply because the user is typing.
- Explain when text is sent to the Cloudflare AI service.
- Do not store users' writing unless a separate, explicit feature and consent are introduced.

## Current implementation status

The `extension/` directory in this repository is not the standalone browser extension project. The maintained companion extension lives in [tulasi68/kannada-browser-extension](https://github.com/tulasi68/kannada-browser-extension). Check that repository's README for its current implementation status. The main KannadaWords application remains the vocabulary and full-passage rewriting experience.

Preview 0.1 currently provides a floating **ಅಚ್ಚ ಕನ್ನಡದಲ್ಲಿ ಮರುಬರೆಯಿರಿ** action for selected Kannada text in supported fields. It sends the selected passage to the existing Cloudflare Worker and lets the user review, copy or explicitly replace the selection.

**This preview is not yet the intended Grammarly-like inline assistant.** It does not yet underline individual Sanskrit-derived words or show a word-level suggestion popover. It also currently sends an empty lexicon array, so it does not yet have the same reviewed vocabulary assistance as Tab 4.

The browser companion's next implementation should focus on safe word-level suggestions. Do not confuse its editor integration with the full-passage rewrite feature in this application.

## Development roadmap

### Phase 1 — Product and data contract

- Document the inline suggestion interaction and supported editor behaviour.
- Inspect and preserve the existing vocabulary merge pipeline and current Tab 4 behaviour.
- Define a versioned vocabulary payload and a shared matching/suggestion contract.
- Define editorial status and evidence labels consistently.

### Phase 2 — Local word matching

- Build a browser-side matcher using the shared vocabulary.
- Recognise headwords and common inflected forms.
- Add Kannada word-boundary, punctuation and Unicode test cases.
- Produce underlines only for confident matches; avoid noisy or speculative highlighting.

### Phase 3 — Inline suggestions

- Show a suggestion popover on hover, click and keyboard focus.
- Display contextually ranked native Kannada alternatives.
- Show concise confidence or editorial notes where needed.
- Allow explicit single-word replacement, undo and dismissal.

### Phase 4 — Editor compatibility

- Test textareas, text inputs and common contenteditable editors.
- Add dedicated adapters for complex editors only after verifying their editing model.
- Test cursor position, selection, formatting, undo/redo and composition/IME input.

### Phase 5 — Context-aware assistance

- Use the Cloudflare Worker only when local matching is insufficient.
- Share the same language-engine contract with Tab 4.
- Compare results between Tab 4 and the extension using a Kannada regression corpus.

### Phase 6 — Release and expansion

- Package and publish the Chrome extension after compatibility and privacy testing.
- Consider Edge and Firefox after the Chrome experience is stable.
- Evaluate other writing environments separately; native apps and mobile keyboards require different integration approaches.

## Acceptance criteria for the intended assistant

A release should not be considered complete until:

1. A known Sanskrit-derived word is underlined in a supported editor without changing the user's text.
2. Hover, click and keyboard focus can open its suggestion panel.
3. The panel offers relevant Kannada alternatives from the KannadaWords vocabulary.
4. The user can choose an alternative and only the intended word is replaced.
5. Common inflected forms are recognised and replacements preserve grammatical fit.
6. Contributor proposals, provisional entries and AI suggestions are not presented as verified facts.
7. Typing alone does not transmit document text to the AI service.
8. Cursor, selection, formatting and undo behaviour remain usable after a replacement.
9. Existing Tab 4 rewriting and the vocabulary studio continue to work.
10. Regression tests cover false matches, mixed-script text, punctuation and Unicode edge cases.

## Repository layout

Relevant existing application files remain at the repository root. The extension preview is in:

```text
extension/
  manifest.json
  background.js
  content.js
  styles.css
  popup.html
  README.md
  TESTING.md
```

The Cloudflare Worker source and Wrangler configuration are in `worker/ai-rewrite.js` and `worker/ai-wrangler.toml`.

## Local development

Open `index.html` in a browser or serve the repository root with a local static server:

```bash
npx serve .
```

To load the extension preview in Chrome:

1. Clone this repository and check out the branch containing the extension.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose the repository's `extension` directory.

See [extension/README.md](extension/README.md) and [extension/TESTING.md](extension/TESTING.md) for preview-specific instructions.

## Sources and attribution

The project may use open comparative resources and contributor-supplied references, including DravLex (CC BY 4.0) where applicable. Retain required attribution and record source details with the relevant data. Do not reproduce copyrighted dictionary or book content without permission.

## Licence

The application code is free to use and share. Data may have separate source and attribution conditions; check the relevant record and source licence before redistributing it.


## Canonical lexicon architecture (v2)

The canonical editable vocabulary lives in `lexicon-source/entries/*.json`. The browser never merges the legacy vocabulary files. A deterministic build produces the versioned runtime data under `lexicon-dist/`.

```text
lexicon-source/
  schema/lexicon.schema.json
  schema/references.schema.json
  config.json
  references.json
  entries/part-NNN.json       (50 records per source shard)
          |
          | validate + deterministic build
          v
lexicon-dist/
  manifest.json
  writing-index.json
  shards/NNNN.json            (50 records per runtime shard)
          |
          v
lexicon-display-adapter.js    (canonical record -> stable UI view model)
          |
          v
lexicon-store.js              (manifest, checksums, lazy page loading)
          |
          v
app.js                        (rendering, filtering, voting and interaction)
```

**Source of truth:** edit `lexicon-source/entries/*.json`, not `lexicon-dist/` and not the old `data.js`, `etymology-entries.js`, `contributor-equivalents.js`, research batches or retired `lexicon-data.js`. The generated files are committed so static hosting can serve them directly; CI checks that they match the source.

The store loads the manifest and compact writing-assistant index at startup, then fetches only the runtime shard(s) needed for the selected 20-word page. It caches fetched shards in memory, deduplicates concurrent requests, checks each shard checksum and build version, and fails visibly rather than displaying a partial page. Category names and counts come from the manifest, so the category filter cannot silently omit newly added categories.

### Editing and validation

Run these commands from the repository root:

```sh
npm run lexicon:validate       # IDs, references, review states and evidence rules
npm run lexicon:schema         # JSON Schema Draft 2020-12 validation
npm test                      # model, migration, adapter and lazy-store tests
npm run lexicon:build          # regenerate lexicon-dist/
npm run lexicon:check          # fail if generated output is stale
npm run lexicon:find -- "ಮದ್ದು" # locate an entry/candidate and its source shard
npm run lexicon:migration-check # verify the frozen initial import
```

When adding or changing records:

1. Assign a permanent lowercase entry ID. Never recycle an ID after publication because votes and comments refer to it.
2. Use a `senseKey` when the same spelling has distinct meanings. Do not merge records or candidates solely because their visible forms match.
3. Give every candidate a stable ID within its entry. Preserve that ID when editing its spelling or evidence.
4. Add Tamil (`ta`), Tulu (`tcy`), Old Kannada (`okn`) or Proto-Dravidian evidence as separate records under `comparativeEvidence`.
5. Set the evidence relationship and status explicitly. Imported strings begin as `unclassified` / `not_assessed`; they are not automatically cognates or verified equivalents.
6. Add a source record to `lexicon-source/references.json` and cite its ID in `sourceRefs` before marking evidence verified. A verified candidate or entry without source references fails validation.
7. Run validation, tests and build; commit source and generated output together.

`provenance.sourceDatasets` records where a contribution came from; it is not a scholarly citation. `sourceRefs` points to the reusable reference registry. These concepts must never be conflated.

### Migration and historical material

`migration/legacy-v1-snapshot.json` preserves the former 450-entry display snapshot. `migration/v2-import-snapshot.json` records its deterministic v2 conversion. `scripts/migrate-legacy-v1.mjs` reproduces that initial import; this baseline is immutable and does not constrain future editorial changes to the canonical source.

Legacy source files remain in the repository for traceability but are not loaded by the website. The migration deliberately leaves imported candidates in `needs_review` and their comparative forms in `not_assessed`; it does not make linguistic corrections or certify contributor claims.

The initial migration contains 450 entries and 962 candidates. Runtime shards contain at most 50 entries each. This layout is designed to grow to 7,000–10,000 entries without loading the entire vocabulary into the page. The writing-assistant index is separate and intentionally compact; the full comparative record is loaded only when its vocabulary page is requested.

### Evidence and editorial model

A candidate's comparative evidence is an array of independent records:

- `language`: `ta`, `tcy`, `okn` or `proto-dravidian`.
- `form`: the attested or reconstructed form, preserving its script and notation.
- `relationship`: `cognate`, `semantic_equivalent`, `loan`, `reconstruction`, `attested_form`, `proposed_coinage` or `unclassified`.
- `status`: `not_assessed`, `provisional`, `verified`, `contested` or `rejected`.
- `sourceRefs`: IDs from the source registry; a verified record must have at least one.
- `note`: optional explanation of semantic fit, sound correspondence or uncertainty.

Entry-level Old Kannada evidence is modelled separately in `historicalEvidence`. A candidate's `candidateKind` and `reviewStatus` are distinct from its old `viability` display field. Imported records are marked `needs_review`; their comparative strings are `not_assessed` until a human editor reviews the evidence.

`provenance.sourceDatasets` records contributor or import lineage. It does not establish truth. `provenance.sourceRefs` contains bibliographic source IDs. `legacyFields` preserves fields that have not yet been formally modelled, so future schema work does not silently discard historical data. The `senseKey` field is optional but should be supplied when one spelling represents multiple meanings.


## Master vocabulary source and multiple suggestions

`MergedMasterCopy_10000.csv` is the curated master vocabulary source for the merged word list. The `vocabulary:build` pipeline reads its source-word, primary-suggestion and alternative-suggestion columns when generating `master-vocabulary.json`. It retains every distinct Kannada suggestion found in either suggestion column, including entries with multiple valid choices. Legacy plain-text suggestion cells are split only at list separators and non-Kannada/transliteration fragments are excluded; malformed or empty suggestions are not guessed. A word with several valid alternatives remains available as a set of choices. Whether a writing assistant may apply a replacement automatically is a separate user-interface policy and must not be used to discard vocabulary choices.
