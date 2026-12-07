# TeluguWords porting and deployment readiness

**Status: safe Telugu-only preview; not production-ready.** The root page is isolated from inherited Kannada runtime code. The broader workflows are still being ported and the Telugu corpus is intentionally empty.

## Completed

1. Established TeluguWords identity, import provenance and strict separation from the KannadaWords source repository.
2. Replaced the root page with a Telugu-only preview shell. It loads only Telugu-owned modules and does not invoke inherited Kannada app code or services.
3. Added Telugu Unicode normalization, script detection, validation and orthographic token extraction in `src/telugu-language.js`. Token extraction is not morphology.
4. Added the Telugu-owned record validator in `src/telugu-lexicon.js`, including evidence and review states and restrictions on native approval.
5. Added a browser-compatible Telugu-owned store in `src/telugu-lexicon-store.js`. It reads only `telugu-lexicon/manifest.json`, `entries.json` and `references.json`; it accepts an intentional zero-entry corpus and validates source-reference integrity.
6. Fixed a browser-only validation defect so candidate validation uses the already-loaded Telugu language module rather than calling Node's `require()`.
7. Added `npm run validate:lexicon` and `scripts/validate-telugu-lexicon.mjs` to validate the actual Telugu-owned files, entry counts, unique IDs, entry structure and reference integrity. An empty corpus is valid.
8. Added a browser-like regression test for candidate validation and a test for the repository lexicon validator.
9. Added `docs/LEGACY-WORKFLOW-INVENTORY.md`, mapping inherited workflows and their Kannada dependencies.

## Current preview capabilities

- Search the Telugu-owned corpus when records are added and pass validation.
- Extract Telugu-script word forms from pasted text without rewriting it.
- Show a clear empty-corpus state.
- Explain the project's evidence and editorial principles.

The preview does not yet include community submissions, voting, comments, sentence/context assessment, coinage assessment, a research notebook, or AI writing assistance.

## Remaining work

1. **Browse and evidence display:** build Telugu-native result cards and reference display directly from the Telugu record contract and store.
2. **Context/sentence testing:** first acquire independently sourced Telugu context data and reliable morphological rules; do not copy Kannada suffix logic.
3. **Meaning notebook:** create a Telugu-first research workspace with provenance and manual comparison; do not call the Alar Kannada dictionary or use its indexes.
4. **Suggestions and moderation:** define a Telugu API contract, data model, moderation process, abuse controls and privacy/retention rules before enabling public submissions.
5. **Voting and comments:** reconsider after the review model and moderation controls exist; do not reuse the Kannada Worker or database.
6. **Coinage assessment:** review the scorecard criteria for Telugu before using it. Scores must not be presented as proof of native origin or natural usage.
7. **Writing assistant:** define Telugu-specific prompts, output schemas, script validation, evidence constraints and human review. Do not translate the Kannada prompt and call it a port.
8. **Build and browser QA:** add reproducible build checks, browser/E2E tests, network-request inspection and accessibility checks before preview deployment.

## Legacy code boundary

The inherited files `app.js`, `lexicon-store.js`, `lexicon-model.js`, `lexicon-display-adapter.js`, `meaning-workbench.js`, `mobile-assistant.js`, and `worker/*` remain disconnected reference material. The inherited `scripts/lexicon-lib.mjs` and `scripts/build-lexicon.mjs` do not implement the Telugu-owned data contract and must not be used to build Telugu data. See [the workflow inventory](docs/LEGACY-WORKFLOW-INVENTORY.md).

## Vocabulary policy

- Telugu forms and Telugu usage evidence are primary.
- Shared Dravidian words are welcome when Telugu usage and evidence support them.
- Similarity alone does not establish cognacy.
- Sanskrit tatsama and tadbhava forms are classified honestly and cannot be approved as native alternatives.
- Never invent words, source citations, historical attestations or morphological rules.
- Keep uncertain claims explicitly uncertain; do not populate the corpus just to make the application look full.

## Deployment rule

Do not connect this repository to a production deployment yet. A preview deployment should wait until the Telugu browse/evidence workflow, production build, browser tests and network isolation checks are complete. No Vercel, Cloudflare or other hosting configuration is assumed by this code-first port.
