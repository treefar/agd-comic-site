/** @jsx siteCreateElement */
/* 章節 — 師資 / 實驗室 / 作品 / 招生 / 聯絡 — 標準 tier 結構 */

// CH.05 — 師資登場
const FACULTY = [
  {
    name: "鄧樹遠", role: "系主任 · 副教授(技)", en: "TENG, SHU-YUAN",
    spec: "遊戲設計 / 劇本創作 / 數位剪輯", color: "red",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/09/78pan_0-scaled-e1725608026576-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/treefar/"
  },
  {
    name: "江雅媚", role: "助理教授", en: "CHIANG, YA-MEI",
    spec: "數位媒體設計 / 介面設計 / 角色與場景", color: "yellow",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/04/1176pan-scaled-e1712908337437-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/江雅媚/"
  },
  {
    name: "陳重光", role: "副教授(技)", en: "CHEN, CHUNG-KUANG",
    spec: "繪本製作 / 角色造型 / 電腦繪圖", color: "blue",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/09/1189pan_0-scaled-e1725608414852-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/陳重光/"
  },
  {
    name: "楊智彰", role: "助理教授(專)", en: "YANG, CHIH-CHANG",
    spec: "Unity / VR / 程式設計 / 大數據", color: "blue",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/04/1092pan-scaled-e1712909734467-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/楊智彰/"
  },
  {
    name: "陳慶鴻", role: "助理教授(技)", en: "CHEN, CHING-HUNG",
    spec: "數位設計 / 電腦動畫 / 動態影像", color: "",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/09/311pan-scaled-e1725608387187-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/陳慶鴻/"
  },
  {
    name: "張純雅", role: "助理教授(技)", en: "CHANG, CHUN-YA",
    spec: "視覺設計 / 字體設計 / 動畫美術", color: "",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/04/990pan-YAYA-scaled-e1712910086728-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/張純雅/"
  },
  {
    name: "邱士展", role: "助理教授(技)", en: "CHIU, SHIN-CHAN",
    spec: "電腦動畫 / 動畫導演 / 數位特效 / 鏡頭語言", color: "red",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/04/jjjj-scaled-e1712910712234-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/邱士展/"
  },
  {
    name: "陳美蓉", role: "助理教授(技)", en: "CHEN, MEI-JUNG",
    spec: "視覺傳達 / 企業識別 / 推廣與廣告", color: "red",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/04/1185pan-scaled-e1712910426723-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/系所成員/陳美蓉/"
  },
  {
    name: "吳焉昇", role: "講師", en: "WU, YEN-SHEN",
    spec: "平面設計 / 網路多媒體 / 影像處理", color: "blue",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/09/513-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/系所成員/吳焉昇/"
  },
  {
    name: "王宗立", role: "助理教授", en: "WANG, TSUNG-LI",
    spec: "3D 角色 / 2D & 3D 動畫 / 影片後製剪輯", color: "yellow",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/09/1223pan-scaled-e1725608460881-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/系所成員/王宗立/"
  },
  {
    name: "陳寀瑜", role: "助理教授", en: "CHEN, TSAI-YU",
    spec: "資訊介面 / 數位遊戲理論 / 互動裝置 / 遊戲企劃", color: "",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/04/157pan-scaled-e1712912482260-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/系所成員/陳寀瑜/"
  },
  {
    name: "蔣天華", role: "副教授(技)", en: "CHIANG, TIEN-HUA",
    spec: "互動遊戲 / AR VR MR / 物聯網", color: "",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/04/1170pan-scaled-e1712911533827-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/系所成員/蔣天華/"
  },
  {
    name: "尹立", role: "助理教授(技) · 留職停薪", en: "YIN, LI",
    spec: "設計展演 / 設計實務 / 應用設計", color: "red",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2024/09/192pan_0-scaled-e1725608280681-1024x1024.jpg",
    page: "https://www.dgd.stu.edu.tw/系所成員/尹立/"
  },
];

// Only the directory cards share this crop. The detail page keeps its wider composition.
const FacultyPortrait = ({ f, slug }) => {
  const [source, setSource] = React.useState(f.photo);
  React.useEffect(() => { setSource(f.photo); }, [f.photo]);
  const crop = FacultyPortraitModel.styleFor(slug, source);
  return (
    <div className="faculty-portrait" data-faculty-slug={slug} data-normalized={crop ? "true" : "false"}
      style={crop ? { backgroundImage: `url("images/faculty-portrait-background/${slug}.png")` } : undefined}>
      {crop && <img className="faculty-portrait-backdrop" alt="" aria-hidden="true"
        src={`images/faculty-portrait-background/${slug}.png`}
        style={{ left: crop.left, transform: `scaleX(${parseFloat(crop.height) / 100}) ${crop.transform}` }} />}
      <img className={crop ? "faculty-portrait-image" : "faculty-portrait-unmeasured"}
        src={source} alt={`${f.name} 老師`} loading="lazy"
        style={crop || undefined}
        onError={() => { if (f.photoFallback && source !== f.photoFallback) setSource(f.photoFallback); }} />
    </div>
  );
};

const FacultyCard = ({ f, i }) => {
  const [hover, setHover] = React.useState(false);
  const slug = f.slug || f.en.toLowerCase().replace(/[^a-z]/g, "");
  return (
    <Panel
      clickable
      className="faculty-card"
      onClick={() => { window.location.hash = "#/faculty/" + slug; }}
      bg={f.color === "red" ? "bg-halftone-red" : f.color === "blue" ? "bg-halftone-blue" : "bg-halftone-light"}
      /* 黃底改由位置決定：NO.02 / 04 / 06… 隔一張交錯，不再看資料的 color */
      variant={i % 2 === 1 ? "yellow" : ""}
      style={{ padding: 0, position: "relative", overflow: "hidden" }}
    >
      <div
        className="faculty-portrait-slot"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{ height: "62%", borderBottom: "var(--bw) solid var(--ink)", position: "relative" }}
      >
        <FacultyPortrait f={f} slug={slug} />
        <div style={{
          position: "absolute", top: 8, left: 8,
          fontFamily: "'Bangers',sans-serif",
          background: "var(--ink)", color: "var(--paper)",
          padding: "2px 8px", fontSize: 13, letterSpacing: "0.1em",
          zIndex: 2
        }}>
          NO. {String(i + 1).padStart(2, "0")}
        </div>

        {/* Hover popover — 漫畫對話框風 */}
        {hover && (
          <div style={{
            position: "absolute", inset: 0,
            background: "rgba(15,13,10,0.94)", color: "var(--paper)",
            padding: 16, display: "flex", flexDirection: "column", justifyContent: "space-between",
            zIndex: 3, animation: "fadeIn 0.15s",
            border: "var(--bw) solid var(--ink)"
          }}>
            <div>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 12, color: "var(--accent-yellow)", letterSpacing: "0.1em", marginBottom: 6 }}>
                CHARACTER PROFILE
              </div>
              <div className="h-display" style={{ fontSize: 22, lineHeight: 1.1 }}>{f.name}</div>
              {f.research && (
                <div style={{ fontSize: 11, lineHeight: 1.55, marginTop: 8, opacity: 0.92 }}>
                  <b style={{ color: "var(--accent-yellow)" }}>研究專長</b><br/>
                  {f.research}
                </div>
              )}
              {f.courses && (
                <div style={{ fontSize: 11, lineHeight: 1.55, marginTop: 6, opacity: 0.85 }}>
                  <b style={{ color: "var(--accent-yellow)" }}>授課</b> · {f.courses}
                </div>
              )}
            </div>
            <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 12, letterSpacing: "0.1em", color: "var(--accent-yellow)", textAlign: "right" }}>
              點擊看完整 →
            </div>
          </div>
        )}
      </div>
      <div style={{ padding: "12px 14px" }}>
        <div className="h-display" style={{ fontSize: 22 }}>{f.name}</div>
        <div style={{ fontSize: 11, fontWeight: 800, opacity: 0.65, letterSpacing: "0.06em" }}>{f.en}</div>
        <div style={{
          fontSize: 12, fontWeight: 800, marginTop: 6,
          background: "var(--ink)", color: "var(--paper)",
          display: "inline-block", padding: "2px 6px"
        }}>{f.role}</div>
        {f.appointment && <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.45, marginTop: 4, opacity: 0.7 }}>{f.appointment}</div>}
        <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6, opacity: 0.85 }}>專長 · {f.spec}</div>
      </div>
    </Panel>
  );
};

// 系辦行政人員（獨立一排，不併入老師陣容與 10 位老師的統計）
const STAFF = [
  { slug: "rita", name: "曹雨娟", en: "Rita", role: "系助理", duty: "系務行政與參訪安排", ext: "6102", email: "rita@stu.edu.tw",
    photo: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2021/05/14192314/2021-AGDTeachers-rita.jpg" },
];

const StaffCard = ({ s }) => (
  <Panel
    clickable
    onClick={() => { window.location.hash = "#/admission/visit"; }}
    style={{ padding: 0, display: "flex", flexDirection: "column" }}
  >
    <div style={{ height: "62%", borderBottom: "var(--bw) solid var(--ink)", position: "relative" }}>
      <PH label={`${s.name} portrait`} src={s.photo} alt={`${s.name} ${s.role}`} pos="center top" />
      <div style={{
        position: "absolute", top: 8, left: 8,
        fontFamily: "'Bangers',sans-serif",
        background: "var(--accent-red)", color: "var(--paper)",
        padding: "2px 8px", fontSize: 13, letterSpacing: "0.1em",
        zIndex: 2
      }}>
        STAFF
      </div>
    </div>
    <div style={{ padding: "12px 14px" }}>
      <div className="h-display" style={{ fontSize: 22 }}>{s.name}</div>
      <div style={{ fontSize: 11, fontWeight: 800, opacity: 0.65, letterSpacing: "0.06em" }}>{s.en}</div>
      <div style={{
        fontSize: 12, fontWeight: 800, marginTop: 6,
        background: "var(--ink)", color: "var(--paper)",
        display: "inline-block", padding: "2px 6px"
      }}>{s.role}</div>
      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6, opacity: 0.85 }}>{s.duty}</div>
      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2, opacity: 0.85 }}>分機 {s.ext} · {s.email}</div>
    </div>
  </Panel>
);

// 首頁師資區不顯示的老師（本學期沒有排課），人數統計同步扣除。
// 要和 data/hidden-faculty.json 一致（tests/hidden-faculty.test.cjs 會核對）；個人頁由 build.mjs 依同一份名單下架（2026-12-22 使用者指示）
const HIDDEN_FROM_HOME = ["陳寀瑜", "蔣天華", "尹立", "chentsaiyu", "chiangtienhua", "yinli"];

const FacultyChapter = () => {
  // 優先讀本地 data/faculty.json（含完整 research/courses/achievements），fallback 用上方 FACULTY
  const remote = useDataset ? useDataset("faculty") : null;
  // 本學期沒有排課的老師不放首頁（2026-12-05 使用者指示）；faculty.json 正本保留，方便日後恢復
  const list = (remote && remote.length ? remote : FACULTY).filter((f) => !HIDDEN_FROM_HOME.includes(f.name) && !HIDDEN_FROM_HOME.includes(f.slug));
  const remoteStaff = useDataset ? useDataset("staff") : null;
  const staff = remoteStaff && remoteStaff.length ? remoteStaff : STAFF;
  return (
    <section className="chapter" id="faculty" data-screen-label="05 Faculty">
      <div className="container">
        <ChapterTag num="05" title="第五話 — CHARACTER 老師登場！" jp="MEET THE SENSEI" />
        <div style={{ marginBottom: 20 }}>
          <Bubble variant="bubble--shout" className="bubble--anim-jitter" style={{ background: "var(--accent-yellow)", display: "inline-block" }}>
            <span style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 22 }}>業界派 SENSEI 集合！</span>
          </Bubble>
        </div>

        <div className="comic-page">
          {Array.from({ length: Math.ceil(list.length / 4) }, (_, r) => {
            const row = list.slice(r * 4, r * 4 + 4);
            return (
              <div key={r} className="comic-tier tier-1-1-1-1" style={{ minHeight: 320 }}>
                {row.map((f, i) => <FacultyCard key={r * 4 + i} f={f} i={r * 4 + i} />)}
                {/* 末排不足 4 格時補等寬佔位，維持格線對齊（手機版隱藏） */}
                {Array.from({ length: 4 - row.length }, (_, k) => (
                  <div key={"sp" + k} className="faculty-spacer" style={{ flex: "1 1 0" }} aria-hidden="true" />
                ))}
              </div>
            );
          })}
        </div>

        {/* 系辦行政人員 — 老師陣容下方獨立一排 */}
        <div style={{ marginTop: 24, marginBottom: 10 }}>
          <span style={{
            display: "inline-block", background: "var(--ink)", color: "var(--accent-yellow)",
            fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: 16,
            padding: "4px 12px", boxShadow: "3px 3px 0 var(--accent-red)", transform: "rotate(-1.5deg)"
          }}>系助理 · STAFF</span>
        </div>
        <div className="comic-page">
          <div className="comic-tier tier-1-1-1-1" style={{ minHeight: 320 }}>
            {staff.map((s) => <StaffCard key={s.slug} s={s} />)}
            {Array.from({ length: Math.max(0, 4 - staff.length) }, (_, k) => (
              <div key={"ssp" + k} className="faculty-spacer" style={{ flex: "1 1 0" }} aria-hidden="true" />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 20, flexWrap: "wrap" }}>
          <span className="bubble bubble--anim-tilt" style={{ fontFamily: "'Bangers',sans-serif", letterSpacing: "0.06em", color: "var(--ink)" }}>
            全體陣容 · 點擊任一格進入個人頁
          </span>
          <a href="#/stats/teacher-materials" style={{
            background: "var(--ink)", color: "var(--accent-yellow)",
            padding: "8px 14px", textDecoration: "none",
            fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900,
            fontSize: 13, letterSpacing: "0.04em",
            border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--accent-red)"
          }}>
            ★ 教師教材 80+ 件 + 專利 6 件 →
          </a>
        </div>

        <ChapterNext to="#labs" num="06" title="我們的祕密基地" currentLabel="P. 005 — 第五話 FACULTY" />
      </div>
    </section>
  );
};

// CH.06 — 實驗室
const LABS = [
  { slug: "d0604",  code: "D0604",  name: "電繪實驗室",        t: "TABLET",     desc: "電繪繪圖板專業教室，2D 角色與場景設計練功房。" },
  { slug: "d0628",  code: "D0628",  name: "3D 列印工作坊",      t: "3D PRINT",   desc: "FDM / 光固化 3D 列印機群，把建模作品實體化。" },
  { slug: "d0631",  code: "D0631",  name: "動作捕捉實驗室",     t: "MOCAP",      desc: "虛擬製片棚 — 不需後期、即時拍出寫實場景，培養虛擬與實體攝影機連動的數位影像人才。" },
  { slug: "d0633",  code: "D0633",  name: "體感互動實驗室",     t: "INTERACT",   desc: "VIVE 空間定位 + 跑步機 / 氣壓水平面 / 腳踏車，體感遊戲開發即時驗證場域。" },
  { slug: "d0637",  code: "D0637",  name: "偶動畫實驗室",       t: "STOP-MO",    desc: "停格動畫拍攝棚，立體造型 × 逐格手作的工藝場域。" },
  { slug: "db101-1",code: "DB101-1",name: "周邊商品設計實驗室", t: "MERCH",      desc: "3D 印表機、直噴機、熱轉印、雷射切割 — 動漫遊戲周邊一條龍。" },
  { slug: "db104",  code: "DB104",  name: "虛擬運動科藝館",     t: "VR / XR",    desc: "運動 × 科技數位化創新場館，戶外運動場域加值應用基地。" },
  { slug: "db105",  code: "DB105",  name: "影音後製 / 自媒體",  t: "POST-PROD",  desc: "4 間數位攝影棚 + 4 間錄音室，主播、聲優、配樂、3D 後製一站到位。" },
  // 教學環境 — 跨樓層特色教室
  { slug: "h0201",               code: "H0201", name: "橫山創意基地",       t: "MAKER",      desc: "數位科技文化創意工坊 — Maker 自造者文化基地，DIY × 科技元素跨域創作。" },
  { slug: "multimedia-classroom",code: "B1",    name: "多媒體 / 遊戲教室",  t: "MULTIMEDIA", desc: "多媒體教室 + 遊戲與網路媒體教室，理論到引擎開發的核心戰場。" },
  { slug: "esports-classroom",   code: "B1",    name: "電競專業教室",       t: "ESPORTS",    desc: "高規電競機台 + 賽事級設備，電競產業學程的訓練主場。" },
  { slug: "startup-base",        code: "B1",    name: "三創基地 / 創客中心",t: "STARTUP",    desc: "三創（創意、創新、創業）基地，學生提案、原型到育成的孵化器。" },
];

const LabCard = ({ l, i, photo }) => (
  <Panel
    clickable
    onClick={() => { if (l.slug) window.location.hash = "#/labs/" + l.slug; }}
    variant={i % 4 === 0 ? "inkbg" : i % 4 === 2 ? "yellow" : ""}
    className={i % 4 === 1 ? "bg-halftone-red" : i % 4 === 3 ? "bg-halftone-blue" : ""}
    style={{ padding: 16, display: "flex", flexDirection: "column", justifyContent: "space-between" }}
  >
    <div>
      {photo && (
        <div className="lab-photo" style={{ margin: "-16px -16px 12px", aspectRatio: "16 / 9", borderBottom: "3px solid var(--ink)" }}>
          <PH src={photo} alt={l.name + " 實景照片"} fit="cover" pos="center" />
        </div>
      )}
      <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", opacity: 0.85 }}>ROOM · {l.code}</div>
      <div className="h-display" style={{ fontSize: 22, marginTop: 6 }}>{l.name}</div>
      {l.desc && (
        <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.55, marginTop: 8, opacity: 0.82 }}>
          {l.desc}
        </div>
      )}
    </div>
    <div className="lab-foot" style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", marginTop: 12,
      paddingTop: 8, borderTop: "2px dashed currentColor"
    }}>
      <span style={{ background: "var(--ink)", color: "var(--paper)", padding: "3px 8px" }}>{l.t}</span>
      <a href={`#/labs/${l.slug}`} onClick={(e) => e.stopPropagation()} style={{
        textDecoration: "none", fontFamily: "'Bangers',sans-serif",
        background: "var(--accent-yellow)", color: "var(--ink)",
        padding: "3px 10px", border: "2px solid var(--ink)",
        boxShadow: "2px 2px 0 var(--ink)"
      }}>ENTER →</a>
    </div>
  </Panel>
);

// 2026-11-28：卡片與大格改用 data/labs.json 的實拍照片（系上官網原圖，網頁上只做裁切與淡網點疊層，不改原圖）。
const LabsChapter = () => {
  const labData = useDataset ? useDataset("labs") : null;
  const labList = Array.isArray(labData) ? labData : (labData && (labData.labs || labData.items)) || [];
  const photoOf = (slug) => { const hit = labList.find((x) => x.slug === slug); return hit && Array.isArray(hit.photos) && hit.photos[0] ? hit.photos[0] : null; };
  const photo2Of = (slug) => { const hit = labList.find((x) => x.slug === slug); return hit && Array.isArray(hit.photos) && hit.photos[1] ? hit.photos[1] : null; };
  // 大格用各實驗室的第二張照片，避免和下方卡片的第一張重複
  const mapShots = ["db105", "d0637", "h0201", "d0604"].map((slug) => ({ slug, src: photo2Of(slug), name: (LABS.find((x) => x.slug === slug) || {}).name })).filter((x) => x.src);
  return (
  <section className="chapter" id="labs" data-screen-label="06 Labs">
    <div className="container">
      <ChapterTag num="06" title="第六話 — 我們的祕密基地" jp="THE SECRET BASE" />

      <div className="comic-page">
        {/* TIER 1 — 大地圖 1:2（一格 + 兩格） */}
        <div className="comic-tier tier-1-2 tier-tall">
          <Panel clickable className="bg-halftone-light" style={{ padding: 0, position: "relative" }}
            onClick={() => { window.location.hash = "#/labs/h0201"; }}>
            {mapShots.length === 4 ? (
              <div className="lab-map-collage">
                {mapShots.map((m) => (
                  <div key={m.slug} className="lab-photo">
                    <PH src={m.src} alt={m.name + " 實景照片"} fit="cover" pos="center" />
                    <span className="lab-map-tag">{m.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <PH label="樹德 設計大樓 · 動遊系實驗室全圖" />
            )}
            <div style={{ position: "absolute", left: 18, top: 18, zIndex: 2, fontFamily: "'Bowlby One',sans-serif", fontSize: 28, lineHeight: 1, color: "var(--ink)", background: "var(--paper)", padding: "6px 10px", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)" }}>
              D BLOCK<br/><span style={{ color: "var(--accent-red)" }}>BASEMENT</span>
            </div>
            <div style={{
              position: "absolute", left: 18, top: 84, zIndex: 2,
              fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em",
              background: "var(--ink)", color: "var(--accent-yellow)",
              padding: "5px 12px", border: "3px solid var(--paper)",
              boxShadow: "3px 3px 0 var(--accent-red)", transform: "rotate(2deg)"
            }}>
              MAP · 12 ROOMS
            </div>
            <div style={{
              position: "absolute", bottom: 18, right: 18, zIndex: 2,
              fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.08em",
              background: "var(--accent-yellow)", color: "var(--ink)",
              padding: "5px 14px", border: "3px solid var(--ink)",
              boxShadow: "3px 3px 0 var(--ink)"
            }}>
              探索基地 →
            </div>
            <SFX color="ink" rotate={-8} size={48} style={{ position: "absolute", bottom: 18, left: 22, zIndex: 2 }}>
              咻！
            </SFX>
          </Panel>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--gutter)" }}>
            <div className="comic-tier tier-1-1" style={{ flex: 1 }}>
              <LabCard l={LABS[0]} i={0} photo={photoOf(LABS[0].slug)} />
              <LabCard l={LABS[1]} i={1} photo={photoOf(LABS[1].slug)} />
            </div>
            <div className="comic-tier tier-1-1" style={{ flex: 1 }}>
              <LabCard l={LABS[2]} i={2} photo={photoOf(LABS[2].slug)} />
              <LabCard l={LABS[3]} i={3} photo={photoOf(LABS[3].slug)} />
            </div>
          </div>
        </div>

        <Fold id="labs" label="看全部 12 間實驗室 ↓">
        {/* TIER 2 — 四格等寬 */}
        <div className="comic-tier tier-1-1-1-1 tier-mid m-extra">
          {LABS.slice(4, 8).map((l, i) => <LabCard key={i + 4} l={l} i={i + 4} photo={photoOf(l.slug)} />)}
        </div>

        {/* TIER 3 — 教學環境跨樓層特色教室 */}
        <div className="comic-tier tier-1-1-1-1 tier-mid m-extra">
          {LABS.slice(8, 12).map((l, i) => <LabCard key={i + 8} l={l} i={i + 8} photo={photoOf(l.slug)} />)}
        </div>
        </Fold>
      </div>

      {/* 國際實習側欄 */}
      <div className="comic-tier tier-2-1 tier-short" style={{ marginTop: "var(--gutter)" }}>
        <Panel clickable className="bg-halftone-blue" style={{ padding: 22, position: "relative" }}
          onClick={() => { window.location.hash = "#/stats/international"; }}>
          <div style={{ display: "inline-block", background: "var(--accent-blue)", color: "#fff", padding: "3px 12px", fontFamily: "'Bowlby One',sans-serif", fontSize: 13, letterSpacing: "0.08em", marginBottom: 10 }}>
            SIDE QUEST · 國際實習
          </div>
          <div className="h-display" style={{ fontSize: 24, marginBottom: 8 }}>
            日本 HC 公司 · 第 9 屆合作 · 3 國 8 公司
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.7, fontWeight: 500 }}>
            學海築夢計畫近 4 年共派 22 位學生赴日本愛媛縣松山市 Hautecouture 株式會社實習。合作網絡涵蓋日本、韓國、印尼共 3 國 8 家公司。
          </div>
          <div style={{ position: "absolute", bottom: 12, right: 22, fontFamily: "'Bangers',sans-serif", fontSize: 11, letterSpacing: "0.1em" }}>
            完整名單 →
          </div>
          <SFX color="red" rotate={-4} size={42} style={{ position: "absolute", top: 16, right: 22 }}>耶！</SFX>
        </Panel>
        <Panel clickable variant="yellow" style={{ padding: 22, display: "flex", flexDirection: "column", justifyContent: "space-between" }}
          onClick={() => { window.location.hash = "#/stats/biz-mentors"; }}>
          <div>
            <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 8 }}>
              SIDE QUEST · 業師陣容
            </div>
            <div className="h-display" style={{ fontSize: 22, lineHeight: 1.15 }}>
              業師講座 9 場<br/>協同授課 5 學期
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, marginTop: 8, lineHeight: 1.6, opacity: 0.9 }}>
              「設計師工作室」課程連續邀請 20+ 業界 SOHO 設計師親自授課；橫山盃高中職競賽吸引全國 600+ 師生報名。
            </div>
          </div>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", marginTop: 12 }}>
            業師清單 →
          </div>
        </Panel>
      </div>

      <ChapterNext to="#join" num="07" title="加入連載" currentLabel="P. 006 — 第六話 LABS" />
    </div>
  </section>
  );
};

// CH.04 — 作品 / 榮譽
const WorkCard = ({ w, i }) => (
  <Panel clickable
    onClick={() => { window.location.hash = w.link || ("#/works/" + w.id); }}
    style={{ padding: 0, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ position: "relative", height: 140, borderBottom: "var(--bw) solid var(--ink)", overflow: "hidden" }}>
      {w.img ? (
        <PH src={w.img} alt={w.title} fit="cover" pos="center" />
      ) : (
        <div className={i % 3 === 0 ? "bg-halftone-light" : i % 3 === 1 ? "bg-halftone-red" : "bg-halftone-blue"}
          style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 64, opacity: 0.4 }}>★</span>
        </div>
      )}
      <div style={{
        position: "absolute", top: 8, left: 8,
        background: "var(--accent-red)", color: "#fff",
        padding: "3px 10px", fontSize: 11,
        fontFamily: "'Bangers',sans-serif", letterSpacing: "0.1em",
        boxShadow: "2px 2px 0 var(--ink)"
      }}>WIN · {w.year}</div>
    </div>
    <div style={{ padding: 14, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.4 }}>{w.title}</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: "var(--accent-blue)" }}>
          ▸ {w.award}
        </div>
        <div style={{ fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 11, opacity: 0.7 }}>
          詳情 →
        </div>
      </div>
    </div>
  </Panel>
);

const WORKS = [
  {
    id: "dear-all-robots-2026",
    title: "《Dear, All Robots》躍上國際媒體",
    award: "獲《CommonWealth English》與《換日線 Crossing》專文報導",
    year: "2026",
    img: "images/news/7160-dear-all-robots.jpg",
    link: "#/news/2026-06-16-dear-all-robots"
  },
  { id: "awards-2026", title: "動遊系 2026 競賽佳績榜", award: "4 競賽 14 件入圍 · 7 部畢業專題", year: "2026", img: "images/news/2026-awards/healing-light.jpg", link: "#/news/2026-04-29-awards-showcase" },
  { id: "international-festivals-2026", title: "四部學生動畫橫掃國際影展", award: "21+ 入圍 · 歐美亞澳四大洲", year: "2026", img: "https://img.youtube.com/vi/g63HmiIJoiQ/hqdefault.jpg", link: "#/news/2026-04-25-international-festivals" },
  { id: "bahamut-acg", title: "巴哈姆特 ACG 創作大賽", award: "優選雙獎", year: "2025", img: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2025/08/1140828-1.jpg" },
  { id: "times-pin", title: "時報金犢獎國際競賽", award: "第二名", year: "2025", img: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2025/07/unnamed.jpg" },
  { id: "fangshi-2025", title: "2025 放視大賞", award: "8 件入圍", year: "2025", img: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2025/05/unnamed-1.jpg" },
  { id: "top-2-scientists", title: "科研雙星 · 全球前 2% 學者榜", award: "連四年榮登", year: "2025", img: "https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2025/09/c6135cb3c2111669fdf3d99d0b26bd20.jpg" },
];

// Keep the whole sentence in language order; isolated translated fragments lose grammar.
function WorksLocalizedHeading() {
  const emphasis = text => React.createElement("span", { style: { color: "var(--accent-yellow)" } }, text);
  const copy = {
    en: ["20 chapters of stories.", React.createElement("br"), "The achievements ", emphasis("keep coming"), "."],
    ja: ["連載20話。", React.createElement("br"), "実績は", emphasis("途切れない"), "。"]
  };
  const parts = copy[siteLanguage];
  if (!parts) throw new Error("Unknown localized Works heading");
  return React.createElement(React.Fragment, null, ...parts);
}

const WorksChapter = () => (
  <section className="chapter" id="works" data-screen-label="04 Works">
    <div className="container">
      <ChapterTag num="04" title="第四話 — BOSS BATTLE 榮譽戰績" jp="HIGH SCORE" />

      <div className="comic-page">
        {/* TIER 1 — 大主榜 2:1 */}
        <div className="comic-tier tier-2-1 tier-tall">
          <Panel variant="inkbg" style={{ padding: 28, position: "relative" }}>
            <div className="bg-halftone-red" style={{ position: "absolute", inset: 0, opacity: 0.25 }} />
            <div style={{ position: "relative" }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-yellow)", letterSpacing: "0.1em" }}>
                HIGH SCORE BOARD ★
              </div>
              <div className="h-display" data-copy-id="works-main-heading" style={{ fontSize: "clamp(36px, 5vw, 64px)", color: "var(--paper)", marginTop: 8 }}>
                {siteLanguage === "zh" ? <>連載 20 話<br/>戰績<span style={{ color: "var(--accent-yellow)" }}>不間斷</span>。</> : <WorksLocalizedHeading />}
              </div>
              <div style={{ display: "flex", gap: 20, marginTop: 28, flexWrap: "wrap" }}>
                {[
                  { n: "811", l: "5 年取得證照", sub: "Adobe / Unity / Autodesk", to: "#/stats/certifications" },
                  { n: "129", l: "歷屆得獎", sub: "109-114 學年度", to: "#/stats/awards" },
                  { n: "8 + 42", l: "MOU 戰略 + 產學案", sub: "智冠 / HC / 西基…", to: "#/stats/partners" },
                  { n: "94%", l: "平均就業比", sub: "教育部追蹤調查", to: "#/stats/employment" },
                ].map((s, i) => (
                  <a key={i} href={s.to} style={{
                    borderLeft: "4px solid var(--accent-yellow)", paddingLeft: 12,
                    textDecoration: "none", display: "block",
                    transition: "transform 0.1s"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateX(2px)"; e.currentTarget.style.borderLeftColor = "#fff"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderLeftColor = "var(--accent-yellow)"; }}>
                    <div style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 38, color: "var(--paper)", lineHeight: 1 }}>{s.n}</div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "var(--paper)", opacity: 0.95, marginTop: 4 }}>{s.l} →</div>
                    <div style={{ fontSize: 10, fontWeight: 600, color: "var(--accent-yellow)", opacity: 0.8, marginTop: 2 }}>{s.sub}</div>
                  </a>
                ))}
              </div>
            </div>
            <SFX color="red" rotate={6} size={64} style={{ position: "absolute", top: 14, right: 24 }}>
              強！
            </SFX>
          </Panel>
          <Panel clickable variant="yellow" style={{ padding: 18, position: "relative" }}
            onClick={() => { window.location.hash = "#/stats/awards"; }}>
            <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.08em", marginBottom: 8 }}>
              CONTINUE? → YES
            </div>
            <div className="h-display" style={{ fontSize: 22, marginBottom: 14, lineHeight: 1.25 }}>
              代表作<br/>ClipStudio 國際首獎
            </div>
            <div style={{ height: 140, marginBottom: 12 }}>
              <PH label="ClipStudio Grand Prize"
                src="https://www.dgd.stu.edu.tw/wp-content/uploads/sites/132/2025/03/_page-0001-scaled-e1765931540737.jpg"
                alt="ClipStudio Grand Prize 代表作" />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 800, letterSpacing: "0.1em" }}>
              <span>第 27 屆 · Grand Prize</span>
              <span>PRESS START →</span>
            </div>
          </Panel>
        </div>

        <Fold id="works" label="看更多得獎 ↓">
        {/* TIER 2 — 三格戰績 (with images) */}
        <div className="comic-tier tier-1-1-1 tier-mid">
          {WORKS.slice(0, 3).map((w, i) => <WorkCard key={i} w={w} i={i} />)}
        </div>

        {/* TIER 3 — 三格戰績 (with images) */}
        <div className="comic-tier tier-1-1-1 tier-mid m-extra">
          {WORKS.slice(3, 6).map((w, i) => <WorkCard key={i + 3} w={w} i={i + 3} />)}
        </div>
        </Fold>

        {/* TIER 4 — 完整榮譽史入口 */}
        <div className="comic-tier tier-1 tier-short">
          <Panel clickable variant="inkbg" style={{ padding: 24, position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}
            onClick={() => { window.location.hash = "#/stats/honors"; }}>
            <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.18 }} />
            <div style={{ position: "relative" }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-yellow)", letterSpacing: "0.1em", marginBottom: 6 }}>
                ★ FULL ARCHIVE
              </div>
              <div style={{ fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: 28, color: "var(--paper)", lineHeight: 1.2 }}>
                看完整榮譽史 · 連載 16 年
              </div>
              <div style={{ fontSize: 13, color: "var(--paper)", opacity: 0.85, marginTop: 6 }}>
                2011 → 2026 · 130+ 件得獎 + 20+ 國際影展 · 從早期金獎到最近巴塞隆納/印度孟買/西班牙停格…
              </div>
            </div>
            <div style={{ position: "relative", fontFamily: "'Bowlby One',sans-serif", fontSize: 16, color: "var(--accent-yellow)", padding: "10px 18px", border: "3px solid var(--accent-yellow)" }}>
              ENTER ARCHIVE →
            </div>
          </Panel>
        </div>
      </div>

      {/* 預覽入口（?preview=new 才顯示）：作品集牆 */}
      {typeof PreviewWorksLink !== "undefined" && <PreviewWorksLink />}

      <ChapterNext to="#faculty" num="05" title="老師登場" currentLabel="P. 004 — 第四話 WORKS" />
    </div>
  </section>
);

// 影片牆 — 從 data/videos.json 載入，4×N 格網格
const VideoWall = () => {
  const videos = useDataset ? useDataset("videos") : null;
  if (!videos || videos.length === 0) return null;
  return (
    <div style={{ marginTop: 36 }}>
      <div className="chapter-header" style={{ marginBottom: 18 }}>
        <div className="chapter-tag" style={{ background: "var(--accent-blue)" }}>
          <span>BONUS</span>
        </div>
        <div className="title h-display" style={{ fontSize: 32 }}>影片牆 · 學生作品 / 課堂精選</div>
        <div className="sub">— STUDENT REEL · {videos.length} CLIPS —</div>
        <a href="#/reels/all" style={{
          display: "inline-block", marginTop: 10, padding: "6px 14px", textDecoration: "none",
          background: "var(--accent-red)", color: "#fff", fontWeight: 900, fontSize: 15,
          border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)"
        }}>▶ 滑影片模式</a>
      </div>
      <Fold id="videos" label="看全部影片 ↓">
      <div className="video-wall" style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
        gap: "var(--gutter)"
      }}>
        {videos.map((v, i) => <VideoCard key={v.id} v={v} i={i} />)}
      </div>
      </Fold>
    </div>
  );
};

const VideoCard = ({ v, i }) => {
  // 黃底隔一張交錯（第 2 / 4 / 6…格），其餘輪紅→藍→淺網點 — 與師資卡同一套規律
  const isYellow = i % 2 === 1;
  const bg = isYellow ? "" : ["bg-halftone-red", "bg-halftone-blue", "bg-halftone-light"][Math.floor(i / 2) % 3];
  const tagColors = { "動畫": "var(--accent-red)", "遊戲": "var(--accent-blue)", "形象片": "var(--accent-yellow)", "教學": "#7c3aed", "活動": "#15803d", "課堂作業": "#be185d", "遊戲評論": "#6b7280" };
  return (
    <Panel
      clickable
      onClick={() => { window.location.hash = "#/videos/" + v.id; }}
      variant={isYellow ? "yellow" : ""}
      className={bg}
      style={{ padding: 0, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" }}
    >
      <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--ink)", borderBottom: "var(--bw) solid var(--ink)" }}>
        <PH
          src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`}
          fallback={`https://img.youtube.com/vi/${v.id}/mqdefault.jpg`}
          alt={v.title}
          fit="cover"
        />
        {/* 漫畫風格 PLAY 按鈕 */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          pointerEvents: "none"
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%",
            background: "var(--accent-red)", border: "4px solid var(--paper)",
            boxShadow: "4px 4px 0 var(--ink)",
            display: "flex", alignItems: "center", justifyContent: "center",
            transform: "rotate(-3deg)"
          }}>
            <div style={{
              width: 0, height: 0,
              borderLeft: "16px solid #fff",
              borderTop: "10px solid transparent",
              borderBottom: "10px solid transparent",
              marginLeft: 4
            }} />
          </div>
        </div>
        {v.category && (
          <div style={{
            position: "absolute", top: 8, left: 8,
            fontFamily: "'Bangers',sans-serif", fontSize: 11, letterSpacing: "0.1em",
            background: tagColors[v.category] || "var(--ink)", color: v.category === "形象片" ? "var(--ink)" : "#fff",
            padding: "2px 8px", border: "2px solid var(--ink)"
          }}>{v.category}</div>
        )}
      </div>
      <div style={{ padding: "10px 12px 14px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ fontWeight: 800, fontSize: 13, lineHeight: 1.4 }}>{v.title}</div>
        <div style={{ fontFamily: "'Bangers',sans-serif", letterSpacing: "0.1em", fontSize: 11, marginTop: 8, opacity: 0.7 }}>
          ▶ WATCH
        </div>
      </div>
    </Panel>
  );
};

// CH.07 — 招生
// 學長姐見證：只顯示 data/testimonials.json 裡的真實內容；檔案是空陣列時整區不出現（不放假見證）
// 每筆格式：{ "name": "王小明", "grad": "114 級", "role": "現職：某遊戲公司 3D 美術", "quote": "……", "photo": "（可省略）" }
const Testimonials = () => {
  const list = useDataset ? useDataset("testimonials") : null;
  if (!list || !list.length) return null;
  return (
    <div className="comic-tier tier-1 tier-mid">
      <Panel style={{ padding: 22 }}>
        <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.12em" }}>SENPAI TALK · 學長姐怎麼說</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, marginTop: 12 }}>
          {list.map((t, i) => (
            <div key={i} className="bubble" style={{ padding: "14px 16px", background: i % 2 ? "var(--accent-yellow)" : "#fff", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)" }}>
              <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.7 }}>「{t.quote}」</div>
              <div style={{ fontSize: 13, fontWeight: 900, marginTop: 8 }}>— {t.name}（{t.grad}）</div>
              {t.role && <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.75 }}>{t.role}</div>}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
};

// 學長姐現況（第七話）：2026-12-05 合併 11/30 校友專區（26 位，原分支 claude/alumni-20261130）與 12/5 四位學長姐，共 29 位。
// 資料 data/alumni.json（中文正本，每筆有 slug）；英文 data/en/alumni.json 用 slug 配對、日文 data/ja/messages.json 整句對照，
// 畫面上每句中文都獨立一格，由 siteText 翻譯。2026-12-05 使用者指示：全部上線、只寫名不寫姓、三語都有。
// 每筆欄位：name、grad（「111 級」；不標「推估」，使用者 2026-12-08 指示）、role、note、honor（獎項）、story（亮點）、team、awards、links[{label,url}]、tags（篩選分類）
// 排序與格式由 tests/alumni-data.test.cjs 檢查；資料來源與屆別推估方式記在交接檔 2026-12-05 條與原分支註解
// 2026-12-07 加四位（老師回覆的近五年專題優秀畢業生：昕媛、宜慧、嘉萱、舒涵），屆別未提供先不寫；三位就讀研究所，使用者同意新增「升學」分類
const ALUMNI_CATS = ["遊戲", "動畫與漫畫", "設計", "創業", "海外", "教育", "升學", "跨域"];

const _alumniView = { cat: "全部", all: false };
const AlumniNow = () => {
  const list = useDataset ? useDataset("alumni") : null;
  const [cat, setCat] = React.useState(_alumniView.cat);
  const [all, setAll] = React.useState(_alumniView.all);
  _alumniView.cat = cat; _alumniView.all = all; // 從詳情頁按返回時維持原樣 // 手機先顯示 6 張，按鈕展開；平板與電腦全部顯示（styles.css）
  if (!list || !list.length) return null;
  const counts = {};
  list.forEach((a) => (a.tags || []).forEach((tg) => { counts[tg] = (counts[tg] || 0) + 1; }));
  const cats = ["全部", ...ALUMNI_CATS.filter((c) => counts[c])];
  const shown = cat === "全部" ? list : list.filter((a) => (a.tags || []).includes(cat));
  // 卡片底色：同一屆同一個顏色，換一屆就黃白交替；沒寫屆別的一律白色（2026-12-08 使用者指示統一分配，取代原本「每三張一張黃」）
  let band = -1, lastGrad = null;
  const yellow = shown.map((a) => {
    if (!a.grad) return false;
    if (a.grad !== lastGrad) { band += 1; lastGrad = a.grad; }
    return band % 2 === 0;
  });
  const awardLine = { fontSize: 12, fontWeight: 700, lineHeight: 1.55 };
  const btnStyle = { textDecoration: "none", color: "var(--ink)", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", padding: "6px 12px", fontWeight: 900, fontSize: 13 };
  return (
    <div className="comic-tier tier-1 tier-mid" id="alumni">
      <Panel style={{ padding: 22 }}>
        <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.12em" }}>AFTER GRADUATION · 學長姐現況</div>
        <h3 className="h-display" style={{ fontSize: 24, margin: "4px 0 0" }}>畢業之後，學長姐在這裡發光。</h3>
        <div style={{ fontSize: 13, fontWeight: 700, marginTop: 6, opacity: 0.8, lineHeight: 1.6 }}>有人出書、上架 Steam、拿下職場新人賞，也有人回系上跟學弟妹分享業界經驗。名單陸續增加中。</div>
        <div role="group" aria-label="依職涯分類篩選" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
              style={{ cursor: "pointer", fontSize: 13, fontWeight: 900, padding: "4px 10px", border: "2px solid var(--ink)", boxShadow: cat === c ? "none" : "2px 2px 0 var(--ink)", background: cat === c ? "var(--ink)" : "#fff", color: cat === c ? "var(--accent-yellow)" : "var(--ink)" }}>
              <span>{c}</span> <span>{c === "全部" ? list.length : counts[c]}</span>
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12, marginTop: 14 }}>
          {shown.map((a, i) => (
            <div key={a.slug} data-alumni={a.slug} className={!all && cat === "全部" && i >= 6 ? "alumni-more" : undefined} style={{ padding: "12px 14px", background: yellow[i] ? "var(--accent-yellow)" : "#fff", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", display: "flex", flexDirection: "column", gap: 5 }}>
              {/* 版面順序（2026-12-08 使用者指示）：名字一律在最上面，往下依序是職稱、補充、得獎、團隊、連結 */}
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                <div className="h-display" style={{ fontSize: 20, lineHeight: 1.2 }}>{a.name}</div>
                {a.grad && <div style={{ fontSize: 11, fontWeight: 800, opacity: 0.75, whiteSpace: "nowrap" }}><span>{a.grad}</span></div>}
              </div>
              {a.role && <div style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.5 }}>{a.role}</div>}
              {a.note && <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.6, opacity: 0.85 }}>{a.note}</div>}
              {/* 得獎與亮點（honor、story、awards）同一種樣式：不加底色外框，直接接在職稱下面（2026-12-08 使用者指示） */}
              {a.story && <div style={awardLine}><span aria-hidden="true">🏅</span> <span>{a.story}</span></div>}
              {a.honor && <div style={awardLine}><span aria-hidden="true">🏅</span> <span>{a.honor}</span></div>}
              {a.awards && <div style={awardLine}><span aria-hidden="true">🏅</span> <span>{a.awards}</span></div>}
              {a.team && <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.55, opacity: 0.85 }}>{a.team}</div>}
              {a.links && a.links.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: "auto", paddingTop: 4 }}>
                  {a.links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener" style={{ fontSize: 12, fontWeight: 900, textDecoration: "none", color: "var(--paper)", background: "var(--ink)", border: "2px solid var(--ink)", padding: "1px 8px", lineHeight: 1.5 }}><span>{l.label}</span> ↗</a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        {!all && cat === "全部" && list.length > 6 && <button type="button" className="alumni-more-btn" onClick={() => setAll(true)}>看全部學長姐 ↓</button>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
          <a href="#/news/2026-12-05-alumni-updates" style={{ ...btnStyle, background: "var(--ink)", color: "var(--accent-yellow)", boxShadow: "3px 3px 0 var(--accent-red)" }}>看完整報導 →</a>
          <a href="#/stats/employment" style={{ ...btnStyle, background: "var(--accent-yellow)" }}>看畢業生就業數據 →</a>
          <a href="#/stats/awards" style={{ ...btnStyle, background: "#fff" }}>看歷屆得獎紀錄 →</a>
        </div>
        <div style={{ fontSize: 11, fontWeight: 700, marginTop: 12, opacity: 0.6, lineHeight: 1.6 }}>※ 職稱為回校分享或獲獎當時的職務；獎項依公開新聞與學校公告。學長姐想更新資料或撤下，請聯絡系辦（07-6158000 分機 6102）。</div>
      </Panel>
    </div>
  );
};

// 招生一覽表（2026-12-22）：給學生和老師一次看完六個管道。名額、報名、放榜都讀 data/admission.json，只有「看什麼成績」寫在這裡
const ROUTE_ROWS = [
  ["special-selection", "書面審查"],
  ["tech-star", "在校成績比序"],
  ["tech-elite", "書面審查 100%"],
  ["selection", "備審資料 60%、專題實作 35%、統測 5%"],
  ["joint", "統測加權分數"],
  ["day-independent", "等簡章公告"],
];
const printRoutes = () => {
  const src = document.getElementById("routes-sheet");
  if (!src) return;
  document.getElementById("print-sheet")?.remove();
  const sheet = document.createElement("div");
  sheet.id = "print-sheet";
  sheet.innerHTML = src.innerHTML;
  document.body.appendChild(sheet);
  document.body.classList.add("print-routes");
  const done = () => { document.body.classList.remove("print-routes"); sheet.remove(); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  window.print();
};
const RoutesTable = () => {
  const data = useDataset("admission");
  if (!data || !data.length) return null;
  const rows = ROUTE_ROWS.map(([slug, how]) => ({ a: data.find((x) => x.slug === slug), how })).filter((r) => r.a);
  // 英文版的資料整份換成英文，放榜改用中文與英文關鍵字都認
  const result = (a) => { const hit = (a.timeline || []).filter((x) => /放榜|Placement results|results? (announced|released)/i.test(x.label)).pop(); return hit ? hit.date : "等簡章公告"; };
  return (
    <div className="comic-tier tier-1" style={{ minHeight: 0 }}>
      <Panel style={{ padding: 18 }}>
        <div id="routes-sheet">
          <h3 className="h-display" style={{ fontSize: "clamp(20px, 2.6vw, 28px)", lineHeight: 1.25, margin: "0 0 10px" }}>116 學年度動遊系招生一覽</h3>
          <table className="routes-table">
            <thead><tr><th>管道</th><th>名額</th><th>報名時間</th><th>放榜</th><th>看什麼成績</th></tr></thead>
            <tbody>
              {rows.map(({ a, how }) => (
                <tr key={a.slug}>
                  <th scope="row"><a href={"#/admission/" + a.slug}>{a.title}</a></th>
                  <td data-label={siteText("名額")}>{a.quota}</td>
                  <td data-label={siteText("報名時間")}>{a.schedule_short || "報名已截止"}</td>
                  <td data-label={siteText("放榜")}>{result(a)}</td>
                  <td data-label={siteText("看什麼成績")}>{how}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.6, margin: "10px 0 0" }}>名額與日期以各管道招生簡章為準。想問問題，請打系辦 07-6158000 分機 6102。</p>
          <p className="print-source">樹德科技大學動畫與遊戲設計系　https://www.dgd.stu.edu.tw/</p>
        </div>
        <button type="button" onClick={printRoutes} style={{ marginTop: 12, minHeight: 44, padding: "8px 16px", background: "var(--accent-yellow)", color: "var(--ink)", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", fontWeight: 900, fontSize: 15, fontFamily: "'Noto Sans TC',sans-serif", cursor: "pointer" }}>列印這張表</button>
      </Panel>
    </div>
  );
};

const JoinChapter = () => (
  <section className="chapter" id="join" data-screen-label="07 Join">
    <div className="container">
      <ChapterTag num="07" title="第七話 — 加入連載！" jp="JOIN THE STORY" />

      <div className="comic-page">
        {/* TIER 1 — 主 CTA 2:1 */}
        <div className="comic-tier tier-2-1 tier-tall">
          <Panel variant="red" style={{ padding: 36, position: "relative" }}>
            <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.2 }} />
            <div style={{ position: "relative" }}>
              <Bubble variant="bubble--shout" className="bubble--anim-shake" style={{
                background: "var(--accent-yellow)", color: "var(--ink)",
                fontFamily: "'Bowlby One',sans-serif", fontSize: 24,
                transform: "rotate(-3deg)"
              }}>
                下一話的主角，是你！
              </Bubble>
              <div className="h-display h-jojo" style={{
                fontSize: "clamp(40px, 6vw, 72px)", color: "#fff",
                marginTop: 30, lineHeight: 0.9
              }}>
                116 學年度<br/>招生開始了
              </div>
              <div style={{ fontSize: 16, color: "#fff", marginTop: 18, fontWeight: 700, maxWidth: 460, lineHeight: 1.6 }}>
                愛畫、愛玩、愛動腦，這裡都有你的位置。想先來看看，每週六可以預約參訪。
              </div>
              {/* 日期來源：116 學年度各聯合招生簡章與日程表（2026-12-16 核對）；這句截止前後都成立，換學年度再改 */}
              <div style={{ fontSize: 13, color: "var(--ink)", background: "var(--accent-yellow)", marginTop: 14, fontWeight: 800, maxWidth: 460, lineHeight: 1.5, padding: "6px 10px", border: "3px solid var(--ink)" }}>
                統測報名已在 2026/12/21（一）17:00 截止。甄選入學和登記分發都要有統測成績。
              </div>
              <div style={{ fontSize: 14, color: "#fff", marginTop: 10, fontWeight: 700, maxWidth: 460, lineHeight: 1.6 }}>
                沒報統測：留意日間部單獨招生，資格與日期等簡章公告。現在高二：你要看的是 117 學年度，名額與日期之後才會公布。
              </div>
              {/* 馬上可以做的事 */}
              <div className="join-now-actions" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14, maxWidth: 460 }}>
                <a href="#/guide/start" style={{ flex: "1 1 180px", textAlign: "center", textDecoration: "none", background: "var(--paper)", color: "var(--ink)", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", padding: "10px 12px", fontWeight: 900, fontSize: 15, lineHeight: 1.3 }}>3 題找出入學管道 →</a>
                <a href={LINE_URL} target="_blank" rel="noopener" style={{ flex: "1 1 180px", textAlign: "center", textDecoration: "none", background: "#06C755", color: "var(--ink)", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", padding: "10px 12px", fontWeight: 900, fontSize: 15, lineHeight: 1.3 }}>LINE 聯絡系主任</a>
              </div>
            </div>
          </Panel>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--gutter)" }}>
            {[
              { t: "甄選入學", q: "22 名 · 設計 14 / 商管 5 / 資電 3 · 外加 青儲 4、原住民 1", c: "yellow", slug: "selection", d: "第一階段報名 2027/5/14 到 5/21" },
              { t: "日間部單獨招生", q: "一般生 15 名 · 身障 4 名", c: "", slug: "day-independent", d: "116 簡章尚未公告" },
              { t: "科技繁星", q: "設計群 2 名", c: "inkbg", slug: "tech-star", d: "報名 2027/3/10 到 3/17" },
            ].map((o, i) => (
              <Panel key={i} clickable
                onClick={() => { window.location.hash = "#/admission/" + o.slug; }}
                variant={o.c}
                className={o.c === "" ? "bg-halftone-blue" : ""}
                style={{ padding: 14, display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 12, letterSpacing: "0.1em", opacity: 0.85 }}>OPTION 0{i + 1} · 116 學年度</div>
                <div>
                  <div className="h-display" style={{ fontSize: 22 }}>{o.t}</div>
                  <div style={{ fontSize: 14, fontWeight: 800, marginTop: 4, lineHeight: 1.5 }}>名額 · {o.q}</div>
                  <div style={{ fontSize: 14, fontWeight: 900, marginTop: 4, lineHeight: 1.45 }}>{o.d}</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 900, textDecoration: "underline" }}>看名額與說明 →</div>
              </Panel>
            ))}
          </div>
        </div>

        {/* TIER 1.5 — 課程地圖 CTA 橫幅 */}
        <div className="comic-tier tier-1 tier-short">
          <Panel clickable variant="inkbg"
            onClick={() => { window.location.hash = "#/curriculum/map"; }}
            style={{ padding: "20px 28px", position: "relative", overflow: "hidden" }}>
            <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.15 }} />
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.12em", color: "var(--accent-yellow)" }}>
                  📚 BEFORE YOU APPLY · 報名前先看看
                </div>
                <div className="h-display" style={{ fontSize: 26, color: "var(--paper)", marginTop: 4 }}>
                  四年要學什麼？看完整課程地圖
                </div>
                <div style={{ fontSize: 12, color: "var(--paper)", opacity: 0.8, marginTop: 6, fontWeight: 600 }}>
                  專業必修 44 學分 · 選修 45 學分 · 4 條軸線（動畫／遊戲／美術／跨域）任選深耕
                </div>
              </div>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.1em", color: "var(--accent-yellow)", whiteSpace: "nowrap" }}>
                看課程地圖 →
              </div>
            </div>
          </Panel>
        </div>

        {/* TIER 2 — 3 格招生管道（116 學年度核定名額） */}
        <div className="comic-tier tier-1-1-1 tier-short">
          {[
            { t: "特殊選才", q: "2 名 · 外加 青儲 4", c: "", slug: "special-selection", d: "報名已在 2026/12/18 截止" },
            { t: "登記分發", q: "3 名 · 設計 1 / 資電 1 / 商管 1 · 外加 6（設計群）", c: "yellow", slug: "joint", d: "選填志願 2027/7/27 到 7/30" },
            { t: "技優甄審", q: "外加 4 名 · 85 商設", c: "", slug: "tech-elite", d: "資格審查 2027/4/28 到 5/5" },
          ].map((o, i) => (
            <Panel key={i} clickable
              onClick={() => { window.location.hash = "#/admission/" + o.slug; }}
              variant={o.c}
              className={o.c === "" ? "bg-halftone-red" : ""}
              style={{ padding: 14, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 11, letterSpacing: "0.1em", opacity: 0.85 }}>OPTION 0{i + 4} · 116 學年度</div>
              <div>
                <div className="h-display" style={{ fontSize: 19, lineHeight: 1.15 }}>{o.t}</div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 6, lineHeight: 1.5 }}>名額 · {o.q}</div>
                <div style={{ fontSize: 14, fontWeight: 900, marginTop: 4, lineHeight: 1.45 }}>{o.d}</div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 900, textDecoration: "underline" }}>看名額與說明 →</div>
            </Panel>
          ))}
        </div>

        <RoutesTable />

        {/* TIER 2.3 — 境外生招生（使用者 2026-12-16：加上管道、日期、電話，不寫名額）；日期來源：國際處網頁與 116 簡章（2026-12-16 核對），過期要換 */}
        <div className="comic-tier tier-1 tier-short">
          <Panel clickable variant="yellow" onClick={() => { window.location.hash = "#/admission/international"; }} style={{ padding: "18px 24px" }}>
            <div data-intl-banner="true" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div style={{ flex: "1 1 260px", minWidth: 0 }}>
                <div className="h-display" style={{ fontSize: 24, lineHeight: 1.2 }}>境外生招生</div>
                <div style={{ fontSize: 14, fontWeight: 800, marginTop: 6, lineHeight: 1.6 }}>外國學生、僑生、港澳生，都可以申請動遊系</div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 6, lineHeight: 1.7 }}>
                  <div>僑生、港澳生：報名 2026/12/28 到 2027/1/5（以簡章為準）</div>
                  <div>外國學生：2027 年 2 月入學，報名到 2027/1/15</div>
                  <div>國際及兩岸事務處 07-6158000 分機 1609、1610、1611</div>
                </div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 900 }}>看管道與日期 →</div>
            </div>
          </Panel>
        </div>

        {/* TIER 2.4 — 互動測驗入口（暫不公開，?preview=quiz 才出現，元件在 pages.jsx 的 QuizEntry） */}
        <QuizEntry />

        <Testimonials />

        <AlumniNow />

        {/* TIER 2.5 — 官方連結集中區（樹德 + 招聯會 + 技專校院招聯會） */}
        <div className="comic-tier tier-1 tier-mid">
          <Panel variant="inkbg" style={{ padding: 24, position: "relative" }}>
            <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.12 }} />
            <div style={{ position: "relative" }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.12em", color: "var(--accent-yellow)" }}>
                🔗 OFFICIAL LINKS · 官方時程以這裡為準
              </div>
              <div className="h-display" style={{ fontSize: 26, marginTop: 6, marginBottom: 16, color: "var(--paper)" }}>
                簡章下載 · 報名繳費 · 放榜查詢
              </div>
              <Fold id="links" label="看招聯會與考試中心 ↓">
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 10,
              }}>
                {[
                  { l: "樹德招生網（總入口）", u: "https://reg.aca.stu.edu.tw/", h: "樹德" },
                  { l: "樹德 · 甄選入學", u: "https://reg.aca.stu.edu.tw/4d_selection_admission", h: "樹德" },
                  { l: "樹德 · 科技繁星", u: "https://reg.aca.stu.edu.tw/4d_star_admissions", h: "樹德" },
                  { l: "樹德 · 技優甄審", u: "https://reg.aca.stu.edu.tw/4d_skill_excellent", h: "樹德" },
                  { l: "樹德 · 登記分發", u: "https://reg.aca.stu.edu.tw/4d_distribution_adimission", h: "樹德" },
                  { l: "樹德 · 進修學制（夜四技）", u: "https://reg.aca.stu.edu.tw/continuing_es", h: "樹德" },
                  { l: "樹德 · 國際處（境外生招生）", u: "https://www.oica.stu.edu.tw/", h: "樹德" },
                  { l: "技專校院招聯會（jctv）", u: "https://www.jctv.ntut.edu.tw/", h: "聯招" },
                  { l: "招聯會 · 甄選入學", u: "https://www.jctv.ntut.edu.tw/enter42/apply/", h: "聯招" },
                  { l: "招聯會 · 科技繁星", u: "https://www.jctv.ntut.edu.tw/star/", h: "聯招" },
                  { l: "招聯會 · 技優甄審", u: "https://www.jctv.ntut.edu.tw/enter42/skill/", h: "聯招" },
                  { l: "招聯會 · 聯合登記分發", u: "https://www.jctv.ntut.edu.tw/union42/", h: "聯招" },
                  { l: "統測中心（tcte）", u: "https://www.tcte.edu.tw/", h: "考試" },
                  { l: "學測中心（ceec）", u: "https://www.ceec.edu.tw/", h: "考試" },
                ].map((x, i) => (
                  <a key={i} className={i > 5 ? "m-extra" : undefined} href={x.u} target="_blank" rel="noopener noreferrer" style={{
                    background: "var(--paper)", color: "var(--ink)",
                    padding: "10px 12px", textDecoration: "none",
                    fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 800,
                    fontSize: 13, border: "2px solid var(--ink)",
                    boxShadow: "3px 3px 0 var(--accent-red)",
                    display: "flex", alignItems: "center", gap: 6,
                    lineHeight: 1.3
                  }}>
                    <span style={{
                      background: "var(--ink)", color: "var(--accent-yellow)",
                      fontSize: 9, fontFamily: "'Bangers',sans-serif",
                      letterSpacing: "0.08em", padding: "2px 5px",
                      flexShrink: 0
                    }}>{x.h}</span>
                    <span style={{ flex: 1 }}>{x.l}</span>
                    <span style={{ flexShrink: 0, opacity: 0.6 }}>↗</span>
                  </a>
                ))}
              </div>
              </Fold>
              <div style={{ fontSize: 11, color: "var(--paper)", opacity: 0.72, marginTop: 14, lineHeight: 1.7 }}>
                📞 樹德招生諮詢：07-6158000　動遊系系辦：#6102（rita@stu.edu.tw）　主任：#6100（treefar@stu.edu.tw）
              </div>
            </div>
          </Panel>
        </div>

        {/* TIER 3 — 全寬參訪 */}
        <div className="comic-tier tier-1-1 tier-short" style={{ minHeight: 120 }}>
          <Panel variant="yellow" style={{ padding: 22, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
            <div>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.1em" }}>SIDE QUEST · 支線任務</div>
              <div className="h-display" style={{ fontSize: 30, marginTop: 4 }}>
                預約深度參訪 · 進入動遊系祕密基地
              </div>
            </div>
            <a href="#/admission/visit" style={{
              background: "var(--ink)", color: "var(--paper)",
              padding: "14px 22px", textDecoration: "none",
              fontFamily: "'Bowlby One',sans-serif", letterSpacing: "0.06em",
              fontSize: 16, border: "3px solid var(--ink)",
              boxShadow: "5px 5px 0 var(--accent-red)"
            }}>立即預約 →</a>
          </Panel>
        </div>
      </div>

      <ChapterNext to="#contact" num="08" title="聯絡我們" hint="THE END" currentLabel="P. 007 — 第七話 JOIN" />
    </div>
  </section>
);

// FOOTER
const FooterChapter = () => (
  <footer className="foot" id="contact" data-screen-label="08 Contact">
    <div className="container" style={{ position: "relative", padding: 0 }}>
      <div style={{ position: "absolute", top: -42, left: 0, right: 0, textAlign: "center" }}>
        <span className="foot-banner" style={{
          background: "var(--accent-yellow)", color: "var(--ink)",
          fontFamily: "'Bowlby One',sans-serif", padding: "6px 18px",
          letterSpacing: "0.06em", border: "3px solid var(--ink)",
          boxShadow: "4px 4px 0 var(--ink)", display: "inline-block",
          transform: "rotate(-2deg)"
        }}>~ 待續 TO BE CONTINUED ~</span>
      </div>
    </div>
    <div className="grid">
      <div>
        <h4>樹德動遊</h4>
        <div style={{ fontSize: 12, opacity: 0.75, lineHeight: 1.7 }}>
          樹德科技大學<br/>動畫與遊戲設計系<br/>Department of Animation<br/>& Game Design
        </div>
      </div>
      <div>
        <h4>聯絡</h4>
        <a href="mailto:rita@stu.edu.tw">rita@stu.edu.tw</a>
        <a href="tel:+886-7-6158000,6102">07-6158000 #6102</a>
        <a href={LINE_URL} target="_blank" rel="noopener">系主任 LINE</a>
        <a href="https://reg.aca.stu.edu.tw/line" target="_blank" rel="noopener">學校招生 LINE</a>
        <a href="https://www.facebook.com/STUAGD" target="_blank" rel="noopener">動遊系 Facebook</a>
        <a href="#/admission/visit">預約參訪</a>
        <a href="#contact">高雄市燕巢區橫山路 59 號 設計大樓 6 樓</a>
      </div>
      <div>
        <h4>系所</h4>
        <a href="#about">系所簡介</a>
        <a href="#faculty">師資陣容</a>
        <a href="#labs">實驗室與教學環境</a>
        <a href="#works">畢業展與作品</a>
      </div>
      <div>
        <h4>招生</h4>
        <a href="#/admission/selection">甄選入學</a>
        <a href="#/admission/day-independent">日間部單獨招生</a>
        <a href="#/admission/special-selection">特殊選才</a>
        <a href="#/admission/tech-star">科技繁星</a>
        <a href="#/admission/tech-elite">技優甄審</a>
        <a href="#/admission/joint">登記分發</a>
        <a href="#/admission/international">境外生招生</a>
      </div>
    </div>
    <div className="end">
      © 2026 SHU-TE University · Dept. of Animation & Game Design — All panels reserved.
    </div>
  </footer>
);

Object.assign(window, { FacultyChapter, LabsChapter, WorksChapter, JoinChapter, FooterChapter, VideoWall, VideoCard });
