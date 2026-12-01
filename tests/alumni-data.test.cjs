// 校友名單資料檢查：每筆都有姓名、分類合法、屆別格式正確、連結是 https
// 執行：node --test tests/alumni-data.test.cjs
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");

const list = require(path.join(__dirname, "..", "data", "zh-only", "alumni.json"));
const CATS = ["遊戲", "動畫與漫畫", "設計", "創業", "海外", "教育", "跨域"];

test("名單不是空的，姓名不重複", () => {
  assert.ok(Array.isArray(list) && list.length > 0);
  const names = list.map(a => a.name);
  assert.strictEqual(new Set(names).size, names.length, "有重複姓名");
  for (const n of names) assert.ok(typeof n === "string" && n.trim(), "缺姓名");
});

test("每筆都有至少一個合法的職涯分類（篩選按鈕用）", () => {
  for (const a of list) {
    assert.ok(Array.isArray(a.tags) && a.tags.length > 0, `${a.name} 沒有 tags`);
    for (const t of a.tags) assert.ok(CATS.includes(t), `${a.name} 的分類「${t}」不在清單內`);
  }
});

test("屆別格式為「數字 級」，推估旗標只能是 true", () => {
  for (const a of list) {
    if (a.grad !== undefined) assert.match(a.grad, /^\d{2,3} 級$/, `${a.name} 屆別格式錯：${a.grad}`);
    if (a.gradEstimated !== undefined) {
      assert.strictEqual(a.gradEstimated, true, `${a.name} 的 gradEstimated 只能寫 true`);
      assert.ok(a.grad, `${a.name} 標了推估卻沒有屆別`);
    }
  }
});

test("依屆別由新到舊排列，沒有屆別的放最後（2026-12-01 使用者指示）", () => {
  const years = list.map(a => (a.grad ? parseInt(a.grad, 10) : -1));
  for (let i = 1; i < years.length; i++) {
    assert.ok(years[i] <= years[i - 1], `${list[i].name}（${list[i].grad || "無屆別"}）排在 ${list[i - 1].name}（${list[i - 1].grad || "無屆別"}）後面，順序錯了`);
  }
});

test("連結都有標籤且是 https", () => {
  for (const a of list) for (const l of a.links || []) {
    assert.ok(l.label, `${a.name} 有連結沒標籤`);
    assert.match(l.url, /^https:\/\//, `${a.name} 連結不是 https：${l.url}`);
  }
});
