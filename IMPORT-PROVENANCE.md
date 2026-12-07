# TeluguWords application baseline

This repository imports application/UI and workflow code as a starting point, not the Kannada language database.

- Source repository: https://github.com/tulasi68/Kannadawords
- Pinned source commit: 6a2dcf559364110196d653e528540edcf167bf99
- Import method: clone the pinned source revision and selectively copy the working tree.
- Git history: not copied; TeluguWords has independent history.
- Source repository: read-only; no changes are made there.

## Excluded Kannada-specific data

The import excludes Kannada vocabulary spreadsheets and CSV/TXT files; embedded word/example/research datasets; lexicon source entries, references and generated shards; ALAR search data; migration snapshots; exports; database data; the Kannada extension dictionary; and Kannada-specific moderation configuration.

Application code that renders the UI or implements workflows is retained where practical. Some retained modules still contain Kannada-specific labels, morphology or data paths and must be adapted to Telugu before the application is functional. This is a code baseline, not a ready-to-deploy Telugu application.

## Telugu data policy

Telugu vocabulary will be researched and authored independently. Kannada data is not copied into TeluguWords as runtime data and must not be mechanically substituted. Credible Dravidian cognates from sister languages may be considered with Telugu-specific evidence and transparent confidence labels.

## Licence

No root LICENSE file was present in the pinned source revision. Confirm the intended licence before external redistribution.
