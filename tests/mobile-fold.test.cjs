// 手機收合區：每顆「看全部」按鈕三語都有字，收合規則只在手機寬度生效，返回位置機制還在
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

test("收合按鈕都有英日文，id 不重複", () => {
  const src = read("chapters-1.jsx") + read("chapters-2.jsx");
  const folds = [...src.matchAll(/<Fold id="([^"]+)" label="([^"]+)">/g)];
  assert.ok(folds.length >= 5);
  assert.equal(new Set(folds.map((m) => m[1])).size, folds.length);
  const en = JSON.stringify(JSON.parse(read("data/en/ui.json"))), ja = JSON.stringify(JSON.parse(read("data/ja/messages.json")));
  for (const [, , label] of folds) { assert.ok(en.includes(`"${label}":`), "缺英文 " + label); assert.ok(ja.includes(`"${label}":`), "缺日文 " + label); }
});

test("隱藏規則只寫在手機寬度內", () => {
  const css = read("styles.css"), at = css.indexOf(".m-fold:not(.is-open) .m-extra");
  assert.ok(at > 0);
  assert.equal(css.slice(0, at).match(/@media[^{]+/g).pop().replace(/ /g, ""), "@media(max-width:600px)");
});

test("按返回時首頁不再跳到章節錨點", () => {
  assert.match(read("app.jsx"), /isDetail \|\| siteIsRestoring\(\)/);
  assert.match(read("pages.jsx"), /startsWith\("#\/"\) \|\| siteIsRestoring\(\)/);
});
