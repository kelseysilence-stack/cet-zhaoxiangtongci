"use strict";
// P1.10 打开就能做：内置真题长篇匹配，一题一屏，做完亮出相同词。找相同词算法用 matching.js（EN155 已与论文对照）。

const $ = id => document.getElementById(id);
const KEY = "lpm1";
const VIDEO = { id: "PF-CET4-2026.06-C", q: 37 };

const BANK = {
  cache: new Map(),
  waiting: new Map(),
  put(body) {
    this.cache.set(body.id, body);
    const done = this.waiting.get(body.id);
    if (done) { this.waiting.delete(body.id); done(body); }
  },
  packs: new Set(),
  load(id) {
    if (this.cache.has(id)) return Promise.resolve(this.cache.get(id));
    return new Promise((resolve, reject) => {
      this.waiting.set(id, resolve);
      const pack = id.includes("CET4") ? "cet4" : "cet6";
      if (this.packs.has(pack)) return;
      this.packs.add(pack);
      const tag = document.createElement("script");
      tag.src = `./bank-${pack}.js`;
      tag.onerror = () => { this.packs.delete(pack); this.waiting.delete(id); reject(new Error(pack)); };
      document.head.append(tag);
    });
  }
};
window.BANK = BANK;

let store = {};
try { store = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { store = {}; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* 存不了就只留在本页 */ } }
function answersOf(id) { return (store.a ??= {})[id] ??= {}; }

const state = { exam: store.e === 6 ? 6 : 4, paper: null, prepared: null, qi: 0, lens: Boolean(store.l), focus: null };

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function marked(text, hits) {
  const frag = document.createDocumentFragment();
  let start = 0;
  for (const m of text.matchAll(sameWord)) {
    if (!hits.has(casefold(m[0]))) continue;
    frag.append(text.slice(start, m.index), el("mark", null, m[0]));
    start = m.index + m[0].length;
  }
  frag.append(text.slice(start));
  return frag;
}

function termLabel(item) { return `${item.y} 年 ${item.m} 月`; }

/* ---------------- 目录 ---------------- */
function renderShelf() {
  document.querySelectorAll("#seg button").forEach(b => b.setAttribute("aria-selected", String(Number(b.dataset.e) === state.exam)));
  const shelf = $("shelf");
  shelf.replaceChildren();
  const items = BANK_INDEX.filter(i => i.e === state.exam).sort((a, b) => b.y - a.y || b.m - a.m || a.s - b.s);
  const terms = new Map();
  for (const it of items) {
    const k = `${it.y}.${it.m}`;
    if (!terms.has(k)) terms.set(k, []);
    terms.get(k).push(it);
  }
  for (const list of terms.values()) {
    const block = el("div", "term");
    const head = el("span", "term-n");
    head.append(el("b", null, String(list[0].y)), ` · ${list[0].m}月`);
    const tiles = el("div", "tiles");
    for (const it of list) {
      const done = Object.keys(answersOf(it.id)).length;
      const t = el("button", "tile");
      t.type = "button";
      t.style.setProperty("--p", String(Math.min(1, done / it.n)));
      if (done >= it.n) t.classList.add("full");
      else if (done) t.classList.add("some");
      if (it.id === VIDEO.id) t.classList.add("vid");
      t.append(el("span", null, String(it.s)));
      t.setAttribute("aria-label", `${termLabel(it)} 第 ${it.s} 套${done ? `，做了 ${done} 题` : ""}`);
      t.addEventListener("click", () => openPaper(it.id, 0));
      tiles.append(t);
    }
    block.append(head, tiles);
    shelf.append(block);
  }
  $("from-video").hidden = state.exam !== 4;
}

/* ---------------- 做题 ---------------- */
async function openPaper(id, qi, push = true) {
  const meta = BANK_INDEX.find(i => i.id === id);
  if (!meta) return showHome();
  const body = await BANK.load(id);
  state.paper = { ...body, meta };
  state.prepared = prepareParagraphs(body.p.map(p => ({ letter: p.l, text: p.t })));
  state.exam = meta.e;
  const answered = answersOf(id);
  state.qi = qi ?? Math.max(0, body.q.findIndex(q => !answered[q.n]));
  if (state.qi < 0 || state.qi >= body.q.length) state.qi = 0;
  $("home").hidden = true;
  $("play").hidden = false;
  $("sum").hidden = true;
  $("back").hidden = false;
  $("seg").hidden = true;
  $("where").textContent = `${meta.e === 4 ? "四级" : "六级"} · ${termLabel(meta)} · 第 ${meta.s} 套`;
  buildParas();
  renderQ(push);
  window.scrollTo({ top: 0 });
}

function current() { return state.paper.q[state.qi]; }

function buildParas() {
  const box = $("paras");
  box.replaceChildren();
  for (const p of state.paper.p) {
    const card = el("article", "pc");
    card.id = `p-${p.l}`;
    const pick = el("button", "pick", p.l);
    pick.type = "button";
    pick.setAttribute("aria-label", `选 ${p.l} 段`);
    pick.addEventListener("click", () => choose(p.l));
    const text = el("p");
    text.lang = "en";
    card.append(pick, text);
    box.append(card);
  }
  const strip = $("strip");
  strip.replaceChildren();
  for (const p of state.paper.p) {
    const b = el("button", "bar");
    b.type = "button";
    b.dataset.l = p.l;
    b.append(el("i"), el("span", null, p.l));
    b.setAttribute("aria-label", `看 ${p.l} 段`);
    b.addEventListener("click", () => { state.focus = p.l; paint(); jump(p.l); });
    strip.append(b);
  }
}

function jump(letter) {
  $(`p-${letter}`).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function renderQ(push = true) {
  const q = current();
  const cmp = compareWords(q.s, state.prepared);
  state.cmp = cmp;
  state.focus = null;
  $("qn").textContent = String(q.n);
  if (push) history.replaceState(null, "", `#${state.paper.id}/${q.n}`);
  paint();
}

function paint() {
  const q = current();
  const { rows, winners, words } = state.cmp;
  const mine = answersOf(state.paper.id)[q.n];
  const show = state.lens || Boolean(mine);
  const focus = state.focus ?? (mine && q.a ? q.a : winners[0]);
  const focusRow = rows.find(r => r.letter === focus);

  // 题号点
  const dots = $("dots");
  dots.replaceChildren();
  state.paper.q.forEach((item, i) => {
    const a = answersOf(state.paper.id)[item.n];
    const d = el("li");
    const b = el("button", "dot");
    b.type = "button";
    b.setAttribute("aria-label", `第 ${item.n} 题`);
    if (i === state.qi) b.classList.add("now");
    if (a) b.classList.add(!item.a ? "none" : a === item.a ? "ok" : "no");
    b.addEventListener("click", () => { state.qi = i; renderQ(); scrollTopOfPane(); });
    d.append(b);
    dots.append(d);
  });

  // 陈述
  const qtext = $("qtext");
  qtext.replaceChildren(show && focusRow ? marked(q.s, new Set(focusRow.hits)) : q.s);
  $("stmt").classList.toggle("lit", show);

  // 段落条
  const most = Math.max(...rows.map(r => r.score));
  const least = Math.min(...rows.map(r => r.score));
  const span = Math.max(1, most - least);
  for (const b of $("strip").children) {
    const r = rows.find(x => x.letter === b.dataset.l);
    b.style.setProperty("--h", show ? String(0.12 + 0.88 * (r.score - least) / span) : "0");
    b.className = "bar";
    if (show && r.score === most) b.classList.add("top");
    if (b.dataset.l === focus && show) b.classList.add("focus");
    stateClasses(b, b.dataset.l, q, mine);
    b.querySelector("span").textContent = b.dataset.l;
    b.title = show ? `${r.score}` : "";
  }

  // 段落正文
  for (const p of state.paper.p) {
    const card = $(`p-${p.l}`);
    const r = rows.find(x => x.letter === p.l);
    const text = card.querySelector("p");
    text.replaceChildren(show ? marked(p.t, new Set(r.hits)) : p.t);
    card.className = "pc";
    if (show && r.score === most) card.classList.add("top");
    if (show && p.l === focus) card.classList.add("focus");
    stateClasses(card, p.l, q, mine);
    card.querySelector(".pick").disabled = Boolean(mine);
  }

  // 判定
  const v = $("verdict");
  v.className = "verdict";
  v.replaceChildren();
  if (mine) {
    if (!q.a) { v.classList.add("none"); v.textContent = "—"; }
    else if (mine === q.a) { v.classList.add("ok"); v.append(el("b", null, "✓"), " ", el("span", q.v === 1 ? "ans weak" : "ans", q.a)); }
    else { v.classList.add("no"); v.append(el("b", null, "✗"), " ", el("span", q.v === 1 ? "ans weak" : "ans", q.a)); }
  }
  $("lens").setAttribute("aria-pressed", String(state.lens));
  $("next").classList.toggle("ready", Boolean(mine));
}

function stateClasses(node, letter, q, mine) {
  if (!mine) return;
  if (letter === mine) node.classList.add(!q.a ? "picked" : mine === q.a ? "right" : "wrong");
  if (q.a && letter === q.a && mine !== q.a) node.classList.add("answer");
  if (q.a && letter === q.a && q.v === 1) node.classList.add("weak");
}

function choose(letter) {
  const q = current();
  const a = answersOf(state.paper.id);
  if (a[q.n]) return;
  a[q.n] = letter;
  save();
  document.body.classList.remove("first");
  paint();
  if (q.a && letter !== q.a) state.focus = q.a, paint(), jump(q.a);
  else scrollTopOfPane();
}

function scrollTopOfPane() {
  if (matchMedia("(max-width: 899px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });
}

function next() {
  if (state.qi < state.paper.q.length - 1) {
    state.qi += 1;
    renderQ();
    scrollTopOfPane();
    window.scrollTo({ top: 0 });
  } else {
    summary();
  }
}

function summary() {
  const a = answersOf(state.paper.id);
  const you = $("sum-you"), word = $("sum-word");
  you.replaceChildren(); word.replaceChildren();
  let y = 0, w = 0, graded = 0;
  for (const q of state.paper.q) {
    const mine = a[q.n];
    const cmp = compareWords(q.s, state.prepared);
    const d1 = el("li"), d2 = el("li");
    if (q.a) {
      graded += 1;
      if (mine === q.a) { d1.className = "ok"; y += 1; } else d1.className = mine ? "no" : "skip";
      if (cmp.winners.length === 1 && cmp.winners[0] === q.a) { d2.className = "ok"; w += 1; }
      else d2.className = cmp.winners.includes(q.a) ? "tie" : "no";
    } else { d1.className = d2.className = "none"; }
    you.append(d1); word.append(d2);
  }
  $("sum-you-n").textContent = `${y}/${graded}`;
  $("sum-word-n").textContent = `${w}/${graded}`;
  $("sum").hidden = false;
  $("sum").scrollIntoView({ behavior: "smooth", block: "center" });
}

function showHome(push = true) {
  $("home").hidden = false;
  $("play").hidden = true;
  $("back").hidden = true;
  $("seg").hidden = false;
  $("where").textContent = "";
  if (push) history.replaceState(null, "", "#");
  renderShelf();
  window.scrollTo({ top: 0 });
}

function randomPaper() {
  const list = BANK_INDEX.filter(i => i.e === state.exam);
  const fresh = list.filter(i => !Object.keys(answersOf(i.id)).length);
  const pool = fresh.length ? fresh : list;
  openPaper(pool[Math.floor(Math.random() * pool.length)].id, 0);
}

function fromHash() {
  const m = /^#(PF-CET[46]-\d{4}\.\d{2}-[A-Z])(?:\/(\d+))?$/.exec(location.hash);
  if (!m) return false;
  const meta = BANK_INDEX.find(i => i.id === m[1]);
  if (!meta) return false;
  BANK.load(m[1]).then(body => {
    const i = m[2] ? body.q.findIndex(q => String(q.n) === m[2]) : -1;
    openPaper(m[1], i >= 0 ? i : null, false);
  });
  return true;
}

/* ---------------- 事件 ---------------- */
document.querySelectorAll("#seg button").forEach(b => b.addEventListener("click", () => {
  state.exam = Number(b.dataset.e);
  store.e = state.exam;
  save();
  renderShelf();
}));
$("random").addEventListener("click", randomPaper);
$("from-video").addEventListener("click", () => {
  BANK.load(VIDEO.id).then(body => openPaper(VIDEO.id, body.q.findIndex(q => q.n === VIDEO.q)));
});
$("back").addEventListener("click", () => showHome());
$("to-shelf").addEventListener("click", () => showHome());
$("again").addEventListener("click", randomPaper);
$("lens").addEventListener("click", () => { state.lens = !state.lens; store.l = state.lens; save(); paint(); });
$("next").addEventListener("click", next);
document.addEventListener("keydown", event => {
  if ($("play").hidden || event.ctrlKey || event.metaKey || event.altKey) return;
  const k = event.key.toUpperCase();
  if (/^[A-Z]$/.test(k) && state.paper.p.some(p => p.l === k)) { choose(k); event.preventDefault(); }
  else if (event.key === "ArrowRight" || event.key === "Enter") { next(); event.preventDefault(); }
  else if (event.key === "ArrowLeft" && state.qi > 0) { state.qi -= 1; renderQ(); event.preventDefault(); }
  else if (event.key === " ") { $("lens").click(); event.preventDefault(); }
});

function setTheme(t) {
  if (t === "light") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  store.t = t;
  save();
  document.querySelectorAll("#tray .sw").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.t === t)));
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = t === "night" ? "dark" : "light";
}
function toggleTray(open) {
  $("tray").hidden = !open;
  $("pal").setAttribute("aria-expanded", String(open));
}
$("pal").addEventListener("click", event => { event.stopPropagation(); toggleTray($("tray").hidden); });
document.querySelectorAll("#tray .sw").forEach(b => b.addEventListener("click", event => { event.stopPropagation(); setTheme(b.dataset.t); }));
document.addEventListener("click", event => { if (!$("tray").hidden && !event.target.closest(".palette")) toggleTray(false); });
setTheme(store.t || "light");

window.addEventListener("hashchange", () => { if (!fromHash()) showHome(false); });
if (!Object.values(store.a || {}).some(x => Object.keys(x).length)) document.body.classList.add("first");
if (!fromHash()) showHome(false);
