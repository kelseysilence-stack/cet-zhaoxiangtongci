"use strict";
// 先于页面绘制套上配色，避免闪一下
try {
  const t = JSON.parse(localStorage.getItem("lpm1") || "{}").t;
  if (["paper", "leaf", "night"].includes(t)) document.documentElement.dataset.theme = t;
} catch { /* 用默认 */ }
