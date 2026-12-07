# Telugu lexicon record contract

The first Telugu-owned record contract is implemented in src/telugu-lexicon.js.

## Entry fields

- id: stable lowercase record ID.
- lemma: Telugu-script headword.
- gloss: concise English gloss.
- category: editorial/domain category.
- etymology.classification: Dravidian, Sanskrit tatsama, Sanskrit tadbhava, Perso-Arabic, English, coinage, or unknown.
- sourceRefs: bibliography IDs for the entry.
- candidates: independently reviewed forms and evidence.

## Candidate fields

- form: Telugu-script form.
- kind: attested Telugu, Dravidian cognate, semantic equivalent, coinage, reconstruction, or unclassified.
- reviewStatus: needs review, in review, verified, contested, or rejected.
- nativeStatus: candidate, not native, or uncertain.
- etymologyClassification: used when a candidate is considered for native approval.
- evidence: language, form, relationship, status and source references.

## Safeguards

- Verified evidence must carry at least one source reference.
- Kannada, Tamil, Tulu, Malayalam and Proto-Dravidian can be recorded as comparative evidence; their forms are not automatically Telugu words.
- Semantic equivalence is not the same as cognacy.
- A Sanskrit tatsama/tadbhava candidate cannot be approved as native.
- A verified native candidate must be classified as Dravidian or a coinage from Dravidian material.
- Structural validation does not replace expert linguistic review.
- The empty vocabulary state is intentional. No sample word is being silently promoted as an approved entry.
