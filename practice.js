"use strict";

const find = id => document.getElementById(id);
const practice = find("practice");
const article = find("article");
const statements = find("statements");
const bareNumbers = find("bare-numbers");
const manual = find("manual");
const fields = find("manual-fields");
const preview = find("paragraph-preview");
const feedback = find("feedback");
const results = find("results");
const cards = find("result-cards");
const add = find("add-paragraph");
const remove = find("remove-paragraph");

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function paragraphInput() {
  if (!manual.open) return readParagraphs(article.value);
  return validateParagraphs(Array.from(fields.querySelectorAll("textarea"), (input, index) => ({
    letter: paragraphLetter(index),
    text: input.value
  })));
}

function showPreview() {
  const empty = !manual.open && !article.value.trim();
  const parsed = empty ? {} : paragraphInput();
  preview.classList.toggle("error", Boolean(parsed.error));
  if (empty) {
    preview.textContent = "";
  } else if (parsed.error) {
    preview.textContent = manual.open ? parsed.error : `未能解析。${parsed.error} 可以逐段粘贴。`;
  } else {
    const letters = parsed.paragraphs.map(paragraph => paragraph.letter).join("、");
    preview.textContent = `识别到 ${parsed.paragraphs.length} 段（${letters}）。请和原文核对。`;
  }
}

function resetResults() {
  cards.replaceChildren();
  results.hidden = true;
  feedback.hidden = true;
  feedback.textContent = "";
}

function updateInput() {
  resetResults();
  showPreview();
}

function updateManualButtons() {
  add.disabled = fields.children.length >= 26;
  remove.disabled = fields.children.length <= 2;
}

function addField() {
  const letter = paragraphLetter(fields.children.length);
  const label = element("label", `${letter} 段`, "manual-row");
  const input = element("textarea");
  input.rows = 2;
  input.lang = "en";
  input.translate = false;
  input.spellcheck = false;
  input.setAttribute("autocomplete", "off");
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocorrect", "off");
  label.append(input);
  fields.append(label);
  updateManualButtons();
  return input;
}

function clearInputs() {
  article.disabled = false;
  article.value = "";
  statements.value = "";
  bareNumbers.checked = false;
  manual.open = false;
  fields.replaceChildren();
  addField();
  addField();
  resetResults();
  showPreview();
}

function markEnglish(node, text, hits) {
  node.lang = "en";
  node.translate = false;
  let start = 0;
  for (const match of text.matchAll(sameWord)) {
    if (!hits.has(casefold(match[0]))) continue;
    node.append(text.slice(start, match.index), element("mark", match[0]));
    start = match.index + match[0].length;
  }
  node.append(text.slice(start));
}

function candidateRow(row, paragraph, highest, total) {
  const item = element("li", "", highest ? "candidate highest" : "candidate");
  const line = element("div", "", "candidate-line");
  const words = element("span", row.hits.length ? row.hits.join(" · ") : "无", "words");
  if (row.hits.length) words.lang = "en";
  words.translate = false;
  const meter = element("meter");
  meter.max = total;
  meter.value = row.score;
  meter.setAttribute("aria-hidden", "true");
  line.append(element("strong", row.letter), words, meter, element("span", `${row.score} 个`, "count"));
  const detail = element("details");
  const original = element("p", "", "source-text");
  markEnglish(original, paragraph.text, new Set(row.hits));
  detail.append(element("summary", highest ? "最高 · 看原段" : "看原段"), original);
  item.append(line, detail);
  return item;
}

function letterChoice(labelText, paragraphPool) {
  const label = element("label", labelText);
  const select = element("select");
  select.setAttribute("autocomplete", "off");
  select.append(new Option("—", ""));
  for (const { letter } of paragraphPool) select.append(new Option(letter, letter));
  label.append(select);
  return { label, select };
}

function resultCard(statement, index, paragraphPool) {
  const comparison = compareWords(statement.text, paragraphPool);
  const { words, rows, winners } = comparison;
  const card = element("article", "", "card result-card");
  const query = element("p", "", "query");
  markEnglish(query, statement.text, new Set(rows.flatMap(row => row.hits)));
  const highest = element("p");
  highest.append(element("strong", `词面最高候选：${winners.join("、")}`));
  card.append(element("h3", `陈述 ${statement.label ?? index + 1}`), query, highest);
  if (winners.length > 1) {
    card.append(element("p", "这些段落的相同词一样多，词面无法区分。"));
  }
  const candidates = element("ul", "", "candidates");
  candidates.setAttribute("aria-label", "按原文顺序列出各段");
  rows.forEach((row, index) => {
    candidates.append(candidateRow(row, paragraphPool[index], winners.includes(row.letter), words.size));
  });

  const review = element("div", "", "review");
  const self = letterChoice("自己选的段（可选）", paragraphPool);
  const reference = letterChoice("自备参考字母（可选）", paragraphPool);
  const status = element("p", referenceStatus("", winners), "muted");
  status.setAttribute("role", "status");
  reference.select.addEventListener("change", () => {
    status.textContent = referenceStatus(reference.select.value, winners);
  });
  review.append(self.label, reference.label, status);
  const prompt = element("p");
  prompt.append(element("strong", "回原文核对：说的是谁、做了什么、有什么条件或结果？"));
  card.append(candidates, review, prompt);
  return card;
}

function score() {
  resetResults();
  const parsed = paragraphInput();
  const questions = readStatements(statements.value, bareNumbers.checked);
  if (parsed.error || questions.error) {
    feedback.textContent = parsed.error && !manual.open
      ? `${parsed.error} 可以逐段粘贴。`
      : parsed.error || questions.error;
    feedback.hidden = false;
    if (parsed.error) {
      const input = manual.open ? fields.querySelector("textarea") : article;
      input.focus();
    } else {
      statements.focus();
    }
    return;
  }

  const paragraphs = prepareParagraphs(parsed.paragraphs);
  const rendered = questions.statements.map((statement, index) => resultCard(statement, index, paragraphs));
  cards.replaceChildren(...rendered);
  results.hidden = false;
  find("result-title").focus();
}

clearInputs();
practice.hidden = false;
article.addEventListener("input", updateInput);
statements.addEventListener("input", resetResults);
bareNumbers.addEventListener("change", resetResults);
fields.addEventListener("input", updateInput);
manual.addEventListener("toggle", () => {
  article.disabled = manual.open;
  updateInput();
});
add.addEventListener("click", () => {
  addField().focus();
  updateInput();
});
remove.addEventListener("click", () => {
  fields.lastElementChild.remove();
  updateManualButtons();
  fields.lastElementChild.querySelector("textarea").focus();
  updateInput();
});
find("score").addEventListener("click", score);
find("clear").addEventListener("click", () => {
  clearInputs();
  article.focus();
});
window.addEventListener("pagehide", clearInputs);
window.addEventListener("pageshow", event => {
  if (event.persisted) clearInputs();
});
