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

This repository contains an imported application baseline, not a finished Telugu application.

Some retained files still contain Kannada-specific interface text, language validation, morphology, storage keys, API endpoints and AI prompts. Kannada vocabulary datasets and several Kannada-specific data pipelines have been excluded. The current UI and service code must therefore **not** be treated as Telugu-ready or deployed as a public Telugu service yet.

The next engineering work is to isolate reusable UI/workflow code, define Telugu language and vocabulary contracts, adapt the application and services, and add tests using independently researched Telugu examples.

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

The root page is now a small Telugu-only preview shell. It loads the Telugu language utilities and the Telugu-owned lexicon store only. The current corpus intentionally contains zero entries, so search will show an empty state rather than inventing vocabulary or loading Kannada data.

The preview currently supports:
- searching the Telugu lexicon once independently reviewed records are added;
- extracting Telugu-script word forms from pasted text;
- clearly reporting that the empty corpus cannot verify words.

Community voting, public submissions, AI rewriting, sentence review, coinage assessment and production services have not yet been ported. The old Kannada application source files remain disconnected legacy code and must not be re-enabled as the Telugu application.
