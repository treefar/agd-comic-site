// 漫畫版資料 → WordPress 舊頁面內容產生器
// 用途：把 data/*.json 轉成各 WordPress 頁面的 HTML，讓 Google 搜到的舊頁與漫畫版首頁資料一致
// 限制：不用 style／script／iframe（子站管理員存檔會被濾掉）；版面靠 agdc- class，樣式在 wp-skin/comic-skin.css
// 同一份程式在 Node（產生預覽、跑檢查）與瀏覽器（實際寫入 WordPress）都能用
(function (root) {
  const SITE = 'https://www.dgd.stu.edu.tw/';
  const UPDATED = '2026-12-16';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const p = (s) => `<p>${esc(s)}</p>`;
  const h2 = (s) => `<h2>${esc(s)}</h2>`;
  const h3 = (s) => `<h3>${esc(s)}</h3>`;
  const ul = (arr) => (arr && arr.length ? `<ul>\n${arr.map((x) => `<li>${esc(x)}</li>`).join('\n')}\n</ul>` : '');
  const a = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
  // w：限制顯示寬度（老師照片原圖 1024px，不限會佔滿整個畫面）
  const img = (src, alt, w) => (src ? `<p><img src="${esc(src)}" alt="${esc(alt)}"${w ? ` width="${w}"` : ''} /></p>` : '');
  const comic = (hash, text) => a(SITE + hash, text || '到動遊系首頁看完整內容');
  const src = (hash, date) => `<p class="agdc-src">資料來源：${comic(hash, '動遊系首頁')}（更新日期 ${date || UPDATED}）</p>`;

  // ---------- 漫畫版型（2026-11-03）：class 一律 agdc- 開頭，樣式在 wp-skin/comic-skin.css 第 13 節 ----------
  // WordPress 子站管理員存檔會保留 class、data-*、role、details（2026-11-03 草稿頁實測）
  const EN = {
    專長: 'SKILLS', 研究領域: 'RESEARCH', 授課科目: 'COURSES', 學歷: 'EDU', 證照: 'CERTS', 經歷: 'CAREER',
    指導與榮譽: 'ACHIEVEMENTS', 著作: 'PAPERS', 重點提醒: 'NOTES', 準備方向: 'PREP', 重要時程: 'SCHEDULE',
    費用: 'FEES', 聯絡窗口: 'CONTACT', '高中職老師，歡迎帶班來參訪': 'FOR TEACHERS', 相關連結: 'LINKS', 學習軸線: 'TRACKS', 各學期課程: 'STAGES',
    系所特色: 'FEATURES', 三大學習主軸: 'STREAMS', 延伸閱讀: 'MORE', 預約參訪: 'VISIT',
    專書: 'BOOKS', 學校教師資料: 'SCHOOL DATA', 創新教材: 'MATERIALS', 業師協同教學: 'CO-TEACHING',
  };
  // 章節頭：CSS 用 data-en 畫英文小標（例：COURSES · 授課科目）
  const ch2 = (s) => `<h2 class="agdc-ch2">${esc(s)}</h2>`;
  const ch3 = (s, en) => `<h3 class="agdc-ch" data-en="${esc(en ?? EN[s] ?? '')}">${esc(s)}</h3>`;
  // 彩色區塊：tone = yellow／red／blue／dots／ink／plain，對齊漫畫版 Panel 的配色
  const sec = (tone, title, body) => (body ? `<section class="agdc-sec agdc-${tone}">\n${ch3(title)}\n${body}\n</section>` : '');
  // 表格每格附欄名，手機改成一列一張卡時由 CSS 顯示（td::before）
  const table = (heads, rows, cls) =>
    `<table class="agdc-table${cls ? ' ' + cls : ''}">\n` +
    (heads.some(Boolean) ? `<thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>\n` : '') +
    `<tbody>\n${rows.map((r) => `<tr>${r.map((c, i) => `<td data-label="${esc(heads[i] || '')}">${c}</td>`).join('')}</tr>`).join('\n')}\n</tbody>\n</table>`;
  // 重點數字：黑框貼紙排一排
  const facts = (arr) => (arr && arr.length ? `<ul class="agdc-facts">\n${arr.map((x) => `<li>${esc(x)}</li>`).join('\n')}\n</ul>` : '');

  // 純文字段落：空行分段；「■」開頭當小標；「● / • / 1.」開頭的連續行當清單
  function prose(text) {
    const out = [];
    for (const block of String(text || '').split(/\n\s*\n/)) {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (!lines.length) continue;
      if (/^■/.test(lines[0])) { out.push(h3(lines.shift().replace(/^■\s*/, ''))); if (!lines.length) continue; }
      const isItem = (l) => /^([●•・]|\d+[.、])\s*/.test(l);
      let buf = [];
      const flush = () => { if (buf.length) { out.push(p(buf.join(' '))); buf = []; } };
      let list = [];
      const flushList = () => { if (list.length) { out.push(ul(list)); list = []; } };
      for (const l of lines) {
        if (isItem(l)) { flush(); list.push(l.replace(/^([●•・]|\d+[.、])\s*/, '')); }
        else { flushList(); buf.push(l); }
      }
      flush(); flushList();
    }
    return out.join('\n');
  }

  const join = (...parts) => parts.filter(Boolean).join('\n\n');

  // ---------- 系所簡介 ----------
  const ABOUT_LEAD = '培育動畫創作、遊戲設計、影音後製、互動設計（AR / VR）所需的專業人才。';
  const ABOUT_HISTORY = '2006 年成立全國第一所「數位遊戲設計系」，2011 年依產業人才需求更名為「動畫與遊戲設計系」。完整的專業學習課程＋產學合作機制，師生定期參與企業參訪、教學講座，掌握產業脈動；持續在放視大賞、巴哈姆特 ACG、金犢獎等競賽屢獲佳績。';

  function aboutStats(D) {
    const aw = D.stats.find((s) => s.slug === 'awards');
    const awardTotal = aw.highlights.reduce((t, h) => t + (+h.count || 0), 0);
    return [
      // 2026-12-21 使用者於對話裁定：兩邊都寫 10 位業界派老師；專任教師名單頁（25）2026-12-22 起也只列這 10 位
      `10 位業界派老師`,
      `${D.labs.length} 間特色實驗室`,
      '日本 HC 公司國際實習合作 9 屆',
      `學生競賽得獎 ${Math.floor(awardTotal / 10) * 10}+ 件（${aw.subtitle.split('·')[0].trim()}）`,
    ];
  }

  function aboutPage(D) {
    return join(
      ch2('動畫與遊戲設計系在學什麼？'),
      `<p class="agdc-lead">${esc(ABOUT_LEAD)}</p>`,
      p(ABOUT_HISTORY),
      sec('yellow', '系所特色', facts(aboutStats(D))),
      sec('dots', '三大學習主軸', ul(['動畫製作：2D / 3D / 偶動畫 / 動態捕捉', '遊戲設計：Unity / Unreal / 美術 / 程式', '互動媒體：VR / AR / 體感互動 / 自媒體'])),
      sec('plain', '延伸閱讀', `<ul>\n<li>${a(SITE + '課程資訊新/', '課程資訊（四年課程地圖）')}</li>\n<li>${a(SITE + '系所成員/', '專任教師')}</li>\n<li>${a(SITE + '特色實驗室/', '特色實驗室')}</li>\n<li>${a(SITE + 'can-draw/', '不會畫畫可以念動遊系嗎？')}</li>\n<li>${a(SITE + 'alumni/', '校友現況')}</li>\n</ul>`),
      src('#about')
    );
  }

  function aboutWidget() {
    return `<h3>系所簡介</h3>\n<p>${esc(ABOUT_LEAD)}</p>\n<p>${esc(ABOUT_HISTORY)}</p>`;
  }

  // ---------- 課程 ----------
  function curriculumBody(D) {
    const c = D.curriculum;
    const sems = c.semesters.map((s) => `${s.year}${s.term.replace('第', '').replace('學期', '')}`);
    const names = (t, i) => (t.courses[i] || []).map((x) => x.name).join('、');
    // 關卡軌道：一學期一關，每關列出各軸線的課（沒有課的軸線不列）
    const stages = c.semesters.map((s, i) => {
      const lines = c.tracks
        .filter((t) => names(t, i))
        .map((t) => `<li class="agdc-tk agdc-tk-${esc(t.key)}"><b>${esc(t.name.replace(/軸線$/, ''))}</b>${esc(names(t, i))}</li>`);
      return `<li class="agdc-stage${i % 2 === 0 ? ' agdc-year-start' : ''}"><p class="agdc-stage-name"><span class="agdc-lv">LV.${i + 1}</span>${esc(s.year + ' ' + s.term)}</p>\n<ul>\n${lines.join('\n')}\n</ul></li>`;
    });
    const legend = `<p class="agdc-legend">${c.tracks.map((t) => `<span class="agdc-tk-${esc(t.key)}">${esc(t.name)}</span>`).join(' ')}</p>`;
    // 原表格保留在「展開」裡，給要一次看全貌的人
    const full = table(['軸線', ...sems], c.tracks.map((t) => [esc(t.name), ...t.courses.map((list) => esc((list || []).map((x) => x.name).join('、')) || '—')]), 'agdc-wide');
    return join(
      facts([`畢業 ${c.credits.total} 學分`, `必修 ${c.credits.required}`, `選修 ${c.credits.elective}`, `校外實習 ${c.credits.internshipHours} 小時`]),
      p(`${c.yearTag}（${c.yearRange}）：至少修滿 ${c.credits.total} 學分才能畢業，包括校必修 ${c.credits.schoolRequired}、院必修 ${c.credits.collegeRequired}、系專業必修 ${c.credits.required}、系專業選修 ${c.credits.elective} 學分。另外還要完成校外實習 ${c.credits.internshipHours} 小時、達到學校的英文能力標準，並考到至少一張專業證照。116 學年度入學生以當年度課表為準。`),
      sec('dots', '學習軸線', ul(c.tracks.map((t) => `${t.name}（${t.nameEn}）：${t.desc}`))),
      ch3('各學期課程'),
      legend,
      `<ol class="agdc-map">\n${stages.join('\n')}\n</ol>`,
      `<details class="agdc-more"><summary>展開完整課程表格</summary>\n${full}\n</details>`
    );
  }

  function curriculumPage(D) {
    return join(ch2('四年課程地圖'), curriculumBody(D), src('#/curriculum/map'));
  }

  function introCurriculumPage(D) {
    return join(ch2('系所介紹'), `<p class="agdc-lead">${esc(ABOUT_LEAD)}</p>`, p(ABOUT_HISTORY), facts(aboutStats(D)), ch2('四年課程地圖'), curriculumBody(D), src('#about'));
  }

  // ---------- 招生 ----------
  const ADM_PAGE = { 'high-school-application': '高中申請/', selection: '甄選入學/', 'tech-star': '科技繁星/', 'tech-elite': '技優甄選/', 'special-selection': '特殊選才/', scholarship: '菁英獎學金/', visit: '參訪聯繫師長/' };

  // 116 學年度名額與時程已公告（資料在 data/admission.json），正式規定以招生簡章為準
  // 不加提示：參訪全年開放、獎學金（115 學年度起）、116 學年度無名額的管道（hidden，例：申請入學，頁面不可暗示有招生）
  // 不用 agdc-notice：那個樣式會畫「已截止」印章（wp-skin/comic-skin.css）
  const ADM_NOTE = '以下為 116 學年度招生資訊；正式資格、方式與時程以招生簡章為準。';
  const admNote = () => `<p><strong>${esc(ADM_NOTE)}</strong></p>`;
  const admissionNotice = (x) => (/116/.test(x.year || '') && x.slug !== 'visit' && !x.hidden ? admNote() : '');

  // pageTitle：WordPress 頁面標題（主題畫成黃色貼紙 h1）；跟資料標題相同就不輸出 h2，避免同一個標題出現兩次
  function admissionPage(x, pageTitle) {
    const meta = [x.year, x.quota && (/\d+\s*名/.test(x.quota) ? `名額：${x.quota}` : x.quota), x.code, x.schedule_short].filter(Boolean);
    const tl = (x.timeline || []).map((t) => [esc(t.date), esc(t.label)]);
    const fees = x.fees ? Object.values(x.fees).filter(Boolean) : [];
    const links = (x.links || []).map((l) => `<li>${a(l.url, l.label)}</li>`);
    const contact = x.contact
      ? ul([
          `${x.contact.advisor.name}（${x.contact.advisor.title}）分機 ${x.contact.advisor.ext}｜${x.contact.advisor.email}`,
          `${x.contact.assistant.name}（${x.contact.assistant.title}）分機 ${x.contact.assistant.ext}｜${x.contact.assistant.email}`,
          `總機 ${x.contact.phone}｜${x.contact.address}`,
        ])
      : '';
    return join(
      x.title !== pageTitle && ch2(x.title),
      admissionNotice(x),
      facts(meta),
      x.summary && `<p class="agdc-lead">${esc(x.summary)}</p>`,
      prose(x.content),
      // 帶班參訪（使用者 2026-12-22 於對話確認可以）；文字和 pages.jsx 參訪頁的老師區塊一致
      x.slug === 'visit' && sec('yellow', '高中職老師，歡迎帶班來參訪', ul(['請寫信或打電話給系助理曹雨娟（07-6158000 分機 6102），一起排日期和參觀內容。', '聯絡時請附上：學校和科別、年級和人數、希望的日期、想看的實驗室。'])),
      x.key_notes && x.key_notes.length && sec('yellow', '重點提醒', ul(x.key_notes)),
      x.stu_focus && x.stu_focus.length && sec('dots', '準備方向', ul(x.stu_focus)),
      tl.length && sec('plain', '重要時程', table(['日期', '事項'], tl, 'agdc-timeline')),
      fees.length && sec('blue', '費用', ul(fees)),
      contact && sec('ink', '聯絡窗口', contact),
      links.length && sec('plain', '相關連結', `<ul>\n${links.join('\n')}\n</ul>`),
      src('#/admission/' + x.slug)
    );
  }

  function admissionHub(D) {
    // hidden: true（116 學年度申請入學）不列入一覽
    const items = D.admission.filter((x) => !x.hidden).map((x) => {
      const page = ADM_PAGE[x.slug];
      const name = page ? a(SITE + page, x.title) : esc(x.title);
      // 只有真的是名額（含「名」）才加「名額」字樣；參訪、獎學金的 quota 欄位放的是別的說明
      const q = x.quota && (/\d+\s*名/.test(x.quota) ? `名額 ${x.quota}` : x.quota);
      const bits = [x.year, q, x.schedule_short].filter(Boolean).map(esc).join('｜');
      // 境外生招生沒有自己的 WordPress 頁面，日期、提醒與國際處連結直接列在一覽裡
      const more = x.slug !== 'international' ? '' : [
        ...x.timeline.map((t) => `${t.label}：${t.date}`).map(esc), esc(x.notice), x.links.map((l) => a(l.url, l.label)).join('｜'),
      ].map((s) => '<br />' + s).join('');
      return `<li>${name}｜${bits}<br />${esc(x.summary || '')}${more}</li>`;
    });
    return join(ch2('招生管道一覽'), admNote(), `<ul class="agdc-routes">\n${items.join('\n')}\n</ul>`, `<p>${a(SITE + 'can-draw/', '不會畫畫可以念動遊系嗎？')}</p>`, src('#/admission/visit'));
  }

  function contactPage(D) {
    const c = D.admission.find((x) => x.slug === 'visit').contact;
    return join(
      ch2('聯絡資訊'),
      ul([`地址：${c.address}`, `總機：${c.phone}`]),
      sec('ink', '聯絡窗口', ul([
        `${c.advisor.name}（${c.advisor.title}）分機 ${c.advisor.ext}｜${c.advisor.email}`,
        `${c.assistant.name}（${c.assistant.title}）分機 ${c.assistant.ext}｜${c.assistant.email}`,
      ])),
      sec('yellow', '預約參訪', p('想實際走進動遊系？預約深度參訪，由專人帶你體驗實驗室、了解四年所學、規劃適合的入學管道。每週六固定開放，平日可另行協調。') + '\n' + `<p>${a(SITE + '參訪聯繫師長/', '預約一日參訪說明')}</p>`),
      src('#/admission/visit')
    );
  }

  // ---------- 師資 ----------
  const mail = (e) => (e ? a('mailto:' + e, e) : '');
  // 專長「遊戲設計 / 劇本創作」拆成一顆顆貼紙
  const chips = (s) => `<p class="agdc-chips">${String(s || '').split(/\s*\/\s*/).filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join(' ')}</p>`;

  // 角色卡牆：一位老師一張卡（取代原本 5 欄表格，手機不再擠成一字一行）
  function facultyList(D) {
    // 照片用 WordPress 自動產生的 300×300 小圖（每張約 40 KB；原圖 1024px 約 130 KB），捲到才載入
    const thumb = (u) => String(u || '').replace(/-1024x1024(\.\w+)$/, '-300x300$1');
    const cards = D.faculty.map((f) => [
      `<li class="agdc-card">`,
      `<p class="agdc-card-name">${a(SITE + '?page_id=' + f.id, f.name)}<small>${esc(f.en || '')}</small></p>`,
      `<div class="agdc-card-body">`,
      f.photo ? `<p class="agdc-card-photo"><img src="${esc(thumb(f.photo))}" alt="${esc(f.name)}" width="300" height="300" loading="lazy" /></p>` : '',
      `<div class="agdc-card-info">`,
      `<p class="agdc-role">${esc(f.role)}</p>`,
      f.appointment ? `<p class="agdc-appoint">${esc(f.appointment)}</p>` : '',
      chips(f.spec),
      `<p class="agdc-card-contact">分機 ${esc(f.ext)}｜${mail(f.email)}</p>`,
      `</div>`,
      `</div>`,
      `</li>`,
    ].filter(Boolean).join('\n'));
    // 頁面標題已是「專任教師」，人數改放導言，不再重複一個標題
    return join(`<p class="agdc-lead">共 ${D.faculty.length} 位專任教師，點姓名看個人頁。</p>`, `<ul class="agdc-cast">\n${cards.join('\n')}\n</ul>`, src('#faculty'));
  }

  // 學校教師資料系統的短代碼代碼（鍵＝WordPress 頁面 ID）：2026-11-03 從各頁 10/06 改版前的修訂版本取回；楊智彰（5037）原本就沒有
  // 短代碼輸出是一整份獨立網頁，由 wp-skin/comic-fx.html 在瀏覽器端整理成展開清單；學校系統抓不到時整段隱藏
  const SDTI = {
    1477: 'b017c8b542cccc932dd681f097adc3f33c23e8bc', 1479: '73b8075aad22630285b816972936097a8c44b3b3',
    1481: '4dcb7221fe683476d6bb5c6ed27c812a676e98d0', 1483: '0fedbef93c20d3cbc868f521635cb69da3e18e85',
    1485: '6d38b36d2952ab257ee1c094918b93e1fffa3974', 1487: 'a822ef39a16cdab3c5cd60cc8008bcdc3f642dad',
    1489: '1f370ec916f5ac37f14e2474efa97444e25775c9', 1493: '66444c71edf58df41c8e177e4a1ef9bda863e2ce',
    1495: '9691c4b23f3fa7c2d7e5d96bb76b8ebf3fc2efca', 1497: 'f45b30a68196f482e12fc6f19b911b1f589c9039',
    1571: '3b399bd5c599b88c7bd792f8e86074320c4f83c4', 2059: '8d8a71f0d58befd47b81e10389bd8c528d1aad69',
  };
  // snap：wp-sync/school-data.json 的固定內容（學校系統不穩，擷取後存成固定表格，頁面不再即時呼叫）；沒有擷取到的老師退回即時短碼
  const schoolData = (f, snap) => {
    const secs = snap && snap.teachers && snap.teachers[f.id];
    if (!secs || !secs.length) {
      if (!SDTI[f.id]) return '';
      return `<section class="agdc-sec agdc-plain agdc-sdti">\n${ch3('學校教師資料')}\n<p class="agdc-sdti-note">以下由學校教師資料系統即時提供，點各項可展開。</p>\n[SDTI type="getTeacherInfo" teacher_id="${SDTI[f.id]}"]\n</section>`;
    }
    const items = secs.map((s) =>
      `<details class="agdc-more"><summary>${esc(s.title)}（${s.rows.length} 筆）</summary>\n${table(s.heads, s.rows.map((r) => r.map(esc)))}\n</details>`
    );
    return `<section class="agdc-sec agdc-plain agdc-school">\n${ch3('學校教師資料')}\n<p class="agdc-sdti-note">以下取自學校教師資料系統（擷取日期 ${esc(snap.fetchedAt)}），點各項可展開。</p>\n${items.join('\n')}\n</section>`;
  };

  // 教師個人頁：版面對齊漫畫版 pages.jsx 教師頁（照片＋黑底名片，下面依序彩色區塊）
  function facultyPage(f, snap) {
    const meta = [esc(f.en), f.ext && `分機 ${esc(f.ext)}`, mail(f.email), f.officeHours && `Office Hour：${esc(f.officeHours)}`].filter(Boolean);
    const papers = (f.papers || []).map((x) => `<li><b class="agdc-year">${esc(x.year)}</b>${esc(x.title)}<small>${esc(x.venue)}</small></li>`);
    // 頁面標題已經是老師姓名（主題的黃色標題貼紙），內文不再重複姓名
    return join(
      `<div class="agdc-hero">`,
      f.photo && `<p class="agdc-photo"><img src="${esc(f.photo)}" alt="${esc(`${f.name} ${f.role}`)}" width="420" /></p>`,
      `<div class="agdc-id">\n<p class="agdc-role">${esc(f.role)}</p>\n${f.appointment ? `<p class="agdc-appoint">${esc(f.appointment)}</p>\n` : ''}<ul class="agdc-meta">\n${meta.map((x) => `<li>${x}</li>`).join('\n')}\n</ul>\n${f.spec ? `<p class="agdc-tag">專長 · ${esc(f.spec)}</p>` : ''}\n</div>`,
      `</div>`,
      sec('dots', '研究領域', f.research && p(f.research)),
      sec('yellow', '授課科目', f.courses && p(f.courses)),
      sec('blue', '學歷', f.education && p(f.education)),
      sec('red', '證照', f.certs && p(f.certs)),
      sec('plain', '經歷', f.experience && f.experience.length && ul(f.experience)),
      sec('ink', '指導與榮譽', f.achievements && f.achievements.length && ul(f.achievements)),
      sec('dots', '著作', papers.length && `<ul class="agdc-papers">\n${papers.join('\n')}\n</ul>`),
      sec('blue', '創新教材', f.materials && f.materials.length && ul(f.materials) + '\n<p class="agdc-sdti-note">資料來源：114 學年度系所自評報告</p>'),
      sec('plain', '業師協同教學', f.coteaching && f.coteaching.length && ul(f.coteaching)),
      sec('yellow', '專書', f.books && f.books.length && ul(f.books)),
      schoolData(f, snap),
      src('#/faculty/' + f.slug)
    );
  }

  // ---------- 實驗室 ----------
  const LAB_PAGE = { D0604: 2981, D0628: 4186, D0631: 2988, D0633: 2991, D0637: 2997, 'DB101-1': 3012, DB104: 6819, DB105: 3014 };

  function labPage(l) {
    // 頁面標題已經是實驗室名稱，內文不再重複
    return join(
      l.tagline && p(`${l.tagline}｜${l.shortDesc || ''}`),
      (l.photos || []).slice(0, 4).map((u, i) => img(u, `${l.code} ${l.name}${i ? `（${i + 1}）` : ''}`, 560)).join('\n'),
      prose(l.content),
      src('#/labs/' + l.slug)
    );
  }

  function labsList(D) {
    const items = D.labs.map((l) => {
      const id = LAB_PAGE[l.code];
      const name = id ? a(SITE + '?page_id=' + id, `${l.code} ${l.name}`) : esc(`${l.code} ${l.name}`);
      return `<li>${name}：${esc(l.shortDesc || '')}</li>`;
    });
    return join(`<p class="agdc-lead">共 ${D.labs.length} 間特色實驗室。</p>`, `<ul class="agdc-routes">\n${items.join('\n')}\n</ul>`, src('#labs'));
  }

  // ---------- 統計類 ----------
  // 校外實習文件（2026-12-24）：檔案限學校帳號開啟，頁面只放連結
  function internshipDocs(d) {
    const items = d.items.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>：${esc(x.note)}</li>`);
    return sec('yellow', d.title, `${p(d.lead)}\n<ul>\n${items.join('\n')}\n</ul>`);
  }

  // extra：放在章節頭前面的區塊；date：這一頁自己的更新日期
  function statsPage(s, hash, extra, date) {
    return join(
      extra,
      ch2(s.title),
      s.subtitle && `<p class="agdc-lead">${esc(s.subtitle)}</p>`,
      s.summary && p(s.summary),
      s.highlights && facts(s.highlights.map((h) => `${h.year}：${h.count}`)),
      (s.groups || []).map((g, i) => sec(i === 0 ? 'yellow' : 'plain', g.year, ul(g.items))).join('\n\n'),
      s.note && p(s.note),
      src(hash, date)
    );
  }

  // ---------- 校園花絮（2026-11-04）：相簿卡片，照片在 WordPress 媒體庫（wp-sync/campus-media.json） ----------
  // 沒有 script 可用，所以不做燈箱：封面＋details 展開縮圖，點縮圖開原圖
  const CAMPUS_PAGE = 8155;
  const CAMPUS_EN = { 'student-activities': 'STUDENT LIFE', 'student-association': 'STUDENT ASSOCIATION' };
  function campusPage(D) {
    const M = D.campusMedia;
    const pic = (path) => {
      const key = path.replace(/^images\/campus\//, '');
      const f = M.files[key];
      if (!f) throw new Error('campus-media.json 缺照片：' + key);
      // 媒體庫網址帶上傳月份：11 月那批用 base，之後的活動寫在 bases（活動代號對應網址開頭）
      const base = (M.bases && M.bases[key.split('/')[0]]) || M.base;
      const name = base + key.replace('/', '-');
      return { full: name, thumb: name.replace(/\.jpg$/, f.thumb + '.jpg') };
    };
    const events = [...D.campus.events].sort((x, y) => y.date.localeCompare(x.date));
    const album = (ev) => {
      const cover = pic(ev.cover);
      const coverAlt = (ev.photos.find((x) => x.src === ev.cover) || {}).alt || ev.title;
      const grid = ev.photos.map((ph) => {
        const u = pic(ph.src);
        return `<li><a href="${esc(u.full)}" target="_blank" rel="noopener"><img src="${esc(u.thumb)}" alt="${esc(ph.alt)}" loading="lazy" /></a></li>`;
      }).join('\n');
      return [
        `<div class="agdc-album">`,
        `<p class="agdc-album-cover"><a href="${esc(cover.full)}" target="_blank" rel="noopener"><img src="${esc(cover.thumb)}" alt="${esc(coverAlt)}" loading="lazy" /></a></p>`,
        `<div class="agdc-album-info">`,
        `<p class="agdc-album-title">${esc(ev.title)}</p>`,
        `<p class="agdc-album-meta">${esc(ev.date)}${ev.organizer ? ' · 主辦 ' + esc(ev.organizer) : ''} · ${ev.photos.length} 張照片</p>`,
        p(ev.summary),
        `<details class="agdc-album-more"><summary>看全部照片（${ev.photos.length} 張）</summary>`,
        `<ul class="agdc-album-grid">\n${grid}\n</ul>`,
        `</details>`,
        `</div>`,
        `</div>`,
      ].join('\n');
    };
    const sections = D.campus.categories.map((c) => {
      const evs = events.filter((e) => e.category === c.slug);
      if (!evs.length) return '';
      return `<section class="agdc-sec agdc-plain" id="${esc(c.slug)}">\n${ch3(c.label, CAMPUS_EN[c.slug] || '')}\n${evs.map(album).join('\n')}\n</section>`;
    });
    return join(
      p('學生活動、系學會剪影，記錄動遊系上課以外的日常。點照片可以看大圖。'),
      ...sections,
      src('#/campus/all', M.updated)
    );
  }

  // ---------- 新頁（2026-12-21，等使用者看過預覽才建立）：不會畫畫、校友現況 ----------
  function canDrawPage(D) {
    const c = D.canDraw;
    const jobs = (rows) => `<ul>\n${rows.map(([n, d]) => `<li><b>${esc(n)}</b>：${esc(d)}</li>`).join('\n')}\n</ul>`;
    const tones = ['red', 'blue', 'yellow'];
    return join(
      ch2(c.answer),
      ...c.intro.map(p),
      ...c.groups.map((g, i) => sec(tones[i], g.name, jobs(g.rows))),
      sec('plain', c.careersTitle, c.careers.map(p).join('\n')),
      sec('ink', c.examTitle, p(c.exam)),
      sec('plain', '延伸閱讀', `<ul>\n<li>${a(SITE + '?page_id=7139', '招生資訊')}</li>\n<li>${a(SITE + '?page_id=3295', '四年課程地圖')}</li>\n<li>${a(SITE + 'alumni/', '校友現況')}</li>\n<li>${a(SITE + '?page_id=7135', '常見問題')}</li>\n</ul>`),
      src('#about')
    );
  }

  function alumniPage(D) {
    // 一人一張小卡：第一行是名字、級別、現況，下面才是補充與連結；沒有的欄位不留空格
    const items = D.alumni.map((x) => {
      const head = [`<b>${esc(x.name)}</b>`, esc(x.grad || ''), esc(x.role || '')].filter(Boolean).join('｜');
      const links = (x.links || []).map((l) => a(l.url, l.label)).join('｜');
      return `<li>${[head, ...[x.note, x.story, x.honor, x.awards, x.team].filter(Boolean).map(esc), links].filter(Boolean).join('<br />')}</li>`;
    });
    return join(
      ch2('畢業之後，學長姐在這裡發光。'),
      p('有人出書、上架 Steam、拿下職場新人賞，也有人回系上跟學弟妹分享業界經驗。名單陸續增加中。'),
      `<ul class="agdc-routes">\n${items.join('\n')}\n</ul>`,
      p('職稱為回校分享或獲獎當時的職務；獎項依公開新聞與學校公告。'),
      sec('plain', '延伸閱讀', `<ul>\n<li>${a(SITE + 'can-draw/', '不會畫畫可以念動遊系嗎？')}</li>\n<li>${a(SITE + '?page_id=791', '榮譽事蹟')}</li>\n<li>${a(SITE + '?page_id=4238', '實習資訊')}</li>\n</ul>`),
      src('#alumni')
    );
  }

  // ---------- 全部頁面 ----------
  function buildAll(all) {
    // 下架的老師（data/hidden-faculty.json，和漫畫版共用）：名單不列、個人頁不產生。沒帶名單就停，避免又放回去
    if (!Array.isArray(all.hiddenFaculty)) throw new Error('缺 data/hidden-faculty.json');
    const D = { ...all, faculty: all.faculty.filter((f) => !all.hiddenFaculty.includes(f.slug)) };
    const adm = (slug) => D.admission.find((x) => x.slug === slug);
    const stat = (slug) => D.stats.find((x) => x.slug === slug);
    const pages = [
      { id: 23, label: '系所簡介', html: aboutPage(D) },
      { id: 3295, label: '課程資訊', html: curriculumPage(D) },
      { id: 7141, label: '系所介紹與課程地圖', html: introCurriculumPage(D) },
      { id: 7139, label: '招生資訊', html: admissionHub(D) },
      { id: 6906, label: '高中申請', html: admissionPage(adm('high-school-application'), '高中申請') },
      { id: 6926, label: '甄選入學', html: admissionPage(adm('selection'), '甄選入學') },
      { id: 6908, label: '科技繁星', html: admissionPage(adm('tech-star'), '科技繁星') },
      { id: 6902, label: '特殊選才', html: admissionPage(adm('special-selection'), '特殊選才') },
      { id: 6919, label: '技優甄選', html: admissionPage(adm('tech-elite'), '技優甄審') },
      { id: 1952, label: '技優甄審（舊頁）', html: admissionPage(adm('tech-elite'), '技優甄審') },
      { id: 2001, label: '菁英獎學金', html: admissionPage(adm('scholarship'), '菁英獎學金') },
      { id: 3138, label: '參訪聯繫師長', html: admissionPage(adm('visit'), '參訪聯繫師長') },
      { id: 7137, label: '聯絡我們', html: contactPage(D) },
      { id: 25, label: '專任教師', html: facultyList(D) },
      ...D.faculty.map((f) => ({ id: f.id, label: `教師：${f.name}`, html: facultyPage(f, D.school) })),
      { id: 1627, label: '特色實驗室', html: labsList(D) },
      ...D.labs.filter((l) => LAB_PAGE[l.code]).map((l) => ({ id: LAB_PAGE[l.code], label: `實驗室：${l.code}`, html: labPage(l) })),
      { id: 791, label: '榮譽事蹟', html: statsPage(stat('honors'), '#/stats/honors') },
      { id: 4238, label: '實習資訊', html: statsPage(stat('international'), '#/stats/international', internshipDocs(D.internshipDocs), D.internshipDocs.updated) },
      ...(D.campus && D.campusMedia ? [{ id: CAMPUS_PAGE, label: '校園花絮', html: campusPage(D) }] : []),
    ];
    const newPages = D.canDraw && D.alumni ? [
      { id: 'can-draw', label: '不會畫畫可以念動遊系嗎？', html: canDrawPage(D) },
      { id: 'alumni', label: '校友現況', html: alumniPage(D) },
    ] : [];
    return { pages, newPages, widget: { id: 'custom_html-3', html: aboutWidget() } };
  }

  const api = { buildAll, prose, esc, LAB_PAGE, ADM_PAGE, SDTI, CAMPUS_PAGE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AGDGen = api;
})(typeof window !== 'undefined' ? window : globalThis);
