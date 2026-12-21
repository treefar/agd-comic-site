// 用真的瀏覽器玩完快閃測驗，並量每段文字有沒有超出底板、互壓。
// 用法：先 npm run build，再 PLAYWRIGHT_MODULE=<路徑> node scripts/play-quick-quiz.cjs <截圖資料夾>
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto"), assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.join(__dirname, ".."), dist = path.join(root, "dist"), out = path.resolve(process.argv[2] || ".review-quick");
fs.mkdirSync(out, { recursive: true });
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg" };
const server = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(new URL(q.url, "http://x").pathname).replace(/\/$/, "/index.html"));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
const cases = [];
// 收集畫面上每段文字的實際範圍與它底下那塊底板的可寫字平面
const measure = async (page, id) => {
  const vp = page.viewportSize();
  const m = await page.evaluate(() => {
    const box = document.querySelector(".qq-box"), nodes = [], blockers = [], plates = [...box.querySelectorAll(".qq-plate")];
    const R = (r) => ({ x: r.left, y: r.top, width: r.width, height: r.height });
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    const byEl = new Map();
    while (w.nextNode()) { const t = w.currentNode; if (!t.textContent.trim() || t.parentElement.closest(".qq-hit")) continue; const el = t.parentElement; if (!byEl.has(el)) byEl.set(el, []); byEl.get(el).push(t); }
    let i = 0;
    for (const [el] of byEl) {
      const g = document.createRange(); g.selectNodeContents(el);
      const plate = el.closest(".qq-plate"), ink = g.getBoundingClientRect();
      if (!ink.width) continue; // 手機版收起來的字
      if (el.classList.contains("qq-score") || el.closest(".qq-score")) { if (!el.classList.contains("qq-score")) continue; }
      let safe;
      if (plate) { const p = plate.getBoundingClientRect(), pop = /qq-pop-/.test(plate.className); safe = { x: p.left + 10, y: p.top + (pop ? 24 : 10), width: p.width - 24, height: p.height - (pop ? 38 : 24) }; }
      else { const b = box.getBoundingClientRect(); safe = { x: b.left + 8, y: b.top + 6, width: b.width - 16, height: b.height - 12 }; }
      nodes.push({ id: "t" + i++, text: el.textContent.trim(), ink: R(ink), safe, plate: plate ? plates.indexOf(plate) : -1 });
    }
    plates.forEach((p, n) => blockers.push({ id: "p" + n, bounds: R(p.getBoundingClientRect()), allow_text_ids: nodes.filter((v) => v.plate === n).map((v) => v.id) }));
    box.querySelectorAll(".qq-icons img,.qq-tally img,.qq-ghost").forEach((p, n) => blockers.push({ id: "i" + n, bounds: R(p.getBoundingClientRect()), allow_text_ids: [] }));
    nodes.forEach((n) => delete n.plate);
    return { nodes, blockers, sideways: document.documentElement.scrollWidth - window.innerWidth };
  });
  const low = await page.evaluate(() => document.querySelector(".qq-box").getBoundingClientRect().bottom - window.innerHeight);
  assert.ok(low <= 0, id + " 遊戲框底部被切掉 " + low);
  assert.ok(m.sideways <= 0, id + " 有水平捲軸 " + m.sideways);
  cases.push({ id, width: vp.width, height: vp.height, nodes: m.nodes, blockers: m.blockers });
};
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ headless: true, channel: process.env.PW_CHANNEL || undefined });
  const errors = [];
  const open = async (width, height, lang) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600 });
    page.on("console", (m) => { if (m.type() === "error" && !/net::|Failed to load/.test(m.text())) errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(base + (lang ? "?lang=" + lang : ""), { waitUntil: "domcontentloaded" });
    return page;
  };
  const shot = (page, n) => page.screenshot({ path: path.join(out, n + ".png") });
  // picks：4 題各選左 0／右 1，null 是不選；active：第二、三關要不要操作
  const play = async (page, tag, picks, active) => {
    await page.evaluate(() => { location.hash = "#/quiz/quick"; });
    await page.locator(".qq-start").waitFor(); await page.waitForTimeout(400);
    if (tag) { await measure(page, tag + "-title"); await shot(page, tag + "-1title"); }
    await page.locator(".qq-start").click(); await page.locator(".qq-card").waitFor();
    if (tag) { await page.waitForTimeout(300); await measure(page, tag + "-card1"); }
    for (let q = 0; q < 4; q++) {
      await page.locator(".qq-question small", { hasText: `${q + 1} / 4` }).waitFor({ timeout: 9000 }); await page.waitForTimeout(250);
      if (tag) { await measure(page, `${tag}-q${q + 1}`); if (q === 1) await shot(page, tag + "-2question"); }
      if (picks[q] !== null) await page.locator(".qq-choices button").nth(picks[q]).click();
    }
    await page.locator(".qq-card").waitFor({ timeout: 6000 }); if (tag) { await page.waitForTimeout(300); await measure(page, tag + "-card2"); }
    await page.locator(".qq-field").waitFor({ timeout: 5000 });
    if (active) {
      const f = await page.locator(".qq-field").boundingBox(); let n = 0;
      while (await page.locator(".qq-field").count()) {
        const target = await page.evaluate(() => { const h = document.querySelector(".qq-field")?.clientHeight; const a = [...document.querySelectorAll(".qq-item")].filter((e) => !/bomb/.test(e.src) && e.offsetTop < h * 0.78).sort((x, y) => y.offsetTop - x.offsetTop)[0]; return a ? parseFloat(a.style.left) / 100 : null; });
        if (target !== null) await page.mouse.move(f.x + f.width * target, f.y + f.height * 0.88);
        await page.waitForTimeout(60); if (tag && ++n === 45) { await measure(page, tag + "-catch"); await shot(page, tag + "-3catch"); }
      }
    }
    await page.locator(".qq-popups").waitFor({ timeout: 16000 });
    if (active) {
      if (tag) { await page.waitForTimeout(1500); await measure(page, tag + "-popup"); await shot(page, tag + "-4popup"); }
      while (await page.locator(".qq-popups").count()) { const b = page.locator(".qq-popups button").first(); if (await b.count()) await b.click({ timeout: 400, force: true }).catch(() => {}); else await page.waitForTimeout(30); }
    }
    await page.waitForFunction(() => /#\/quiz\/(anim|game|art|cross)/.test(location.hash) || document.querySelector(".qq-ghost"), null, { timeout: 12000 });
    await page.waitForTimeout(700);
    const got = await page.evaluate(() => ({ hash: location.hash, badge: document.querySelector(".qq-badge-name")?.textContent || null }));
    console.log(tag || "（無截圖）", JSON.stringify(picks), "操作", active, "→", JSON.stringify(got));
    return got;
  };

  // 首頁入口
  for (const [w, h, n] of [[1280, 800, "pc"], [375, 812, "phone"]]) {
    const page = await open(w, h); const e = page.locator(".quiz-entry-links"); await e.scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
    await shot(page, "home-" + n); await e.locator("a").first().click(); await page.locator(".qq-start").waitFor(); await page.close();
  }
  const jobs = [
    async () => { const p = await open(1280, 800); const r = await play(p, "pc", [0, 0, 0, 0], true); assert.match(r.hash, /anim|art/); assert.ok(r.badge); await shot(p, "pc-5result"); },
    async () => { const p = await open(375, 667); const r = await play(p, "phone", [1, 1, 1, 1], true); assert.match(r.hash, /cross|game/); await shot(p, "phone-5result"); },
    async () => { const p = await open(320, 568); await play(p, "small", [1, 0, 1, 0], true); },
    async () => { const p = await open(375, 667, "en"); await play(p, "en", [0, 0, 0, 0], true); await shot(p, "en-5result"); },
    async () => { const p = await open(375, 667, "ja"); await play(p, "ja", [0, 1, 0, 1], true); },
    // 只答題、後兩關不動：Gemini 原版會變幽靈組員，這版不可以
    async () => { const p = await open(375, 812); const r = await play(p, null, [0, 0, 0, 0], false); assert.notEqual(r.badge, "幽靈組員"); assert.match(r.hash, /anim|art/); },
    // 直接開分享連結：不該出現徽章
    async () => { const p = await open(375, 812); await p.evaluate(() => { location.hash = "#/quiz/game"; }); await p.waitForTimeout(800); assert.equal(await p.locator(".qq-badge").count(), 0); },
  ];
  await Promise.all(jobs.map((j) => j()));
  assert.deepEqual(errors, []);
  const files = ["quick-quiz.jsx", "quick-quiz-model.js", "quick-quiz.css"];
  fs.writeFileSync(path.join(out, "ui-layout-report.json"), JSON.stringify({ schema_version: 1, source_fingerprints: Object.fromEntries(files.map((f) => [f, crypto.createHash("sha256").update(fs.readFileSync(path.join(root, f))).digest("hex")])), cases }, null, 1));
  await browser.close(); server.close();
  console.log("PASS 實玩 " + jobs.length + " 組、版面案例 " + cases.length + " 個、Console 0 錯誤");
})().catch((e) => { console.error(e); process.exit(1); });
