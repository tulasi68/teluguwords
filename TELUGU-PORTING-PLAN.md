# TeluguWords porting and deployment readiness

**Status: not ready for Vercel deployment.**

The current repository is a selectively imported code baseline. The GitHub Actions checks currently verify repository identity and that excluded Kannada vocabulary datasets have not reappeared; they do not certify application functionality.

## Confirmed blockers

1. **UI language:** `index.html` still contains Kannada headings, labels, examples and Kannada font declarations.
2. **Language logic:** `app.js` contains Kannada Unicode-range checks, Kannada-only labels and Kannada-specific result fields.
3. **Missing data:** the application still attempts to load Kannada vocabulary JSON files that were deliberately excluded from this repository.
4. **Storage and service coupling:** application code still contains Kannada local-storage keys and direct references to KannadaWords moderation/AI services.
5. **Morphology and model:** `lexicon-store.js`, `lexicon-model.js` and related modules need a Telugu language contract and Telugu morphology; changing only the script range is not sufficient.
6. **AI Worker:** `worker/ai-rewrite.js` is Kannada-prompted and Kannada-validated. The source-account Wrangler configuration and Vercel proxy to the Kannada Worker have been removed so they cannot be deployed accidentally from this baseline.
7. **Tests:** legacy tests tied to omitted Kannada data were removed and replaced with baseline guardrails. Telugu-specific functional tests still need to be written.

## Porting sequence

1. Define Telugu language metadata, script validation, storage keys and API contracts.
2. Adapt the data model and lexicon store without importing Kannada vocabulary records.
3. Rework the main UI into TeluguWords, including Telugu fonts, labels, examples and empty states.
4. Remove all calls to KannadaWords endpoints and implement Telugu-owned service interfaces.
5. Adapt or replace AI prompts and Worker validation for Telugu; do not reuse source-account deployment IDs or credentials.
6. Add Telugu fixtures and functional tests for search, display, morphology, editing and API behaviour.
7. Verify a production build and preview deployment before connecting a public domain.

## Deployment rule

Do not import this repository into a production Vercel project yet. A preview deployment should wait until the UI no longer renders Kannada, the missing-data requests are resolved, and no request is sent to KannadaWords services.
