"use strict";

(() => {
  const status = document.getElementById("corpus-status");
  const searchInput = document.getElementById("lexicon-search");
  const categoryFilter = document.getElementById("category-filter");
  const searchResults = document.getElementById("search-results");
  const textInput = document.getElementById("text-input");
  const rewriteButton = document.getElementById("rewrite-text");
  const textStatus = document.getElementById("text-status");
  const tokenContainer = document.getElementById("rewrite-details");
  const rewriteOutput = document.getElementById("rewrite-output");
  const copyRewriteButton = document.getElementById("copy-rewrite");
  const pagination = document.getElementById("word-pagination");
  const pageStatus = document.getElementById("word-page-status");
  const previousButton = document.getElementById("word-prev");
  const nextButton = document.getElementById("word-next");
  const sentenceGrid = document.getElementById("contextual-grid");
  const sentenceSearch = document.getElementById("sentence-search");
  const sentenceDomainFilter = document.getElementById("source-domain-filter");
  let sentenceExamples = [];
  const PAGE_SIZE = 20;
  const STORAGE_KEY = "teluguwords-community-preview-v1";

  const store = window.TeluguLexiconStore.createTeluguLexiconStore();
  let allEntries = [];
  let rewriter = null;
  let lastRewriteInput = "";
  let currentPage = 0;
  let referenceById = new Map();
  let communityState = readCommunityState();

  function renderSentenceExamples() {
    if (!sentenceGrid) return;
    const query = String(sentenceSearch?.value || "").normalize("NFC").trim().toLocaleLowerCase();
    const kind = sentenceDomainFilter?.value || "all";
    const visible = sentenceExamples.filter(item => {
      if (kind !== "all" && item.kind !== kind) return false;
      const haystack = [item.english, item.officialTelugu, item.acchaTelugu, item.transliteration,
        item.originalSentence, item.proposedSentence].join(" ").normalize("NFC").toLocaleLowerCase();
      return !query || haystack.includes(query);
    });
    sentenceGrid.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = sentenceExamples.length ? "No matching examples. Try another word or category." : "Loading sentence examples…";
      sentenceGrid.append(empty);
      return;
    }
    visible.forEach(item => {
      const card = document.createElement("article");
      card.className = "bg-white border border-stone-200 rounded-xl p-4 shadow-sm";
      const heading = document.createElement("h3");
      heading.className = "font-semibold text-stone-800";
      heading.textContent = item.english;
      const category = document.createElement("p");
      category.className = "text-xs text-stone-500 mt-1 mb-3";
      category.textContent = item.kind === "department" ? "Government department" : item.kind === "role" ? "Public office / role" : "Public organisation";
      const pair = document.createElement("div");
      pair.className = "grid grid-cols-1 md:grid-cols-2 gap-3";
      const original = document.createElement("div");
      original.className = "rounded-lg bg-stone-50 p-3";
      const originalLabel = document.createElement("p");
      originalLabel.className = "text-xs uppercase tracking-wide text-stone-500 mb-2";
      originalLabel.textContent = "Official Sanskritized Telugu";
      const originalText = document.createElement("p");
      originalText.className = "te leading-7 text-stone-800";
      originalText.textContent = item.originalSentence;
      original.append(originalLabel, originalText);
      const proposed = document.createElement("div");
      proposed.className = "rounded-lg bg-amber-50 p-3";
      const proposedLabel = document.createElement("p");
      proposedLabel.className = "text-xs uppercase tracking-wide text-amber-800 mb-2";
      proposedLabel.textContent = "Pure Dravidian Telugu (Accha Telugu)";
      const proposedText = document.createElement("p");
      proposedText.className = "te leading-7 text-stone-800";
      proposedText.textContent = item.proposedSentence;
      proposed.append(proposedLabel, proposedText);
      pair.append(original, proposed);
      const transliteration = document.createElement("p");
      transliteration.className = "text-xs text-stone-500 mt-3";
      transliteration.textContent = "Roman transliteration: " + item.transliteration;
      const note = document.createElement("p");
      note.className = "text-xs text-stone-500 mt-2";
      note.textContent = "Illustrative sentence pair · wording supplied for community review; naturalness and official usage have not yet been independently verified.";
      card.append(heading, category, pair, transliteration, note);
      sentenceGrid.append(card);
    });
  }

  async function loadSentenceExamples() {
    if (!sentenceGrid) return;
    try {
      const response = await fetch("./telugu-lexicon/government-departments.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("Sentence examples could not be loaded (" + response.status + ").");
      const data = await response.json();
      if (data.schemaVersion !== 1 || data.language !== "te" || !Array.isArray(data.entries) ||
          data.entries.length !== data.entryCount ||
          data.entries.some(item => !item.id || !item.english || !item.officialTelugu || !item.acchaTelugu ||
            !item.originalSentence || !item.proposedSentence || !item.transliteration ||
            !["department", "role", "organization"].includes(item.kind))) {
        throw new Error("Government vocabulary sentence data is invalid.");
      }
      sentenceExamples = data.entries;
      if (sentenceDomainFilter) sentenceDomainFilter.replaceChildren(
        new Option("All categories", "all"),
        new Option("Government departments", "department"),
        new Option("Public offices / roles", "role"),
        new Option("Public organisations", "organization")
      );
      renderSentenceExamples();
    } catch (error) {
      sentenceGrid.textContent = error.message || "Sentence examples are temporarily unavailable.";
    }
  }

  function readCommunityState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        preferences: saved.preferences && typeof saved.preferences === "object" ? saved.preferences : {},
        opinions: saved.opinions && typeof saved.opinions === "object" ? saved.opinions : {},
        improvements: saved.improvements && typeof saved.improvements === "object" ? saved.improvements : {}
      };
    } catch {
      return { preferences: {}, opinions: {}, improvements: {} };
    }
  }

  function saveCommunityState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(communityState));
      return true;
    } catch {
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function getChoiceLabel(entry, choiceId) {
    if (choiceId === "primary") return entry.lemma;
    const candidate = (entry.candidates || []).find(item => item.id === choiceId);
    return candidate ? candidate.form : "";
  }

  function populateCategories() {
    if (!categoryFilter) return;
    const categories = [...new Set(allEntries.map(entry => entry.category).filter(Boolean))].sort();
    categoryFilter.replaceChildren(new Option("All categories", "all"));
    categories.forEach(category => categoryFilter.add(new Option(category, category)));
  }

  function getFilteredEntries() {
    const query = String(searchInput.value || "").normalize("NFC").trim().toLocaleLowerCase();
    const category = categoryFilter ? categoryFilter.value : "all";
    return allEntries.filter(entry => {
      if (category !== "all" && entry.category !== category) return false;
      if (!query) return true;
      const searchable = [
        entry.lemma, entry.gloss, entry.category, entry.sourceWordAsSupplied,
        entry.commonFormalTelugu, entry.transliteration, ...(entry.candidates || []).map(item => item.form)
      ].join(" ").normalize("NFC").toLocaleLowerCase();
      return searchable.includes(query);
    });
  }

  function renderEntries() {
    const filtered = getFilteredEntries();
    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    currentPage = Math.min(currentPage, pageCount - 1);
    const startIndex = currentPage * PAGE_SIZE;
    const pageEntries = filtered.slice(startIndex, startIndex + PAGE_SIZE);

    searchResults.replaceChildren();
    if (!pageEntries.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state col-span-full";
      empty.textContent = searchInput.value.trim()
        ? "No matching Telugu pilot entries. Try another word or meaning."
        : "No Telugu entries are available in this category.";
      searchResults.append(empty);
    }

    pageEntries.forEach(entry => searchResults.append(renderEntryCard(entry)));

    const start = filtered.length ? startIndex + 1 : 0;
    const end = Math.min(startIndex + PAGE_SIZE, filtered.length);
    const stats = document.getElementById("word-stats");
    if (stats) stats.textContent = filtered.length
      ? "Showing " + start + "–" + end + " of " + filtered.length + " entries · " + allEntries.length + " pilot entries in the unified list"
      : "0 entries found";
    if (pagination) pagination.classList.toggle("hidden", filtered.length <= PAGE_SIZE);
    if (pageStatus) pageStatus.textContent = filtered.length
      ? "Showing " + start + "–" + end + " of " + filtered.length + " words · Page " + (currentPage + 1) + " of " + pageCount
      : "No entries to display";
    if (previousButton) previousButton.disabled = currentPage === 0;
    if (nextButton) nextButton.disabled = currentPage >= pageCount - 1;
  }

  function renderEntryCard(entry) {
    const card = document.createElement("article");
    card.className = "word-card bg-white border border-amber-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow";
    card.dataset.entryId = entry.id;

    const selected = communityState.preferences[entry.id];
    const choices = [
      { id: "primary", form: entry.lemma, label: entry.category === "Public Place Signboards" ? "Accha Telugu · review pending" : "Native Telugu · review pending" },
      ...(entry.candidates || []).map(candidate => ({
        id: candidate.id, form: candidate.form, label: "Telugu alternative · review pending"
      }))
    ];

    const candidateButtons = choices.map(choice => {
      const active = selected === choice.id;
      return '<button type="button" class="preference-choice ' +
        (active ? "preference-choice-active" : "") +
        '" data-action="preference" data-entry-id="' + escapeHtml(entry.id) +
        '" data-choice-id="' + escapeHtml(choice.id) + '" aria-pressed="' + active + '">' +
        '<span class="choice-check" aria-hidden="true">' + (active ? "✓" : "") + '</span>' +
        '<span class="choice-content"><span class="te text-base font-semibold">' + escapeHtml(choice.form) + '</span>' +
        '<span class="choice-meta">' + escapeHtml(choice.label) + (active ? " · Your preference" : " · Vote (local preview)") + '</span></span>' +
        '</button>';
    }).join("");

    const opinion = communityState.opinions[entry.id] || "";
    const improvement = communityState.improvements[entry.id] || "";
    const hasCommunityDraft = Boolean(opinion || improvement);

    card.innerHTML =
      '<div class="flex items-start justify-between gap-2 mb-3">' +
        '<span class="text-xs font-bold uppercase tracking-wide text-red-800 bg-yellow-100 px-2 py-1 rounded-full">' + escapeHtml(entry.category || "Uncategorised") + '</span>' +
        '<span class="text-xs text-stone-400">Review pending</span>' +
      '</div>' +
      '<div class="mb-3">' +
        '<p class="text-xs font-semibold text-red-700 mb-0.5">' + (entry.category === "Public Place Signboards" ? "English Sign Text" : "Word used in Kannada") + '</p>' +
        '<p class="text-2xl font-semibold text-red-900 break-words">' + escapeHtml(entry.sourceWordAsSupplied || "—") + '</p>' +
        (entry.category === "Public Place Signboards"
          ? '<p class="text-xs font-semibold text-stone-500 mt-2 mb-0.5">Common / Formal Telugu</p><p class="te text-base text-stone-800">' + escapeHtml(entry.commonFormalTelugu || "—") + '</p>'
          : '<p class="text-sm text-stone-600 mt-1">' + escapeHtml(entry.gloss) + '</p>') +
      '</div>' +
      '<section class="rounded-xl bg-yellow-50/70 border border-yellow-200 px-3 py-3">' +
        '<h3 class="text-xs font-semibold uppercase tracking-wide text-stone-600 mb-2">' + (entry.category === "Public Place Signboards" ? "Pure Dravidian Telugu (Accha Telugu)" : "Suggested Telugu Alternatives") + '</h3>' +
        '<div class="grid grid-cols-[112px_1fr] gap-2 py-2 border-b border-stone-100"><span class="text-xs text-stone-500">' + (entry.category === "Public Place Signboards" ? "Accha Telugu" : "Native Telugu") + '</span><span class="te text-base text-stone-800">' + escapeHtml(entry.lemma) + (entry.transliteration ? '<span class="block text-xs text-stone-500 mt-1">' + escapeHtml(entry.transliteration) + '</span>' : '') + '</span></div>' +
        (choices.length > 1 ? '<div class="flex flex-col gap-2 mt-2">' + candidateButtons + '</div>' : '') +
      '</section>' +
      '<div class="mt-3 pt-3 border-t border-stone-100">' +
        '<p class="text-xs text-stone-500 mb-2">Choose one option for this word · you can change your vote</p>' +
        '<div class="flex flex-wrap items-center gap-x-5 gap-y-2">' +
          '<button type="button" data-action="toggle-improve" data-entry-id="' + escapeHtml(entry.id) + '" class="text-sm font-medium text-amber-700 hover:text-amber-900">Improve</button>' +
          '<button type="button" data-action="toggle-opinion" data-entry-id="' + escapeHtml(entry.id) + '" class="text-sm font-medium text-sky-700 hover:text-sky-900">Your opinion' + (hasCommunityDraft ? " · saved on this device" : "") + '</button>' +
        '</div>' +
        '<div hidden class="mt-3 p-3 bg-stone-50 rounded-lg border border-stone-200" data-panel="improve">' +
          '<label class="block text-xs text-stone-600 mb-1">Suggest a better Telugu alternative</label>' +
          '<input type="text" maxlength="120" class="field te" data-input="improve" value="' + escapeHtml(improvement) + '" placeholder="మీరు సూచించే తెలుగు పదం…">' +
          '<div class="flex flex-wrap gap-2 mt-2">' +
            '<button type="button" data-action="save-improve" data-entry-id="' + escapeHtml(entry.id) + '" class="px-4 py-1.5 text-sm rounded-lg bg-amber-600 text-white">Add</button>' +
            '<button type="button" data-action="cancel-improve" class="px-4 py-1.5 text-sm rounded-lg border border-stone-300">Cancel</button>' +
          '</div>' +
          '<p class="text-xs text-stone-500 mt-2">Your suggestion is saved only in this browser. It is not yet submitted for public review or voting.</p>' +
        '</div>' +
        '<div hidden class="mt-3 p-3 bg-sky-50 rounded-lg border border-sky-200" data-panel="opinion">' +
          '<p class="text-xs text-stone-600 mb-2">Share your opinion about this word or its suggested alternatives.</p>' +
          '<textarea maxlength="1200" rows="3" class="field" data-input="opinion" placeholder="Write your thoughts (up to 1,200 characters)…">' + escapeHtml(opinion) + '</textarea>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 mt-2">' +
            '<span class="text-xs text-stone-500">No login required for this local preview. Your note stays in this browser.</span>' +
            '<div class="flex items-center gap-2">' +
              '<button type="button" data-action="save-opinion" data-entry-id="' + escapeHtml(entry.id) + '" class="px-4 py-1.5 text-sm rounded-lg bg-sky-700 text-white">Post comment</button>' +
              '<button type="button" data-action="cancel-opinion" class="px-4 py-1.5 text-sm rounded-lg border border-stone-300">Cancel</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    return card;
  }

  function savePreference(entryId, choiceId) {
    const entry = allEntries.find(item => item.id === entryId);
    if (!entry || !getChoiceLabel(entry, choiceId)) return;
    communityState.preferences[entryId] = choiceId;
    if (!saveCommunityState()) {
      status.textContent = "Your browser could not save this preference. Check local storage settings.";
      return;
    }
    renderEntries();
  }

  searchResults.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const card = button.closest(".word-card");
    if (!card) return;
    const entryId = button.dataset.entryId || card.dataset.entryId;
    const action = button.dataset.action;

    if (action === "preference") {
      savePreference(entryId, button.dataset.choiceId);
      return;
    }
    if (action === "toggle-improve") {
      const panel = card.querySelector('[data-panel="improve"]');
      panel.hidden = !panel.hidden;
      return;
    }
    if (action === "toggle-opinion") {
      const panel = card.querySelector('[data-panel="opinion"]');
      panel.hidden = !panel.hidden;
      return;
    }
    if (action === "save-improve") {
      const value = card.querySelector('[data-input="improve"]').value.trim();
      if (!value) { card.querySelector('[data-input="improve"]').focus(); return; }
      communityState.improvements[entryId] = value;
      if (saveCommunityState()) {
        status.textContent = "Suggestion draft saved on this device. It has not been submitted for public review.";
        renderEntries();
      }
      return;
    }
    if (action === "save-opinion") {
      const value = card.querySelector('[data-input="opinion"]').value.trim();
      if (!value) { card.querySelector('[data-input="opinion"]').focus(); return; }
      communityState.opinions[entryId] = value;
      if (saveCommunityState()) {
        status.textContent = "Your comment has been saved on this device only; it has not been published publicly.";
        renderEntries();
      }
      return;
    }
    if (action === "cancel-improve" || action === "cancel-opinion") {
      const panel = button.closest("[data-panel]");
      panel.hidden = true;
    }
  });

  function addReferences(parent, ids) {
    for (const id of [...new Set(ids || [])]) {
      const reference = referenceById.get(id);
      if (!reference) continue;
      const title = reference.title + (reference.locator ? " · " + reference.locator : "");
      const node = document.createElement(reference.url ? "a" : "span");
      node.className = "source-link";
      node.textContent = title;
      if (reference.url) {
        node.href = reference.url;
        node.target = "_blank";
        node.rel = "noopener noreferrer";
      }
      parent.append(node);
    }
  }

  function renderRewriteResult(result) {
    rewriteOutput.value = result.text;
    tokenContainer.replaceChildren();
    textStatus.textContent = result.replacements
      ? result.replacements + " exact word match(es) rewritten."
      : "No unambiguous exact vocabulary matches were found.";
    if (result.ambiguous.length) {
      textStatus.textContent += " " + result.ambiguous.length +
        " word(s) need your choice.";
    }

    if (!result.replacements && !result.ambiguous.length) {
      const note = document.createElement("p");
      note.className = "text-sm text-stone-600";
      note.textContent = "No words were changed. Words outside the dictionary are kept as written.";
      tokenContainer.append(note);
    }
    if (result.changes.length) {
      const heading = document.createElement("p");
      heading.className = "text-sm font-semibold text-stone-700 mb-2";
      heading.textContent = "Changes made";
      tokenContainer.append(heading);
      result.changes.forEach(change => {
        const item = document.createElement("p");
        item.className = "text-sm text-stone-700";
        item.textContent = change.source + " → " + change.target +
          (change.count > 1 ? " · " + change.count + " occurrences" : "");
        tokenContainer.append(item);
      });
    }
    if (result.ambiguousOptions.length) {
      const heading = document.createElement("p");
      heading.className = "text-sm font-semibold text-amber-800 mt-3 mb-1";
      heading.textContent = "Choose the Telugu equivalent for these words";
      tokenContainer.append(heading);
      result.ambiguousOptions.forEach(item => {
        const row = document.createElement("label");
        row.className = "flex flex-wrap items-center gap-2 text-sm text-stone-700 py-1";
        const source = document.createElement("span");
        source.className = "te font-semibold";
        source.textContent = item.source + " →";
        const select = document.createElement("select");
        select.className = "rounded-lg border border-stone-300 bg-white px-2 py-1 te";
        select.dataset.sourceWord = item.source;
        select.add(new Option("Choose an equivalent…", ""));
        item.options.forEach(option => select.add(new Option(option, option)));
        row.append(source, select);
        tokenContainer.append(row);
      });
      const apply = document.createElement("button");
      apply.type = "button";
      apply.dataset.action = "apply-rewrite-choices";
      apply.className = "mt-2 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white";
      apply.textContent = "Apply selected words";
      tokenContainer.append(apply);
    }
  }

  function analyzeText() {
    tokenContainer.replaceChildren();
    rewriteOutput.value = "";
    lastRewriteInput = textInput.value;
    if (!lastRewriteInput.trim()) {
      textStatus.textContent = "Enter Telugu text to rewrite.";
      return;
    }
    if (!rewriter) {
      textStatus.textContent = "The Telugu vocabulary is still loading. Please try again in a moment.";
      return;
    }
    renderRewriteResult(rewriter.rewrite(lastRewriteInput));
  }

  tokenContainer.addEventListener("click", event => {
    const button = event.target.closest('[data-action="apply-rewrite-choices"]');
    if (!button || !rewriter) return;
    const choices = {};
    tokenContainer.querySelectorAll("select[data-source-word]").forEach(select => {
      if (select.value) choices[select.dataset.sourceWord] = select.value;
    });
    renderRewriteResult(rewriter.rewrite(lastRewriteInput, choices));
  });
  async function copyRewrittenText() {
    const value = rewriteOutput.value;
    if (!value.trim()) {
      textStatus.textContent = "Rewrite some text before copying.";
      return;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
        textStatus.textContent = "Rewritten Telugu text copied to the clipboard.";
      } else {
        rewriteOutput.focus();
        rewriteOutput.select();
        const copied = document.execCommand("copy");
        textStatus.textContent = copied
          ? "Rewritten Telugu text copied to the clipboard."
          : "Select the rewritten text and copy it.";
      }
    } catch {
      rewriteOutput.focus();
      rewriteOutput.select();
      textStatus.textContent = "Select the rewritten text and copy it.";
    }
  }

  searchInput.addEventListener("input", () => { currentPage = 0; renderEntries(); });
  categoryFilter.addEventListener("change", () => { currentPage = 0; renderEntries(); });
  previousButton.addEventListener("click", () => {
    currentPage = Math.max(0, currentPage - 1);
    renderEntries();
    document.getElementById("words-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  nextButton.addEventListener("click", () => {
    currentPage += 1;
    renderEntries();
    document.getElementById("words-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  rewriteButton.addEventListener("click", analyzeText);
  copyRewriteButton.addEventListener("click", copyRewrittenText);
  sentenceSearch?.addEventListener("input", renderSentenceExamples);
  sentenceDomainFilter?.addEventListener("change", renderSentenceExamples);
  loadSentenceExamples();

  store.load().then(async snapshot => {
    allEntries = snapshot.entries;
    rewriter = window.TeluguRewriter.createTeluguRewriter(allEntries);
    const references = await store.getReferences();
    referenceById = new Map(references.map(reference => [reference.id, reference]));
    populateCategories();
    status.textContent = allEntries.length + " Telugu vocabulary entries loaded and available for exact-match rewriting.";
    renderEntries();
  }).catch(error => {
    status.textContent = error.message || "Telugu lexicon unavailable.";
    searchResults.textContent = "The Telugu lexicon could not be loaded. No other language dataset was used as a fallback.";
  });
})();
