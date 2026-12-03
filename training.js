"use strict";

const screen = document.querySelector("#screen");
const storageWarning = document.querySelector("#storage-warning");
const storagePrefix = "xyjy-zhaoxiangtongci-v1.";
const temporary = new Map();
const word = /[\p{L}]+(?:['’\-‐‑][\p{L}]+)*|[0-9]+(?:[.,][0-9]+)*/gu;
const countingRule = "同一个词反复出现仍只计一次。大小写不分；相同的人名、数字也各计一次，和其他词一样，不额外加权。不合并相似词或词尾变形。";

function escapeHTML(text) {
  const chars = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"};
  return String(text).replace(/[&<>"']/g, char => chars[char]);
}

function show(html) {
  screen.innerHTML = html;
  screen.querySelector("[data-focus]").focus();
}

function link(label, href, secondary = false) {
  return `<a class="button${secondary ? " secondary" : ""}" href="${href}">${label}</a>`;
}

function button(label, action, secondary = false) {
  return `<button class="button${secondary ? " secondary" : ""}" type="button" data-action="${action}">${label}</button>`;
}

function onClick(action, handler) {
  screen.querySelector(`[data-action="${action}"]`)?.addEventListener("click", handler);
}

function readProgress(group) {
  const key = storagePrefix + group.id;
  let stored = temporary.get(key);
  if (!temporary.has(key)) {
    try {
      stored = JSON.parse(localStorage.getItem(key));
    } catch (error) {
      if (!(error instanceof SyntaxError)) storageWarning.hidden = false;
    }
  }

  const answers = [];
  for (const answer of Array.isArray(stored?.answers) ? stored.answers : []) {
    if (answers.length === group.questions.length || !Object.hasOwn(group.paragraphs, answer)) break;
    answers.push(answer);
  }
  const reviewing = answers.length > 0 && stored?.reviewing === true;
  return {answers, reviewing};
}

function writeProgress(group, progress) {
  const key = storagePrefix + group.id;
  try {
    if (progress) localStorage.setItem(key, JSON.stringify(progress));
    else localStorage.removeItem(key);
    temporary.delete(key);
  } catch {
    temporary.set(key, progress);
    storageWarning.hidden = false;
  }
}

function home() {
  const cards = pack.groups.map(group => {
    const {answers, reviewing} = readProgress(group);
    const done = answers.length === group.questions.length && !reviewing;
    const label = done ? "查看练习结果" : answers.length ? "继续练习" : "开始练习";
    return `<section class="train-card">
      <h2>${escapeHTML(group.title)}</h2>
      <p>${group.hintMode ? "带词面提示" : "独立找线索"} · 已作答 ${answers.length}／${group.questions.length}</p>
      ${link(label, "#" + group.id)}
    </section>`;
  }).join("");

  show(`<article class="training">
    <section class="hero">
      <h1 tabindex="-1" data-focus>${escapeHTML(pack.title)}</h1>
      <p class="lede">这是用原创题做的方法体验，没有证据表明练这八题能提高考试分数。</p>
    </section>
    <p class="exam-reminder">如果你准备考四级或六级，长篇匹配中遇到一条难以理解的陈述，有一个未经验证的考场提醒：可以试着先找相同词，再回原文核对。<strong>已经有把握的题，按自己熟悉的办法做。</strong></p>
    <p class="counting-rule">${countingRule}</p>
    <p>一段可对应多题，也可不对应任何题。</p>
    <div class="grid">${cards}</div>
    <footer class="training-footer">
      <details>
        <summary>研究依据与适用范围</summary>
        <p>在 32 份四级、33 份六级历史卷中，多源一致参考答案覆盖 289／320、281／330 题。
        相比在合法段中随机作答，找相同词对整卷百分制卷面分的平均已知贡献分别是 +5.17 和 +5.22 分。
        独立新卷和真实考生等时练习的净收益仍待验证。</p>
      </details>
      <p>作答进度只保存在当前浏览器。</p>
      ${button("清除本机进度", "clear", true)}
    </footer>
  </article>`);
  onClick("clear", () => {
    if (!window.confirm("清除这两组在本机浏览器的作答进度？")) return;
    pack.groups.forEach(group => writeProgress(group, null));
    home();
  });
}

function marked(text, hits) {
  let result = "", offset = 0;
  for (const match of text.matchAll(word)) {
    const term = escapeHTML(match[0]);
    result += escapeHTML(text.slice(offset, match.index));
    result += hits.has(match[0].toLowerCase()) ? `<mark>${term}</mark>` : term;
    offset = match.index + match[0].length;
  }
  return result + escapeHTML(text.slice(offset));
}

function paragraph(letter, html) {
  return `<span class="letter">${letter}</span><span class="english" lang="en">${html}</span>`;
}

function questionView(group, question, index) {
  const options = Object.entries(group.paragraphs).map(([letter, text]) =>
    `<label class="option"><input type="radio" name="answer" value="${letter}" required>
      <span>${paragraph(letter, escapeHTML(text))}</span></label>`
  ).join("");

  return `<h2 tabindex="-1" data-focus>第 ${index + 1} 题，共 ${group.questions.length} 题</h2>
    ${group.hintMode && question.hint ? `<p class="small">词面提示　${escapeHTML(question.hint)}</p>` : ""}
    <p class="statement" lang="en">${escapeHTML(question.statement)}</p>
    <form id="answer">
      <fieldset><legend>哪一段与这条陈述相符？</legend><div class="choices">${options}</div></fieldset>
      <div class="actions"><button class="button" type="submit">提交答案</button></div>
    </form>`;
}

function feedback(group, question, selected, index) {
  const entries = Object.entries(question.overlap);
  const top = Math.max(...entries.map(([, words]) => words.length));
  const winners = entries.filter(([, words]) => words.length === top).map(([letter]) => letter);
  const tied = winners.length === entries.length ? "各段同分，词面线索无法区分这些段落。历史程序在全部合法段中均匀随机作答。"
    : winners.length > 1 ? "最高段并列，先保留这些候选。历史程序在并列段中均匀随机作答。" : "";
  const allHits = new Set(entries.flatMap(([, words]) => words));
  const counts = entries.map(([letter, words]) => `<li>${letter} · ${words.length} 词</li>`).join("");
  const paragraphs = entries.map(([letter, words]) =>
    `<p>${paragraph(letter, marked(group.paragraphs[letter], new Set(words)))}</p>`).join("");
  const answerText = group.paragraphs[question.answer];
  const evidenceStart = answerText.indexOf(question.evidence);
  const markedEvidence = escapeHTML(answerText.slice(0, evidenceStart))
    + `<mark>${escapeHTML(question.evidence)}</mark>`
    + escapeHTML(answerText.slice(evidenceStart + question.evidence.length));
  const correct = selected === question.answer;
  const selectedText = correct ? "" : `<details><summary>你选的 ${selected} 段</summary>
    <p>${paragraph(selected, escapeHTML(group.paragraphs[selected]))}</p></details>`;

  return `<h2 tabindex="-1" data-focus>第 ${index + 1} 题反馈</h2>
    <p class="statement" lang="en">${marked(question.statement, allHits)}</p>
    <section class="feedback" aria-labelledby="lexical-heading">
      <h3 id="lexical-heading">词面线索</h3>
      <p class="counting-rule">${countingRule}</p>
      <ul class="counts" aria-label="各段相同词数">${counts}</ul>
      <p class="note" id="lexical-winners">词面最高候选　${winners.join("、")}</p>
      ${tied ? `<p>${tied}</p>` : ""}
      <details><summary>查看各段标亮的相同词</summary>${paragraphs}</details>
    </section>
    <section class="feedback" aria-labelledby="semantic-heading">
      <h3 id="semantic-heading">语义核对</h3>
      <p class="${correct ? "note" : "correction"}" id="verdict">${correct ? `你选的 ${selected} 段与陈述相符。`
        : `你选了 ${selected} 段。与陈述相符的是 ${question.answer} 段。`}</p>
      <p>${escapeHTML(question.semantic)}</p>
      <details open><summary>原文依据</summary><p>${paragraph(question.answer, markedEvidence)}</p></details>
      ${selectedText}
    </section>
    <div class="actions">${button(index + 1 === group.questions.length ? "完成本组" : "下一题", "advance")}</div>`;
}

function groupView(group) {
  const progress = readProgress(group);
  const {answers, reviewing} = progress;
  const index = answers.length - Number(reviewing);
  const question = group.questions[index];
  let body;
  if (reviewing) {
    body = feedback(group, question, answers[index], index);
  } else if (question) {
    body = questionView(group, question, index);
  } else {
    const correct = group.questions.filter((item, i) => item.answer === answers[i]).length;
    body = `<h2 tabindex="-1" data-focus>本组已完成</h2>
      <p>与原文核对一致 ${correct}／${group.questions.length} 题。</p>
      <div class="actions">${link("返回训练首页", "#home")}${button("重做本组", "restart", true)}</div>`;
  }

  show(`<article class="training">
    <p class="trail"><a href="#home">训练首页</a></p>
    <h1>${escapeHTML(group.title)}</h1>
    <section class="panel">${body}</section>
  </article>`);

  const form = screen.querySelector("#answer");
  form?.addEventListener("submit", event => {
    event.preventDefault();
    const selected = new FormData(form).get("answer");
    if (!Object.hasOwn(group.paragraphs, selected)) return;
    writeProgress(group, {answers: [...answers, selected], reviewing: true});
    groupView(group);
  });
  onClick("advance", () => {
    writeProgress(group, {answers, reviewing: false});
    groupView(group);
  });
  onClick("restart", () => {
    writeProgress(group, null);
    groupView(group);
  });
}

function route() {
  const group = pack.groups.find(item => "#" + item.id === location.hash);
  if (group) groupView(group);
  else home();
}

window.addEventListener("hashchange", route);
window.addEventListener("storage", event => {
  if (event.key === null || event.key.startsWith(storagePrefix)) route();
});
route();
