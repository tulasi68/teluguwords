# TeluguWords

TeluguWords is a new project exploring **Achcha Telugu / native Telugu vocabulary** and practical ways to help writers identify and use well-supported Telugu and wider Dravidian alternatives.

This repository began from a selectively imported application-code baseline from KannadaWords. It is an independent project with its own repository history. The KannadaWords repository is not modified by this work.

## Project principles

- Telugu vocabulary and linguistic evidence must be researched and authored independently.
- Do not mechanically translate Kannada entries or substitute Telugu script into Kannada datasets.
- Include inherited Telugu words and credible Dravidian cognates when supported by Telugu-specific evidence.
- Shared words across Telugu, Kannada, Tamil, Tulu and Malayalam are not automatically excluded; their evidence and confidence must be recorded.
- Do not present uncertain proposals as established words or etymologies.
- Preserve meaning, context, grammar and the writer's original formatting.
- Never silently replace a writer's text. Any replacement must be explicit and reviewable.

## Application and companion extension

The intended application is a vocabulary explorer and writing aid. A companion browser extension may provide word-level suggestions in selected editors. The website and extension have distinct responsibilities and should share a reviewed, versioned Telugu vocabulary contract.

## Current technical status

This is not a finished Telugu application. The root browser preview is now isolated from the inherited Kannada runtime. Telugu-owned language, record-validation and store modules are in place, and the search display can show candidate classifications, evidence status and registered source references. The inherited application and service files remain disconnected reference material and must **not** be treated as Telugu-ready.

## Data and evidence policy

Every vocabulary entry should distinguish at least:
- Telugu headword and meaning
- proposed alternatives and usage context
- etymological classification (Dravidian, Sanskrit tatsama/tadbhava, other source, coinage, or unknown)
- supporting sources and evidence notes
- review status and confidence

A shared Dravidian cognate may be included when the comparative evidence is credible. A Kannada equivalent alone is not proof of Telugu usage or etymology. Where evidence is insufficient, mark the entry as needing research rather than inventing an alternative.

## Development

The repository currently has no production-ready build or deployment configuration. Run the existing test suite with:

```sh
npm test
```

Do not connect a production domain or deploy this baseline until the Telugu adaptation and build checks are complete.

## Source and provenance

See [IMPORT-PROVENANCE.md](./IMPORT-PROVENANCE.md) for the source revision, import method, exclusions and licensing note. The original KannadaWords project remains separate and untouched.


## Current browser preview

The root page is now a small Telugu-only preview shell. It loads the Telugu language utilities and the Telugu-owned lexicon store only. The current corpus is imported from the root `TeluguWords.csv` file. All imported forms are marked for linguistic review; the import does not claim that any form is historically attested or etymologically verified.

The preview currently supports:
- searching the imported Telugu vocabulary by word, English meaning or category;
- displaying candidate classifications, evidence relationships, review status and registered source references;
- extracting Telugu-script word forms from pasted text;
- clearly reporting that the empty corpus cannot verify words.

Run `npm test` for the regression suite and `npm run validate:lexicon` to validate the Telugu-owned corpus, source references and manifest. The corpus importer is reproducible with `node scripts/import-categorized-csv.mjs`.

Community voting, public submissions, AI rewriting, sentence review, coinage assessment and production services have not yet been ported. The old Kannada application source files remain disconnected legacy code and must not be re-enabled as the Telugu application.
