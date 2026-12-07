# Legacy application workflow inventory

This inventory is based on a static audit of the inherited files in this repository. It is a migration map, not approval to execute those files.

## Runtime boundary

The root `index.html` loads only the Telugu-owned modules:

- `src/telugu-language.js`
- `src/telugu-lexicon.js`
- `src/telugu-lexicon-store.js`
- `src/telugu-app.js`

The inherited `app.js`, `lexicon-store.js`, `lexicon-model.js`, `lexicon-display-adapter.js`, `meaning-workbench.js`, `mobile-assistant.js`, and `worker/*` files are not part of that page's script graph. Do not add them to the root page as a shortcut.

## Workflow inventory and migration decisions

| Existing workflow | Inherited coupling found | TeluguWords decision |
| --- | --- | --- |
| Browse/search vocabulary | Kannada display adapter, Kannada manifest/shards, category model | Rebuild against the Telugu-owned store and entry contract |
| Candidate comparison and evidence display | Kannada-specific result fields and reference provider | Rebuild from Telugu candidate/evidence records; show source and review status explicitly |
| Community suggestions | Kannada moderation endpoint, Kannada entry IDs and local-storage identity | Define a new Telugu API contract; keep disabled until service and moderation policy exist |
| Voting | Kannada moderation API, vote IDs and local voter storage | Reconsider only after Telugu review model and abuse controls are specified |
| Public comments | Moderation service and Kannada entry identifiers | Defer; define privacy, retention and moderation before implementation |
| Sentence/context testing | Kannada corpus/indexes, Kannada search and inflection assumptions | Port the interaction only after Telugu context data and linguistic rules have reliable sources |
| Coinage assessment | Existing scorecard and Kannada-oriented model assumptions | Retain the scorecard as a research aid only after Telugu criteria are reviewed; a score must not imply linguistic proof |
| Meaning workbench | Kannada local-storage key, Alar Kannada dictionary endpoint/indexes, Kannada UI | Rebuild as a Telugu-first research notebook; do not call Alar's Kannada endpoint |
| Mobile writing assistant | Kannada script regex, Kannada lexicon store and Kannada suffix functions | Rebuild on Telugu language/store modules; no suffix stripping or inflection until Telugu rules are sourced |
| AI rewrite / word suggestions | Kannada-only prompts, schema keys, validation, Worker routes and secrets | Do not port by translation. Define Telugu prompts, output contract, evidence constraints, and review flow separately |
| Admin moderation | Existing Worker database schema, credentials and Kannada IDs | New service design required; no inherited database or credentials |

## Specific hazards confirmed

- `app.js` contains Kannada local-storage keys, a hard-coded Kannada moderation Worker URL, Kannada labels, and calls to `window.KannadaLexiconStore`.
- `lexicon-store.js` contains Kannada suffix rules and requests legacy Kannada datasets such as master, textbook, landing, newspaper and root-family data.
- `meaning-workbench.js` calls the Alar Kannada dictionary and expects Kannada search indexes.
- `mobile-assistant.js` validates the Kannada Unicode block and calls Kannada stem/inflection helpers.
- `worker/ai-rewrite.js` validates Kannada script and uses Kannada response fields and Kannada-language prompts.
- `scripts/lexicon-lib.mjs` and `scripts/build-lexicon.mjs` implement an inherited schema that does not match the Telugu-owned record contract. They must not be used as the Telugu corpus build pipeline.

## Porting order

1. Telugu language validation and Telugu-owned data contract (implemented; browser path regression test added).
2. Telugu corpus validation and source-reference integrity (implemented; an empty corpus is a valid state).
3. Browse/search and evidence display using only the Telugu-owned store.
4. Context/sentence testing after sourced Telugu morphology and context datasets exist.
5. Meaning notebook and manual candidate comparison, with explicit provenance.
6. Suggestion/review service contract, then voting/comments only if moderation and privacy are ready.
7. Coinage assessment using reviewed Telugu criteria.
8. Telugu writing assistance only after prompt/schema/validation tests and a human-review warning are in place.

## Non-negotiable safeguards

- Never load or transform the inherited Kannada corpus into Telugu entries.
- Never call KannadaWords endpoints from TeluguWords.
- Never reuse source project credentials, Worker IDs, databases or deployment settings.
- Similarity across languages is not proof of cognacy.
- Sanskrit tatsama/tadbhava forms are not native alternatives.
- Unknown or unreviewed claims remain labelled as such.
- Keep the root preview isolated from all inherited Kannada runtime code until a Telugu replacement has passed tests.
