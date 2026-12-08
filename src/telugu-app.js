"use strict";

(() => {
  const status = document.getElementById("corpus-status");
  const searchInput = document.getElementById("lexicon-search");
  const searchResults = document.getElementById("search-results");
  const textInput = document.getElementById("text-input");
  const analyzeButton = document.getElementById("analyze-text");
  const textStatus = document.getElementById("text-status");
  const tokenContainer = document.getElementById("text-tokens");

  const store = window.TeluguLexiconStore.createTeluguLexiconStore();
  let referenceById = new Map();

  const labels = {
    dravidian: "Dravidian",
    sanskrit_tatsama: "Sanskrit tatsama",
    sanskrit_tadbhava: "Sanskrit tadbhava",
    perso_arabic: "Perso-Arabic",
    english: "English",
    coinage: "Coinage",
    unknown: "Unknown",
    attested_telugu: "Attested Telugu form",
    dravidian_cognate: "Comparative Dravidian candidate",
    semantic_equivalent: "Semantic equivalent",
    reconstruction: "Reconstruction",
    unclassified: "Unclassified",
    candidate: "Native candidate — review pending",
    not_native: "Not classified as native",
    uncertain: "Origin uncertain",
    same_language_attested: "Telugu attestation",
    cognate: "Cognate comparison",
    dravidian_cognate: "Dravidian cognate comparison",
    semantic_equivalent: "Semantic comparison",
    loan: "Loan relationship",
    coinage: "Coinage evidence",
    reconstruction: "Reconstruction",
    uncertain: "Uncertain relationship"
  };

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function addReferences(parent, ids) {
    for (const id of [...new Set(ids || [])]) {
      const reference = referenceById.get(id);
      if (!reference) continue;
      const title = reference.title + (reference.locator ? " · " + reference.locator : "");
      const node = reference.url
        ? element("a", "source-link", title)
        : element("span", "source-link", title);
      if (reference.url) {
        node.href = reference.url;
        node.target = "_blank";
        node.rel = "noopener noreferrer";
      }
      parent.append(node);
    }
  }

  function renderEntries(entries, query) {
    searchResults.replaceChildren();
    if (!entries.length) {
      searchResults.textContent = query
        ? "No matching entries. The research corpus is still being prepared."
        : "No vocabulary entries have been published yet.";
      return;
    }
    for (const entry of entries) {
      const card = element("article", "result");
      card.append(element("div", "lemma", entry.lemma));
      card.append(element("p", "muted", entry.gloss));
      if (entry.sourceWordAsSupplied) card.append(element("p", "record-meta", "CSV source-word field (as supplied): " + entry.sourceWordAsSupplied));
      if (entry.transliteration) card.append(element("p", "record-meta", "Transliteration: " + entry.transliteration));
      card.append(element("p", "record-meta", "Primary Telugu form: needs linguistic review · origin not yet established"));
      card.append(element("span", "pill", entry.category));
      if (entry.etymology?.classification) {
        card.append(element("p", "record-meta", "Entry origin: " + (labels[entry.etymology.classification] || entry.etymology.classification)));
      }
      if (entry.sourceRefs?.length) {
        const sources = element("div", "record-sources");
        sources.append(element("span", "record-meta", "Entry sources:"));
        addReferences(sources, entry.sourceRefs);
        card.append(sources);
      }

      for (const candidate of entry.candidates || []) {
        const section = element("section", "candidate");
        section.append(element("div", "candidate-form", candidate.form));
        section.append(element("p", "record-meta",
          [labels[candidate.kind] || candidate.kind, candidate.reviewStatus, labels[candidate.nativeStatus] || candidate.nativeStatus]
            .filter(Boolean).join(" · ")));
        if (candidate.etymologyClassification) {
          section.append(element("p", "record-meta", "Candidate origin: " + (labels[candidate.etymologyClassification] || candidate.etymologyClassification)));
        }
        for (const evidence of candidate.evidence || []) {
          const evidenceBlock = element("div", "evidence");
          evidenceBlock.append(element("p", "record-meta",
            [evidence.language, evidence.form, labels[evidence.relationship] || evidence.relationship, evidence.status]
              .filter(Boolean).join(" · ")));
          addReferences(evidenceBlock, evidence.sourceRefs);
          section.append(evidenceBlock);
        }
        card.append(section);
      }
      if (entry.nonTeluguScriptAlternativeValues?.length) {
        card.append(element("p", "record-meta", "Not loaded as Telugu alternatives because the CSV value contains another script: " + entry.nonTeluguScriptAlternativeValues.join(" / ")));
      }
      searchResults.append(card);
    }
  }

  async function refreshSearch() {
    try {
      const query = searchInput.value;
      const matches = await store.search(query);
      renderEntries(matches, query.trim());
    } catch (error) {
      searchResults.textContent = error.message || "The Telugu lexicon could not be loaded.";
    }
  }

  async function analyzeText() {
    tokenContainer.replaceChildren();
    const text = textInput.value;
    const tokens = window.TeluguLanguage.tokenizeTelugu(text);
    if (!tokens.length) {
      textStatus.textContent = "No Telugu-script word forms found.";
      return;
    }
    const unique = [...new Set(tokens)];
    textStatus.textContent = unique.length + " distinct Telugu-script forms found.";
    for (const token of unique) {
      const matches = await store.search(token);
      const chip = element("span", "token", token + (matches.length ? " · found in corpus" : " · not yet indexed"));
      tokenContainer.append(chip);
    }
    if (store.getSnapshot().entryCount === 0) {
      textStatus.textContent += " The lexicon is empty, so no word can be verified yet.";
    }
  }

  searchInput.addEventListener("input", refreshSearch);
  analyzeButton.addEventListener("click", analyzeText);

  store.load().then(async snapshot => {
    const references = await store.getReferences();
    referenceById = new Map(references.map(reference => [reference.id, reference]));
    status.textContent = "Telugu lexicon loaded · " + snapshot.entryCount + " pilot entries · " + snapshot.pendingCount + " rows awaiting script or primary-form review · all imported forms remain unreviewed";
    refreshSearch();
  }).catch(error => {
    status.textContent = error.message || "Telugu lexicon unavailable.";
    searchResults.textContent = "The application did not fall back to any other language dataset.";
  });
})();
