"use strict";

const letterWord = `[${WORD_CHARACTERS}]+`;
const sameWord = new RegExp(`${letterWord}(?:['’\\-‐‑]${letterWord})*|[0-9]+(?:[.,][0-9]+)*`, "gu");

function casefold(text) {
  let folded = "";
  for (const character of text) {
    folded += CASE_FOLD.get(character.codePointAt(0)) ?? character;
  }
  return folded;
}

function wordSet(text) {
  return new Set(Array.from(text.matchAll(sameWord), match => casefold(match[0])));
}

function prepareParagraphs(paragraphs) {
  return paragraphs.map(paragraph => ({ ...paragraph, words: wordSet(paragraph.text) }));
}

function compareWords(text, paragraphs) {
  const words = wordSet(text);
  const rows = paragraphs.map(paragraph => {
    const hits = [...words].filter(word => paragraph.words.has(word));
    return { letter: paragraph.letter, hits, score: hits.length };
  });
  const highest = Math.max(...rows.map(row => row.score));
  const winners = rows.filter(row => row.score === highest).map(row => row.letter);
  return { words, rows, winners };
}

function hasUnclearCharacters(text) {
  return /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ud800-\udfff\ufeff\ufffd]/u.test(text);
}

function paragraphLetter(index) {
  return String.fromCharCode(65 + index);
}

function readParagraphs(value) {
  const paragraphs = [];
  let paragraph;
  for (const [index, raw] of value.split(/\r?\n/).entries()) {
    const line = raw.trimStart();
    // 带括号的段标可紧贴正文。裸字母须在行首，后接空格或常见分隔符。
    const wrapped = /^\(([A-Za-z0-9]+)\)[ \t]*|^\[([A-Za-z0-9]+)\][ \t]*/.exec(line);
    const plain = /^(?:([A-Z0-9]+)[.)：:](?=\s|$)|([A-Z])(?=\s|$))[ \t]*/.exec(line);
    const marker = wrapped || plain;
    if (marker) {
      const letter = (marker[1] || marker[2]).toUpperCase();
      if (!/^[A-Z]$/.test(letter)) {
        return { error: `第 ${index + 1} 行的段标「${letter}」不是单个英文字母。` };
      }
      if (paragraphs.some(item => item.letter === letter)) {
        return { error: `第 ${index + 1} 行重复出现 ${letter} 段。若这里是正文，请改用逐段粘贴。` };
      }
      const expected = paragraphLetter(paragraphs.length);
      if (letter !== expected) {
        return { error: `第 ${index + 1} 行识别到 ${letter} 段，此处应为 ${expected}。请核对缺段、顺序或换行。` };
      }
      paragraph = { letter, text: line.slice(marker[0].length) };
      paragraphs.push(paragraph);
    } else if (paragraph) {
      paragraph.text += "\n" + raw;
    } else if (line) {
      return { error: `第 ${index + 1} 行在首个段标之前。请只复制分段正文，并把段标放在行首。` };
    }
  }
  return validateParagraphs(paragraphs);
}

function validateParagraphs(paragraphs) {
  if (paragraphs.length < 2) return { error: "至少需要两个有正文的段落。" };
  for (const { letter, text } of paragraphs) {
    if (hasUnclearCharacters(text)) return { error: `${letter} 段有不可见字符或乱码，请重新粘贴。` };
    if (!wordSet(text).size) return { error: `${letter} 段缺少可识别的正文。` };
  }
  return { paragraphs: paragraphs.map(({ letter, text }) => ({ letter, text: text.trim() })) };
}

function readStatements(value, bareNumbers = false) {
  const statements = [];
  const labels = new Set();
  for (const [index, raw] of value.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;
    if (hasUnclearCharacters(raw)) return { error: `陈述区第 ${index + 1} 行有不可见字符或乱码，请重新粘贴。` };
    const numbered = /^(?:\(([0-9]+)\)|\[([0-9]+)\]|([0-9]+)[.)、:：](?=\s|$))\s*/.exec(line)
      || (bareNumbers ? /^([0-9]+)(?=\s|$)\s*/.exec(line) : null);
    const label = numbered?.slice(1).find(Boolean);
    if (label) {
      const id = label.replace(/^0+(?=\d)/, "");
      if (labels.has(id)) return { error: `陈述区第 ${index + 1} 行的题号 ${label} 重复。` };
      labels.add(id);
    }
    const text = numbered ? line.slice(numbered[0].length) : line;
    if (!wordSet(text).size) return { error: `陈述区第 ${index + 1} 行缺少题干。` };
    statements.push({ label, text });
  }
  return statements.length ? { statements } : { error: "请至少贴一条陈述。" };
}

function referenceStatus(letter, winners) {
  if (!letter) return "尚未核对答案";
  if (!winners.includes(letter)) return "不一致";
  return winners.length > 1 ? "在并列中" : "一致";
}
