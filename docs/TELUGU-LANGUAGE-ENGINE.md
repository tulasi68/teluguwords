# Telugu language engine — initial contract

This document describes the first Telugu-owned language utility layer. It does not claim that the inherited application has been ported.

## Current implementation

`src/telugu-language.js` provides:

- NFC normalization and removal of zero-width formatting characters.
- Telugu Unicode-block and Telugu-letter detection.
- Kannada-script detection for preventing accidental reuse of Kannada input paths.
- Telugu text validation, with mixed-script input rejected by default.
- Basic Telugu-script token extraction.

The module is intentionally conservative. Token extraction is not stemming, lemmatization, sandhi analysis, or morphological parsing.

## Explicitly not implemented

- Telugu case, number, tense, person, or honorific suffix rules.
- Candidate-word inflection.
- Native-vocabulary classification or etymology inference.
- Automatic Sanskrit-to-Telugu replacement.
- Any populated vocabulary dataset.
- Network calls, voting, moderation, or AI rewriting.

These features require Telugu-specific linguistic research, documented evidence, and separate tests. Kannada suffixes and morphology must not be copied as Telugu rules.

## Integration boundary

The legacy browser application still calls Kannada-specific stores and services. This module is not yet wired into that application. Do not deploy the current root application as TeluguWords until the UI, data loading, persistence, APIs, and worker contracts have been independently ported.
