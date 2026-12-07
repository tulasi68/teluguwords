# TeluguWords canonical lexicon source

This folder defines the proposed editable source format for TeluguWords vocabulary records. The schema and templates are retained as reusable architecture from the imported baseline; they are not evidence that any Kannada records have been approved for Telugu.

- `entries/`: canonical Telugu entry records (to be authored independently).
- `schema/lexicon.schema.json`: JSON Schema Draft 2020-12 for entry records.
- `schema/references.schema.json`: schema for the bibliography.
- `references.json`: reusable source registry (to be created when Telugu sources are curated).
- `config.json`: language labels and controlled vocabulary metadata.
- `templates/`: starting shapes for new entries and references.

Do not add Kannada vocabulary datasets or mechanically convert Kannada records into Telugu. Every Telugu entry needs Telugu-specific usage and evidence. Comparative Dravidian evidence may be included when its relationship is properly sourced and classified.

Do not edit generated runtime output by hand. The generation pipeline must be reviewed and adapted before it is used for Telugu data.
