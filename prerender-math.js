#!/usr/bin/env node
/**
 * prerender-math.js
 * ------------------------------------------------------------------
 * 在建置階段（Node.js）用 katex.renderToString() 把章節 HTML 檔案中
 * 以 \( ... \) / \[ ... \] 包住的原始 LaTeX 數學式，預先渲染成靜態
 * KaTeX HTML，直接寫回檔案。
 *
 * 這樣瀏覽器端完全不需要載入 KaTeX 的 JavaScript（katex.min.js /
 * auto-render.js）即可正確顯示數學公式，繞過類似
 * htmlpreview.github.io 這類服務的 CSP（Content-Security-Policy）
 * 對外部/內嵌 script 的限制。頁面只需要引入 katex.min.css（純
 * CSS + 字型，不含可執行邏輯）。
 *
 * 使用方式：
 *   1. 在章節 HTML 中以 \( 行內公式 \) 或 \[ 獨立行公式 \] 撰寫 LaTeX
 *   2. 把檔案路徑加入下面的 files 陣列
 *   3. 執行 `node prerender-math.js`
 *
 * 腳本具備冪等性（idempotent）：渲染後 \( \) / \[ \] 標記會被移除，
 * 因此重複執行不會重複渲染或造成錯誤。
 * ------------------------------------------------------------------
 */

'use strict';

const fs = require('fs');
const path = require('path');
const katex = require('katex');

// -------------------------------------------------------------
// 需要處理數學式的 HTML 檔案清單
// -------------------------------------------------------------
const files = [
  'chapters/ch01.html',
  'chapters/ch02.html',
  'chapters/ch03.html',
  'chapters/ch04.html',
  'chapters/ch05.html',
];

const DISPLAY_RE = /\\\[([\s\S]+?)\\\]/g;
const INLINE_RE = /\\\(([\s\S]+?)\\\)/g;

function renderMath(latex, displayMode) {
  try {
    return katex.renderToString(latex.trim(), {
      throwOnError: false,
      strict: 'ignore',
      displayMode,
      output: 'html',
    });
  } catch (err) {
    console.error(`  ! KaTeX 渲染失敗: ${latex}\n    ${err.message}`);
    return `<span class="katex-error" title="${err.message.replace(/"/g, '&quot;')}">${latex}</span>`;
  }
}

function processFile(relPath) {
  const filePath = path.join(__dirname, relPath);
  if (!fs.existsSync(filePath)) {
    console.warn(`跳過（找不到檔案）: ${relPath}`);
    return { relPath, display: 0, inline: 0 };
  }

  let html = fs.readFileSync(filePath, 'utf8');
  let displayCount = 0;
  let inlineCount = 0;

  html = html.replace(DISPLAY_RE, (_, latex) => {
    displayCount += 1;
    const rendered = renderMath(latex, true);
    return `<div class="math-block">${rendered}</div>`;
  });

  html = html.replace(INLINE_RE, (_, latex) => {
    inlineCount += 1;
    return renderMath(latex, false);
  });

  // 若獨立行公式恰好被包在 <p>...</p> 裡（常見的原始撰寫習慣），
  // 拆掉外層 <p> 以避免產生不合法的 <p><div>...</div></p> 巢狀結構。
  html = html.replace(/<p>\s*(<div class="math-block">[\s\S]*?<\/div>)\s*<\/p>/g, '$1');

  fs.writeFileSync(filePath, html, 'utf8');
  return { relPath, display: displayCount, inline: inlineCount };
}

function main() {
  console.log('開始預先渲染數學公式 (KaTeX)...\n');
  let totalDisplay = 0;
  let totalInline = 0;

  files.forEach((relPath) => {
    const result = processFile(relPath);
    totalDisplay += result.display;
    totalInline += result.inline;
    console.log(`✓ ${relPath}  —  獨立行公式 x${result.display}, 行內公式 x${result.inline}`);
  });

  console.log(`\n完成。共渲染獨立行公式 ${totalDisplay} 個、行內公式 ${totalInline} 個。`);
}

main();
