// 檢查 gen.js 產出的 WordPress 頁面內容，並輸出本機預覽 wp-sync/dist/preview.html
// 用法：node wp-sync/check.mjs   → 全過離開碼 0，有錯離開碼 1
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const gen = require('./gen.js');
const load = (n) => JSON.parse(readFileSync(join(here, '..', 'data', n + '.json'), 'utf8'));
const D = { faculty: load('faculty'), labs: load('labs'), admission: load('admission'), curriculum: load('curriculum'), stats: load('stats') };
// 學校教師資料固定內容（有擷取才有）
const schoolFile = join(here, 'school-data.json');
if (existsSync(schoolFile)) D.school = JSON.parse(readFileSync(schoolFile, 'utf8'));
// 校園花絮（2026-11-04）：資料在 data/campus.json，照片位置在 wp-sync/campus-media.json
D.campus = load('campus');
D.campusMedia = JSON.parse(readFileSync(join(here, 'campus-media.json'), 'utf8'));

D.alumni = load('alumni');
D.internshipDocs = load('internship-docs');
D.canDraw = JSON.parse(readFileSync(join(here, 'can-draw.json'), 'utf8'));

D.hiddenFaculty = load('hidden-faculty');
const { pages, newPages, widget } = gen.buildAll(D);
// 下架的老師不產生頁面，後面的老師檢查只看還在的人（13b 另外檢查下架有沒有落實）
const goneFaculty = D.faculty.filter((f) => D.hiddenFaculty.includes(f.slug));
D.faculty = D.faculty.filter((f) => !D.hiddenFaculty.includes(f.slug));
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

// 1. 頁面編號不可重複
const ids = pages.map((x) => x.id);
ok(new Set(ids).size === ids.length, '頁面編號有重複：' + ids.filter((v, i) => ids.indexOf(v) !== i).join(','));

// 2. 每位老師、每間有 WordPress 頁的實驗室都要涵蓋
for (const f of D.faculty) ok(ids.includes(f.id), `漏了老師 ${f.name}（${f.id}）`);
for (const [code, id] of Object.entries(gen.LAB_PAGE)) ok(ids.includes(id), `漏了實驗室 ${code}（${id}）`);

for (const x of [...pages, ...newPages, { id: widget.id, label: '小工具', html: widget.html }]) {
  const h = x.html;
  // 3. 不能有會被 WordPress 濾掉的標籤
  ok(!/<(script|style|iframe|embed|object|form|input)\b/i.test(h), `${x.label} 含禁用標籤`);
  // 4. 每張圖都要有非空的 alt
  for (const tag of h.match(/<img\b[^>]*>/gi) || []) ok(/\balt="[^"]+"/.test(tag), `${x.label} 有圖片沒 alt：${tag.slice(0, 80)}`);
  // 5. 不能出現 undefined / null / [object 這類程式漏字
  ok(!/undefined|\bnull\b|\[object /.test(h), `${x.label} 出現程式漏字`);
  // 6. 不能是空內容，且要有資料來源行
  ok(h.replace(/<[^>]+>/g, '').trim().length > 30, `${x.label} 內容太少`);
  if (x.id !== widget.id) ok(/資料來源：/.test(h), `${x.label} 缺資料來源行`);
  // 7. 標籤要成對（粗略：開關數一致）
  for (const t of ['p', 'ul', 'li', 'table', 'tr', 'h2', 'h3']) {
    const open = (h.match(new RegExp(`<${t}[\\s>]`, 'g')) || []).length;
    const close = (h.match(new RegExp(`</${t}>`, 'g')) || []).length;
    ok(open === close, `${x.label} <${t}> 開關不成對（${open}/${close}）`);
  }
}
// 8. 116 學年度有招生的頁（招生一覽與各管道頁）都要有「以下為 116 學年度招生資訊；正式…以招生簡章為準。」提示；
//    6906（116 無名額）、參訪、獎學金不可出現；不可再出現 115 已結束或已截止印章
const ADM_NOTE_TEXT = '以下為 116 學年度招生資訊；正式資格、方式與時程以招生簡章為準。';
for (const id of [7139, 6926, 6908, 6902, 6919, 1952]) {
  const x = pages.find((y) => y.id === id);
  ok(x && x.html.includes(ADM_NOTE_TEXT), `招生頁 ${id} 缺「${ADM_NOTE_TEXT}」提示`);
}
for (const id of [6906, 3138, 2001]) ok(!pages.find((y) => y.id === id).html.includes(ADM_NOTE_TEXT), `頁 ${id} 不應出現招生提示`);
for (const x of pages) ok(!x.html.includes('116 學年度名額已核定'), `${x.label} 還有舊版招生提示`);
for (const x of pages) ok(!/115 學年度招生已結束|agdc-notice/.test(x.html), `${x.label} 還有 115 已結束提示`);
// 8a. 6906 是 116 無名額的管道（hidden）：必須真的有名額 0 的說明，頁面不可出現報名時程之類暗示招生的區塊
{
  const s = D.admission.find((y) => y.slug === 'high-school-application');
  const h = pages.find((y) => y.id === 6906).html;
  ok(s && s.hidden === true && /無名額|0 名/.test((s.quota || '') + (s.content || '')), '6906 資料不再是 116 無名額，請重新檢視提示處理');
  ok(/不招生/.test(h), '6906 頁沒有「不招生」說明');
}
// 8b. 特殊選才頁（6902）須含資料裡的繳費截止與報名截止（從 data 讀）
{
  const s = D.admission.find((y) => y.slug === 'special-selection');
  const h = pages.find((y) => y.id === 6902)?.html || '';
  const pay = (s.timeline || []).find((t) => /繳費截止/.test(t.label));
  const reg = (s.timeline || []).find((t) => /報名截止/.test(t.label));
  ok(pay && h.includes(gen.esc(pay.date)), '6902 缺繳費截止日期');
  ok(reg && h.includes(gen.esc(reg.date)), '6902 缺報名截止日期');
}
// 8c. timeline 非空的招生管道頁：每一筆的日期與標籤都要出現在頁面
{
  const SLUG_IDS = { selection: [6926], 'tech-star': [6908], 'special-selection': [6902], 'tech-elite': [6919, 1952] };
  for (const [slug, pids] of Object.entries(SLUG_IDS)) {
    const s = D.admission.find((y) => y.slug === slug);
    ok(s && s.timeline && s.timeline.length, `${slug} 沒有 timeline 資料，檢查失去意義`);
    for (const pid of pids) {
      const h = pages.find((y) => y.id === pid)?.html || '';
      for (const t of s.timeline || []) {
        ok(h.includes(gen.esc(t.date)), `頁 ${pid} 缺時程日期「${t.date}」`);
        ok(h.includes(gen.esc(t.label)), `頁 ${pid} 缺時程標籤「${t.label}」`);
      }
    }
  }
}
// 8d. 招生一覽：每個 hidden 不為 true 的管道，名稱與名額都要出現
{
  const h = pages.find((y) => y.id === 7139).html;
  for (const s of D.admission.filter((y) => y.hidden !== true)) {
    ok(h.includes(gen.esc(s.title)), `招生一覽缺管道名稱「${s.title}」`);
    ok(!s.quota || h.includes(gen.esc(s.quota)), `招生一覽缺「${s.title}」名額「${s.quota}」`);
  }
  // 境外生：日期、電話、連結都要在；使用者 2026-12-16 指定不寫名額
  const intl = D.admission.find((y) => y.slug === 'international');
  for (const t of intl.timeline) ok(h.includes(gen.esc(t.label)) && h.includes(t.date), `招生一覽缺境外生時程「${t.label}」`);
  for (const l of intl.links) ok(h.includes(gen.esc(l.url)), `招生一覽缺境外生連結「${l.label}」`);
  ok(/1609/.test(h), '招生一覽缺國際處分機');
  ok(!intl.quota && !/\d+\s*名/.test(JSON.stringify(intl)), '境外生招生不可寫名額');
  for (const s of D.admission.filter((y) => y.hidden === true)) ok(!h.includes(gen.esc(s.title + '｜')), `招生一覽不應列出 hidden 管道「${s.title}」`);
}
// 8e. 常見問題 7135 修補（faq-patch.js）小測試：正常替換、重跑不變、舊句缺少時丟錯
{
  const faq = require('./faq-patch.js');
  const [q1, q3] = faq.PAIRS;
  ok(faq.id === 7135, 'faq-patch id 應為 7135');
  const raw = `<h3>Q1</h3>\n<p>A：${q1.old}</p>\n<p>其他一字不動 ${'<b>x</b>'}</p>\n<h3>Q3</h3>\n<p>A：${q3.old}</p>\n<p>尾</p>`;
  const out = faq.apply(raw);
  ok(out === raw.replace(q1.old, q1.next).replace(q3.old, q3.next), 'FAQ 修補結果不是只換兩句');
  ok(out.includes(q1.next) && out.includes(q3.next) && !out.includes(q1.old) && !out.includes(q3.old), 'FAQ 修補沒換乾淨');
  ok(faq.apply(out) === out, 'FAQ 修補重跑結果不同');
  let err = null; try { faq.apply(raw.replace(q3.old, '被改過的別句')); } catch (e) { err = e; }
  ok(err, 'FAQ 修補在舊句缺少時沒有丟錯');
  err = null; try { faq.apply(raw + q1.old); } catch (e) { err = e; }
  ok(err, 'FAQ 修補在舊句出現兩次時沒有丟錯');
  ok(faq.apply(out.replace(q1.next, q1.prev)) === out, 'FAQ 修補沒把漏掉境外生招生的版本補回');
  ok(/境外生招生/.test(q1.next), 'FAQ Q1 缺境外生招生（使用者 2026-12-16 確認還在收）');
  // Q3 新文字每個數字都要對得上招生資料
  const sel = D.admission.find((y) => y.slug === 'selection').content;
  ok(/備審資料 60%/.test(sel) && /專題實作、實習科目學習成果 35%（至少要上傳 1 件）/.test(sel), 'FAQ Q3 的 60%／35%／至少 1 件與甄選入學資料不符');
}
ok(!/高中申請|(?<!外國學生)申請入學/.test(pages.find((y) => y.id === 7139).html.replace(/(僑生|港澳生)申請入學/g, '')), '招生一覽不應列出申請入學');
// 9. 小工具不可再出現舊系名
ok(!/數位科技與遊戲設計系/.test(widget.html), '小工具還有舊系名');
// 11. 學校教師資料短代碼（2026-11-03）：有代碼的老師頁剛好一段且代碼正確；沒有代碼的（楊智彰）不輸出；有專書就有專書區塊
for (const f of D.faculty) {
  const h = pages.find((y) => y.id === f.id).html;
  const tid = gen.SDTI[f.id];
  const n = (h.match(/\[SDTI type="getTeacherInfo" teacher_id="[0-9a-f]{40}"\]/g) || []).length;
  const snap = D.school && D.school.teachers && D.school.teachers[f.id];
  if (snap && snap.length) {
    // 有固定內容：不可再即時呼叫，且每一項都要輸出、筆數相符
    ok(n === 0 && /class="agdc-sec agdc-plain agdc-school"/.test(h), `${f.name} 有學校資料固定內容，卻仍輸出短碼或缺區塊`);
    for (const s of snap) ok(h.includes(`${s.title}（${s.rows.length} 筆）`), `${f.name} 的學校資料「${s.title}」沒有輸出或筆數不符`);
  } else {
    ok(tid ? n === 1 && h.includes(`teacher_id="${tid}"`) : n === 0, `${f.name} 的學校資料短代碼數量或代碼不對（${n}）`);
  }
  if (f.books && f.books.length) ok(/data-en="BOOKS"/.test(h), `${f.name} 有專書資料但頁面沒有專書區塊`);
}
ok(Object.keys(gen.SDTI).length === 12 && !gen.SDTI[5037], '學校資料代碼應為 12 位（不含楊智彰）');
// 10. 標題不重複（2026-11-03）：這幾頁的 WordPress 標題就是資料標題，內文不可再出現同字的 h2；總表人數改放導言
const WP_TITLE = { 6926: '甄選入學', 6908: '科技繁星', 6919: '技優甄審', 1952: '技優甄審', 2001: '菁英獎學金', 25: '專任教師', 1627: '特色實驗室' };
for (const [id, t] of Object.entries(WP_TITLE)) {
  const h = pages.find((y) => y.id === +id).html;
  const h2 = (h.match(/<h2[^>]*>([^<]*)<\/h2>/) || [])[1] || '';
  ok(!h2.startsWith(t), `頁面 ${id} 的 h2「${h2}」跟頁面標題「${t}」重複`);
}
// 12. 校園花絮（2026-11-04）：每個活動都有一張相簿卡，每張照片都輸出且連到媒體庫原圖，不用自製 -s 縮圖（學校主機擋過）
{
  const cp = pages.find((y) => y.id === gen.CAMPUS_PAGE);
  ok(cp, '缺校園花絮頁');
  if (cp) {
    const h = cp.html;
    ok((h.match(/class="agdc-album"/g) || []).length === D.campus.events.length, '校園花絮相簿卡數量和活動數不符');
    const photos = D.campus.events.reduce((t, e) => t + e.photos.length, 0);
    ok((h.match(/<li><a href="https:\/\/wpc\.stu\.edu\.tw\/wp-content\/uploads\//g) || []).length === photos, '校園花絮照片數不符');
    ok(!/-s\.jpg/.test(h), '校園花絮用到自製 -s 縮圖');
    for (const c of D.campus.categories) if (D.campus.events.some((e) => e.category === c.slug)) ok(h.includes(`id="${c.slug}"`), `校園花絮缺分類錨點 ${c.slug}`);
  }
}

// 13b. 下架的老師（data/hidden-faculty.json）：名單頁不列、不產生個人頁、任何頁都不可連過去、搜尋文字也要拿掉（2026-12-22）
{
  ok(goneFaculty.length === D.hiddenFaculty.length, 'hidden-faculty.json 有對不到的老師');
  const seoIds = JSON.parse(readFileSync(join(here, 'seo.json'), 'utf8')).pages.map((x) => x.id);
  const list = pages.find((x) => x.id === 25).html;
  for (const f of goneFaculty) {
    ok(!list.includes(f.name), `專任教師名單頁不應列出 ${f.name}`);
    ok(!ids.includes(f.id), `不應產生 ${f.name} 的個人頁`);
    ok(!seoIds.includes(f.id), `seo.json 還有 ${f.name}`);
    for (const x of [...pages, ...newPages]) ok(!x.html.includes(`page_id=${f.id}"`), `${x.label} 還連到 ${f.name} 的個人頁`);
  }
  for (const f of D.faculty) ok(list.includes(`?page_id=${f.id}"`), `專任教師名單頁缺 ${f.name}`);
  ok(list.includes(`共 ${D.faculty.length} 位專任教師`), `專任教師名單頁的人數不是 ${D.faculty.length} 位`);
}
// 14. 業界派老師人數（2026-12-21 使用者裁定 10 位），要和漫畫版一致
for (const id of [23, 7141]) ok(pages.find((x) => x.id === id).html.includes('<li>10 位業界派老師</li>'), `頁 ${id} 的業界派老師人數不是 10 位`);
ok(/num: "10", unit: "位", label: "業界派老師"/.test(readFileSync(join(here, '..', 'chapters-1.jsx'), 'utf8')), '漫畫版的業界派老師人數不是 10 位');

// 13. 新頁與搜尋文字（2026-12-21）
{
  const jsx = readFileSync(join(here, '..', 'chapters-1.jsx'), 'utf8');
  const walk = (v) => (typeof v === 'string' ? [v] : Object.values(v).flatMap(walk));
  for (const t of walk(D.canDraw)) ok(jsx.includes(t), `can-draw.json 與首頁原文不同：「${t.slice(0, 30)}」`);
  const al = newPages.find((x) => x.id === 'alumni').html;
  for (const x of D.alumni) ok(al.includes(gen.esc(x.name)), `校友現況頁缺 ${x.name}`);
  const seo = JSON.parse(readFileSync(join(here, 'seo.json'), 'utf8'));
  const all = [...seo.pages, ...seo.newPages];
  ok(new Set(all.map((x) => x.title)).size === all.length && new Set(all.map((x) => x.description)).size === all.length, '搜尋標題或說明重複');
  for (const x of all) ok(x.title.length <= 40 && x.description.length >= 50 && x.description.length <= 110, `搜尋文字長度不合：${x.title}（${x.title.length}/${x.description.length}）`);
  for (const x of seo.pages) ok([7135, 2096, 571].includes(x.id) || ids.includes(x.id), `搜尋文字的頁面 ${x.id} 不存在`);
  ok(seo.newPages.find((x) => x.slug === 'alumni').title.includes(`${D.alumni.length} 位`), '校友人數與搜尋標題不符');
}

// 15. 備審資料準備頁：比重要和招生資料一致，不可再教面試
{
  const adm = readFileSync(join(here, '..', 'data', 'admission.json'), 'utf8');
  const to = JSON.parse(readFileSync(join(here, 'prep-page.json'), 'utf8')).replace.map((x) => x.to).join('');
  for (const t of ['備審資料 60%、專題實作 35%、統測 5%', '書面審查占 100%']) ok(adm.includes(t) && to.includes(t), `備審頁與招生資料不符：${t}`);
  ok(to.includes('沒有面試') && !to.replace(/沒有面試|「設計群面試」/g, '').includes('面試'), '備審頁不應再教面試');
}

// 16. 實習資訊頁（4238）要有三份校外實習文件，並註明需登入學校帳號
{
  const h = pages.find((x) => x.id === 4238).html;
  ok(D.internshipDocs.items.length === 3, '校外實習文件不是 3 份');
  for (const x of D.internshipDocs.items) ok(h.includes(`href="${gen.esc(x.url)}"`) && h.includes(gen.esc(x.title)), `實習資訊頁缺 ${x.title}`);
  ok(h.includes('需登入學校帳號'), '實習資訊頁沒註明需登入學校帳號');
}

// 預覽頁
mkdirSync(join(here, 'dist'), { recursive: true });
const preview = `<!doctype html><meta charset="utf-8"><title>WP 同步預覽</title>
<style>body{font:16px/1.7 system-ui;max-width:900px;margin:24px auto;padding:0 16px}section{border:3px solid #000;margin:24px 0;padding:12px 20px}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 6px;font-size:13px}img{max-width:240px}.id{font:12px monospace;color:#666}</style>
${[{ id: widget.id, label: '小工具 系所簡介', html: widget.html }, ...pages, ...newPages].map((x) => `<section><div class="id">#${x.id} ${x.label}</div>${x.html}</section>`).join('\n')}`;
writeFileSync(join(here, 'dist', 'preview.html'), preview, 'utf8');
writeFileSync(join(here, 'dist', 'pages.json'), JSON.stringify({ pages, newPages, widget }, null, 1), 'utf8');

if (fails.length) { console.error(`FAIL ${fails.length} 項：\n- ` + fails.join('\n- ')); process.exit(1); }
console.log(`PASS ${pages.length} 頁＋1 小工具，預覽 wp-sync/dist/preview.html`);
