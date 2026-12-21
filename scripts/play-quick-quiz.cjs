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
    const box = document.querySelector(".qq-box"), nodes = [], blockers = [], plates = [...box.querySelectorAll(".qq-plate,.qq-boss")].filter((p) => getComputedStyle(p).visibility !== "hidden");
    const R = (r) => ({ x: r.left, y: r.top, width: r.width, height: r.height });
    const overlap = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const bossArt = (img) => {
      const p = img.getBoundingClientRect();
      const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 4 / 3;
      const width = Math.min(p.width, p.height * ratio), height = width / ratio;
      return { x: p.left + (p.width - width) / 2, y: p.top + (p.height - height) / 2, width, height };
    };
    const fxConflicts = [];
    for (const fx of box.querySelectorAll(".qq-fx")) {
      const bounds = fx.getBoundingClientRect();
      for (const bar of box.querySelectorAll(".qq-time,.qq-tally,.qq-top,.qq-score,.qq-question,.qq-boss-text,.qq-head,.qq-hit,.qq-react-art")) {
        if (overlap(bounds, bar.getBoundingClientRect())) fxConflicts.push(`${fx.src.split('/').pop()} / ${bar.className}`);
      }
      const boss = box.querySelector(".qq-boss-art");
      if (boss) {
        const { x, y, width, height } = bossArt(boss);
        const face = { left: x + width * .25, right: x + width * .75, top: y + height * .20, bottom: y + height * .52 };
        if (overlap(bounds, face)) fxConflicts.push(`${fx.src.split('/').pop()} / boss-face`);
      }
      const field = fx.closest(".qq-field,.qq-popup-field");
      if (field) {
        const area = field.getBoundingClientRect();
        if (bounds.left < area.left || bounds.right > area.right || bounds.top < area.top || bounds.bottom > area.bottom) fxConflicts.push(`${fx.src.split('/').pop()} / 場地外`);
      }
    }
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    const byEl = new Map();
    while (w.nextNode()) { const t = w.currentNode; if (!t.textContent.trim() || t.parentElement.closest(".qq-hit,.qq-sr")) continue; const el = t.parentElement; if (getComputedStyle(el).visibility === "hidden") continue; if (!byEl.has(el)) byEl.set(el, []); byEl.get(el).push(t); }
    let i = 0;
    for (const [el] of byEl) {
      const g = document.createRange(); g.selectNodeContents(el);
      const plate = el.closest(".qq-plate,.qq-boss"), ink = g.getBoundingClientRect();
      if (!ink.width) continue; // 手機版收起來的字
      if (el.classList.contains("qq-score") || el.closest(".qq-score")) { if (!el.classList.contains("qq-score")) continue; }
      let safe;
      if (plate?.classList.contains("qq-boss")) {
        const { x, y, width, height } = bossArt(plate.querySelector(".qq-boss-art"));
        safe = { x: x + width * .15, y: y + height * .52, width: width * .7, height: height * .3 }; // 視窗怪肚子那塊空白，不含手腳
      }
      else if (plate) { const p = plate.getBoundingClientRect(), pop = /qq-pop-/.test(plate.className); safe = { x: p.left + 10, y: p.top + (pop ? 24 : 10), width: p.width - 24, height: p.height - (pop ? 38 : 24) }; }
      else { const b = box.getBoundingClientRect(); safe = { x: b.left + 8, y: b.top + 6, width: b.width - 16, height: b.height - 12 }; }
      nodes.push({ id: "t" + i++, text: el.textContent.trim(), ink: R(ink), safe, plate: plate ? plates.indexOf(plate) : -1 });
    }
    plates.forEach((p, n) => blockers.push({ id: "p" + n, bounds: R(p.getBoundingClientRect()), allow_text_ids: nodes.filter((v) => v.plate === n).map((v) => v.id) }));
    box.querySelectorAll(".qq-icons img,.qq-tally img,.qq-ghost,.qq-react-art").forEach((p, n) => blockers.push({ id: "i" + n, bounds: R(p.getBoundingClientRect()), allow_text_ids: [] }));
    nodes.forEach((n) => delete n.plate);
    return { nodes, blockers, fxConflicts, sideways: document.documentElement.scrollWidth - window.innerWidth };
  });
  const low = await page.evaluate(() => document.querySelector(".qq-box").getBoundingClientRect().bottom - window.innerHeight);
  assert.ok(low <= 0, id + " 遊戲框底部被切掉 " + low);
  assert.ok(m.sideways <= 0, id + " 有水平捲軸 " + m.sideways);
  assert.deepEqual(m.fxConflicts, [], id + " 狀聲詞圖壓到角色、五官、計時、計數、文字或超出場地");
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
  const play = async (page, tag, picks, active, provokeTeacher = false) => {
    await page.evaluate(() => { location.hash = "#/quiz/quick"; });
    await page.locator(".qq-start").waitFor(); await page.waitForTimeout(400);
    if (tag) { await measure(page, tag + "-title"); await shot(page, tag + "-1title"); }
    await page.locator(".qq-start").click(); await page.locator(".qq-card").waitFor();
    if (tag) { await page.waitForTimeout(300); await measure(page, tag + "-card1"); }
    for (let q = 0; q < 4; q++) {
      await page.locator(".qq-question small", { hasText: `${q + 1} / 4` }).waitFor({ timeout: 9000 }); await page.waitForTimeout(250);
      if (tag) { await measure(page, `${tag}-q${q + 1}`); if (q === 1) await shot(page, tag + "-2question"); }
      if (picks[q] !== null) await page.locator(".qq-choices button").nth(picks[q]).click();
      if (q === 0 && tag) {
        await page.locator(".qq-ask.is-react .qq-fx").waitFor();
        await measure(page, tag + "-react"); await shot(page, tag + "-react");
      }
    }
    await page.locator(".qq-card").waitFor({ timeout: 6000 }); if (tag) { await page.waitForTimeout(300); await measure(page, tag + "-card2"); }
    await page.locator(".qq-field").waitFor({ timeout: 5000 });
    if (active) {
      const f = await page.locator(".qq-field").boundingBox(); let n = 0, measuredHit = false;
      while (await page.locator(".qq-field").count()) {
        const target = await page.evaluate(() => { const h = document.querySelector(".qq-field")?.clientHeight; const a = [...document.querySelectorAll(".qq-item")].filter((e) => !/bomb/.test(e.src) && e.offsetTop < h * 0.78).sort((x, y) => y.offsetTop - x.offsetTop)[0]; return a ? parseFloat(a.style.left) / 100 : null; });
        if (target !== null) { const head = await page.locator(".qq-head").boundingBox(); if (head) await page.mouse.move(f.x + f.width * target, head.y + head.height / 2); }
        await page.waitForTimeout(60); if (tag && ++n === 45) { await measure(page, tag + "-catch"); await shot(page, tag + "-3catch"); }
        if (tag && !measuredHit && await page.locator(".qq-field .qq-hit").count() && await page.locator(".qq-field .qq-fx").count()) { await measure(page, tag + "-catch-hit"); measuredHit = true; }
      }
      if (tag) { await page.locator(".qq-card .qq-catch-comment").waitFor({ timeout: 2000 }); await measure(page, tag + "-card3"); }
    }
    await page.locator(".qq-popups").waitFor({ timeout: 16000 });
    if (active) {
      assert.ok(await page.locator(".qq-popups button").count() >= 3, "開場立即出現至少三個彈窗");
      const teacher = page.locator(".qq-teacher"), boss = page.locator(".qq-boss");
      const score = () => page.locator(".qq-score b").textContent().then(Number);
      const tapPopup = async () => { const b = page.locator(".qq-popups button").first(); if (await b.count()) await b.click({ timeout: 200, force: true }).catch(() => {}); else await page.waitForTimeout(20); };
      await tapPopup();
      if (tag) { await measure(page, tag + "-popup"); await shot(page, tag + "-4popup"); }
      while (await page.locator(".qq-popups").count()) await tapPopup();
      await teacher.waitFor({ timeout: 2000 });
      const beforeTeacher = await score(); assert.ok(beforeTeacher >= 1, "老師出現前需拍掉至少一個彈窗");
      if (tag) { await measure(page, tag + "-teacher"); await shot(page, tag + "-teacher"); }
      if (provokeTeacher) {
        await page.waitForTimeout(300); await teacher.click({ force: true });
        assert.match(await teacher.textContent(), /老師：你很閒喔？/);
        assert.match(await teacher.locator("img").first().getAttribute("src"), /teacher-b\.png$/);
        await teacher.click({ force: true }); assert.equal(await score(), Math.max(0, beforeTeacher - 1), "老師只能扣一次分");
      } else {
        await page.locator(".qq-busy").waitFor({ timeout: 2000 });
        assert.equal(await score(), beforeTeacher + 2, "裝忙成功加兩分");
      }
      await page.locator(".qq-popups").waitFor({ timeout: 2000 });
      assert.ok(await page.locator(".qq-popups button").count() >= 3, "老師離開後立即補三個彈窗");
      while (await page.locator(".qq-popups").count()) await tapPopup();
      await boss.waitFor({ timeout: 2000 });
      const beforeBoss = await score(), first = await boss.locator(".qq-boss-text").textContent();
      if (tag) { await measure(page, tag + "-boss-first"); await shot(page, tag + "-boss-first"); }
      await boss.press("Enter");
      // 同一輪連拍使用真實滑鼠事件，確認不會按一下算兩下。
      const b = await boss.boundingBox();
      for (let i = 1; i < 7; i++) await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      assert.equal(await score(), beforeBoss, "魔王拍擊過程不加分");
      assert.match(await boss.locator(".qq-boss-art").getAttribute("src"), /boss-b\.png$/);
      const last = await boss.locator(".qq-boss-text").textContent();
      assert.notEqual(last, first);
      const lang = await page.evaluate(() => document.documentElement.dataset.siteLanguage);
      const dictionary = lang === "en" ? require("../data/en/ui.json") : lang === "ja" ? require("../data/ja/messages.json") : {};
      assert.equal(first, dictionary["確定要關閉嗎？"] || "確定要關閉嗎？");
      assert.equal(last, dictionary["好啦我走……"] || "好啦我走……");
      if (tag) { await measure(page, tag + "-boss-last"); await shot(page, tag + "-boss-last"); }
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      await page.locator(".qq-crash .qq-fx").first().waitFor({ timeout: 1000 });
      assert.equal(await score(), beforeBoss + 3, "魔王爆炸加三分");
      if (tag) { await measure(page, tag + "-crash"); await shot(page, tag + "-crash"); }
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
    async () => { const p = await open(375, 667); await play(p, null, [0, 0, 0, 0], true, true); },
    // 只答題、後兩關不動：Gemini 原版會變幽靈組員，這版不可以
    async () => { const p = await open(375, 812); const r = await play(p, null, [0, 0, 0, 0], false); assert.notEqual(r.badge, "幽靈組員"); assert.match(r.hash, /anim|art/); },
    // 全程不動，即使老師與魔王經過也不能得到徽章。
    async () => { const p = await open(320, 568); const r = await play(p, null, [null, null, null, null], false); assert.equal(r.hash, "#/quiz/quick"); assert.equal(r.badge, null); assert.ok(await p.locator(".qq-ghost").count()); },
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
