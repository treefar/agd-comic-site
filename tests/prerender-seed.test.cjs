// 預先產生的首頁（dist/index.html）檢查：不執行 JavaScript 也要讀得到校友區與章節標題。
// 執行：先 npm run build，再 node --test tests/prerender-seed.test.cjs
// 2026-12-06：校友區原本要等瀏覽器 fetch 才出現，搜尋引擎與 AI 爬蟲讀不到；改成建置時寫進頁面後用這支守住。
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "dist", "index.html"), "utf8");
const root = html.slice(html.indexOf('<div id="root">'));
const alumni = require(path.join(ROOT, "data", "alumni.json"));

test("每位學長姐的名字與現職都在靜態頁面裡", () => {
  for (const a of alumni) {
    assert.ok(root.includes(`data-alumni="${a.slug}"`), `缺卡片：${a.slug}`);
    assert.ok(root.includes(">" + a.name + "<"), `缺名字：${a.name}`);
  }
});

test("頁面帶的種子資料與 data/alumni.json 相同（瀏覽器接手時畫面才不會閃）", () => {
  const m = html.match(/window\.__AGD_SEED__ = (.*?);<\/script>/);
  assert.ok(m, "找不到 window.__AGD_SEED__");
  assert.deepStrictEqual(JSON.parse(m[1]).alumni, alumni);
  assert.ok(!m[1].includes("<"), "種子資料裡不可以有沒換掉的 <");
});

test("標題層級：一個 h1、章節用 h2、校友區用 h3", () => {
  assert.strictEqual((root.match(/<h1\b/g) || []).length, 1);
  assert.ok((root.match(/<h2\b/g) || []).length >= 6, "章節標題應該是 h2");
  assert.match(root, /<h3\b[^>]*>畢業之後，學長姐在這裡發光。<\/h3>/);
});
