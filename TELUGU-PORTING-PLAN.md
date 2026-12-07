# TeluguWords porting and deployment readiness

**Status: not ready for Vercel deployment.** The baseline has begun receiving Telugu-owned language and lexicon contracts, but the main browser application remains Kannada-specific and is not connected to those contracts.

## Completed groundwork

1. Replaced project identity and provenance documentation; excluded the known Kannada vocabulary data pipelines and services from the target repository.
2. Added Telugu Unicode normalization, script validation, and basic orthographic token extraction in src/telugu-language.js.
3. Added a Telugu-first record validator in src/telugu-lexicon.js. It distinguishes entry etymology, candidate kind, editorial review state, native-candidate status, and comparative evidence.
4. Added a browser-compatible Telugu-owned store in src/telugu-lexicon-store.js with strict manifest checks, source-reference integrity, lookup/search methods, and an intentional empty-corpus state. It reads only telugu-lexicon/manifest.json, entries.json and references.json.
5. Added safeguards requiring source references for verified evidence and preventing Sanskrit tatsama/tadbhava candidates from being approved as native.
6. Added tests for Telugu script handling, comparative Dravidian evidence, source requirements, native-approval safeguards, and empty-corpus store behaviour.
7. Updated the inherited comparative language registry to include Telugu, Kannada, Tamil, Tulu, Malayalam and Proto-Dravidian.
8. GitHub Actions passed for the language and lexicon validator/store tests; the store test run is [here](https://github.com/tulasi68/teluguwords/actions/runs/47824646741).

These are language/data-contract tests only. They do not prove that the browser app works as a Telugu application.

## Confirmed application blockers

1. **UI language:** index.html still contains Kannada headings, labels, examples and Kannada font declarations.
2. **Language logic:** app.js contains Kannada Unicode-range checks, Kannada-only labels and Kannada-specific result fields.
3. **Missing data:** the application still attempts to load Kannada vocabulary JSON files that were deliberately excluded from this repository.
4. **Storage and service coupling:** application code still contains Kannada local-storage keys and direct references to KannadaWords moderation/AI services.
5. **Morphology and model:** lexicon-store.js still contains Kannada suffix rules; lexicon-model.js still defines Kannada-specific candidate and evidence behaviour. Neither is yet connected to the new Telugu modules.
6. **AI Worker:** worker/ai-rewrite.js is Kannada-prompted and Kannada-validated. The source-account Wrangler configuration and Vercel proxy to the Kannada Worker have been removed so they cannot be deployed accidentally from this baseline.
7. **Build pipeline:** the inherited lexicon build pipeline still needs a complete audit against the new Telugu record contract and an intentional empty-corpus state.
8. **Tests:** current tests cover language utilities and record validation, not browser UI, real search, morphology, editing, APIs or production build.

## Porting sequence

1. **Language and data contract — groundwork complete; integration pending.** Keep Telugu-specific script validation and evidence policy as the source of truth. Do not copy Kannada suffixes or vocabulary.
2. **Data store and build pipeline.** A standalone Telugu-owned store now exists and supports an empty corpus, references, safe search and strict loading. It is not yet integrated into the root UI. Replace the legacy Kannada store/build pipeline and connect only the Telugu-owned paths. Do not load legacy Kannada JSON paths.
3. **Main UI.** A safe Telugu-only preview shell is now at the root. It supports empty-state lexicon search and Telugu-script token extraction. The full browse/vote/sentence/coinage/writing workflow still needs a Telugu-first port; reuse interaction patterns only where behaviour is language-neutral and do not mechanically translate Kannada copy.
4. **Persistence and services.** Introduce Telugu-owned storage keys and service contracts. Remove every call to KannadaWords endpoints before any browser build can be considered safe.
5. **AI Worker.** Only implement after defining Telugu-specific prompts, output schema, validation and evidence policy. Do not reuse source-account deployment IDs or credentials.
6. **Functional tests.** Add browser tests for search, display, editing, validation, empty-corpus states and API behaviour, plus tests for Telugu grammar/morphology only when rules have reliable sources.
7. **Production build and preview.** Verify a reproducible build and inspect network requests before connecting a preview or public domain.

## Vocabulary policy

- Telugu forms and Telugu usage evidence are primary.
- Shared Dravidian words are not excluded merely because cognates exist in Kannada, Tamil, Tulu or Malayalam.
- Comparative similarity alone does not establish cognacy.
- Sanskrit tatsama and tadbhava words must be classified honestly and cannot be approved as native alternatives.
- Never invent words, source citations, historical attestations or morphological rules. Keep uncertain entries explicitly uncertain.
- No inherited Kannada vocabulary dataset is to be used as Telugu source data.

## Deployment rule

Do not import this repository into a production Vercel project yet. A preview deployment should wait until the UI no longer renders Kannada, the missing-data requests are resolved, the Telugu data store is integrated, and no request is sent to KannadaWords services.
