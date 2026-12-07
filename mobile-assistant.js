/* KannadaWords mobile-first inline assistant for the existing Tab 4 editor.
   Local-only matching: no text is sent to a server while typing. */
(() => {
  "use strict";
  async function start() {
    await window.KannadaLexiconStore.ready();
    const input = document.getElementById("achcha-input");
    if (!input || typeof window.buildAchchaLexicon !== "function") return;

    let panel = document.getElementById("kw-mobile-suggestions");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "kw-mobile-suggestions";
      panel.className = "mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3";
      panel.hidden = true;
      panel.setAttribute("aria-live", "polite");
      panel.innerHTML = '<div class="flex items-center justify-between gap-2"><strong class="text-sm text-stone-800">ಪದ ಸೂಚನೆಗಳು · Word suggestions</strong><span class="text-xs text-stone-500" id="kw-mobile-count"></span></div><div id="kw-mobile-content" class="mt-2 space-y-2"></div><p class="mt-2 text-xs text-stone-500">ಸೂಚನೆಗಳು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಹೊಂದಿಸಲಾಗುತ್ತವೆ. ಆಯ್ಕೆ ಮಾಡಿದಾಗ ಮಾತ್ರ ಪದ ಬದಲಾಗುತ್ತದೆ.</p>';
      input.insertAdjacentElement("afterend", panel);
    }

    const count = panel.querySelector("#kw-mobile-count");
    const content = panel.querySelector("#kw-mobile-content");
    const KANNADA_WORD = /^[\u0C80-\u0CFF]+$/u;

    function getEditorPlainText() {
      if (typeof input.value === "string") return input.value;
      return String(input.textContent || "").replace(/\u00a0/g, " ");
    }

    function getCaretOffset(text) {
      if (typeof input.selectionStart === "number") return input.selectionStart;
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !input.contains(sel.anchorNode)) return text.length;
      const range = document.createRange();
      range.selectNodeContents(input);
      range.setEnd(sel.anchorNode, sel.anchorOffset);
      return range.toString().length;
    }

    function replaceRangeInEditor(replacement, start, end) {
      if (typeof input.setRangeText === "function") {
        input.focus();
        input.setRangeText(replacement, start, end, "end");
        input.dispatchEvent(new Event("input", { bubbles: true }));
        return;
      }
      const current = getEditorPlainText();
      const updated = current.slice(0, start) + replacement + current.slice(end);
      input.textContent = updated;
      input.focus();
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }

    function currentWord() {
      const text = getEditorPlainText();
      const caret = Math.max(0, Math.min(text.length, getCaretOffset(text)));
      let pivot = caret;
      if (pivot > 0 && !/[\u0C80-\u0CFF]/u.test(text[pivot - 1])) {
        let previous = pivot - 1;
        while (previous >= 0 && /[\s.,!?;:()[\]{}"']/u.test(text[previous])) previous--;
        if (previous >= 0 && /[\u0C80-\u0CFF]/u.test(text[previous])) pivot = previous + 1;
      }
      let start = pivot, end = pivot;
      while (start > 0 && /[\u0C80-\u0CFF]/u.test(text[start - 1])) start--;
      while (end < text.length && /[\u0C80-\u0CFF]/u.test(text[end])) end++;
      const word = text.slice(start, end).normalize("NFC");
      return word && KANNADA_WORD.test(word) ? { word, start, end } : null;
    }

    function hide() {
      panel.hidden = true;
      content.replaceChildren();
    }

    function showMatches() {
      const current = currentWord();
      if (!current || current.word.length < 2) return hide();

      const getStems = window.KannadaLexiconStore.getStemCandidates || (t => [{ stem: t, suffix: "", inflected: false }]);
      const inflect = window.KannadaLexiconStore.inflectCandidateWord || (w => w);
      const stemCandidates = getStems(current.word);

      let matchedEntry = null;
      let matchedStemInfo = stemCandidates[0];
      try {
        const lexicon = window.buildAchchaLexicon(current.word);
        for (const cand of stemCandidates) {
          const found = lexicon.find(entry =>
            (entry.sourceForms || []).some(form => String(form).normalize("NFC") === cand.stem)
          );
          if (found) {
            matchedEntry = found;
            matchedStemInfo = cand;
            break;
          }
        }
      } catch (error) {
        console.warn("KannadaWords local matcher:", error);
        return hide();
      }

      const rawCandidates = (matchedEntry?.candidates || []).filter(candidate => candidate.word);
      const candidates = rawCandidates
        .map(candidate => ({
          ...candidate,
          word: matchedStemInfo.suffix ? inflect(candidate.word, matchedStemInfo.suffix) : candidate.word
        }))
        .filter(candidate => candidate.word && candidate.word !== current.word);

      if (!candidates.length) return hide();

      if (count) count.textContent = "1 ಪದ ಕಂಡುಬಂದಿದೆ";
      content.replaceChildren();
      const source = document.createElement("div");
      source.className = "kn text-base font-semibold text-red-900";
      source.textContent = matchedStemInfo.inflected
        ? `${current.word} (stem: ${matchedStemInfo.stem})`
        : current.word;
      content.append(source);

      candidates.slice(0, 6).forEach(candidate => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-left active:bg-amber-100";
        const word = document.createElement("span");
        word.className = "kn block text-base font-semibold text-stone-900";
        word.textContent = candidate.word;
        button.append(word);
        if (candidate.note) {
          const note = document.createElement("span");
          note.className = "block text-xs text-stone-500 mt-1";
          note.textContent = candidate.note;
          button.append(note);
        }
        button.addEventListener("mousedown", event => event.preventDefault());
        button.addEventListener("click", () => {
          replaceRangeInEditor(candidate.word, current.start, current.end);
        });
        content.append(button);
      });
      panel.hidden = false;
    }

    input.addEventListener("input", showMatches);
    input.addEventListener("click", showMatches);
    input.addEventListener("keyup", showMatches);
    input.addEventListener("select", showMatches);
    input.addEventListener("compositionend", showMatches);
    input.addEventListener("blur", () => {
      window.setTimeout(() => {
        if (!panel.contains(document.activeElement)) hide();
      }, 180);
    });
    panel.addEventListener("mousedown", event => event.preventDefault());
    panel.addEventListener("touchstart", () => {}, { passive: true });
  }
  start().catch(error => console.warn("KannadaWords lexicon is not ready for mobile suggestions:", error));
})();
