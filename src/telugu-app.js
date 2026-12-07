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

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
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
      card.append(element("span", "pill", entry.category));
      for (const candidate of entry.candidates || []) {
        const line = element("p", "muted", candidate.form + " · " + candidate.reviewStatus);
        card.append(line);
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
      const chip = element("span", "token", token + (matches.length ? " · found" : " · not yet indexed"));
      tokenContainer.append(chip);
    }
    if (store.getSnapshot().entryCount === 0) {
      textStatus.textContent += " The lexicon is empty, so no word can be verified yet.";
    }
  }

  searchInput.addEventListener("input", refreshSearch);
  analyzeButton.addEventListener("click", analyzeText);

  store.load().then(snapshot => {
    status.textContent = snapshot.entryCount === 0
      ? "Telugu lexicon loaded · 0 published entries · research and source review in progress"
      : "Telugu lexicon loaded · " + snapshot.entryCount + " entries";
    refreshSearch();
  }).catch(error => {
    status.textContent = error.message || "Telugu lexicon unavailable.";
    searchResults.textContent = "The application did not fall back to any other language dataset.";
  });
})();
