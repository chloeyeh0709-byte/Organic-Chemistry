# Organic Chemistry — 繁體中文互動式學習講義

改編自 Clayden《Organic Chemistry》第 1–5 章的繁體中文互動式 HTML 學習講義。

## 專案結構

```
index.html              首頁（章節導覽、色塊圖例）
chapters/                各章節 HTML（ch01.html ~ ch05.html）
assets/css/style.css    共用樣式（CSS 變數配色、sidebar、色塊 box、RWD）
assets/js/main.js       共用互動邏輯（漢堡選單、scroll-spy）
assets/katex/            本地化的 KaTeX CSS 與字型（不依賴 CDN）
prerender-math.js        Node.js 腳本：預先渲染數學公式為靜態 KaTeX HTML
```

## 樣式系統

- 字體：Google Fonts — Noto Serif TC（標題）、Noto Sans TC（內文）、JetBrains Mono（數字/程式碼）
- 色塊 box：
  - `.box-example`（綠色）— 範例
  - `.box-selftest`（藍色）— 自我測驗
  - `.box-note`（橘色）— 重點筆記
  - `.box-derivation`（虛線金框）— 公式推導
  - `.box-molecular`（紫色）— 分子觀察
  - `.box-impact`（橘框虛線側邊）— 現實世界的影響

## 新增／編輯章節內容的流程

1. 在 `chapters/` 中撰寫或編輯章節 HTML，數學公式以原始 LaTeX 撰寫：
   - 行內公式：`\( ... \)`
   - 獨立行公式：`\[ ... \]`
2. 把該檔案路徑加入 `prerender-math.js` 的 `files` 陣列。
3. 安裝相依套件並執行預先渲染：
   ```bash
   npm install
   node prerender-math.js
   ```
   腳本會用 `katex.renderToString()` 把 `\( \)` / `\[ \]` 標記的 LaTeX
   轉換成靜態 KaTeX HTML 並直接寫回檔案，瀏覽器端完全不需要載入
   KaTeX 的 JavaScript，只需引入 `assets/katex/katex.min.css`
   （純 CSS + 字型）。這樣即可繞過 htmlpreview.github.io 之類服務的
   CSP 對內嵌／外部 script 的限制。腳本具冪等性，重複執行不會重複渲染。
4. 如有新增章節，記得更新 `index.html` 的章節卡片與各頁 sidebar 的章節目錄。
5. `git add` → `git commit` → `git push`。
