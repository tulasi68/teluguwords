# TeluguWords browser lexicon store

The first Telugu-owned browser store is implemented in src/telugu-lexicon-store.js.

## Static data contract

The store reads only these Telugu-owned files:

- telugu-lexicon/manifest.json
- telugu-lexicon/entries.json
- telugu-lexicon/references.json

The manifest declares language code te and an exact entry count. The current corpus intentionally contains zero entries. An empty corpus is a valid state and is not filled from Kannada or another inherited dataset.

## Behaviour

- Loads the manifest and the two declared data files.
- Validates each entry with the Telugu record validator.
- Checks entry IDs and source-reference IDs.
- Exposes search by Telugu lemma, English gloss, or category.
- Exposes lookup by stable entry ID and the reference registry.
- Rejects missing files, wrong-language manifests, count mismatches and invalid data. It does not silently fall back to legacy files.

This store is a standalone foundation and is not yet wired into the inherited root application.
