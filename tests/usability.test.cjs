// 2026-12-24 走查修正的回歸檢查：實驗室大地圖不可被擠掉、鍵盤可進出手機選單、手機可點高度、輪播可暫停
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\r\n/g, "\n");
// 取出某個 @media 區塊（到行首的右大括號為止）
const block = (css, head) => { const at = css.indexOf(head); assert.ok(at > 0, "缺少區塊 " + head); return css.slice(at, css.indexOf("\n}", at)); };
const MARK = "/* 2026-12-24 走查修正";

test("平板與電腦的實驗室大地圖維持 1:2，不會被長字擠到消失", () => {
  const css = read("styles.css"), tail = css.slice(css.indexOf(MARK));
  const b = block(tail, "@media screen and (min-width: 761px)");
  assert.match(b, /#labs \.tier-1-2 > \*[^{]*\{[^}]*min-width: 0/);
  assert.match(b, /#labs \.tier-1-2 > div:last-child \{ flex: 2 1 0; \}/);
});

test("平板寬度的實驗室大地圖不放音效大字，免得蓋住探索按鈕", () => {
  const css = read("styles.css"), tail = css.slice(css.indexOf(MARK));
  const b = block(tail, "@media screen and (min-width: 761px) and (max-width: 1319px)");
  assert.ok(b.includes("#labs .tier-1-2 > .panel:first-child .sfx { display: none; }"));
});

test("大地圖第 4 間教室的名字放在照片上緣，不被探索按鈕壓住", () => {
  const css = read("styles.css"), tail = css.slice(css.indexOf(MARK));
  assert.ok(block(tail, "@media screen and (min-width: 761px)").includes("#labs .lab-photo:last-child .lab-map-tag { top: 8px; bottom: auto; }"));
  assert.ok(block(tail, "@media screen and (min-width: 761px)").includes("#labs .tier-1-2 > .panel:first-child .sfx:lang(ja) { font-size: 38px !important; }"), "日文音效字較長，要縮小才不碰到按鈕");
});

test("手機與平板的主要連結與按鈕至少 44px 高", () => {
  const css = read("styles.css"), tail = css.slice(css.indexOf(MARK));
  const b = block(tail, "@media screen and (max-width: 1180px)");
  for (const s of [".brand", ".swd-motion", ".lab-foot a", ".foot .grid a", "#alumni a", ".pv-grid--cards .panel a", ".chapter > .container > div > button", ".print-plain .panel div > a"]) assert.ok(b.includes(s), s);
  assert.match(b, /min-height: 44px/);
});

test("鍵盤打開手機選單後焦點進到選單，離開頂欄就收起，Esc 可關閉", () => {
  const src = read("comic-components.jsx");
  assert.match(src, /e\.detail === 0/);
  assert.match(src, /querySelector\("\.topnav nav a"\)\?\.focus\(\)/);
  assert.match(src, /addEventListener\("focusin"/);
  assert.match(src, /e\.key === "Escape"/);
});

test("首頁輪播可以暫停、按 Esc 停下、焦點看得見", () => {
  const src = read("student-work-draw.jsx");
  assert.match(src, /id="student-work-draw-pause".*togglePause/);
  assert.match(src, /event\.key === 'Escape'/);
  assert.match(read("student-work-draw.css"), /:focus-visible\{outline:3px solid/);
});
