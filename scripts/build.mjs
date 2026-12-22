// 建置：把 6 支 JSX 預先編譯成單一 production bundle，並用 react-dom/server 預渲染首頁到 dist/index.html
// 用法：npm run build
// 原始 index.html 保留為「開發版」（瀏覽器端 Babel），直接開就能預覽；dist/ 才是發布版。
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// 公開建置（2026-10-25 使用者授權上線）：首頁不放創作試玩，dist/ 不複製 holiday-lab；審閱提示只在 --local-review 顯示
// --dev：React development 版、不壓縮，輸出到 .build-dev/（只供本機查 hydration 警告，不發布）
const DEV = process.argv.includes("--dev");
const DIST = path.join(ROOT, process.argv.find(a => a.startsWith('--out='))?.slice(6) || (DEV ? ".build-dev" : "dist"));
const NODE_ENV = JSON.stringify(DEV ? "development" : "production");
// 審閱建置才顯示「審閱稿／尚未上線」等內部提示；將來公開建置會自動拿掉
const REVIEW_BUILD = JSON.stringify(process.argv.includes('--local-review'));
const TMP = path.join(ROOT, ".build-tmp");

// 載入順序必須和 index.html 的 text/babel script 一致（彼此靠全域名稱串接）
const SOURCES = ["locale-en.js", "locale-ja.js", "en-pages.jsx", "tweaks-panel.jsx", "comic-components.jsx", "holiday-home.jsx", "student-work-draw-model.js", "student-work-draw.jsx", "chapters-1.jsx", "faculty-portrait.js", "chapters-2.jsx", "pages.jsx", "student-guide-model.js", "student-guide.jsx", "app.jsx"];
// 首頁一定要出現在預渲染 HTML 的章節錨點
const REQUIRED_IDS = ["hero", "news", "about", "works", "faculty", "labs", "join", "contact"];
// 不複製進 dist 的來源/建置檔
const EXCLUDE = new Set([
  ".git", ".github", ".githooks", ".gitignore", "node_modules", "dist", ".build-dev", "scripts", ".build-tmp", "_prerender-check",
  "package.json", "package-lock.json", "index.html", "README.md", "CLAUDE.md", "AGENTS.md", "LATEST_HANDOFF.md", "tests", "docs", "uploads", ".claude",
  ...SOURCES,
]);

const fail = (msg) => { console.error("[build] 失敗：" + msg); process.exit(1); };

// 種子資料（2026-12-06）：首頁要靠 fetch 才出現的區塊，建置時先把資料寫進頁面，
// 預先產生的 HTML 就帶完整文字（搜尋引擎與 AI 爬蟲不跑程式也讀得到）。瀏覽器端 useDataset 會先讀這份，內容一致才不會閃。
// 只放首頁用得到、體積小的資料；key 與 useDataset("...") 的名稱相同。
const SEED_TYPES = ["alumni"];
const SEED = Object.fromEntries(SEED_TYPES.map((t) => [t, JSON.parse(fs.readFileSync(path.join(ROOT, "data", t + ".json"), "utf8"))]));
// 放進 <script> 時把 < 換掉，資料裡就算出現 </script> 也不會截斷頁面
const SEED_SCRIPT = JSON.stringify(SEED).replace(/</g, "\\u003c");
// 預先產生的首頁一定要出現的文字（每份種子資料抽第一筆的名字）
const REQUIRED_SEED_TEXT = SEED_TYPES.map((t) => SEED[t][0] && SEED[t][0].name).filter(Boolean);

// 讀全部 JSX，依序接成同一個模組（等同原本多支 classic script 共用全域作用域）
createRequire(import.meta.url)('./build-translations.cjs');
createRequire(import.meta.url)('./build-ja-translations.cjs');
const body = SOURCES.map((f) => `// ---- ${f} ----\n` + fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n\n");

const CLIENT_PRELUDE = `import React from "react";
import * as ReactDOM from "react-dom/client";
import { createPortal } from "react-dom";
`;
// 伺服端沒有 window/document：給最小替身，只供 render 階段讀到的屬性（effect 不會在伺服端執行）
const SERVER_PRELUDE = `import React from "react";
import { renderToString } from "react-dom/server";
const ReactDOM = {};
const window = { location: { hash: "" }, parent: { postMessage() {} }, __AGD_PRERENDERED__: true, __AGD_SEED__: ${JSON.stringify(SEED)} };
`;
const SERVER_EPILOGUE = `
export const renderApp = () => renderToString(React.createElement(App));
`;

// 審閱工單禁止刪檔：保留已存在的輸出與暫存，覆寫目前引用的建置檔。
fs.mkdirSync(DIST, { recursive: true });
// Review builds retain earlier generated files, in accordance with the no-deletion work order.
fs.mkdirSync(TMP, { recursive: true });

const common = { bundle: true, jsx: "transform", jsxFactory: "siteCreateElement", charset: "utf8", logLevel: "warning", legalComments: "none" };

// 1) 伺服端 bundle → 預渲染
await build({
  ...common,
  stdin: { contents: SERVER_PRELUDE + body + SERVER_EPILOGUE, loader: "jsx", resolveDir: ROOT, sourcefile: "ssr-entry.jsx" },
  platform: "node", format: "cjs",
  define: { "process.env.NODE_ENV": NODE_ENV, "globalThis.AGD_REVIEW_BUILD": REVIEW_BUILD },
  outfile: path.join(TMP, "ssr.cjs"),
});
const { renderApp } = createRequire(import.meta.url)(path.join(TMP, "ssr.cjs"));
const appHtml = renderApp();
for (const id of REQUIRED_IDS) if (!appHtml.includes(`id="${id}"`)) fail(`預渲染結果缺少章節 #${id}`);
for (const s of REQUIRED_SEED_TEXT) if (!appHtml.includes(s)) fail(`預渲染結果缺少種子資料文字「${s}」`);

// 2) 瀏覽器 bundle（React production，一併打包，不再依賴 unpkg 與 Babel）
const result = await build({
  ...common,
  stdin: { contents: CLIENT_PRELUDE + body, loader: "jsx", resolveDir: ROOT, sourcefile: "client-entry.jsx" },
  platform: "browser", format: "iife", target: ["es2019"], minify: !DEV,
  define: { "process.env.NODE_ENV": NODE_ENV, "globalThis.AGD_REVIEW_BUILD": REVIEW_BUILD },
  entryNames: "app-[hash]", outdir: DIST, write: true, metafile: true,
});
const bundleName = path.basename(Object.keys(result.metafile.outputs).find((o) => o.endsWith(".js")));

// 3) 組 HTML：以原 index.html 為模板，<head> 一字不動，只換 root 內容與 script 載入方式
let html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const scriptRe = /[ \t]*<script\b[^>]*\bsrc="https:\/\/unpkg\.com\/[^"]*"[^>]*><\/script>\r?\n?/g;
const babelRe = /[ \t]*<script type="text\/babel"[^>]*><\/script>\r?\n?/g;
const nUnpkg = (html.match(scriptRe) || []).length;
const nBabel = (html.match(babelRe) || []).length;
if (nUnpkg !== 3) fail(`預期 3 個 unpkg script，實際 ${nUnpkg}`);
if (nBabel !== SOURCES.length) fail(`預期 ${SOURCES.length} 個 text/babel script，實際 ${nBabel}（SOURCES 清單要和 index.html 同步）`);
const MARK = "<!--__AGD_BUNDLE__-->";
html = html.replace(scriptRe, "").replace(babelRe, "");
// 把 bundle 放在原本 BUILD_VER 註解的位置（iframe bridge 之前，與原順序相同）
const verComment = /<!-- BUILD_VER:[^\n]*-->\r?\n/;
if (!verComment.test(html)) fail("找不到 BUILD_VER 註解，無法定位 script 插入點");
html = html.replace(verComment, MARK + "\n");
// 用函式回傳取代字串，資料裡的 $ 才不會被當成取代符號
html = html.replace(MARK, () => `<script>window.__AGD_PRERENDERED__ = true;window.__AGD_SEED__ = ${SEED_SCRIPT};</script>\n<script src="${bundleName}"></script>`);
// 網站程式優先下載（字型與圖片排後面）
html = html.replace('<link rel="stylesheet" href="styles.css', () => `<link rel="preload" as="script" href="${bundleName}" fetchpriority="high" />\n<link rel="stylesheet" href="styles.css`);
if (!html.includes('rel="preload" as="script"')) fail("沒有成功加入程式的優先下載標記");
// unpkg preconnect 已無用
html = html.replace(/[ \t]*<!-- 預先連線到 React \/ Babel CDN[^\n]*-->\r?\n/, "").replace(/[ \t]*<link rel="preconnect" href="https:\/\/unpkg\.com"[^>]*\/>\r?\n/, "");
if (!html.includes('<div id="root"></div>')) fail("模板找不到 <div id=\"root\"></div>");
// styles.css 的手機版規則大量用 [style*="font-size: 32"]、[style*="border: 3px solid"] 這類選擇器，
// 依賴「瀏覽器 CSSOM 序列化」的格式（冒號後有空白）。renderToString 輸出的是 font-size:32px（無空白），
// hydrate 也不會改寫 style 屬性 → 手機版排版會跑掉。
// 解法：root 內容解析完立刻用瀏覽器自己的 el.style.cssText 重寫一次，格式與原版（React 在瀏覽器端設定 style）完全一致。
// 這段在 bundle 之前同步執行、首次繪製之前完成；只影響 style 屬性字串格式，不改任何值。
const STYLE_NORMALIZER = `<script>(function(){var n=document.getElementById("root").querySelectorAll("[style]");for(var i=0;i<n.length;i++){n[i].setAttribute("style",n[i].style.cssText)}})();</script>`;
// --no-style-normalize 只給本機查 hydration 用：React 18 dev 只印第一則 mismatch，正規化後的 style 字串會佔掉那一則
const NORMALIZE = !process.argv.includes("--no-style-normalize");
html = html.replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>` + (NORMALIZE ? `\n${STYLE_NORMALIZER}` : ""));
fs.writeFileSync(path.join(DIST, "index.html"), html, "utf8");

// 4) 複製靜態資源：根目錄下 EXCLUDE 以外的全部（目前是 styles.css、data/、images/、share/（測驗分享頁）、.nojekyll；日後新增的資源資料夾自動帶上）
for (const name of fs.readdirSync(ROOT)) {
  if (EXCLUDE.has(name)) continue;
  if (!["data", "images", "share", "styles.css", "student-guide.css", "faculty-portrait.css", "holiday-home.css", "student-work-draw.css", ".nojekyll"].includes(name)) continue;
  fs.cpSync(path.join(ROOT, name), path.join(DIST, name), { recursive: true });
}
// 4b) 下架的老師（data/hidden-faculty.json）：公開的師資資料拿掉這幾位，個人頁網址就會顯示「找不到」；正本 data/ 不動
{
  const hidden = JSON.parse(fs.readFileSync(path.join(ROOT, "data/hidden-faculty.json"), "utf8"));
  for (const f of ["data/faculty.json", "data/en/faculty.json"]) {
    const file = path.join(DIST, f), all = JSON.parse(fs.readFileSync(file, "utf8"));
    const kept = all.filter((x) => !hidden.includes(x.slug));
    if (all.length - kept.length !== hidden.length) throw new Error(`${f} 應拿掉 ${hidden.length} 位，實際 ${all.length - kept.length} 位`);
    fs.writeFileSync(file, JSON.stringify(kept, null, 2) + "\n");
  }
}
// 5) 公開版資料過濾（只改 dist/ 副本，原始資料不動）：拿掉內部查證欄位與翻譯工作標記 [CHECK]
if (!REVIEW_BUILD.includes("true")) {
  const guideFile = path.join(DIST, "data/students/guide.json");
  if (fs.existsSync(guideFile)) {
    const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== "evidence_path" && k !== "http_recheck").map(([k, v]) => [k, strip(v)])) : x;
    const guide = strip(JSON.parse(fs.readFileSync(guideFile, "utf8")));
    guide.publication_status = "public";
    fs.writeFileSync(guideFile, JSON.stringify(guide, null, 2) + "\n");
  }
  const unmark = x => typeof x === "string" ? x.replace(/\s*\[CHECK\]/g, "") : Array.isArray(x) ? x.map(unmark) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, unmark(v)])) : x;
  for (const f of fs.readdirSync(path.join(DIST, "data/en")).filter(f => f.endsWith(".json"))) {
    const file = path.join(DIST, "data/en", f), text = fs.readFileSync(file, "utf8");
    if (text.includes("[CHECK]")) fs.writeFileSync(file, JSON.stringify(unmark(JSON.parse(text)), null, 2) + "\n");
  }
}

const kb = (n) => (n / 1024).toFixed(1) + " KB";
console.log(`[build] 完成：${path.relative(ROOT, DIST)}/index.html ${kb(Buffer.byteLength(html))}、${bundleName} ${kb(fs.statSync(path.join(DIST, bundleName)).size)}`);
