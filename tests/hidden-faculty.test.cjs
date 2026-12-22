// 下架的老師：漫畫版首頁、公開資料與 WordPress 版共用同一份名單（2026-12-22 使用者指示）
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const hidden = JSON.parse(read("data/hidden-faculty.json"));
const faculty = JSON.parse(read("data/faculty.json"));
const gone = faculty.filter((f) => hidden.includes(f.slug));

test("名單上的老師都對得到正本資料", () => assert.equal(gone.length, hidden.length));

test("首頁隱藏名單和共用名單一致", () => {
  const home = JSON.parse(/const HIDDEN_FROM_HOME = (\[[^\]]*\])/.exec(read("chapters-2.jsx"))[1]);
  assert.deepEqual([...home].sort(), gone.flatMap((f) => [f.name, f.slug]).sort());
});

test("首頁寫的老師人數等於實際列出的人數", () => {
  assert.ok(read("chapters-1.jsx").includes(`num: "${faculty.length - gone.length}", unit: "位", label: "業界派老師"`));
});

test("公開版師資資料不含下架的老師", (t) => {
  if (!fs.existsSync(path.join(__dirname, "../dist/data/faculty.json"))) return t.skip("還沒建置");
  for (const f of ["dist/data/faculty.json", "dist/data/en/faculty.json"]) {
    const slugs = JSON.parse(read(f)).map((x) => x.slug);
    assert.equal(slugs.length, faculty.length - gone.length);
    for (const s of hidden) assert.ok(!slugs.includes(s), f + " 還有 " + s);
  }
});
