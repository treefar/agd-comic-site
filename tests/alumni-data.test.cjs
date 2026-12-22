// 校友名單（data/alumni.json）資料檢查。執行：node --test tests/alumni-data.test.cjs
// 2026-12-05：合併 11/30 的 26 位與 12/5 的 4 位；使用者指示只寫名不寫姓、三語都要有
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");

const list = require(path.join(__dirname, "..", "data", "alumni.json"));
const en = require(path.join(__dirname, "..", "data", "en", "alumni.json"));
const ja = require(path.join(__dirname, "..", "data", "ja", "messages.json"));
const CATS = ["遊戲", "動畫與漫畫", "設計", "創業", "海外", "教育", "升學", "跨域"];

test("名單不是空的，slug 不重複", () => {
  assert.ok(Array.isArray(list) && list.length > 0);
  const slugs = list.map((a) => a.slug);
  assert.strictEqual(new Set(slugs).size, slugs.length, "slug 重複");
});

test("名字：只寫名加「學長／學姐」（單名就寫一個字，不寫姓；2026-12-07 使用者指示，取代 12-06「單名寫全名」）", () => {
  for (const a of list) assert.match(a.name, /^[一-鿿]{1,2}(學長|學姐)$/, `名字格式不對：${a.name}`);
});

test("每筆都有合法的職涯分類（篩選按鈕用）", () => {
  for (const a of list) {
    assert.ok(Array.isArray(a.tags) && a.tags.length > 0, `${a.slug} 沒有 tags`);
    for (const t of a.tags) assert.ok(CATS.includes(t), `${a.slug} 的分類「${t}」不在清單內`);
  }
});

test("屆別格式為「數字 級」，不可以再標「推估」（2026-12-08 使用者指示：不要有推估的寫法）", () => {
  for (const a of list) {
    if (a.grad !== undefined) assert.match(a.grad, /^\d{2,3} 級$/, `${a.slug} 屆別格式錯：${a.grad}`);
    assert.strictEqual(a.gradEstimated, undefined, `${a.slug} 還留著推估旗標`);
  }
  for (const e of en) assert.strictEqual(e.gradEstimated, undefined, `英文 ${e.slug} 還留著推估旗標`);
  assert.ok(!JSON.stringify(list).includes("推估"), "資料裡還有「推估」字樣");
});

test("依屆別由新到舊排列，沒有屆別的放最後（2026-12-01 使用者指示）", () => {
  const years = list.map((a) => (a.grad ? parseInt(a.grad, 10) : -1));
  for (let i = 1; i < years.length; i++) assert.ok(years[i] <= years[i - 1], `${list[i].slug} 順序錯`);
});

test("連結都有標籤且是 https", () => {
  for (const a of list) for (const l of a.links || []) {
    assert.ok(l.label, `${a.slug} 有連結沒標籤`);
    assert.match(l.url, /^https:\/\//, `${a.slug} 連結不是 https`);
  }
});

test("英文版每筆都用 slug 配到，名字寫成「拼音 (中文名)」", () => {
  assert.strictEqual(en.length, list.length);
  for (const a of list) {
    const e = en.find((x) => x.slug === a.slug);
    assert.ok(e, `英文缺 ${a.slug}`);
    assert.match(e.name, /^([A-Z][a-z]+ )?[A-Z][a-z]+(-[a-z]+)? \([一-鿿]{1,2}\)$/, `英文名字格式不對：${e.name}`);
    assert.deepStrictEqual(Object.keys(e).sort(), Object.keys(a).sort(), `${a.slug} 中英欄位不同`);
  }
});

test("日文：每句中文都有對照", () => {
  const strs = new Set();
  const walk = (v) => { if (typeof v === "string") { if (/[㐀-鿿]/.test(v) && !/^https?:/.test(v)) strs.add(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => k !== "slug" && walk(x)); };
  walk(list);
  for (const s of strs) assert.ok(ja[s] !== undefined, `日文缺：${s}`);
});

// 使用者 2026-12-06 指定、12-21 再次確認；12-16 重排選單時曾被蓋掉
require('node:test').test('導覽列的校友現況緊接在在校指南右邊', () => {
  const src = require('node:fs').readFileSync('comic-components.jsx', 'utf8');
  const nav = src.slice(src.indexOf('const TopNav'), src.indexOf('const [open', src.indexOf('const TopNav')));
  const labels = [...nav.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
  require('node:assert/strict').equal(labels[labels.indexOf('在校指南') + 1], '校友現況', labels.join('、'));
});

test("昱嘉、佩瑜的卡片不寫公司名稱（2026-12-22 使用者指示）", () => {
  const all = JSON.stringify(list) + JSON.stringify(en) + JSON.stringify(ja);
  for (const n of ["富筑製衣", "三度音樂", "魚兒王國"]) assert.ok(!all.includes(n), "還有公司名稱：" + n);
});
