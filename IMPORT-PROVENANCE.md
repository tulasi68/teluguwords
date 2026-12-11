# TeluguWords application baseline

This repository imports selected application/UI and workflow code as a starting point, not the Kannada language database.

- Source repository: https://github.com/tulasi68/Kannadawords
- Pinned source commit: 6a2dcf559364110196d653e528540edcf167bf99
- Import method: clone the pinned source revision and selectively copy the working tree.
- Git history: not copied; TeluguWords has independent history.
- Source repository: read-only; no changes are made there.

## Excluded Kannada-specific material

The import excludes Kannada vocabulary spreadsheets and CSV/TXT files; embedded word/example/research datasets; lexicon source entries, references and generated shards; ALAR search data; migration snapshots; exports; database data; the Kannada extension dictionary; and Kannada-specific moderation configuration.

A further cleanup removes Kannada-specific Halegannada documentation/importers, Kannada textbook and newspaper vocabulary build pipelines, the Kannada Alar proxy and source-account Worker deployment configuration.

Application code that renders the UI or implements workflows is retained only as a reference baseline. Some retained modules still contain Kannada-specific labels, morphology, script validation, storage keys, API endpoints and AI prompts. These must be adapted and tested before deployment. This repository is not currently a functioning Telugu application.

## Telugu data policy

Telugu vocabulary will be researched and authored independently. Kannada data is not copied into TeluguWords as runtime vocabulary and must not be mechanically substituted. Credible Dravidian cognates from sister languages may be considered with Telugu-specific evidence and transparent confidence labels.

## Licence

No root LICENSE file was present in the pinned source revision. Confirm the intended licence before external redistribution.


## Telugu vocabulary import

The active Telugu corpus is imported from the repository-root `TeluguWords.csv` (5386 source rows). The 878-line supplemental vocabulary list is stored in four manifest-linked JSON shards: 154 headwords merge additional candidates into existing entries and 724 create new entries. The browser store validates the supplemental records and keeps all added forms marked `needs_review` / `uncertain`; no etymological or native-origin claim is inferred from the supplied list. Running `node scripts/import-categorized-csv.mjs` rebuilds the complete corpus directly from the CSV.
