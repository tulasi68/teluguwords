# TeluguWords canonical lexicon data model

Schema version: **2 (inherited baseline; subject to Telugu adaptation)**

This document describes the proposed editorial source, generated browser representation and safeguards for future Telugu vocabulary records. The schema was inherited from a KannadaWords code baseline and must be reviewed before production use.

## 1. Data ownership

| Layer | Location | Purpose |
|---|---|---|
| Canonical editorial records | `lexicon-source/entries/*.json` | Authoritative Telugu vocabulary, evidence and review state |
| Schema and registries | `lexicon-source/schema/`, `config.json`, `references.json` | Structure, allowed values and bibliography |
| Generated runtime | `lexicon-dist/` | Generated manifest, writing index and data shards |
| Browser adapter | `lexicon-display-adapter.js` | Maps records to the UI view model |
| Browser data store | `lexicon-store.js` | Loads records required by the UI |
| UI | `app.js` | Rendering and interactions; currently still contains Kannada-specific implementation |

## 2. Entry model

An entry identifies a source word in a particular sense and context.

| Field | Meaning |
|---|---|
| `id` | Permanent lowercase slug; never recycle it. |
| `senseKey` | Optional stable key for distinct senses. |
| `sourceForm` | Telugu source form being examined. |
| `sourceMeaning` | Concise meaning or gloss. |
| `category` | Display and discovery category. |
| `sourceEtymology` | Structured analysis of the source word's origin. |
| `candidates[]` | Proposed, attested or reviewed Telugu alternatives. |
| `historicalEvidence` | Historical form and its evidence state. |
| `scope` | Whether the record is an origin audit or a no-alternative entry. |
| `rejectedCandidates[]` | Preserved rejected proposals and reasons. |
| `editorial` | Review state, note, reviewer and review time. |
| `provenance` | Dataset lineage and bibliographic source IDs. |
| `legacyFields` | Unmapped fields retained pending formal migration. |

## 3. Candidate and comparative evidence

Candidates must be evaluated for Telugu meaning, grammar and natural usage. Comparative evidence may cite Kannada, Tamil, Tulu, Malayalam and Proto-Dravidian forms, but a semantic equivalent is not automatically a cognate, and similarity alone does not establish a reconstruction.

Each evidence record should identify its language, form, relationship, status, source references and a note on semantic fit, sound correspondence, chronology or uncertainty. A reconstruction must be explicitly marked as such and supported by appropriate comparative sources.

**Validation rule:** evidence marked `verified` must contain at least one registered source reference. This is a structural safeguard; human editorial review is still required to judge whether the source supports the claim.

## 4. Review and identity rules

1. Entry IDs are globally unique and permanent.
2. Candidate IDs are unique within their parent entry.
3. Matching spelling does not prove matching sense.
4. Conflicting evidence must be retained as an explicit conflict, not silently overwritten.
5. Candidate-specific evidence must not be copied to another candidate.
6. A contributor dataset name is provenance, not a citation.
7. A data migration is not linguistic review. Do not upgrade uncertain claims during structural work.

## 5. Readiness

The inherited schema, scripts and browser store are not yet approved for Telugu production use. Adapt language codes, morphology, labels, validation, test fixtures and generated-data paths before authoring or publishing Telugu vocabulary.
