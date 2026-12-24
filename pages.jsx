/** @jsx siteCreateElement */
/* 本地頁面：路由 + 詳情頁渲染（漫畫風延用） */

// Allow section titles to clear the actual responsive, sticky header.
const siteHeaderOffset = () => Math.ceil(document.querySelector('.topnav')?.getBoundingClientRect().height || 60) + 12;

// Hash router — listen to window.location.hash, parse "#/type/slug"
// When hash is plain anchor (#about, #join...) we make sure to scroll to it AFTER React renders the homepage
// 首頁 → 詳情頁 → 按瀏覽器「返回」：回到離開時的位置，不跳到網址裡的 #章節。
// 點頁面上的連結（例如選單、回首頁）不算返回，照原本的錨點捲動。
const _homeReturn = { y: null, hash: "", restoring: false, linkAt: 0 };
const siteIsRestoring = () => _homeReturn.restoring;
const siteRestoreHome = () => {
  _homeReturn.restoring = true;
  const y = _homeReturn.y; _homeReturn.y = null;
  let timers = [];
  const stop = () => {
    timers.forEach(clearTimeout); timers = []; _homeReturn.restoring = false;
    ["touchstart", "wheel", "keydown", "mousedown"].forEach(n => window.removeEventListener(n, stop));
  };
  ["touchstart", "wheel", "keydown", "mousedown"].forEach(n => window.addEventListener(n, stop, { passive: true }));
  // 資料與圖片陸續補齊會改變頁高，所以校正幾次；讀者一碰畫面就停手
  timers = [0, 60, 200, 500, 1000, 1800].map(ms => setTimeout(() => {
    if (Math.abs(window.pageYOffset - y) > 2) window.scrollTo({ top: y, behavior: "instant" });
  }, ms));
  timers.push(setTimeout(stop, 1900));
};
const useHashRoute = () => {
  const [hash, setHash] = React.useState(window.location.hash);
  React.useEffect(() => {
    let prev = window.location.hash, lastY = window.pageYOffset;
    const isDetail = (h) => h.startsWith("#/");
    const onScroll = () => { if (!isDetail(window.location.hash)) lastY = window.pageYOffset; };
    const onLink = (e) => { if (e.target.closest && e.target.closest("a[href^='#']")) _homeReturn.linkAt = Date.now(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onLink, true);
    const onChange = () => {
      const next = window.location.hash;
      if (!isDetail(prev) && isDetail(next)) { _homeReturn.y = lastY; _homeReturn.hash = prev; }
      else if (isDetail(prev) && !isDetail(next) && _homeReturn.y !== null) {
        if (next === _homeReturn.hash && Date.now() - _homeReturn.linkAt > 400) siteRestoreHome();
        else _homeReturn.y = null;
      }
      prev = next;
      setHash(next);
    };
    window.addEventListener("hashchange", onChange);
    return () => {
      window.removeEventListener("hashchange", onChange);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onLink, true);
    };
  }, []);
  // Parse "#/type/slug" or "#/type/slug/extra"
  const m = hash.match(/^#\/([a-z]+)\/([^\/]+)/);
  const route = m
    ? { type: m[1], slug: decodeURIComponent(m[2]), full: hash }
    : { type: null, slug: null, full: hash };
  // Side effect: if hash is plain anchor (#about / #join etc.), scroll to it after React commits.
  // 用 window.scrollTo (behavior:instant) — scrollIntoView 在某些 sandbox 環境會被 CSS smooth 卡住
  React.useEffect(() => {
    if (!hash || hash.startsWith("#/") || siteIsRestoring()) return;
    const id = hash.slice(1);
    if (!id) return;
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const offset = siteHeaderOffset();
      if (Math.abs(rect.top - offset) <= 2) return;
      const targetY = rect.top + window.pageYOffset - offset;
      window.scrollTo({ top: targetY, behavior: "instant" });
    };
    // 50ms 立刻試、1700ms 補保險（涵蓋 bootLoading 結束）
    const t0 = setTimeout(tryScroll, 50);
    const t1 = setTimeout(tryScroll, 1700);
    return () => { clearTimeout(t0); clearTimeout(t1); };
  }, [hash]);
  return route;
};

// Helper: build a local hash URL
const localHref = (type, slug) => `#/${type}/${encodeURIComponent(slug)}`;

// Data cache (loaded once per type)
// _BUILD_VER 跟 Comic Site.html 的 jsx ?v= 同步 bump，避免瀏覽器 cache JSON 舊版
const _BUILD_VER = '20261022shared';
const _dataCache = {};
const _MIN_LOAD_MS = 850; // Loading 至少顯示這麼久（讓動畫看得到）
const useDataset = (type) => {
  // 2026-12-06：建置時把指定資料（目前只有 alumni）寫進頁面的 window.__AGD_SEED__，
  // 預先產生的首頁就直接帶內容，不必等 fetch；搜尋引擎與 AI 爬蟲不跑程式也讀得到。開發版沒有種子，照舊 fetch。
  const [data, setData] = React.useState(() => _dataCache[type] || (window.__AGD_SEED__ && window.__AGD_SEED__[type]) || undefined);
  React.useEffect(() => {
    if (data) return;
    const t0 = Date.now();
    fetch(`data/${type}.json?v=${_BUILD_VER}`).then(r => r.json()).then(d => {
      _dataCache[type] = d;
      const elapsed = Date.now() - t0;
      const wait = Math.max(0, _MIN_LOAD_MS - elapsed);
      setTimeout(() => setData(d), wait);
    }).catch(() => setData([]));
  }, [type]);
  return data;
};

// Section header reused inside detail pages
// 每一頁有自己的瀏覽器分頁標題（方便存書籤、分享、印出來）；離開時換回首頁標題
const SITE_TITLE_SUFFIX = { zh: "｜樹德動遊系", en: " | AGD, Shu-Te University", ja: "｜樹徳科技大学 AGD" };
const usePageTitle = (title) => {
  React.useEffect(() => {
    if (!title) return;
    const before = document.title;
    document.title = siteText(String(title)).replace(/^CHARACTER · | · CURRICULUM MAP$/g, "") + SITE_TITLE_SUFFIX[siteLanguage];
    return () => { document.title = before; };
  }, [title]);
};
const PageTitle = ({ title }) => { usePageTitle(title); return null; };
const DetailHeader = ({ tag, title, sub }) => (
  <div className="chapter-header" style={{ marginBottom: 24 }}>
    <div className="chapter-tag">
      <span>{tag}</span>
    </div>
    <PageTitle title={title} />
    <h1 className="title h-display" style={{ margin: 0 }}>{title}</h1>
    {sub && <div className="sub">— {sub} —</div>}
  </div>
);

// Generic back-to-home link
const BackBar = ({ label = "回首頁" }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderBottom: "3px dashed var(--ink)", marginBottom: 24, fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14 }}>
    <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>← {label}</a>
    <span className="print-source">{typeof window === "undefined" ? "" : decodeURI(window.location.href)}</span>
  </div>
);

// =========================================================
// NEWS detail
// =========================================================
const NewsDetail = ({ slug }) => {
  const data = useDataset("news");
  // 解析 hash 第二段 `#/news/<slug>/work-NN` 作為 scroll 目標
  React.useEffect(() => {
    const m = window.location.hash.match(/^#\/news\/[^\/]+\/(work-\d+)/);
    if (!m) return;
    const targetId = m[1];
    const tryScroll = () => {
      const el = document.getElementById(targetId);
      if (!el) return false;
      const targetY = el.getBoundingClientRect().top + window.pageYOffset - siteHeaderOffset();
      window.scrollTo({ top: targetY, behavior: "instant" });
      return true;
    };
    // 先試一次（資料若已 cached）；data 還沒 ready 時延後重試
    const t1 = setTimeout(tryScroll, 100);
    const t2 = setTimeout(tryScroll, 1200);
    const t3 = setTimeout(tryScroll, 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [slug, data]);
  if (!data) return <Loading />;
  const post = data.find(p => p.slug === slug || String(p.id) === slug);
  if (!post) return <NotFound type="新聞" slug={slug} />;
  const showImage = !post.hideImage && (post.image || post.imageFallback);
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag={post.tag || "新聞"} title={post.title} sub={post.date} />

        <div className="comic-page">
          {/* Hero 區只在「不隱藏圖」時顯示，證照類等純文字消息直接跳過 */}
          {showImage ? (
            <div className="comic-tier tier-2-1 tier-tall">
              <Panel className="bg-halftone-light" style={{ padding: 0, position: "relative" }}>
                <PH label={post.title} src={post.image} fallback={post.imageFallback} alt={post.title} fit="contain" />
              </Panel>
              <Panel variant="inkbg" style={{ padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "inline-block", background: "var(--accent-yellow)", color: "var(--ink)", padding: "3px 10px", fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 14 }}>
                    #{post.id} · {post.tag}
                  </div>
                  <div className="h-display" style={{ fontSize: 22, lineHeight: 1.3, marginBottom: 12 }}>{post.title}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>{post.date}</div>
                </div>
                <div style={{ marginTop: 18, fontSize: 12, opacity: 0.7 }}>
                  READ ↓
                </div>
              </Panel>
            </div>
          ) : (
            // 純文字版：輕量 strip — 編號 / 日期 / 回新聞列表
            <div className="comic-tier tier-1" style={{ marginBottom: 12 }}>
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12,
                padding: "10px 16px", background: "var(--paper)", color: "var(--ink)",
                border: "3px solid var(--ink)", boxShadow: "4px 4px 0 var(--ink)"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ background: "var(--accent-yellow)", color: "var(--ink)", padding: "3px 10px", fontFamily: "'Bangers',sans-serif", fontSize: 12, letterSpacing: "0.1em", border: "2px solid var(--ink)" }}>
                    #{post.id} · {post.tag}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.7 }}>{post.date}</span>
                </div>
                <a href="#news" style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, color: "var(--ink)", letterSpacing: "0.08em", textDecoration: "none", borderBottom: "2px solid var(--ink)" }}>
                  ← 回新聞列表
                </a>
              </div>
            </div>
          )}

          <div className="comic-tier tier-1 tier-tall">
            <Panel className="bg-halftone-light" style={{ padding: 32, position: "relative" }}>
              <div style={{ fontSize: 16, lineHeight: 1.95, fontWeight: 500, whiteSpace: "pre-line" }}>
                {post.content || post.excerpt}
              </div>
              <SFX color="red" rotate={-6} size={48} style={{ position: "absolute", top: 16, right: 24 }}>!</SFX>
            </Panel>
          </div>

          {/* PHOTOS — 現場照片紀實（每張帶圖說，漫畫格排列） */}
          {Array.isArray(post.photos) && post.photos.length > 0 && (
            <div className="comic-tier tier-1" style={{ marginTop: 12 }}>
              <Panel className="bg-halftone-light" style={{ padding: "22px 24px 26px" }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.14em", color: "var(--accent-red)" }}>
                  ★ PHOTO REPORT · 現場紀實
                </div>
                <div className="h-display" style={{ fontSize: 24, margin: "4px 0 20px" }}>
                  {post.photosTitle || `${post.photos.length} 張現場照片`}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "var(--gutter)" }}>
                  {post.photos.map((p, i) => (
                    <Panel key={i} style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                      <div style={{ position: "relative", aspectRatio: "16 / 10", borderBottom: "var(--bw) solid var(--ink)" }}>
                        <PH src={p.src} alt={p.caption || `照片 ${i + 1}`} fit="cover" />
                        <div style={{
                          position: "absolute", top: 8, left: 8,
                          fontFamily: "'Bangers',sans-serif",
                          background: "var(--ink)", color: "var(--paper)",
                          padding: "2px 8px", fontSize: 12, letterSpacing: "0.1em", zIndex: 2
                        }}>
                          PHOTO {String(i + 1).padStart(2, "0")}
                        </div>
                      </div>
                      <div style={{ padding: "10px 12px", fontSize: 13, lineHeight: 1.6, fontWeight: 600 }}>
                        {p.caption}
                      </div>
                    </Panel>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {Array.isArray(post.sources) && post.sources.length > 0 && (
            <div className="comic-tier tier-1" style={{ marginTop: 12 }}>
              <Panel className="bg-halftone-light" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 22, letterSpacing: "0.06em", marginBottom: 10 }}>資料來源</div>
                <ol style={{ margin: 0, paddingLeft: 22, fontSize: 15, lineHeight: 1.8 }}>
                  {post.sources.map((s, i) => (
                    <li key={i} style={{ marginBottom: 6 }}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                        {s.title || s.url}
                      </a>
                    </li>
                  ))}
                </ol>
              </Panel>
            </div>
          )}

          {/* GALLERY — 入圍作品專輯（左右交替 zigzag 漫畫雜誌風） */}
          {Array.isArray(post.gallery) && post.gallery.length > 0 && (
            <div className="comic-tier tier-1" style={{ marginTop: 12 }}>
              <Panel variant="inkbg" style={{ padding: "22px 24px 28px", position: "relative" }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.14em", color: "var(--accent-yellow)" }}>
                  ★ SELECTED WORKS · 入圍作品專輯
                </div>
                <div className="h-display" style={{ fontSize: 24, color: "var(--paper)", margin: "4px 0 22px" }}>
                  {post.galleryTitle || `${post.gallery.length} 部畢業專題作品`}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  {post.gallery.map((w, i) => {
                    const isImgRight = i % 2 === 0; // 第 1, 3, 5, 7 筆：圖在右；2, 4, 6 筆：圖在左
                    const accentColors = ["var(--accent-red)", "var(--accent-blue)", "var(--accent-yellow)", "var(--accent-pink, #ec4899)"];
                    const accent = accentColors[i % accentColors.length];
                    return (
                      <div key={i}
                        className="news-work-row"
                        id={`work-${String(i + 1).padStart(2, "0")}`}
                        style={{
                          background: "var(--paper)",
                          color: "var(--ink)",
                          border: "3px solid var(--ink)",
                          boxShadow: `${isImgRight ? "6px" : "-6px"} 6px 0 ${accent}`,
                          padding: 18,
                          scrollMarginTop: 80,
                          display: "grid",
                          gridTemplateColumns: isImgRight ? "1fr 240px" : "240px 1fr",
                          gap: 20,
                          alignItems: "stretch"
                        }}>
                        {/* 左側 / 右側 — 文字區 */}
                        <div style={{
                          gridColumn: isImgRight ? 1 : 2,
                          gridRow: 1,
                          display: "flex", flexDirection: "column", gap: 8, minWidth: 0
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <span style={{ background: "var(--ink)", color: "var(--accent-yellow)", padding: "3px 10px", fontFamily: "'Bangers',sans-serif", fontSize: 12, letterSpacing: "0.1em" }}>
                              {w.rank}
                            </span>
                            <span style={{ fontSize: 11, fontFamily: "'Bangers',sans-serif", letterSpacing: "0.1em", opacity: 0.7 }}>{w.category}</span>
                            {w.tier === "grand" && (
                              <span style={{ background: "var(--accent-red)", color: "#fff", padding: "3px 10px", fontFamily: "'Bowlby One',sans-serif", fontSize: 11, letterSpacing: "0.1em" }}>
                                ★ 4 競賽全入圍
                              </span>
                            )}
                          </div>
                          <div className="h-display" style={{ fontSize: 28, lineHeight: 1.1, marginTop: 2 }}>{w.title}</div>
                          {w.titleEn && <div style={{ fontSize: 12, fontStyle: "italic", opacity: 0.65 }}>{w.titleEn}</div>}
                          <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4, lineHeight: 1.7 }}>
                            <span style={{ opacity: 0.55 }}>指導 </span>{w.mentor}<br/>
                            <span style={{ opacity: 0.55 }}>主創 </span>{w.designers}
                          </div>
                          {w.desc && <div style={{ fontSize: 13, lineHeight: 1.75, marginTop: 6 }}>{w.desc}</div>}
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                            {w.awards.map((a, j) => (
                              <span key={j} style={{
                                background: "var(--ink)", color: "var(--accent-yellow)",
                                padding: "2px 9px", fontSize: 11, fontWeight: 700,
                                fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em"
                              }}>{a}</span>
                            ))}
                          </div>
                          {w.socials && w.socials.length > 0 && (
                            <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
                              {w.socials.map((s, si) => (
                                <a key={si} href={s.url} target="_blank" rel="noopener noreferrer"
                                  style={{
                                    display: "inline-flex", alignItems: "center", gap: 6,
                                    background: s.type === "ig"
                                      ? "linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)"
                                      : s.type === "yt"
                                        ? "#FF0000"
                                        : "#1877f2",
                                    color: "#fff",
                                    padding: "6px 12px",
                                    fontSize: 12, fontWeight: 800,
                                    textDecoration: "none",
                                    border: "2px solid var(--ink)",
                                    boxShadow: "2px 2px 0 var(--ink)",
                                    transition: "transform 0.1s"
                                  }}
                                  onMouseEnter={e => { e.currentTarget.style.transform = "translate(-1px,-1px)"; e.currentTarget.style.boxShadow = "3px 3px 0 var(--ink)"; }}
                                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "2px 2px 0 var(--ink)"; }}
                                >
                                  <span style={{ fontSize: 14 }}>{
                                    s.type === "ig" ? "📷"
                                    : s.type === "yt" ? "▶"
                                    : "📘"
                                  }</span>
                                  <span>{s.label}</span>
                                  <span style={{ opacity: 0.9, fontSize: 11 }}>↗</span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* 右側 / 左側 — 海報圖 */}
                        <div style={{
                          gridColumn: isImgRight ? 2 : 1,
                          gridRow: 1,
                          aspectRatio: "3 / 4",
                          background: "#000",
                          border: "3px solid var(--ink)",
                          overflow: "hidden"
                        }}>
                          <img src={w.image} alt={w.title}
                            loading="lazy"
                            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14 }}>
          <a href="#news" style={{ color: "var(--ink)", textDecoration: "none" }}>← 看其他更新</a>
          <span style={{ opacity: 0.5 }}>P. {post.id}</span>
          <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>回首頁 →</a>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// FACULTY detail
// =========================================================
// 有學校教師資料的老師（值＝WordPress 頁面 ID）；WordPress 頁放校務系統固定內容（wp-sync/school-data.json），漫畫版只放連結
// 楊智彰（5037）沒有學校短代碼，但校務固定內容有。不放 data/faculty.json（正本資料受基準測試保護）
const SCHOOL_DATA_IDS = new Set([1477, 1479, 1481, 1483, 1485, 1487, 1489, 1493, 1495, 1497, 1571, 2059, 5037]);

const FacultyDetail = ({ slug }) => {
  const data = useDataset("faculty");
  if (!data) return <Loading />;
  const f = data.find(x => x.slug === slug);
  if (!f) return <NotFound type="老師" slug={slug} />;
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="師" title={`CHARACTER · ${f.name}`} sub={f.en} />

        <div className="comic-page">
          <div className="comic-tier tier-2-1 tier-tall">
            <Panel
              bg={f.color === "red" ? "bg-halftone-red" : f.color === "blue" ? "bg-halftone-blue" : "bg-halftone-light"}
              variant={f.color === "yellow" ? "yellow" : ""}
              style={{ padding: 0, position: "relative", overflow: "hidden", minHeight: 420 }}
            >
              <PH label={f.name} src={f.photo} fallback={f.photoFallback} alt={`${f.name} 老師`} pos="center top" />
              <div style={{ position: "absolute", top: 14, left: 14, fontFamily: "'Bangers',sans-serif", background: "var(--ink)", color: "var(--paper)", padding: "4px 14px", fontSize: 16, letterSpacing: "0.1em" }}>
                {f.role}
              </div>
            </Panel>
            <Panel variant="inkbg" style={{ padding: 24 }}>
              <div className="h-display" style={{ fontSize: 38, lineHeight: 1, marginBottom: 6 }}>{f.name}</div>
              <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.7, letterSpacing: "0.06em", marginBottom: f.appointment ? 6 : 14 }}>{f.en}</div>
              {f.appointment && <div style={{ fontSize: 11.5, lineHeight: 1.5, opacity: 0.8, marginBottom: 14 }}>{f.appointment}</div>}
              <div style={{ background: "var(--accent-yellow)", color: "var(--ink)", display: "inline-block", padding: "4px 10px", fontWeight: 800, fontSize: 13, marginBottom: 12 }}>
                專長 · {f.spec}
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.7, marginTop: 14 }}>
                {f.email && <div>📧 <a href={`mailto:${f.email}`} style={{ color: "var(--accent-yellow)" }}>{f.email}</a></div>}
                {f.ext && <div>☎ 分機 {f.ext}</div>}
                {f.officeHours && <div>🕐 {f.officeHours}</div>}
              </div>
            </Panel>
          </div>

          {f.research && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-light" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 8 }}>RESEARCH · 研究專長</div>
                <div style={{ fontSize: 15, lineHeight: 1.8, fontWeight: 500 }}>{f.research}</div>
              </Panel>
            </div>
          )}

          {f.courses && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel variant="yellow" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 8 }}>COURSES · 授課領域</div>
                <div style={{ fontSize: 15, lineHeight: 1.8, fontWeight: 500 }}>{f.courses}</div>
              </Panel>
            </div>
          )}

          {(f.education || f.certs) && (
            <div className="comic-tier tier-1-1 tier-mid">
              {f.education && (
                <Panel className="bg-halftone-blue" style={{ padding: 22 }}>
                  <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 8 }}>EDU · 學歷</div>
                  <div style={{ fontSize: 14, lineHeight: 1.7, fontWeight: 600 }}>{f.education}</div>
                </Panel>
              )}
              {f.certs && (
                <Panel variant="red" style={{ padding: 22 }}>
                  <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 8 }}>CERTS · 證照</div>
                  <div style={{ fontSize: 14, lineHeight: 1.7, fontWeight: 600 }}>{f.certs}</div>
                </Panel>
              )}
            </div>
          )}

          {f.achievements && f.achievements.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel variant="inkbg" style={{ padding: 24, position: "relative" }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", color: "var(--accent-yellow)", marginBottom: 12 }}>★ ACHIEVEMENTS · 成就</div>
                <ul style={{ paddingLeft: 22, margin: 0, lineHeight: 1.9, fontSize: 14, color: "var(--paper)" }}>
                  {f.achievements.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
                <SFX color="yellow" rotate={-6} size={48} style={{ position: "absolute", top: 14, right: 22 }}>讚！</SFX>
              </Panel>
            </div>
          )}

          {f.papers && f.papers.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-light" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 12 }}>📑 PAPERS · 研究發表（近 {f.papers.length} 篇）</div>
                <ul style={{ paddingLeft: 0, margin: 0, listStyle: "none" }}>
                  {f.papers.map((p, i) => (
                    <li key={i} style={{ marginBottom: 10, paddingLeft: 0, paddingBottom: 8, borderBottom: i < f.papers.length - 1 ? "1px dashed rgba(0,0,0,0.15)" : "none" }}>
                      <div style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
                        <span style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-red)", flexShrink: 0, minWidth: 50 }}>{p.year}</span>
                        <span style={{ fontSize: 13.5, lineHeight: 1.55, fontWeight: 600 }}>{p.title}</span>
                      </div>
                      {p.venue && (
                        <div style={{ fontSize: 12, lineHeight: 1.55, color: "rgba(0,0,0,0.65)", marginLeft: 60, marginTop: 2, fontStyle: "italic" }}>· {p.venue}</div>
                      )}
                    </li>
                  ))}
                </ul>
                <div style={{ marginTop: 10, fontSize: 11, color: "rgba(0,0,0,0.5)" }}>資料來源：dgd.stu.edu.tw 教師個人頁</div>
              </Panel>
            </div>
          )}

          {f.experience && f.experience.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-red" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 12 }}>EXP · 經歷</div>
                <ul style={{ paddingLeft: 22, margin: 0, lineHeight: 1.9, fontSize: 14 }}>
                  {f.experience.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              </Panel>
            </div>
          )}

          {f.materials && f.materials.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-blue" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 12 }}>MATERIALS · 創新教材</div>
                <ul style={{ paddingLeft: 22, margin: 0, lineHeight: 1.9, fontSize: 14 }}>
                  {f.materials.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
                <div style={{ marginTop: 10, fontSize: 11, color: "rgba(0,0,0,0.5)" }}>資料來源：114 學年度系所自評報告</div>
              </Panel>
            </div>
          )}

          {f.coteaching && f.coteaching.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-light" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 12 }}>CO-TEACHING · 業師協同教學</div>
                <ul style={{ paddingLeft: 22, margin: 0, lineHeight: 1.9, fontSize: 14 }}>
                  {f.coteaching.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </Panel>
            </div>
          )}

          {f.books && f.books.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel variant="yellow" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 12 }}>BOOKS · 專書</div>
                <ul style={{ paddingLeft: 22, margin: 0, lineHeight: 1.9, fontSize: 14 }}>
                  {f.books.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </Panel>
            </div>
          )}

          {SCHOOL_DATA_IDS.has(f.id) && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-light" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 8 }}>SCHOOL DATA · 學校教師資料</div>
                <div style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 14 }}>學校教師資料系統收錄的論文、展演、計畫、課程與校內服務完整紀錄</div>
                <a
                  href={`https://www.dgd.stu.edu.tw/?page_id=${f.id}`}
                  target="_blank"
                  rel="noopener"
                  style={{ display: "inline-block", background: "var(--ink)", color: "var(--accent-yellow)", padding: "10px 16px", fontWeight: 800, fontSize: 15, textDecoration: "none", border: "3px solid var(--ink)", boxShadow: "4px 4px 0 var(--accent-red)" }}
                >看學校教師資料 →</a>
              </Panel>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14 }}>
          <a href="#faculty" style={{ color: "var(--ink)", textDecoration: "none" }}>← 看其他老師</a>
          <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>回首頁 →</a>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// LAB detail
// =========================================================
// Mapping: tagline -> 大型符號 + 主色（讓沒實照片的格子也有視覺重心）
const LAB_VISUAL = {
  TABLET:     { icon: "✎", color: "var(--accent-blue)", sfx: "刷！", bg: "bg-halftone-blue" },
  "3D PRINT": { icon: "▲", color: "var(--accent-red)", sfx: "咚！", bg: "bg-halftone-red" },
  MOCAP:     { icon: "✦", color: "var(--accent-yellow)", sfx: "咻！", bg: "bg-halftone-light" },
  INTERACT:  { icon: "◉", color: "var(--accent-blue)", sfx: "啪！", bg: "bg-halftone-blue" },
  "STOP-MO": { icon: "▣", color: "var(--accent-red)", sfx: "咔！", bg: "bg-halftone-red" },
  MERCH:     { icon: "✚", color: "var(--accent-yellow)", sfx: "登！", bg: "bg-halftone-light" },
  "VR / XR": { icon: "◇", color: "var(--accent-blue)", sfx: "嗡！", bg: "bg-halftone-blue" },
  "POST-PROD":{ icon: "◐", color: "var(--accent-red)", sfx: "唰！", bg: "bg-halftone-red" },
  MAKER:     { icon: "⚙", color: "var(--accent-yellow)", sfx: "叮！", bg: "bg-halftone-light" },
  MULTIMEDIA:{ icon: "▶", color: "var(--accent-blue)", sfx: "登登！", bg: "bg-halftone-blue" },
  ESPORTS:   { icon: "★", color: "var(--accent-red)", sfx: "Go！", bg: "bg-halftone-red" },
  STARTUP:   { icon: "✺", color: "var(--accent-yellow)", sfx: "讚！", bg: "bg-halftone-light" }
};

const LabDetail = ({ slug }) => {
  const data = useDataset("labs");
  if (!data) return <Loading />;
  const lab = data.find(x => x.slug === slug);
  if (!lab) return <NotFound type="實驗室" slug={slug} />;
  const v = LAB_VISUAL[lab.tagline] || { icon: "◆", color: "var(--accent-red)", sfx: "！", bg: "bg-halftone-light" };
  // 同類其他實驗室
  const allLabs = data.filter(x => x.slug !== slug);
  const others = allLabs.slice(0, 4);
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="室" title={lab.name} sub={`ROOM · ${lab.code}`} />

        <div className="comic-page">
          {/* TIER 1 — Hero 視覺：第一張照片（沒照片就大符號水印）+ 標題 (2:1) */}
          <div className="comic-tier tier-2-1 tier-tall">
            <Panel className={v.bg} style={{ padding: 0, position: "relative", overflow: "hidden", minHeight: 320 }}>
              {lab.photos && lab.photos.length > 0 ? (
                <>
                  <PH src={lab.photos[0]} alt={lab.name} fit="cover" pos="center" />
                  {/* 漸層讓標籤可讀 */}
                  <div style={{
                    position: "absolute", inset: 0,
                    background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.5) 100%)",
                    pointerEvents: "none"
                  }} />
                </>
              ) : (
                <>
                  <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.25 }} />
                  <div style={{
                    position: "absolute", inset: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "clamp(180px, 28vw, 360px)",
                    color: v.color, opacity: 0.85,
                    fontFamily: "'Bowlby One', system-ui",
                    lineHeight: 1, transform: "rotate(-6deg)",
                    pointerEvents: "none",
                    textShadow: "6px 6px 0 var(--ink)"
                  }}>{v.icon}</div>
                </>
              )}
              <div style={{
                position: "absolute", top: 18, left: 18,
                background: "var(--ink)", color: "var(--paper)",
                padding: "6px 16px",
                fontFamily: "'Bowlby One', system-ui", letterSpacing: "0.06em",
                fontSize: 18, transform: "rotate(-2deg)",
                boxShadow: "3px 3px 0 var(--accent-red)",
                zIndex: 2
              }}>
                ROOM · {lab.code}
              </div>
              <SFX color="yellow" rotate={6} size={64} anim="burst"
                style={{ position: "absolute", bottom: 22, right: 26, zIndex: 2 }}>
                {v.sfx}
              </SFX>
            </Panel>

            <Panel variant="inkbg" style={{ padding: 26, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", color: "var(--accent-yellow)", marginBottom: 8 }}>
                  TAG · {lab.tagline}
                </div>
                <div style={{ fontFamily: "'Noto Sans TC', system-ui", fontSize: 28, fontWeight: 900, color: "var(--paper)", lineHeight: 1.2, marginBottom: 14 }}>
                  {lab.name}
                </div>
                <div style={{ fontSize: 14, color: "var(--paper)", opacity: 0.9, fontWeight: 500, lineHeight: 1.7 }}>
                  {lab.shortDesc}
                </div>
              </div>
              <div style={{ marginTop: 18, fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", color: "var(--accent-yellow)", opacity: 0.7 }}>
                ↓ 詳細說明
              </div>
            </Panel>
          </div>

          {/* TIER 2 — 內容文字（高度依內容自動，不再強制 tier-mid 240px） */}
          <div className="comic-tier tier-1">
            <Panel className="bg-halftone-light" style={{ padding: "22px 28px" }}>
              <div style={{ fontSize: 15, lineHeight: 1.85, fontWeight: 500, whiteSpace: "pre-line" }}>
                {lab.content}
              </div>
            </Panel>
          </div>

          {/* TIER 3 — 照片 gallery（除了第一張之外） */}
          {lab.photos && lab.photos.length > 1 && (
            <div className="comic-tier tier-1-1-1-1 tier-mid">
              {lab.photos.slice(1, 5).map((p, idx) => (
                <Panel key={idx} className={idx % 2 === 0 ? "bg-halftone-light" : "bg-halftone-blue"} style={{ padding: 0, overflow: "hidden", minHeight: 180 }}>
                  <PH src={p} alt={`${lab.name} ${idx + 2}`} fit="cover" />
                </Panel>
              ))}
            </div>
          )}

          {/* TIER 3 — 看其他實驗室 */}
          {others.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div className="chapter-header" style={{ marginBottom: 14 }}>
                <div className="chapter-tag" style={{ background: "var(--accent-blue)" }}>
                  <span>NEXT</span>
                </div>
                <div className="title" style={{ fontSize: 22 }}>下一站 · 其他實驗室</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "var(--gutter)" }}>
                {others.map((o) => {
                  const ov = LAB_VISUAL[o.tagline] || v;
                  return (
                    <Panel
                      key={o.slug}
                      clickable
                      onClick={() => { window.location.hash = "#/labs/" + o.slug; }}
                      className={ov.bg}
                      style={{ padding: 14, position: "relative", overflow: "hidden", minHeight: 110 }}
                    >
                      <div style={{
                        position: "absolute", right: -10, bottom: -30,
                        fontSize: 90, color: ov.color, opacity: 0.4,
                        fontFamily: "'Bowlby One', system-ui",
                        lineHeight: 1, pointerEvents: "none"
                      }}>{ov.icon}</div>
                      <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 11, letterSpacing: "0.1em", opacity: 0.8 }}>
                        {o.code} · {o.tagline}
                      </div>
                      <div style={{ fontWeight: 900, fontSize: 15, marginTop: 6, position: "relative" }}>{o.name}</div>
                    </Panel>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14 }}>
          <a href="#labs" style={{ color: "var(--ink)", textDecoration: "none" }}>← 看實驗室總覽</a>
          <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>回首頁 →</a>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// WORKS detail
// =========================================================
const WorksDetail = ({ slug }) => {
  const data = useDataset("works");
  if (!data) return <Loading />;
  const w = data.find(x => x.id === slug);
  if (!w) return <NotFound type="作品" slug={slug} />;
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="作" title={w.title} sub={`${w.year} · ${w.kind}`} />

        <div className="comic-page">
          <div className="comic-tier tier-2-1 tier-tall">
            <Panel className="bg-halftone-light" style={{ padding: 0, position: "relative", minHeight: 320 }}>
              {w.image ? (
                <PH label={w.title} src={w.image} alt={w.title} fit={w.imageFit || "cover"} pos="center" />
              ) : (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", minHeight: 320, padding: 40 }}>
                  <div style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 56, opacity: 0.4 }}>★</div>
                </div>
              )}
              <div style={{ position: "absolute", bottom: 16, left: 16, background: "var(--accent-red)", color: "#fff", padding: "4px 14px", fontFamily: "'Bowlby One',sans-serif", letterSpacing: "0.06em", fontSize: 14, boxShadow: "2px 2px 0 var(--ink)" }}>
                WIN · {w.year}
              </div>
            </Panel>
            <Panel variant="red" style={{ padding: 28, color: "#fff" }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", letterSpacing: "0.1em", fontSize: 13, marginBottom: 10 }}>HIGH SCORE ★</div>
              <div className="h-display" style={{ fontSize: 28, lineHeight: 1.2, marginBottom: 12 }}>{w.title}</div>
              <div style={{ fontSize: 14, fontWeight: 700, opacity: 0.95, marginBottom: 16 }}>▸ {w.award}</div>
              {w.team && (
                <div style={{ fontSize: 12, lineHeight: 1.7, marginBottom: 8 }}>
                  <div style={{ opacity: 0.7, fontWeight: 800 }}>TEAM</div>
                  <div style={{ fontWeight: 600 }}>{w.team}</div>
                </div>
              )}
              {w.advisor && w.advisor !== "—" && (
                <div style={{ fontSize: 12, lineHeight: 1.7 }}>
                  <div style={{ opacity: 0.7, fontWeight: 800 }}>ADVISOR</div>
                  <div style={{ fontWeight: 600 }}>{w.advisor} 老師</div>
                </div>
              )}
            </Panel>
          </div>

          {/* 戰績條列 */}
          {w.achievements && w.achievements.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel variant="inkbg" style={{ padding: 28, position: "relative" }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.1em", color: "var(--accent-yellow)", marginBottom: 14 }}>
                  ★ TROPHY · 得獎清單
                </div>
                <ul style={{ paddingLeft: 22, margin: 0, lineHeight: 2, fontSize: 15, color: "var(--paper)" }}>
                  {w.achievements.map((a, i) => <li key={i} style={{ fontWeight: 600 }}>{a}</li>)}
                </ul>
                <SFX color="yellow" rotate={-6} size={48} style={{ position: "absolute", top: 14, right: 22 }}>讚！</SFX>
              </Panel>
            </div>
          )}

          <div className="comic-tier tier-1 tier-mid">
            <Panel className="bg-halftone-light" style={{ padding: 32 }}>
              <div style={{ fontSize: 16, lineHeight: 1.95, fontWeight: 500, whiteSpace: "pre-line" }}>
                {w.content}
              </div>
            </Panel>
          </div>

          {w.newsId && (
            <div className="comic-tier tier-1 tier-short">
              <Panel variant="yellow" style={{ padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em" }}>RELATED · 相關報導</div>
                <a href={localHref("news", w.newsId)} style={{ color: "var(--ink)", fontWeight: 800, textDecoration: "none", letterSpacing: "0.08em" }}>看新聞稿 →</a>
              </Panel>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14 }}>
          <a href="#works" style={{ color: "var(--ink)", textDecoration: "none" }}>← 看其他戰績</a>
          <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>回首頁 →</a>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// ADMISSION detail
// =========================================================
// quota 欄位有時放的是金額（獎學金）或開放時間（參訪），真的是「幾名」才寫「名額」
const isPlaces = (q) => /\d+\s*名/.test(q);
const AdmissionDetail = ({ slug }) => {
  const data = useDataset("admission");
  if (!data) return <Loading />;
  const a = data.find(x => x.slug === slug);
  if (!a) return <NotFound type="招生管道" slug={slug} />;
  return (
    <section className="chapter print-plain">
      <div className="container">
        <BackBar />
        <DetailHeader tag="招" title={a.title} sub={[a.year, a.quota].filter(Boolean).join(" · ")} />

        <div className="comic-page">
          {/* Hero — 瘦身版 */}
          <div className="comic-tier tier-1">
            <Panel variant="red" style={{ padding: 22, position: "relative" }}>
              <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.2 }} />
              <div style={{ position: "relative" }}>
                <Bubble variant="bubble--shout" className="bubble--anim-shake" style={{ background: "var(--accent-yellow)", color: "var(--ink)", fontFamily: "'Bowlby One',sans-serif", fontSize: 18, padding: "8px 14px", transform: "rotate(-3deg)" }}>
                  下一話的主角，是你！
                </Bubble>
                <div className="h-display h-jojo" style={{ fontSize: "clamp(26px, 3.6vw, 40px)", color: "#fff", marginTop: 16, lineHeight: 0.98, display: "block" }}>
                  {a.title}
                </div>
                <div style={{ fontSize: 14, color: "#fff", marginTop: 10, fontWeight: 800, opacity: 0.95, lineHeight: 1.6 }}>
                  {a.year}{a.quota ? (isPlaces(a.quota) ? <span> · 名額 {a.quota}</span> : <span> · {a.quota}</span>) : null}
                  {a.code ? ` · ${a.code}` : ""}
                </div>
                {a.summary && (
                  <div style={{ fontSize: 13, color: "#fff", marginTop: 6, opacity: 0.9, lineHeight: 1.7 }}>
                    {a.summary}
                  </div>
                )}
                {a.contact && (
                  <div data-visit-actions="true" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
                    {[
                      ["寄信預約", `mailto:${a.contact.assistant.email}?subject=動遊系一日參訪預約`, "var(--accent-yellow)", "var(--ink)"],
                      ["打給系辦 分機 6102", `tel:+886-7-6158000,${a.contact.assistant.ext}`, "#fff", "var(--ink)"],
                      ["LINE 聯絡系主任", LINE_URL, "#06C755", "var(--ink)"],
                    ].map(([label, href, bg, c]) => (
                      <a key={label} href={href} {...(href === LINE_URL ? { target: "_blank", rel: "noopener" } : {})} style={{ display: "inline-flex", alignItems: "center", minHeight: 44, padding: "4px 14px", background: bg, color: c, border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", textDecoration: "none", fontWeight: 900, fontSize: 15 }}>{label}</a>
                    ))}
                  </div>
                )}
                {/* 有時程的管道請以聯合招生簡章為準；單招與進修部簡章未公告；參訪、獎學金不加註 */}
                {/116/.test(a.year || "") && a.slug !== "visit" && (
                  <div style={{ fontSize: 13, color: "var(--ink)", background: "var(--accent-yellow)", marginTop: 12, fontWeight: 800, lineHeight: 1.5, padding: "6px 10px", border: "3px solid var(--ink)", display: "inline-block" }}>
                    {a.notice ? a.notice : a.timeline ? "報名與日期以聯合招生簡章為準。" : "116 學年度名額已核定；報名資格、方式與時程依 116 學年度簡章公告。"}
                  </div>
                )}
              </div>
            </Panel>
          </div>

          {a.content && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel style={{ padding: 24 }}>
                <h2 className="h-display" style={{ fontSize: 22, margin: "0 0 14px" }}>{a.slug === "scholarship" ? "領取資格" : a.slug === "visit" ? "參訪流程" : "報名資格與流程"}</h2>
                <div id="admission-content" style={{ fontSize: 16, lineHeight: 1.85, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{a.content}</div>
                {a.slug === "visit" && (
                  <div data-teacher-visit="true" style={{ marginTop: 18, padding: "14px 16px", background: "var(--accent-yellow)", border: "3px solid var(--ink)", fontSize: 16, lineHeight: 1.8 }}>
                    <h3 style={{ fontSize: 20, fontWeight: 900, margin: "0 0 6px" }}>高中職老師，歡迎帶班來參訪</h3>
                    <div>請寫信或打電話給系助理曹雨娟（07-6158000 分機 6102），一起排日期和參觀內容。</div>
                    <div>聯絡時請附上：學校和科別、年級和人數、希望的日期、想看的實驗室。</div>
                  </div>
                )}
              </Panel>
            </div>
          )}

          {/* 招生時程 — 關鍵日期 */}
          {a.timeline && a.timeline.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel variant="yellow" style={{ padding: 24, position: "relative" }}>
                <SFX color="red" rotate={-8} size={40} style={{ position: "absolute", top: 12, right: 18 }}>排程！</SFX>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.12em", marginBottom: 4 }}>
                  TIMELINE · 招生時程
                </div>
                <div className="h-display" style={{ fontSize: 22, marginBottom: 14 }}>
                  關鍵日期 — 報名 / 放榜 / 繳費
                </div>
                <ol style={{ listStyle: "none", padding: 0, margin: 0, position: "relative" }}>
                  {a.timeline.map((t, i) => (
                    <li key={i} style={{
                      display: "flex", gap: 14, alignItems: "flex-start",
                      padding: "10px 0",
                      borderBottom: i < a.timeline.length - 1 ? "2px dashed var(--ink)" : "none"
                    }}>
                      <div style={{
                        flex: "0 0 auto", minWidth: 36, height: 36,
                        background: "var(--ink)", color: "var(--accent-yellow)",
                        fontFamily: "'Bowlby One',sans-serif", fontSize: 16,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        border: "2px solid var(--ink)",
                        boxShadow: "2px 2px 0 var(--accent-red)",
                        padding: "0 10px"
                      }}>
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: 16, lineHeight: 1.3 }}>
                          {t.label}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.78, marginTop: 2 }}>
                          📅 {t.date}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
                <div style={{ fontSize: 11, marginTop: 14, opacity: 0.7, lineHeight: 1.6 }}>
                  {a.notice ? a.notice : "※ 確切日期以招聯會 / 技專校院招生委員會聯合會 / 樹德招生資訊網公告為準。"}
                </div>
              </Panel>
            </div>
          )}

          {/* 招生群類 — 只在多群招生（含 groups 表格）時顯示 */}
          {a.groups && a.groups.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-blue" style={{ padding: 24, position: "relative" }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 4 }}>
                  📋 ADMISSION INFO · 招生群類分配
                </div>
                <div className="h-display" style={{ fontSize: 20, marginBottom: 10 }}>
                  招生群類 · 名額分配
                </div>
                {a.weights && (
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14, lineHeight: 1.8, opacity: 0.88 }}>
                    採計權重 <b>{a.weights}</b>
                  </div>
                )}
                <div style={{ marginTop: 6, overflowX: "auto" }}>
                  <table style={{
                    width: "100%", borderCollapse: "collapse",
                    background: "var(--paper)", border: "2px solid var(--ink)",
                    boxShadow: "3px 3px 0 var(--ink)",
                    fontSize: 13
                  }}>
                    <thead>
                      <tr style={{ background: "var(--ink)", color: "var(--accent-yellow)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.06em" }}>
                        {a.groups.some((g) => g.code) && <th style={{ padding: "8px 10px", textAlign: "left", border: "1px solid var(--ink)" }}>志願代碼</th>}
                        <th style={{ padding: "8px 10px", textAlign: "left", border: "1px solid var(--ink)" }}>招生群類</th>
                        <th style={{ padding: "8px 10px", textAlign: "center", border: "1px solid var(--ink)" }}>一般生</th>
                        <th style={{ padding: "8px 10px", textAlign: "center", border: "1px solid var(--ink)" }}>原住民（外加）</th>
                      </tr>
                    </thead>
                    <tbody>
                      {a.groups.map((g, i) => (
                        <tr key={i} style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.6)" : "rgba(255,235,180,0.4)" }}>
                          {a.groups.some((x) => x.code) && <td style={{ padding: "8px 10px", border: "1px solid var(--ink)", fontFamily: "'Bowlby One',sans-serif", fontSize: 13 }}>{g.code}</td>}
                          <td style={{ padding: "8px 10px", border: "1px solid var(--ink)", fontWeight: 700 }}>{g.group}</td>
                          <td style={{ padding: "8px 10px", border: "1px solid var(--ink)", textAlign: "center", fontWeight: 800 }}>{g.regular}</td>
                          <td style={{ padding: "8px 10px", border: "1px solid var(--ink)", textAlign: "center", fontWeight: 800 }}>{g.indigenous == null ? "—" : g.indigenous}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* 重要提示 — key_notes */}
          {a.key_notes && a.key_notes.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel variant="red" style={{ padding: 28, position: "relative" }}>
                <SFX color="yellow" rotate={-8} size={42} style={{ position: "absolute", top: 14, right: 22 }}>注意！</SFX>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.12em", marginBottom: 6, color: "#fff" }}>
                  ⚠️ 重要提醒
                </div>
                <div className="h-display" style={{ fontSize: 24, marginBottom: 16, color: "#fff" }}>
                  別漏看這些關鍵點！
                </div>
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {a.key_notes.map((n, i) => (
                    <li key={i} style={{
                      padding: "10px 14px",
                      marginBottom: 8,
                      background: "var(--paper)",
                      border: "2px solid var(--ink)",
                      boxShadow: "3px 3px 0 var(--accent-yellow)",
                      fontSize: 14, fontWeight: 700, lineHeight: 1.7,
                      color: "var(--ink)"
                    }}>
                      {n}
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          )}

          {/* 樹德動遊系獨家重點 */}
          {a.stu_focus && a.stu_focus.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-red" style={{ padding: 28, position: "relative" }}>
                <SFX color="yellow" rotate={-6} size={42} style={{ position: "absolute", top: 14, right: 22 }}>重點！</SFX>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.12em", marginBottom: 6 }}>
                  準備重點
                </div>
                <div className="h-display" style={{ fontSize: 26, marginBottom: 16 }}>
                  本系應對重點 — 你需要知道這些
                </div>
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {a.stu_focus.map((s, i) => (
                    <li key={i} style={{
                      padding: "10px 14px",
                      marginBottom: 8,
                      background: "var(--paper)",
                      border: "2px solid var(--ink)",
                      boxShadow: "3px 3px 0 var(--ink)",
                      fontSize: 14, fontWeight: 600, lineHeight: 1.7
                    }}>
                      {s}
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          )}

          {/* 官方資訊連結 */}
          {a.links && a.links.length > 0 && (
            <div className="comic-tier tier-1 tier-mid">
              <Panel className="bg-halftone-blue" style={{ padding: 24 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 8 }}>
                  🔗 OFFICIAL · 官方查詢入口
                </div>
                <div className="h-display" style={{ fontSize: 22, marginBottom: 16 }}>
                  最新公告請以官方為準
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {a.links.map((l, i) => (
                    <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" style={{
                      background: "var(--paper)", color: "var(--ink)",
                      padding: "10px 16px", textDecoration: "none",
                      fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900,
                      fontSize: 14, border: "3px solid var(--ink)",
                      boxShadow: "3px 3px 0 var(--ink)",
                      display: "inline-flex", alignItems: "center", gap: 6
                    }}>
                      → {l.label}
                    </a>
                  ))}
                </div>
                <div style={{ fontSize: 12, marginTop: 14, opacity: 0.75, lineHeight: 1.7 }}>
                  📞 樹德招生諮詢專線：07-6158000 #2120-2122（招生組）／#6102（系辦）<br/>
                  📧 系辦信箱：rita@stu.edu.tw　主任信箱：treefar@stu.edu.tw
                </div>
              </Panel>
            </div>
          )}

          {/* 預約參訪頁專屬：聯絡卡 + 簡易表單 */}
          {a.contact && (
            <>
              <div className="comic-tier tier-1-1 tier-mid">
                {[a.contact.advisor, a.contact.assistant].filter(Boolean).map((p, idx) => (
                  <Panel key={idx} variant={idx === 0 ? "red" : "inkbg"} style={{ padding: 24, position: "relative" }}>
                    <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 12, letterSpacing: "0.1em",
                      color: idx === 0 ? "#fff" : "var(--accent-yellow)", marginBottom: 8 }}>
                      {idx === 0 ? "★ HEAD · 系主任" : "✉ STAFF · 系助理"}
                    </div>
                    <div style={{ fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: 24,
                      color: idx === 0 ? "#fff" : "var(--paper)", lineHeight: 1.2, marginBottom: 6 }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600,
                      color: idx === 0 ? "#fff" : "var(--paper)", opacity: 0.85, marginBottom: 14 }}>
                      {p.title}
                    </div>
                    <div style={{ fontSize: 14, lineHeight: 2,
                      color: idx === 0 ? "#fff" : "var(--paper)" }}>
                      <div>📧 <a href={`mailto:${p.email}?subject=動遊系一日參訪預約`} style={{ color: idx === 0 ? "#fff" : "var(--accent-yellow)", textDecoration: "underline" }}>{p.email}</a></div>
                      <div>☎ {a.contact.phone} <span style={{ opacity: 0.7 }}>分機</span> #{p.ext}</div>
                    </div>
                  </Panel>
                ))}
              </div>

              <div className="comic-tier tier-1 tier-mid">
                <Panel variant="yellow" style={{ padding: 28, position: "relative" }}>
                  <SFX color="red" rotate={-6} size={48} style={{ position: "absolute", top: 14, right: 22 }}>留下！</SFX>
                  <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em", marginBottom: 12 }}>
                    QUICK FORM · 一鍵發信預約
                  </div>
                  <div className="h-display" style={{ fontSize: 24, marginBottom: 14 }}>
                    打開信箱、填好以下，按寄出
                  </div>
                  <div style={{ background: "var(--paper)", padding: 18, border: "2px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", fontSize: 14, lineHeight: 1.9 }}>
                    <div><b>收件人：</b>{a.contact.assistant.email}（系助理）+ {a.contact.advisor.email}（主任）</div>
                    <div><b>主旨：</b>動遊系一日參訪預約</div>
                    <div><b>內文：</b></div>
                    <ul style={{ marginTop: 6, paddingLeft: 22, lineHeight: 1.8 }}>
                      <li>學生姓名 / 就讀學校 / 年級</li>
                      <li>家長同行 N 位</li>
                      <li>希望的參訪日期（建議週六）</li>
                      <li>感興趣的方向（動畫 / 遊戲 / 互動 / VR · AR）</li>
                      <li>聯絡電話</li>
                    </ul>
                  </div>
                  <div style={{ display: "flex", gap: 12, marginTop: 18, flexWrap: "wrap" }}>
                    <a href={`mailto:${a.contact.assistant.email}?cc=${a.contact.advisor.email}&subject=${encodeURIComponent("動遊系一日參訪預約")}&body=${encodeURIComponent("學生姓名：\n就讀學校 / 年級：\n家長同行人數：\n希望參訪日期（建議週六）：\n感興趣方向（動畫/遊戲/互動/VR·AR）：\n聯絡電話：\n\n感謝安排！")}`}
                      style={{
                        background: "var(--ink)", color: "var(--accent-yellow)",
                        padding: "12px 22px", textDecoration: "none",
                        fontFamily: "'Bowlby One',sans-serif", letterSpacing: "0.06em",
                        fontSize: 16, border: "3px solid var(--ink)",
                        boxShadow: "5px 5px 0 var(--accent-red)"
                      }}>
                      ✉ 開啟信件範本 →
                    </a>
                    <a href={`tel:+886-7-6158000,${a.contact.assistant.ext}`}
                      style={{
                        background: "var(--paper)", color: "var(--ink)",
                        padding: "12px 22px", textDecoration: "none",
                        fontFamily: "'Bowlby One',sans-serif", letterSpacing: "0.06em",
                        fontSize: 16, border: "3px solid var(--ink)",
                        boxShadow: "5px 5px 0 var(--ink)"
                      }}>
                      ☎ 電話：{a.contact.phone} #{a.contact.assistant.ext}
                    </a>
                  </div>
                  <div style={{ fontSize: 12, marginTop: 14, opacity: 0.7 }}>
                    📍 {a.contact.address}
                  </div>
                </Panel>
              </div>
            </>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14 }}>
          <a href="#join" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>← 看其他招生管道</a>
          <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>回首頁 →</a>
        </div>
      </div>
    </section>
  );
};

// 校外實習文件（2026-12-24）：三份檔案都要登入學校帳號才能開，頁面只放連結、不抄內容。
// 連結正本在 data/internship-docs.json，WordPress 版「實習資訊」頁（wp-sync/gen.js）也讀同一份。
const InternshipDocs = () => {
  const docs = useDataset("internship-docs");
  if (!docs || !docs.items) return null;
  return (
    <aside className="internship-docs" aria-label={docs.title}>
      <h3>{docs.title}</h3>
      <p>{docs.lead}</p>
      <ul>
        {docs.items.map((d) => (
          <li key={d.id}>
            <a href={d.url} target="_blank" rel="noopener noreferrer"><span>{d.title}</span> ↗</a>
            <small>{d.note}</small>
          </li>
        ))}
      </ul>
    </aside>
  );
};

// =========================================================
// STATS detail — 歷屆得獎 / 業界合作 / 就業表現 等大型統計頁
// =========================================================
const StatsDetail = ({ slug }) => {
  const data = useDataset("stats");
  if (!data) return <Loading />;
  const s = data.find(x => x.slug === slug);
  if (!s) return <NotFound type="統計" slug={slug} />;
  const others = data.filter(x => x.slug !== slug);
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="榜" title={s.title} sub={s.subtitle} />

        <div className="comic-page">
          {/* 摘要 + highlight 數字 */}
          <div className="comic-tier tier-2-1 tier-tall">
            <Panel variant="inkbg" style={{ padding: 28, position: "relative" }}>
              <div className="bg-halftone-red" style={{ position: "absolute", inset: 0, opacity: 0.22 }} />
              <div style={{ position: "relative" }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-yellow)", letterSpacing: "0.1em", marginBottom: 10 }}>
                  HIGH SCORE BOARD ★
                </div>
                <div style={{ fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: "clamp(28px, 4vw, 44px)", color: "var(--paper)", lineHeight: 1.2, marginBottom: 14 }}>
                  {s.title}
                </div>
                <div style={{ fontSize: 14, color: "var(--paper)", opacity: 0.92, lineHeight: 1.8 }}>
                  {s.summary}
                </div>
              </div>
              <SFX color="red" rotate={6} size={56} style={{ position: "absolute", top: 14, right: 22 }}>強！</SFX>
            </Panel>

            <Panel variant="yellow" style={{ padding: 22, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
              {s.highlights.map((h, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "baseline", gap: 8,
                  borderBottom: i < s.highlights.length - 1 ? "2px dashed var(--ink)" : "none",
                  paddingBottom: i < s.highlights.length - 1 ? 8 : 0
                }}>
                  <span style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 32, lineHeight: 1, color: "var(--ink)" }}>{h.count}</span>
                  <span style={{ fontSize: 13, fontWeight: 800 }}>{h.year}</span>
                </div>
              ))}
            </Panel>
          </div>

          {slug === "international" && <InternshipDocs />}

          {/* 分組清單 */}
          {s.groups && s.groups.map((g, gi) => (
            <div key={gi} className="comic-tier tier-1">
              <Panel className={gi % 2 === 0 ? "bg-halftone-light" : "bg-halftone-red"} style={{ padding: "20px 26px" }}>
                <div style={{
                  display: "inline-block",
                  background: "var(--ink)", color: "var(--accent-yellow)",
                  padding: "4px 12px",
                  fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.1em",
                  marginBottom: 14
                }}>
                  {g.year}
                </div>
                <ul style={{ paddingLeft: 22, margin: 0, lineHeight: 1.85, fontSize: 14 }}>
                  {g.items.map((it, idx) => (
                    <li key={idx} style={{ fontWeight: 500, marginBottom: 4 }}>{it}</li>
                  ))}
                </ul>
              </Panel>
            </div>
          ))}

          {s.note && (
            <div className="comic-tier tier-1">
              <Panel variant="inkbg" style={{ padding: 18 }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 12, color: "var(--accent-yellow)", letterSpacing: "0.1em", marginBottom: 6 }}>
                  NOTE
                </div>
                <div style={{ fontSize: 13, color: "var(--paper)", opacity: 0.9, lineHeight: 1.8 }}>
                  {s.note}
                </div>
              </Panel>
            </div>
          )}

          {/* 跳到其他統計 */}
          {others.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))", gap: 12, overflowWrap: "break-word" }}>
              {others.map((o, i) => (
                <Panel key={i} clickable
                  onClick={() => { window.location.hash = "#/stats/" + o.slug; }}
                  variant={i % 2 === 0 ? "yellow" : ""}
                  className={i % 2 === 1 ? "bg-halftone-blue" : ""}
                  style={{ padding: 18 }}>
                  <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 12, letterSpacing: "0.1em", opacity: 0.8, marginBottom: 6 }}>
                    NEXT BOARD →
                  </div>
                  <div style={{ fontWeight: 900, fontSize: 17 }}>{o.title}</div>
                  <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4 }}>{o.subtitle}</div>
                </Panel>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14 }}>
          <a href="#works" style={{ color: "var(--ink)", textDecoration: "none" }}>← 回 BOSS BATTLE</a>
          <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>回首頁 →</a>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// VIDEO detail — 內嵌 YouTube iframe，留在站內
// =========================================================
const VideoDetail = ({ slug }) => {
  const data = useDataset("videos");
  if (!data) return <Loading />;
  const v = data.find(x => x.id === slug);
  if (!v) return <NotFound type="影片" slug={slug} />;
  // 同分類其他影片（推薦）
  const related = data.filter(x => x.id !== v.id && x.category === v.category).slice(0, 6);
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="畫" title={v.title} sub={v.category} />

        <div className="comic-page">
          {/* 影片本人 */}
          <div className="comic-tier tier-1 tier-tall">
            <Panel variant="inkbg" style={{ padding: 0, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "relative", aspectRatio: "16/9", background: "#000" }}>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=0&rel=0`}
                  title={v.title}
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
                />
              </div>
            </Panel>
          </div>

          {/* 標題卡 */}
          <div className="comic-tier tier-2-1 tier-mid">
            <Panel className="bg-halftone-light" style={{ padding: 28, position: "relative" }}>
              <div style={{ display: "inline-block", background: "var(--accent-red)", color: "#fff", padding: "3px 12px", fontFamily: "'Bowlby One',sans-serif", letterSpacing: "0.08em", fontSize: 13, marginBottom: 12 }}>
                STUDENT REEL · {v.category}
              </div>
              <div className="h-display" style={{ fontSize: 28, lineHeight: 1.3, marginBottom: 14 }}>{v.title}</div>
              <div style={{ fontSize: 14, lineHeight: 1.7, opacity: 0.8 }}>
                樹德動遊系的公開影片，可以直接在這裡播放。
              </div>
              <SFX color="red" rotate={-6} size={48} style={{ position: "absolute", top: 14, right: 24 }}>!</SFX>
            </Panel>
            <Panel variant="yellow" style={{ padding: 22, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 900, fontSize: 18, lineHeight: 1.4 }}>想看更大的畫面？</div>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${v.id}`}
                target="_blank"
                rel="noopener"
                style={{
                  background: "var(--ink)", color: "var(--paper)",
                  padding: "10px 14px", textDecoration: "none",
                  fontFamily: "'Bowlby One',sans-serif", letterSpacing: "0.06em",
                  fontSize: 13, border: "3px solid var(--ink)",
                  boxShadow: "4px 4px 0 var(--accent-red)",
                  textAlign: "center", marginTop: 12
                }}
              >YouTube 開啟 →</a>
            </Panel>
          </div>

          {/* 同類推薦 */}
          {related.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div className="chapter-header" style={{ marginBottom: 14 }}>
                <div className="chapter-tag" style={{ background: "var(--accent-blue)" }}><span>NEXT</span></div>
                <div className="title h-display" style={{ fontSize: 22 }}>同類推薦 · {v.category}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "var(--gutter)" }}>
                {related.map((rv) => (
                  <Panel
                    key={rv.id}
                    clickable
                    onClick={() => { window.location.hash = "#/videos/" + rv.id; }}
                    className="bg-halftone-light"
                    style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}
                  >
                    <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--ink)" }}>
                      <PH src={`https://img.youtube.com/vi/${rv.id}/hqdefault.jpg`} alt={rv.title} fit="cover" />
                    </div>
                    <div style={{ padding: "8px 10px", fontSize: 12, fontWeight: 700, lineHeight: 1.4 }}>{rv.title}</div>
                  </Panel>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14 }}>
          <a href="#works" style={{ color: "var(--ink)", textDecoration: "none" }}>← 回成果作品</a>
          <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>回首頁 →</a>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// Loading + NotFound
// =========================================================
const Loading = () => (
  <section className="chapter">
    <div className="container" style={{
      padding: "100px 24px 140px", textAlign: "center", position: "relative",
      minHeight: "60vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 28
    }}>
      {/* 集中線背景 */}
      <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.18, pointerEvents: "none" }} />

      {/* 主 LOADING 字 — burst 進場後 wobble */}
      <SFX color="red" rotate={-6} size={140} anim="wobble" style={{ animationDuration: "1.2s" }}>
        LOADING
      </SFX>

      {/* 三個動點 */}
      <div style={{ display: "flex", gap: 16, marginTop: -18 }}>
        {[0, 1, 2].map(i => (
          <span key={i} style={{
            width: 18, height: 18, borderRadius: "50%",
            background: ["var(--accent-red)", "var(--accent-yellow)", "var(--accent-blue)"][i],
            border: "3px solid var(--ink)", boxShadow: "2px 2px 0 var(--ink)",
            animation: "loadingDot 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.18}s`
          }} />
        ))}
      </div>

      {/* 副提示文字 */}
      <div style={{
        fontFamily: "'Bangers',sans-serif", letterSpacing: "0.18em",
        fontSize: 14, opacity: 0.7
      }}>
        ◢ NOW LOADING THE NEXT CHAPTER ◣
      </div>
    </div>
  </section>
);

const NotFound = ({ type, slug }) => (
  <section className="chapter">
    <div className="container" style={{ padding: "120px 24px", textAlign: "center" }}>
      <div className="h-display" style={{ fontSize: 48, marginBottom: 12 }}>404 · 沒有這格</div>
      <div style={{ marginBottom: 24, opacity: 0.7 }}>找不到 {type} · {slug}</div>
      <a href="#" style={{ background: "var(--ink)", color: "var(--paper)", padding: "10px 22px", textDecoration: "none", fontFamily: "'Bowlby One',sans-serif", letterSpacing: "0.06em" }}>回首頁 →</a>
    </div>
  </section>
);

// =========================================================
// EN — English page for international students
// =========================================================
const EnglishIntro = () => {
  return (
    <section className="chapter" id="en-intro" lang="en">
      <div className="container">
        <BackBar label="HOME" />
        <EnSubNav current="intro" />
        <div className="chapter-header" style={{ marginBottom: 24 }}>
          <div className="chapter-tag">
            <span>EN</span>
          </div>
          <div className="title h-display" style={{ fontSize: "clamp(40px, 6vw, 72px)" }}>
            ANIMATION × GAMES<br />MADE IN TAIWAN
          </div>
          <div className="sub">— DEPARTMENT OF ANIMATION & GAME DESIGN · SHU-TE UNIVERSITY —</div>
        </div>

        <div className="comic-page">

          {/* TIER 1 — splash */}
          <div className="comic-tier tier-2-1 tier-tall">
            <Panel variant="inkbg" style={{ padding: 32, position: "relative", overflow: "hidden" }}>
              <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.18 }} />
              <div style={{ position: "relative" }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", color: "var(--accent-yellow)", fontSize: 18, letterSpacing: "0.1em", marginBottom: 14 }}>
                  WELCOME, INTERNATIONAL STUDENTS!
                </div>
                <div className="h-display h-jojo" style={{ fontSize: "clamp(36px, 5vw, 64px)", color: "#fff", lineHeight: 0.95, marginBottom: 18 }}>
                  Draw it.<br />Animate it.<br />Ship it.
                </div>
                <div style={{ fontSize: 15, color: "var(--paper)", lineHeight: 1.7, maxWidth: 560 }}>
                  We turn passion into portfolios. Our undergraduate program in Kaohsiung, Taiwan trains
                  the next generation of animators, game designers, and interactive media creators —
                  with a curriculum built around <b style={{ color: "var(--accent-yellow)" }}>real industry projects</b>,
                  <b style={{ color: "var(--accent-yellow)" }}> a Japan internship program now in its 9th cohort</b>,
                  and a 16-year award track record at domestic competitions and international film festivals.
                </div>
              </div>
              <SFX color="yellow" rotate={-8} size={64} anim="burst" style={{ position: "absolute", top: 18, right: 28 }}>POW!</SFX>
            </Panel>

            <Panel variant="yellow" style={{ padding: 22, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
              {[
                { n: "9", u: "COHORTS", t: "Japan internship program (Hautecouture Inc.)" },
                { n: "12", u: "LABS", t: "Motion capture, VR, stop-motion and more" },
                { n: "130+", u: "AWARDS", t: "Domestic & international, since 2011" },
                { n: "94%", u: "EMPLOYED", t: "Average for 2020–2023 graduates (MOE survey)" },
              ].map((h, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "baseline", gap: 8,
                  borderBottom: i < 3 ? "2px dashed var(--ink)" : "none",
                  paddingBottom: i < 3 ? 8 : 0
                }}>
                  <span style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 36, lineHeight: 1, color: "var(--ink)" }}>{h.n}</span>
                  <span style={{ fontFamily: "'Bangers',sans-serif", fontSize: 12, letterSpacing: "0.1em", marginRight: 6 }}>{h.u}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.4 }}>{h.t}</span>
                </div>
              ))}
            </Panel>
          </div>

          {/* TIER 2 — Why Choose Us (4-up) */}
          <div className="comic-tier tier-1-1-1-1">
            {[
              {
                t: "Industry-Driven Studio",
                b: "About 10 industry-funded projects a year, plus 8 overseas partner companies in Japan, Korea and Indonesia. You graduate with a portfolio of real projects, not just classroom exercises.",
                v: "red", icon: "🎬"
              },
              {
                t: "Japan Internship",
                b: "Annual MOE-funded program at Hautecouture Inc. (Matsuyama, Ehime), now in its 9th cohort. 22 students placed in the past 4 years; internships last 2 to 3 months.",
                v: "yellow", icon: "🇯🇵"
              },
              {
                t: "English & Japanese",
                b: "Professional English for Digital Media is taught entirely in English, and Japanese I and II are offered every year.",
                v: "inkbg", icon: "🗾"
              },
              {
                t: "Based in Kaohsiung",
                b: "Our campus is in Yanchao, Kaohsiung, in southern Taiwan, with 12 labs and studios for animation, games and interactive media.",
                v: "", icon: "🌏"
              },
            ].map((p, i) => (
              <Panel key={i} variant={p.v} style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontSize: 36, lineHeight: 1 }}>{p.icon}</div>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 22, letterSpacing: "0.04em", lineHeight: 1.1 }}>{p.t}</div>
                <div style={{ fontSize: 13, lineHeight: 1.6, opacity: 0.9 }}>{p.b}</div>
              </Panel>
            ))}
          </div>

          {/* TIER 3 — What you'll learn */}
          <div className="comic-tier tier-1-2">
            <Panel variant="" bg="bg-halftone-blue" style={{ padding: 24 }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-red)", letterSpacing: "0.1em", marginBottom: 8 }}>
                YOUR 4-YEAR JOURNEY
              </div>
              <div className="h-display" style={{ fontSize: 32, marginBottom: 14, lineHeight: 1.05 }}>
                From sketchbook<br />to published title.
              </div>
              <ul style={{ listStyle: "none", padding: 0, fontSize: 13, lineHeight: 1.9, fontWeight: 700 }}>
                <li>Y1 · Drawing and design fundamentals · Digital media</li>
                <li>Y2 · 2D / 3D animation · Game engines · Storyboarding</li>
                <li>Y3 · Choose your track · Industry projects</li>
                <li>Y4 · Capstone · Graduation showcase · Festivals & internships</li>
              </ul>
            </Panel>

            <Panel variant="red" style={{ padding: 24, color: "#fff", position: "relative" }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-yellow)", letterSpacing: "0.1em", marginBottom: 8 }}>
                CAREER OUTCOMES
              </div>
              <div className="h-display" style={{ fontSize: 28, color: "#fff", marginBottom: 14, lineHeight: 1.05 }}>
                Where our<br />grads land.
              </div>
              <ul style={{ listStyle: "none", padding: 0, fontSize: 13, lineHeight: 1.8, fontWeight: 700 }}>
                <li>🎮 Game studios and independent game teams</li>
                <li>🎬 Animation, film and TV production</li>
                <li>🎨 Freelance / SOHO illustrator & character designer</li>
                <li>🏫 Graduate school in Taiwan and abroad</li>
              </ul>
              <SFX color="yellow" rotate={-6} size={48} style={{ position: "absolute", top: 14, right: 18 }}>JOB!</SFX>
            </Panel>
          </div>

          {/* TIER 4 — Awards highlight */}
          <div className="comic-tier tier-1">
            <Panel variant="" bg="bg-halftone-light" style={{ padding: 24 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 10, flexWrap: "wrap" }}>
                <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-red)", letterSpacing: "0.1em" }}>
                  RECENT INTERNATIONAL HONORS ★
                </div>
                <a href="#/en/works" style={{ fontSize: 12, color: "var(--ink)", textDecoration: "underline", fontWeight: 800 }}>FULL ARCHIVE →</a>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, fontSize: 12, lineHeight: 1.6 }}>
                {[
                  "🇪🇸 Love Film Festival — Best Fantasy (2026)",
                  "🇪🇸 Barcelona Author Film Festival — Finalists (2025–26)",
                  "🇮🇹 Rome Prisma Independent Film Awards — Selection (2025–26)",
                  "🇮🇳 Mumbai International Film Awards — Animated Short Selection (2025–26)",
                  "🌏 CLIP STUDIO International Illustration Contest — GRAND PRIZE",
                  "🇹🇼 TISDC, Bahamut ACG, KT Award, Vision Get Wild — multiple wins",
                ].map((s, i) => (
                  <div key={i} style={{
                    background: "var(--paper)", border: "2px solid var(--ink)",
                    padding: "10px 12px", boxShadow: "3px 3px 0 var(--ink)",
                    fontWeight: 700
                  }}>{s}</div>
                ))}
              </div>
            </Panel>
          </div>

          {/* TIER 5 — How to apply + Contact */}
          <div className="comic-tier tier-1-2">
            <Panel variant="inkbg" style={{ padding: 24 }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-yellow)", letterSpacing: "0.1em", marginBottom: 8 }}>
                HOW TO APPLY
              </div>
              <div className="h-display" style={{ fontSize: 28, color: "var(--paper)", marginBottom: 14, lineHeight: 1.05 }}>
                Three paths<br />to join us.
              </div>
              <ol style={{ listStyle: "none", padding: 0, fontSize: 13, lineHeight: 1.8, color: "var(--paper)", fontWeight: 700 }}>
                <li><b style={{ color: "var(--accent-yellow)" }}>1.</b> Foreign Student Direct Admission — apply via SHU-TE OIA</li>
                <li><b style={{ color: "var(--accent-yellow)" }}>2.</b> Overseas Chinese / Hong Kong / Macau channel — UAC system</li>
                <li><b style={{ color: "var(--accent-yellow)" }}>3.</b> Exchange semester via partner schools (Nanyang Polytechnic, Singapore, etc.)</li>
              </ol>
              <a href="https://www.oica.stu.edu.tw/" target="_blank" rel="noopener" style={{
                display: "inline-block", marginTop: 18,
                background: "var(--accent-yellow)", color: "var(--ink)", padding: "10px 18px",
                textDecoration: "none", fontFamily: "'Bowlby One',sans-serif",
                letterSpacing: "0.06em", fontSize: 14,
                border: "3px solid var(--paper)", boxShadow: "4px 4px 0 var(--paper)"
              }}>SHU-TE OIA · APPLY NOW →</a>
            </Panel>

            <Panel variant="yellow" style={{ padding: 22 }}>
              <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, color: "var(--accent-red)", letterSpacing: "0.1em", marginBottom: 8 }}>
                ASK US ANYTHING
              </div>
              <div className="h-display" style={{ fontSize: 24, marginBottom: 14, lineHeight: 1.1 }}>
                Talk to a real human.
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.9, fontWeight: 700 }}>
                <div>📧 <a href="mailto:rita@stu.edu.tw" style={{ color: "var(--ink)" }}>rita@stu.edu.tw</a></div>
                <div>☎ +886-7-6158000 ext. 6100 / 6102</div>
                <div>📍 6F, Design Building, No. 59 Hengshan Rd.,<br />Yanchao Dist., Kaohsiung 82445, Taiwan</div>
              </div>
              
            </Panel>
          </div>

          {/* TIER 6 — Outro */}
          <div className="comic-tier tier-1">
            <Panel variant="" style={{ padding: 30, textAlign: "center", position: "relative" }}>
              <div className="h-display h-jojo" style={{ fontSize: "clamp(36px, 5vw, 56px)", marginBottom: 14, lineHeight: 1 }}>
                See you in Kaohsiung.
              </div>
              <div style={{ fontSize: 14, opacity: 0.8, marginBottom: 18, fontWeight: 700 }}>
                Bring your sketchbook. We'll handle the rest.
              </div>
              <a href="#join" style={{
                background: "var(--accent-red)", color: "#fff", padding: "12px 24px",
                textDecoration: "none", fontFamily: "'Bowlby One',sans-serif",
                fontSize: 18, letterSpacing: "0.06em",
                border: "4px solid var(--ink)", boxShadow: "5px 5px 0 var(--ink)",
                transform: "rotate(-2deg)", display: "inline-block"
              }}>▶ 中文招生資訊</a>
            </Panel>
          </div>

        </div>
      </div>
    </section>
  );
};

// =========================================================
// CURRICULUM detail — 課程地圖（單頁，全系四年八學期）
// =========================================================
const CurriculumDetail = () => {
  const [data, setData] = React.useState(null);
  React.useEffect(() => {
    if (window.__curriculumCache) { setData(window.__curriculumCache); return; }
    const t0 = Date.now();
    fetch(`data/curriculum.json?v=${_BUILD_VER}`).then(r => r.json()).then(d => {
      window.__curriculumCache = d;
      const wait = Math.max(0, 850 - (Date.now() - t0));
      setTimeout(() => setData(d), wait);
    }).catch(() => setData({ error: true }));
  }, []);
  if (!data) return <Loading />;
  if (data.error) return <NotFound type="curriculum" slug="map" />;

  const yearStartIdx = new Set([0, 2, 4, 6]);

  return (
    <section className="chapter print-plain">
      <div className="container">
        <BackBar />
        <DetailHeader tag="課" title="課程地圖 · CURRICULUM MAP" sub={data.yearTag} />

        {/* 學分總覽 */}
        <div className="comic-tier tier-1-1-1" style={{ minHeight: 0 }}>
          <Panel variant="yellow" style={{ padding: "14px 20px", textAlign: "center" }}>
            <div style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 44, lineHeight: 1 }}>{data.credits.required}</div>
            <div style={{ fontWeight: 800, marginTop: 4, fontSize: 13 }}>專業必修學分</div>
          </Panel>
          <Panel variant="red" style={{ padding: "14px 20px", textAlign: "center" }}>
            <div style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 44, lineHeight: 1 }}>{data.credits.elective}</div>
            <div style={{ fontWeight: 800, marginTop: 4, fontSize: 13 }}>專業選修學分</div>
          </Panel>
          <Panel variant="inkbg" style={{ padding: "14px 20px", textAlign: "center" }}>
            <div style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 44, color: "var(--accent-yellow)", lineHeight: 1 }}>{data.credits.total}</div>
            <div style={{ fontWeight: 800, marginTop: 4, fontSize: 13 }}>畢業總學分</div>
          </Panel>
        </div>

        {/* 主地圖 */}
        <div className="curriculum-map" style={{ marginTop: 20 }}>
          {/* 圖例 */}
          <div className="curriculum-legend">
            <div className="lg-item"><span className="lg-dot core" /><strong>核心專業必修</strong></div>
            <div className="lg-item"><span className="lg-dot anim" />動畫創作軸線</div>
            <div className="lg-item"><span className="lg-dot game" />遊戲開發軸線</div>
            <div className="lg-item"><span className="lg-dot art" />原創美術軸線</div>
            <div className="lg-item"><span className="lg-dot cross" />跨域整合軸線</div>
            <div className="lg-item"><span className="lg-mark">▲</span>畢業專題（必修）</div>
            <div className="lg-item"><span className="lg-mark">★</span>校外實習</div>
          </div>

          {/* 課程矩陣 */}
          <div className="curriculum-hint">← 左右滑動，看完四年課程 →</div>
          <div className="curriculum-scroll">
            <div className="curriculum-grid">
              {/* 學期標頭 */}
              <div className="cm-header">
                <div className="cm-corner">時序 ／ TIMELINE</div>
                {data.semesters.map((s, i) => (
                  <div key={i} className={"cm-sem" + (yearStartIdx.has(i) ? " year-start" : "")}>
                    {yearStartIdx.has(i) && <div className="cm-year">{s.year}</div>}
                    <div className="cm-term">{s.term}</div>
                  </div>
                ))}
              </div>

              {/* 軌道列 */}
              {data.tracks.map(track => (
                <div key={track.key} className={`cm-track t-${track.key}`}>
                  <div className="cm-label">
                    <div className="cm-name">{track.name}</div>
                    <div className="cm-name-en">{track.nameEn}</div>
                    <div className="cm-desc">{track.desc}</div>
                  </div>
                  {track.courses.map((semCourses, i) => (
                    <div key={i} className={"cm-cell" + (yearStartIdx.has(i) ? " year-start" : "")}>
                      {semCourses.map((c, j) => (
                        <div key={j} className={"cm-course" + (c.capstone ? " cm-capstone" : "")}>
                          <div className="cm-cname">
                            {c.mark && <span className="cm-mark">{c.mark}</span>}{c.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* 流向 */}
          <div className="curriculum-flow">
            基礎累積 <span className="arrow">━━▶</span> 專業進階 <span className="arrow">━━▶</span> 整合應用 <span className="arrow">━━▶</span> <strong>畢業專題 ＋ 校外實習</strong>　／　可依興趣選擇主修 1–2 條軸線
          </div>

          {/* 註腳 */}
          <div className="curriculum-foot">
            <p><strong>學分規定：</strong>至少修滿 {data.credits.total} 學分才能畢業：校必修 {data.credits.schoolRequired}、院必修 {data.credits.collegeRequired}、系專業必修 {data.credits.required}、系專業選修 {data.credits.elective} 學分（承認外院系專業課程 20 學分，不含通識學分）。</p>
            <p><span className="mark">▲</span> 畢業專題：專題設計 I、II 均為必修，依「樹德科技大學動畫與遊戲設計系畢業專題研究展演實施辦法」辦理。<span className="mark">★</span> 校外實習 {data.credits.internshipHours} 小時為畢業條件之一。</p>
            <p><strong>其他畢業條件：</strong>達到學校的英文能力標準，並考到至少一張專業證照。這張圖照 115 學年度課表整理，116 學年度入學生以當年度課表為準。</p>
            <p><strong>軸線使用說明：</strong>四條選修軸線為學習方向建議，非強制分流；學生可依職涯目標自由跨軸選修，建議至少深耕一條主軸以建立個人專業識別。</p>
          </div>
        </div>

        {/* 下一步 CTA */}
        <div className="comic-tier tier-1-1 tier-short" style={{ marginTop: 28 }}>
          <Panel clickable variant="red" style={{ padding: 24, textAlign: "center" }}
            onClick={() => { window.location.hash = "#join"; }}>
            <div className="h-display" style={{ fontSize: 26, color: "#fff" }}>看招生管道</div>
            <div style={{ fontSize: 13, color: "#fff", marginTop: 6, opacity: 0.85 }}>甄選入學 · 單獨招生 · 特殊選才 · 科技繁星 · 技優甄審 · 登記分發</div>
          </Panel>
          <Panel clickable variant="yellow" style={{ padding: 24, textAlign: "center" }}
            onClick={() => { window.location.hash = "#/admission/visit"; }}>
            <div className="h-display" style={{ fontSize: 26 }}>預約一日參訪</div>
            <div style={{ fontSize: 13, marginTop: 6, opacity: 0.85 }}>實地走訪實驗室 · 與系主任面談</div>
          </Panel>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// 互動測驗「你是動畫派還是遊戲派？」 #/quiz/start、結果可分享 #/quiz/<type>
// 四種結果對應課程地圖四條軸線（data/curriculum.json 的 anim / game / art / cross）
// =========================================================
const LINE_URL = "https://line.me/ti/p/~treefar"; // 系主任鄧樹遠的 LINE ID（使用者 2026-10-08 指定，取代系辦官方帳號）

const QUIZ_Q = [
  { q: "週末空出一整天，你最想？", a: ["追完一整季動畫，順便研究分鏡", "跟朋友開黑，順便研究關卡怎麼設計", "窩著畫圖、捏自己的原創角色", "拍 vlog、玩新的 AI 或 AR 小工具"] },
  { q: "看完一部作品，你最先注意到？", a: ["鏡頭、節奏、配樂怎麼帶情緒", "玩法和規則好不好玩", "角色設計和整體畫風", "背後的技術是怎麼做出來的"] },
  { q: "分組報告時，你通常負責？", a: ["剪輯影片、配字幕", "規劃流程、訂規則", "簡報美術、排版", "找新工具，把大家的東西串起來"] },
  { q: "最想做出哪一種作品？", a: ["一部會讓人哭的短片", "一款讓人停不下來的遊戲", "一個大家都想收藏的角色", "一個會跟著你動的互動裝置"] },
  { q: "手機最常打開的是？", a: ["YouTube、串流動畫", "遊戲", "Pinterest、IG 繪師帳號", "各種新奇的 AI、AR App"] },
  { q: "朋友都說你是？", a: ["很會說故事的人", "很會想規則、出點子的人", "很會畫畫、很有美感的人", "什麼都想試、很會動手做的人"] },
  { q: "動遊系 12 間實驗室，你最想先去？", a: ["動作捕捉實驗室", "體感互動實驗室", "電繪實驗室", "虛擬運動科藝館"] },
  { q: "十年後的你，最可能在做？", a: ["動畫導演、動畫師", "遊戲企劃、遊戲程式", "角色設計、概念美術", "XR／互動媒體創作者"] },
];
const QUIZ_KEYS = ["anim", "game", "art", "cross"];
const QUIZ_RESULT = {
  anim:  { name: "動畫派", en: "ANIMATOR", color: "var(--accent-red)",  line: "你天生會用畫面說故事。", lab: { slug: "d0631", name: "動作捕捉實驗室" } },
  game:  { name: "遊戲派", en: "GAME MAKER", color: "var(--accent-blue)", line: "你喜歡設計規則，讓人玩到停不下來。", lab: { slug: "d0633", name: "體感互動實驗室" } },
  art:   { name: "美術派", en: "ARTIST", color: "#ec4899", line: "你的武器是畫筆和美感。", lab: { slug: "d0604", name: "電繪實驗室" } },
  cross: { name: "跨域派", en: "CREATOR", color: "#16a34a", line: "你什麼都想試，最會把點子做成真的。", lab: { slug: "db104", name: "虛擬運動科藝館" } },
};

// 最高分勝出；同分時看最後一題（十年後的你）選了誰，若它不在同分名單裡才取順序較前者
const quizWinner = (score, lastPick) => {
  const max = Math.max(...score);
  const tied = score.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0);
  return tied.includes(lastPick) ? lastPick : tied[0];
};

const QuizDetail = ({ slug }) => {
  const curriculum = useDataset("curriculum");
  const [step, setStep] = React.useState(0);
  const [score, setScore] = React.useState([0, 0, 0, 0]);
  const [copied, setCopied] = React.useState(false);
  const resultKey = QUIZ_KEYS.includes(slug) ? slug : null;

  const pick = (k) => {
    const next = score.map((v, i) => (i === k ? v + 1 : v));
    setScore(next);
    if (step + 1 < QUIZ_Q.length) { setStep(step + 1); return; }
    window.location.hash = "#/quiz/" + QUIZ_KEYS[quizWinner(next, k)];
  };
  const restart = () => { setStep(0); setScore([0, 0, 0, 0]); window.location.hash = "#/quiz/start"; };

  if (resultKey) {
    const r = QUIZ_RESULT[resultKey];
    const track = curriculum && curriculum.tracks ? curriculum.tracks.find((t) => t.key === resultKey) : null;
    const courses = track ? track.courses.flat().map((c) => c.name).slice(0, 8) : [];
    // 系網首頁的 iframe 不會轉交 #/quiz/...，分享改走 share/<派>.html：有專屬預覽圖，點開再轉到結果頁
    // 分享連結帶各派的預覽圖（share/<派>.html 的 og:image）；結果頁本身改放得獎作品，不放插圖
    const QUIZ_SHARE_PREVIEW = true; // 使用者 2026-10-08 同意公開
    const shareUrl = siteLanguage !== "zh" ? "https://treefar.link/agd-comic-site/?lang=" + siteLanguage + "#/quiz/" + resultKey : "https://treefar.link/agd-comic-site/share/" + resultKey + ".html";
    const share = async () => {
      const text = siteText(`我是動遊系的「${r.name}」！你是哪一派？`);
      try {
        if (navigator.share) { await navigator.share({ title: siteText("你是動畫派還是遊戲派？"), text, url: shareUrl }); return; }
        await navigator.clipboard.writeText(text + " " + shareUrl);
        setCopied(true); setTimeout(() => setCopied(false), 2000);
      } catch (e) { /* 使用者取消分享 */ }
    };
    return (
      <section className="chapter">
        <div className="container">
          <BackBar />
          <DetailHeader tag="測" title="測驗結果" sub="你是動畫派還是遊戲派？" />
          <div className="comic-page">
            <div className="comic-tier tier-1">
              <Panel style={{ padding: 28, background: r.color, color: "#fff", textAlign: "center", position: "relative" }}>
                <div className="bg-speedlines" style={{ position: "absolute", inset: 0, opacity: 0.18 }} />
                <div style={{ position: "relative" }}>
                  <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 18, letterSpacing: "0.12em" }}>YOU ARE · {r.en}</div>
                  {/* 不用 h-display：手機版 .panel .h-display 會被壓到 28px，結果名稱要夠大才有分享感 */}
                  <div className="h-jojo" style={{ fontSize: "clamp(48px, 9vw, 96px)", lineHeight: 1, marginTop: 8 }}>{r.name}</div>
                  <div style={{ fontSize: 18, fontWeight: 900, marginTop: 12 }}>{r.line}</div>
                </div>
              </Panel>
            </div>
            {/* 結果頁不放插圖，改放這一派的學長姐得獎作品（使用者 2026-10-08） */}
            {QUIZ_SHARE_PREVIEW && <div className="comic-tier tier-1">
              <QuizWorks k={resultKey} name={r.name} color={r.color} />
            </div>}
            <div className="comic-tier tier-1-1">
              <Panel style={{ padding: 22 }}>
                <div className="h-display" style={{ fontSize: 22 }}>{track ? track.name : "推薦課程"}</div>
                {track && <div style={{ fontSize: 13, marginTop: 6, opacity: 0.8 }}>{track.desc}</div>}
                <ul style={{ margin: "12px 0 0", paddingLeft: 20, lineHeight: 1.9, fontWeight: 700 }}>
                  {courses.map((c) => <li key={c}>{c}</li>)}
                </ul>
                <a href="#/curriculum/map" style={{ display: "inline-block", marginTop: 12, fontWeight: 900, color: "var(--ink)" }}>看完整課程地圖 →</a>
              </Panel>
              <Panel variant="yellow" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
                <div className="h-display" style={{ fontSize: 22 }}>下一步</div>
                <a href={`#/labs/${r.lab.slug}`} style={{ fontWeight: 900, color: "var(--ink)" }}>去看你的主場：{r.lab.name} →</a>
                <a href="#join" style={{ fontWeight: 900, color: "var(--ink)" }}>看招生管道 →</a>
                <a href={LINE_URL} target="_blank" rel="noopener" style={{ fontWeight: 900, color: "var(--ink)" }}>LINE 聯絡系主任 →</a>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
                  <button onClick={share} style={{ fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: 15, padding: "8px 14px", background: "var(--accent-red)", color: "#fff", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", cursor: "pointer" }}>
                    {copied ? "已複製連結！" : "分享我的結果"}
                  </button>
                  <button onClick={restart} style={{ fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: 15, padding: "8px 14px", background: "var(--paper)", color: "var(--ink)", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", cursor: "pointer" }}>
                    再測一次
                  </button>
                </div>
              </Panel>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const cur = QUIZ_Q[step];
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="測" title="你是動畫派還是遊戲派？" sub={`8 題 · 約 1 分鐘 · 第 ${step + 1} / ${QUIZ_Q.length} 題`} />
        <div className="comic-page">
          <div className="comic-tier tier-1">
            <Panel style={{ padding: 26 }}>
              <div style={{ height: 10, border: "3px solid var(--ink)", background: "var(--paper)", marginBottom: 18 }}>
                <div style={{ height: "100%", width: `${(step / QUIZ_Q.length) * 100}%`, background: "var(--accent-red)", transition: "width 0.2s" }} />
              </div>
              <div className="h-display" style={{ fontSize: "clamp(22px, 3.4vw, 34px)", lineHeight: 1.3 }}>Q{step + 1}. {cur.q}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12, marginTop: 18 }}>
                {cur.a.map((text, k) => (
                  <button key={k} onClick={() => pick(k)} style={{
                    textAlign: "left", fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 800, fontSize: 16, lineHeight: 1.5,
                    padding: "14px 16px", background: ["#fff", "var(--accent-yellow)", "#fff", "var(--accent-yellow)"][k],
                    color: "var(--ink)", border: "3px solid var(--ink)", boxShadow: "4px 4px 0 var(--ink)", cursor: "pointer"
                  }}>
                    <b style={{ fontFamily: "'Bangers',sans-serif", marginRight: 8 }}>{"ABCD"[k]}</b>{text}
                  </button>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// 滑影片模式 #/reels/all、#/reels/<分類>：直式一則一則滑，點一下才載入播放器
// =========================================================
const ReelsDetail = ({ slug }) => {
  const videos = useDataset("videos");
  const [playing, setPlaying] = React.useState(null);
  if (!videos) return <Loading />;
  const cats = ["全部", ...Array.from(new Set(videos.map((v) => v.category).filter(Boolean)))];
  const cat = slug && slug !== "all" ? slug : "全部";
  const list = cat === "全部" ? videos : videos.filter((v) => v.category === cat);
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="影" title="滑影片模式" sub={`STUDENT REEL · ${list.length} CLIPS`} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {cats.map((c) => (
            <a key={c} href={"#/reels/" + (c === "全部" ? "all" : encodeURIComponent(c))} style={{
              padding: "4px 12px", fontWeight: 900, fontSize: 14, textDecoration: "none",
              border: "3px solid var(--ink)", color: c === cat ? "#fff" : "var(--ink)",
              background: c === cat ? "var(--ink)" : "var(--paper)", boxShadow: "2px 2px 0 var(--ink)"
            }}>{c}</a>
          ))}
        </div>
        <div style={{ maxWidth: 560, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>
          {list.map((v) => (
            <Panel key={v.id} style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--ink)" }}>
                {playing === v.id ? (
                  <iframe title={v.title} src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
                    allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
                ) : (
                  <button onClick={() => setPlaying(v.id)} aria-label={"播放 " + v.title}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, border: 0, cursor: "pointer", background: "none" }}>
                    <PH src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`} fallback={`https://img.youtube.com/vi/${v.id}/mqdefault.jpg`} alt={v.title} fit="cover" />
                    <span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%) rotate(-3deg)", background: "var(--accent-red)", color: "#fff", fontFamily: "'Bangers',sans-serif", fontSize: 22, padding: "6px 16px", border: "4px solid var(--paper)", boxShadow: "4px 4px 0 var(--ink)" }}>▶ PLAY</span>
                  </button>
                )}
              </div>
              <div style={{ padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <div>
                  <div className="h-display" style={{ fontSize: 20 }}>{v.title}</div>
                  {v.category && <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.7 }}>{v.category}</div>}
                </div>
                <a href={"#/videos/" + v.id} style={{ fontWeight: 900, fontSize: 13, color: "var(--ink)", whiteSpace: "nowrap" }}>詳細 →</a>
              </div>
            </Panel>
          ))}
        </div>
      </div>
    </section>
  );
};

// =========================================================
// 招生管道導引、作品集牆、家長懶人包（2026-10-08 起公開；原本藏在 ?preview=new）
// =========================================================
const isPreviewNew = () => true; // 使用者 2026-10-08 同意公開：招生管道導引、作品集牆、家長懶人包
// 已公開：初值設 true，預渲染與瀏覽器 hydrate 一致都顯示
const usePreviewNew = () => {
  const [on, setOn] = React.useState(true);
  React.useEffect(() => { setOn(isPreviewNew()); }, []);
  return on;
};
// 「你是哪一派」測驗（2026-10-08 使用者同意公開；要再藏起來就把下面改回判斷 ?preview=quiz）
const isPreviewQuiz = () => true; // 使用者 2026-10-08 同意公開「你是哪一派」測驗
const usePreviewQuiz = () => {
  const [on, setOn] = React.useState(true);
  React.useEffect(() => { setOn(isPreviewQuiz()); }, []);
  return on;
};
// 首頁的測驗入口（chapters-2 用），未公開時整格不顯示
const QuizEntry = () => {
  const on = usePreviewQuiz();
  if (!on) return null;
  return (
    <div className="comic-tier tier-1 tier-mid">
      <Panel clickable variant="yellow" onClick={() => { window.location.hash = "#/quiz/start"; }}
        style={{ padding: 24, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.12em" }}>QUIZ · 8 題 · 1 分鐘</div>
          <div className="h-display" style={{ fontSize: "clamp(26px, 4vw, 40px)", lineHeight: 1.1, marginTop: 4 }}>你是動畫派，還是遊戲派？</div>
          <div style={{ fontSize: 14, fontWeight: 700, marginTop: 6 }}>測完告訴你最適合的學習軸線、課程和實驗室，結果可以分享給朋友。</div>
        </div>
        <span style={{ background: "var(--accent-red)", color: "#fff", fontWeight: 900, fontSize: 18, padding: "10px 18px", border: "3px solid var(--ink)", boxShadow: "4px 4px 0 var(--ink)" }}>開始測驗 →</span>
      </Panel>
    </div>
  );
};

// 共用：漫畫風按鈕與小標
const PV_BTN = { display: "inline-block", fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: 15, padding: "8px 14px", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", textDecoration: "none", cursor: "pointer", color: "var(--ink)", background: "var(--paper)" };
const PvLabel = ({ children, color }) => (
  <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 14, letterSpacing: "0.1em", marginBottom: 8, color: color || "inherit" }}>{children}</div>
);

// ---------- 1. 招生管道導引 #/guide/start ----------
const GUIDE_Q = [
  { key: "school", q: "你現在就讀（或畢業於）哪一種學校？", a: [["hs", "普通型高中"], ["voc", "高職或綜合高中"], ["work", "優先找進修部，想邊工作邊讀"]] },
  { key: "award", q: "有沒有技藝技能競賽得獎或證照？", a: [["award", "有簡章認可的技藝技能競賽獲獎"], ["cert", "持有勞動部乙級以上技術士證（職種仍須符合簡章）"], ["none", "沒有，或只有其他證照／尚未確認資格"]] },
  { key: "route", q: "你想靠哪一種成績或資料上大學？", a: [["gsat", "學測成績"], ["tcte", "統測成績"], ["school", "在校成績（由學校推薦）"], ["portfolio", "作品集與書面審查"]] },
];

// 判定：回傳 1–2 個 data/admission.json 的 slug（第一個是最推薦）
// 依據 admission.json 各管道「適用對象」：普通型高中（非統測）＝日間部單獨招生（116 無申請入學名額，使用者 2026-11-19 決定）；甄選入學＝高職／綜高採統測；
// 科技繁星＝應屆高職／綜高、學校推薦；技優甄審＝須符合當年度簡章的競賽或證照資格；登記分發＝參加統測的考生；進修部＝在職、二度就讀
const guidePick = (school, award, route) => {
  if (school === "work") return ["evening"];
  if (school === "hs") {
    const base = route === "tcte" ? "joint" : "day-independent";
    return award === "award" || award === "cert" ? ["tech-elite", base] : [base];
  }
  const byRoute = { tcte: ["selection", "joint"], portfolio: ["selection"], school: ["tech-star", "selection"], gsat: ["selection", "joint"] };
  const base = byRoute[route] || ["selection", "joint"];
  if (award === "award" || award === "cert") return ["tech-elite", base[0]];
  return base;
};

// 從管道時程找出「晚於 now」的最近一個日期；全部都已過去就回傳 null（不推估明年日期）
const guideNextDate = (timeline, now) => {
  let best = null;
  for (const t of timeline || []) {
    const m = String(t.date).match(/(\d{4})\/(\d{2})\/(\d{2})/);
    if (!m) continue;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (d > now && (!best || d < best.date)) best = { date: d, label: t.label, raw: t.date };
  }
  return best;
};

const GuideDetail = () => {
  const data = useDataset("admission");
  const [ans, setAns] = React.useState({});
  const [step, setStep] = React.useState(0);
  if (!data) return <Loading />;
  const done = step >= GUIDE_Q.length;
  const pick = (key, val) => {
    setAns({ ...ans, [key]: val });
    // 明確優先找進修部者直接看結果；這是偏好，非依畢業身分排除日間部。
    setStep(key === "school" && val === "work" ? GUIDE_Q.length : step + 1);
  };
  const restart = () => { setAns({}); setStep(0); };

  if (!done) {
    const cur = GUIDE_Q[step];
    return (
      <section className="chapter">
        <div className="container">
          <BackBar />
          <DetailHeader tag="導" title="我適合哪個入學管道？" sub={`3 題 · 第 ${step + 1} / ${GUIDE_Q.length} 題`} />
          <div className="comic-page">
            <div className="comic-tier tier-1">
              <Panel style={{ padding: 26 }}>
                <div style={{ height: 10, border: "3px solid var(--ink)", background: "var(--paper)", marginBottom: 18 }}>
                  <div style={{ height: "100%", width: `${(step / GUIDE_Q.length) * 100}%`, background: "var(--accent-blue)", transition: "width 0.2s" }} />
                </div>
                <div className="h-display" style={{ fontSize: "clamp(22px, 3.4vw, 34px)", lineHeight: 1.3 }}>Q{step + 1}. {cur.q}</div>
                <div className="pv-grid" style={{ marginTop: 18 }}>
                  {cur.a.map(([val, text], k) => (
                    <button key={val} onClick={() => pick(cur.key, val)} style={{
                      textAlign: "left", fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 800, fontSize: 16, lineHeight: 1.5,
                      padding: "14px 16px", background: k % 2 ? "var(--accent-yellow)" : "#fff",
                      color: "var(--ink)", border: "3px solid var(--ink)", boxShadow: "4px 4px 0 var(--ink)", cursor: "pointer"
                    }}>
                      <b style={{ fontFamily: "'Bangers',sans-serif", marginRight: 8 }}>{"ABCD"[k]}</b>{text}
                    </button>
                  ))}
                </div>
              </Panel>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const slugs = guidePick(ans.school, ans.award, ans.route);
  // hidden: true 的管道（116 學年度申請入學）不出現在任何推薦結果
  const picks = slugs.map((s) => data.find((x) => x.slug === s)).filter((a) => a && !a.hidden);
  const now = new Date();
  const scholarship = data.find((x) => x.slug === "scholarship");
  // 補充說明：只轉述 admission.json 既有文字的意思，不另外推估
  const notes = [];
  if (ans.school === "hs" && ans.route === "school") notes.push("科技繁星由就讀學校推薦，推薦資格依 116 學年度簡章公告；普通型高中可先看日間部單獨招生。");
  if (ans.school === "hs" && ans.award === "award") notes.push("技優甄審可採認的競賽、證照與報名身分，依 116 學年度簡章公告，不可只憑身分判定可否報名。");
  if (ans.school === "voc" && ans.route === "gsat") notes.push("高職／綜合高中的主力是統測相關管道（甄選入學、登記分發）。");
  if (slugs.includes("tech-star")) notes.push("科技繁星與其他管道的重複報名限制，依 116 學年度簡章公告。");
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="導" title="你的推薦管道" sub="我適合哪個入學管道？" />
        <div className="comic-page">
          <div className="comic-tier tier-1">
            <Panel variant="yellow" style={{ padding: 16 }}>
              <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.6 }}>
                日期照 116 學年度招生簡章整理，正式規定以簡章為準。單獨招生和進修部的簡章還沒公告。
              </div>
            </Panel>
          </div>
          {picks.map((a, i) => {
            const next = guideNextDate(a.timeline, now);
            return (
              <div className="comic-tier tier-1" key={a.slug}>
                <Panel variant={i === 0 ? "red" : ""} className={i === 0 ? "" : "bg-halftone-light"} style={{ padding: 24, position: "relative", color: i === 0 ? "#fff" : "var(--ink)" }}>
                  <PvLabel color={i === 0 ? "var(--accent-yellow)" : "var(--accent-blue)"}>{i === 0 ? "BEST MATCH · 最推薦" : "ALSO TRY · 也可以搭配"}</PvLabel>
                  <div className="h-display" style={{ fontSize: "clamp(26px, 4vw, 40px)", lineHeight: 1.1 }}>{a.title}</div>
                  <div style={{ fontSize: 14, fontWeight: 800, marginTop: 8, lineHeight: 1.6 }}>{a.year} · 名額 {a.quota}</div>
                  {a.schedule_short && <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4, lineHeight: 1.6 }}>時程：{a.schedule_short}</div>}
                  {next && <div style={{ fontSize: 14, fontWeight: 900, marginTop: 6 }}>下一個時程：{next.label}（{next.raw}），還有 {Math.ceil((next.date - now) / 86400000)} 天</div>}
                  {a.summary && <div style={{ fontSize: 15, fontWeight: 700, marginTop: 10, lineHeight: 1.7 }}>{a.summary}</div>}
                  {a.key_notes && (
                    <ul style={{ margin: "10px 0 0", paddingLeft: 20, lineHeight: 1.8, fontSize: 14, fontWeight: 600 }}>
                      {a.key_notes.slice(0, 2).map((n) => <li key={n}>{n}</li>)}
                    </ul>
                  )}
                  <a href={`#/admission/${a.slug}`} style={{ ...PV_BTN, marginTop: 14, background: i === 0 ? "var(--accent-yellow)" : "var(--ink)", color: i === 0 ? "var(--ink)" : "var(--paper)" }}>看{a.title}完整說明 →</a>
                </Panel>
              </div>
            );
          })}
          {(notes.length > 0 || (slugs.includes("joint") && scholarship)) && (
            <div className="comic-tier tier-1">
              <Panel style={{ padding: 20 }}>
                <PvLabel>NOTE · 小提醒</PvLabel>
                <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8, fontSize: 14, fontWeight: 700 }}>
                  {notes.map((n) => <li key={n}>{n}</li>)}
                  {slugs.includes("joint") && scholarship && <li>統測成績達標、登記分發第一志願填動遊系，可同步爭取 <a href="#/admission/scholarship" style={{ color: "var(--ink)", fontWeight: 900 }}>{scholarship.title}（{scholarship.quota}）</a>。</li>}
                </ul>
              </Panel>
            </div>
          )}
          <div className="comic-tier tier-1">
            <Panel variant="inkbg" style={{ padding: 20, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ color: "var(--paper)", fontWeight: 900, fontSize: 18 }}>也做做看：你是哪一派？</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a href="#/quiz/start" style={{ ...PV_BTN, background: "var(--accent-yellow)" }}>去測驗 →</a>
                <button onClick={restart} style={PV_BTN}>重新選一次</button>
                <a href={LINE_URL} target="_blank" rel="noopener" style={{ ...PV_BTN, background: "#06C755", color: "var(--ink)" }}>LINE 聯絡系主任</a>
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </section>
  );
};

// ---------- 2. 作品集牆 #/works/all ----------
const WALL_CATS = ["全部", "動畫", "遊戲", "美術插畫", "其他"];
// 原始欄位值 → 牆上分類（works.json 的 kind、videos.json 的 category、news.json gallery 的 category）；對不到的一律歸「其他」
const WALL_KIND_MAP = {
  "2D 動畫": ["動畫"], "原創動畫": ["動畫"], "廣告動畫": ["動畫"], "動畫": ["動畫"],
  "動畫 + 遊戲": ["動畫", "遊戲"], "遊戲": ["遊戲"], "插畫": ["美術插畫"],
  "Animation Short Film · 動畫短片": ["動畫"], "Animation · 動畫組": ["動畫"], "Game Design · 遊戲組": ["遊戲"],
};
// 不是學生作品的條目不上牆（works.json 的教師學術榮譽）
const WALL_EXCLUDE_KINDS = ["學術榮譽"];
const wallCats = (raw) => WALL_KIND_MAP[raw] || ["其他"];
const wallKey = (title) => { const m = String(title).match(/《([^》]+)》/); return (m ? m[1] : String(title)).replace(/\s+/g, "").toLowerCase(); };
const ytIdOf = (url) => { const m = String(url || "").match(/[?&]v=([\w-]{11})/); return m ? m[1] : null; };

// 彙整三個資料來源；同名作品合併（保留先出現的詳細頁連結，補上 YouTube 與分類）
const buildWall = (works, videos, news) => {
  const items = [];
  const byKey = {};
  const add = (it) => {
    const k = wallKey(it.title);
    const old = byKey[k];
    if (old) {
      if (!old.yt && it.yt) old.yt = it.yt;
      if (!old.img && it.img) old.img = it.img;
      it.cats.forEach((c) => { if (!old.cats.includes(c)) old.cats.push(c); });
      return;
    }
    byKey[k] = it;
    items.push(it);
  };
  (works || []).forEach((w) => {
    if (WALL_EXCLUDE_KINDS.includes(w.kind)) return;
    add({ key: "w-" + w.id, title: w.title, img: w.image || null, cats: [...wallCats(w.kind)], raw: w.kind, sub: [w.year, w.award].filter(Boolean).join(" · "), link: "#/works/" + w.id, yt: null });
  });
  (news || []).forEach((n) => (n.gallery || []).forEach((g, i) => {
    const yt = ytIdOf(((g.socials || []).find((s) => s.type === "yt") || {}).url);
    add({ key: "n-" + n.slug + "-" + i, title: g.title, img: g.image || null, cats: [...wallCats(g.category)], raw: g.category, sub: g.mentor ? `指導老師：${g.mentor}` : "", link: "#/news/" + n.slug + "/work-" + String(i + 1).padStart(2, "0"), yt });
  }));
  (videos || []).forEach((v) => {
    add({ key: "v-" + v.id, title: v.title, img: `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`, cats: [...wallCats(v.category)], raw: v.category, sub: v.category || "", link: "#/videos/" + v.id, yt: v.id });
  });
  return items;
};

// ---------- 測驗結果頁：這一派的學長姐得獎作品（取代原本的插圖） ----------
// 得獎作品優先（works.json 與新聞得獎專輯），影片庫作品排後面；動畫、遊戲派最多 20 件（使用者 2026-10-08），其他派 6 件
const QUIZ_WALL = {
  anim: { title: "動畫派學長姐的得獎作品", cats: ["動畫"], max: 20 },
  game: { title: "遊戲派學長姐的得獎作品", cats: ["遊戲"], max: 20 },
  // 資料裡的插畫只有 1 件，後面接動畫得獎作品
  art: { title: "美術派看這裡：插畫首獎與動畫得獎作品", cats: ["美術插畫", "動畫"] },
  cross: { title: "跨域派：動畫、遊戲都拿過獎", cats: ["動畫", "遊戲"], mix: true },
};
const QUIZ_WALL_MAX = 6;
const quizWallPick = (all, k) => {
  const spec = QUIZ_WALL[k];
  if (!spec) return [];
  const max = spec.max || QUIZ_WALL_MAX;
  const rank = (it) => (it.key.startsWith("w-") ? 0 : it.key.startsWith("n-") ? 1 : 2);
  const ranked = all.map((it, i) => ({ it, i })).sort((a, b) => rank(a.it) - rank(b.it) || a.i - b.i).map((x) => x.it);
  if (spec.mix) {
    // 先放同時跨動畫與遊戲的，再動畫、遊戲輪流放
    const both = ranked.filter((it) => spec.cats.every((c) => it.cats.includes(c)));
    const pools = spec.cats.map((c) => ranked.filter((it) => it.cats.includes(c) && !both.includes(it)));
    const out = [...both];
    for (let i = 0; out.length < max && pools.some((p) => p.length > i); i++) pools.forEach((p) => { if (p[i] && out.length < max) out.push(p[i]); });
    return out.slice(0, max);
  }
  // 依 cats 的順序：前面的分類全部放完才放後面的
  const out = [];
  spec.cats.forEach((c) => ranked.forEach((it) => { if (it.cats.includes(c) && !out.includes(it)) out.push(it); }));
  return out.slice(0, max);
};

const QuizWorks = ({ k, name, color }) => {
  const works = useDataset("works");
  const videos = useDataset("videos");
  const news = useDataset("news");
  if (!works || !videos || !news) return <Panel style={{ padding: 22 }}><Loading /></Panel>;
  const list = quizWallPick(buildWall(works, videos, news), k);
  const spec = QUIZ_WALL[k];
  return (
    <Panel style={{ padding: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <div>
          <div style={{ fontFamily: "'Bangers',sans-serif", fontSize: 13, letterSpacing: "0.12em", color }}>{name} · SENPAI WORKS</div>
          <div className="h-display" style={{ fontSize: 22, marginTop: 2 }}>{spec.title}</div>
        </div>
        <a href="#/works/all" style={{ fontWeight: 900, color: "var(--ink)" }}>看全部作品 →</a>
      </div>
      <div className="pv-grid pv-grid--cards">
        {list.map((it) => (
          <a key={it.key} href={it.link} aria-label={"看 " + it.title} style={{ display: "block", textDecoration: "none", color: "var(--ink)", border: "3px solid var(--ink)", background: "var(--paper)", boxShadow: "3px 3px 0 var(--ink)" }}>
            <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--ink)", borderBottom: "3px solid var(--ink)", overflow: "hidden" }}>
              {it.img && <img src={it.img} alt={it.title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
              {it.yt && <span style={{ position: "absolute", right: 6, bottom: 6, background: "var(--accent-red)", color: "#fff", fontFamily: "'Bangers',sans-serif", fontSize: 12, padding: "1px 8px", border: "2px solid var(--paper)" }}>▶ 影片</span>}
            </div>
            <div style={{ padding: "8px 10px 10px" }}>
              <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.35 }}>{it.title}</div>
              {it.sub && <div style={{ fontSize: 12, marginTop: 4, opacity: 0.8 }}>{it.sub}</div>}
            </div>
          </a>
        ))}
      </div>
    </Panel>
  );
};

const WorksWall = () => {
  const works = useDataset("works");
  const videos = useDataset("videos");
  const news = useDataset("news");
  const [cat, setCat] = React.useState("全部");
  const [playing, setPlaying] = React.useState(null);
  if (!works || !videos || !news) return <Loading />;
  const all = buildWall(works, videos, news);
  const list = cat === "全部" ? all : all.filter((it) => it.cats.includes(cat));
  const tagColor = { "動畫": "var(--accent-red)", "遊戲": "var(--accent-blue)", "美術插畫": "#be185d", "其他": "var(--ink)" };
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="作" title="作品集牆" sub={`PORTFOLIO WALL · ${list.length} WORKS`} />
        <a href="#/news/2026-12-05-hiding-the-moon-steam" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", padding: "12px 16px", marginBottom: 16, background: "var(--ink)", color: "var(--paper)", border: "3px solid var(--ink)", boxShadow: "4px 4px 0 var(--accent-red)", textDecoration: "none" }}>
          <span style={{ flex: "1 1 240px", minWidth: 0 }}>
            <span style={{ display: "block", fontWeight: 900, fontSize: 17, color: "var(--accent-yellow)" }}>這款現在就玩得到</span>
            <span style={{ display: "block", fontWeight: 700, fontSize: 14, lineHeight: 1.6 }}>系友團隊把畢業製作《天狗：偃月之日》做成商品，已經在 Steam（電腦遊戲商店）上架。</span>
          </span>
          <span style={{ fontWeight: 900, fontSize: 15 }}>看他們的故事 →</span>
        </a>
        <div role="tablist" aria-label="作品分類" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {WALL_CATS.map((c) => {
            const n = c === "全部" ? all.length : all.filter((it) => it.cats.includes(c)).length;
            return (
              <button key={c} role="tab" aria-selected={c === cat} onClick={() => { setCat(c); setPlaying(null); }} style={{
                ...PV_BTN, fontSize: 14, padding: "4px 12px", boxShadow: "2px 2px 0 var(--ink)",
                color: c === cat ? "#fff" : "var(--ink)", background: c === cat ? "var(--ink)" : "var(--paper)"
              }}>{c}（{n}）</button>
            );
          })}
        </div>
        <div className="pv-grid pv-grid--cards">
          {list.map((it) => (
            <Panel key={it.key} style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--ink)", borderBottom: "3px solid var(--ink)" }}>
                {playing === it.key ? (
                  <iframe title={it.title} src={`https://www.youtube-nocookie.com/embed/${it.yt}?autoplay=1&rel=0`}
                    allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
                ) : it.yt ? (
                  <button onClick={() => setPlaying(it.key)} aria-label={"播放 " + it.title}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, border: 0, cursor: "pointer", background: "none" }}>
                    {it.img && <img src={it.img} alt={it.title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
                    <span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%) rotate(-3deg)", background: "var(--accent-red)", color: "#fff", fontFamily: "'Bangers',sans-serif", fontSize: 20, padding: "4px 14px", border: "4px solid var(--paper)", boxShadow: "4px 4px 0 var(--ink)" }}>▶ PLAY</span>
                  </button>
                ) : (
                  <a href={it.link} aria-label={"看 " + it.title + " 詳細介紹"} style={{ position: "absolute", inset: 0, display: "block" }}>
                    {it.img && <img src={it.img} alt={it.title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
                  </a>
                )}
              </div>
              <div style={{ padding: "10px 12px 12px", flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {it.cats.map((c) => <span key={c} style={{ fontSize: 11, fontWeight: 900, color: "#fff", background: tagColor[c], padding: "1px 8px", border: "2px solid var(--ink)" }}>{c}</span>)}
                </div>
                <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.4 }}>{it.title}</div>
                {it.sub && <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.75, lineHeight: 1.5 }}>{it.sub}</div>}
                <a href={it.link} style={{ marginTop: "auto", alignSelf: "flex-end", fontWeight: 900, fontSize: 13, color: "var(--ink)" }}>詳細 →</a>
              </div>
            </Panel>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14, flexWrap: "wrap", gap: 10 }}>
          <a href="#works" style={{ color: "var(--ink)", textDecoration: "none" }}>← 回榮譽戰績</a>
          <a href="#/reels/all" style={{ color: "var(--ink)", textDecoration: "none" }}>滑影片模式 →</a>
        </div>
      </div>
    </section>
  );
};

// 首頁作品區的入口（預覽模式才顯示；hydrate 安全）
const PreviewWorksLink = () => {
  const on = usePreviewNew();
  if (!on) return null;
  return (
    <div style={{ textAlign: "right", marginTop: 14 }}>
      <a href="#/works/all" style={{ ...PV_BTN, background: "var(--accent-yellow)" }}>看全部作品 →</a>
    </div>
  );
};

// ---------- 3. 家長懶人包 #/parents/guide ----------
const PvSection = ({ num, title, children, variant, className }) => (
  <div className="comic-tier tier-1" id={"parents-" + num}>
    <Panel variant={variant || ""} className={className || ""} style={{ padding: 24 }}>
      <PvLabel color={variant === "inkbg" ? "var(--accent-yellow)" : variant === "yellow" ? "#a81c2b" : "var(--accent-red)"}>PART {num}</PvLabel>
      <div className="h-display" style={{ fontSize: "clamp(24px, 3.2vw, 34px)", lineHeight: 1.2, marginBottom: 12, color: variant === "inkbg" ? "var(--paper)" : undefined }}>{title}</div>
      {children}
    </Panel>
  </div>
);
const PvStats = ({ items, dark }) => (
  <div style={{ display: "flex", gap: 18, flexWrap: "wrap", margin: "6px 0 12px" }}>
    {items.map((h) => (
      <div key={h.year} style={{ borderLeft: `4px solid ${dark ? "var(--accent-yellow)" : "var(--accent-red)"}`, paddingLeft: 10 }}>
        <div style={{ fontFamily: "'Bowlby One',sans-serif", fontSize: 30, lineHeight: 1 }}>{h.count}</div>
        <div style={{ fontSize: 14, fontWeight: 800, marginTop: 4 }}>{h.year}</div>
      </div>
    ))}
  </div>
);
const PV_LINK = { fontWeight: 900, color: "inherit" };

const ParentsGuide = () => {
  const stats = useDataset("stats");
  const admission = useDataset("admission");
  const labs = useDataset("labs");
  if (!stats || !admission || !labs) return <Loading />;
  const st = (slug) => stats.find((x) => x.slug === slug) || null;
  // 本頁所有數字都由資料檔即時帶出，不在程式裡寫死：
  const emp = st("employment");        // data/stats.json slug=employment：平均就業比 94%、5 年總畢業生 300+、109-112 學年度各年就業比
  const cert = st("certifications");   // data/stats.json slug=certifications：109-113 學年度共 811 張證照（subtitle）
  const partners = st("partners");     // data/stats.json slug=partners：5 年 8 家戰略 MOU + 42 件產學計畫（subtitle）
  const intl = st("international");    // data/stats.json slug=international：合作公司 8、合作國家 3、近 4 年赴日 22 人，與各年赴日人數
  const japanList = intl ? ((intl.groups.find((g) => g.year.includes("赴日")) || {}).items || []) : [];
  const sch = admission.find((x) => x.slug === "scholarship"); // data/admission.json slug=scholarship：10 萬 ~ 43 萬、設計群 420／商管群 400 分門檻
  const visit = admission.find((x) => x.slug === "visit");     // data/admission.json slug=visit：總機 07-6158000、系助理分機 6102、地址
  const c = visit && visit.contact;
  const mapUrl = c ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.address) : null;
  return (
    <section className="chapter print-plain">
      <div className="container">
        <BackBar />
        <DetailHeader tag="家" title="家長懶人包" sub="孩子想讀動畫與遊戲設計？先看這頁" />
        <div className="comic-page">
          <div className="comic-tier tier-1">
            <Panel variant="yellow" style={{ padding: 18 }}>
              <div style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.8 }}>
                家長最常問的六件事：畢業後做什麼、能不能出國實習、有沒有獎學金、學費和住宿多少錢、設備夠不夠、怎麼聯絡系上。
              </div>
              <div className="parents-jump" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                {[["01", "就業"], ["02", "去日本實習"], ["03", "獎學金"], ["04", "學費與住宿"], ["05", "設備"], ["06", "交通與聯絡"]].map(([n, label]) => (
                  <button key={n} type="button" onClick={() => { const el = document.getElementById("parents-" + n); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - siteHeaderOffset(), behavior: "instant" }); }} style={{ ...PV_BTN, minHeight: 44 }}>{label}</button>
                ))}
              </div>
            </Panel>
          </div>

          <PvSection num="01" title="就業與出路" className="bg-halftone-light">
            {emp && <>
              <PvStats items={emp.highlights} />
              <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.8 }}>{emp.summary}</div>
              <ul style={{ margin: "10px 0 0", paddingLeft: 20, lineHeight: 1.8, fontSize: 16, fontWeight: 600 }}>
                {emp.groups.map((g) => <li key={g.year}>{g.year}：{g.items.join("、")}</li>)}
              </ul>
              {emp.note && <div style={{ fontSize: 14, opacity: 0.9, marginTop: 8, lineHeight: 1.7 }}>※ {emp.note}</div>}
            </>}
            {cert && <div style={{ fontSize: 16, fontWeight: 800, marginTop: 12, lineHeight: 1.7 }}>證照：{cert.subtitle}。<a href="#/stats/certifications" style={PV_LINK}>看證照成績單 →</a></div>}
            {partners && <div style={{ fontSize: 16, fontWeight: 800, marginTop: 6, lineHeight: 1.7 }}>業界合作：{partners.subtitle}。<a href="#/stats/partners" style={PV_LINK}>看合作夥伴 →</a></div>}
            <div style={{ marginTop: 12 }}><a href="#/stats/employment" style={{ ...PV_BTN, background: "var(--accent-yellow)" }}>看畢業生流向 →</a></div>
          </PvSection>

          <PvSection num="02" title="日本實習" variant="inkbg">
            {intl && <div style={{ color: "var(--paper)" }}>
              <PvStats items={intl.highlights} dark />
              <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.8 }}>{intl.summary}</div>
              {japanList.length > 0 && (
                <ul style={{ margin: "10px 0 0", paddingLeft: 20, lineHeight: 1.8, fontSize: 16, fontWeight: 600 }}>
                  {japanList.map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
                <a href="#/stats/international" style={{ ...PV_BTN, background: "var(--accent-yellow)" }}>看國際合作 →</a>
                <a href="#/news/2026-08-04-japan-internship-9th" style={PV_BTN}>看第九屆赴日實習報導 →</a>
              </div>
            </div>}
          </PvSection>

          <PvSection num="03" title="獎學金">
            {sch && <>
              <div style={{ fontSize: 15, fontWeight: 900, color: "var(--accent-red)" }}>{sch.title} · {sch.year} · {sch.quota}</div>
              <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.8, marginTop: 6 }}>{sch.summary}</div>
              <div style={{ fontSize: 16, lineHeight: 1.85, marginTop: 8, whiteSpace: "pre-line" }}>{sch.content}</div>
              <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.8, marginTop: 8 }}>📌 這項獎學金看聯合登記分發的第一志願。116 學年度本系登記分發一般名額是 3 名（設計、資電、商管各 1 名）</div>
              <div style={{ fontSize: 14, opacity: 0.9, marginTop: 8 }}>※ 門檻與金額依 116 學年度公告為準。</div>
              <div style={{ marginTop: 12 }}><a href="#/admission/scholarship" style={{ ...PV_BTN, background: "var(--accent-yellow)" }}>看獎學金完整說明 →</a></div>
            </>}
          </PvSection>

          <PvSection num="04" title="學雜費與住宿">
            <dl style={{ margin: 0 }} data-fee-table="true">
              {[
                ["每學期學雜費", "53,390 元"],
                ["大一電腦網路費（每學期）", "1,000 元"],
                ["學生保險費（每學期）", "846 元"],
                ["大一每學期合計（不含住宿）", "55,236 元"],
                ["學校宿舍（每學期）", "10,000 到 16,000 元"],
                ["住宿保證金（每學年）", "3,500 元"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 16px", padding: "8px 0", borderBottom: "2px dashed var(--ink)", fontSize: 16, lineHeight: 1.5 }}>
                  <dt style={{ fontWeight: 700 }}>{k}</dt><dd style={{ margin: 0, fontWeight: 900 }}>{v}</dd>
                </div>
              ))}
            </dl>
            <div style={{ fontSize: 16, lineHeight: 1.8, marginTop: 10 }}>以上是 115 學年度日間部的收費，住宿費不含寒暑假、冷氣費和網路費。116 學年度以學校公告為準。</div>
            <div style={{ fontSize: 16, lineHeight: 1.8, marginTop: 10, padding: "10px 14px", background: "var(--accent-yellow)", border: "3px solid var(--ink)" }}>
              <strong>政府還有補助：</strong><span>本國學生就讀日間部四技，修業年限內每學期都有政府減免 17,500 元（一年 35,000 元）。這項減免和其他學雜費減免只能選一種，實際金額以學校繳費單為準。</span>
              {" "}<a href="https://edu.law.moe.gov.tw/LawContent.aspx?id=GL002272" target="_blank" rel="noopener" style={PV_LINK}>看教育部規定 →</a>
            </div>
            <div style={{ fontSize: 16, lineHeight: 1.8, marginTop: 10 }}>新生有保障床位，每年 8 月在新生入學網申請。宿舍一次住一學年，寒暑假不包括在內。中途退宿時，退費和保證金依學校規定辦理，申請前請先看清楚。</div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
              <a href="https://www.acc.stu.edu.tw/%E5%AD%B8%E8%B2%BB%E8%A8%88%E7%AE%97/%E5%AD%B8%E9%9B%9C%E8%B2%BB%E5%B0%88%E5%8D%80/" target="_blank" rel="noopener" style={{ ...PV_BTN, background: "var(--accent-yellow)" }}>看學校收費標準 →</a>
              <a href="https://life.sao.stu.edu.tw/%E5%B0%B1%E5%AD%B8%E8%B2%B8%E6%AC%BE/%E5%B0%B1%E5%AD%B8%E8%B2%B8%E6%AC%BE%E7%94%B3%E8%AB%8B%E5%85%AC%E5%91%8A/" target="_blank" rel="noopener" style={PV_BTN}>就學貸款 →</a>
              <a href="https://life.sao.stu.edu.tw/%E6%95%99%E8%82%B2%E9%83%A8%E5%AD%B8%E9%9B%9C%E8%B2%BB%E6%B8%9B%E5%85%8D/" target="_blank" rel="noopener" style={PV_BTN}>學雜費減免 →</a>
            </div>
          </PvSection>

          <PvSection num="05" title={`實驗室與設備 · ${labs.length} 間`} className="bg-halftone-light">
            <div className="pv-grid">
              {labs.map((l) => (
                <a key={l.slug} href={`#/labs/${l.slug}`} style={{ display: "block", padding: "10px 12px", border: "3px solid var(--ink)", background: "#fff", color: "var(--ink)", textDecoration: "none", boxShadow: "3px 3px 0 var(--ink)" }}>
                  <div style={{ fontWeight: 900, fontSize: 16 }}>{l.name}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, opacity: 0.9, marginTop: 4, lineHeight: 1.5 }}>{l.shortDesc}</div>
                </a>
              ))}
            </div>
          </PvSection>

          <PvSection num="06" title="交通與聯絡" variant="yellow">
            {c && <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.9 }}>
              <div>地址：{c.address}</div>
              <div>系辦電話：<a href={"tel:" + c.phone.replace(/-/g, "")} style={PV_LINK}>{c.phone}</a> 轉分機 {c.assistant.ext}（{c.assistant.name}，{c.assistant.title}）</div>
              <div>Email：<a href={"mailto:" + c.assistant.email} style={PV_LINK}>{c.assistant.email}</a></div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
                <a href={mapUrl} target="_blank" rel="noopener" style={PV_BTN}>在 Google 地圖開啟 →</a>
                <a href="#/admission/visit" style={{ ...PV_BTN, background: "var(--accent-red)", color: "#fff" }}>預約一日參訪 →</a>
                <a href={LINE_URL} target="_blank" rel="noopener" style={{ ...PV_BTN, background: "#06C755", color: "var(--ink)" }}>LINE 聯絡系主任</a>
              </div>
            </div>}
          </PvSection>

          <div className="comic-tier tier-1">
            <Panel variant="inkbg" style={{ padding: 20, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ color: "var(--paper)", fontWeight: 900, fontSize: 17, lineHeight: 1.6 }}>想知道更多學校生活的事</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <a href="https://omh.sao.stu.edu.tw/%e7%94%b3%e8%ab%8b-%e6%9b%b4%e6%8f%9b-%e9%80%80%e5%ae%bf/" target="_blank" rel="noopener" style={{ ...PV_BTN, background: "var(--accent-yellow)" }}>宿舍申請 →</a>
                <a href="https://sites.google.com/stu.edu.tw/115-entrance-exam/%E4%BA%A4%E9%80%9A%E8%B3%87%E8%A8%8A-%E6%A8%B9%E5%BE%B7%E7%A7%91%E6%8A%80%E5%A4%A7%E5%AD%B8" target="_blank" rel="noopener" style={PV_BTN}>到校交通 →</a>
                <a href="#/students/guide" style={PV_BTN}>請假、諮商、急難協助 →</a>
              </div>
            </Panel>
          </div>
          <div className="comic-tier tier-1">
            <Panel style={{ padding: 18, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontWeight: 900, fontSize: 16 }}>想知道孩子適合哪個入學管道？</div>
              <a href="#/guide/start" style={{ ...PV_BTN, background: "var(--accent-yellow)" }}>3 題找出入學管道 →</a>
            </Panel>
          </div>
        </div>
      </div>
    </section>
  );
};

// =========================================================
// 浮動按鈕：右下角「LINE 聯絡系主任」全站都看得到；測驗鈕要預覽才出現
// =========================================================
const FloatingCTA = () => {
  const btn = { display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontFamily: "'Noto Sans TC',sans-serif", fontWeight: 900, fontSize: 14, padding: "8px 12px", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", lineHeight: 1.2 };
  const preview = usePreviewNew(); // ?preview=new 才多兩顆（掛載後才出現，首頁 hydrate 不會不一致）
  const quizOn = usePreviewQuiz();
  return (
    <div className="floating-cta" style={{ position: "fixed", right: 14, bottom: 14, zIndex: 60, display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
      {preview && <a href="#/guide/start" style={{ ...btn, background: "var(--accent-blue)", color: "#fff" }}>我適合哪個管道</a>}
      {preview && <a href="#/parents/guide" style={{ ...btn, background: "var(--paper)", color: "var(--ink)" }}>家長看這裡</a>}
      {quizOn && <a href="#/quiz/start" style={{ ...btn, background: "var(--accent-yellow)", color: "var(--ink)" }}>測驗：你是哪一派？</a>}
      <a href={LINE_URL} target="_blank" rel="noopener" style={{ ...btn, background: "#06C755", color: "var(--ink)" }}>LINE 聯絡系主任</a>
    </div>
  );
};

// =========================================================
// 校園花絮 #/campus/all（CAMPUS-LIFE-BEGIN）
// 資料全部來自 data/campus.json：之後新增活動只要在 events 加一筆、照片放進 images/campus/<slug>/，不必改程式。
// #/campus/<活動 slug> 會直接打開該活動的燈箱，可當分享連結。
// 文字一律以單獨的字串節點或 alt/aria-label 呈現，讓 siteText 能整句對到英日翻譯（不要用字串串接）。
// =========================================================
const CAMPUS_CAT_COLOR = { "student-activities": "var(--accent-red)", "student-association": "var(--accent-blue)" };
const CAMPUS_NAV_BTN = { position: "absolute", top: "50%", transform: "translateY(-50%)", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Bangers',sans-serif", fontSize: 26, lineHeight: 1, color: "var(--ink)", background: "var(--accent-yellow)", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--ink)", cursor: "pointer", padding: 0 };

// 燈箱：只載入目前這一張大圖，其餘用縮圖（loading="lazy"）；Esc 關閉、← → 切換，點背景也可關閉
const CampusLightbox = ({ event, index, setIndex, onClose }) => {
  const photos = event.photos || [];
  const n = photos.length;
  const photo = photos[index] || photos[0];
  const closeRef = React.useRef(null);
  const stripRef = React.useRef(null);
  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); setIndex((i) => (i - 1 + n) % n); }
      else if (e.key === "ArrowRight") { e.preventDefault(); setIndex((i) => (i + 1) % n); }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // 燈箱開著時背景不捲動
    if (closeRef.current) closeRef.current.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prevOverflow; };
  }, [n]);
  // 目前這張的縮圖捲到縮圖列中間（只捲縮圖列，不動整頁）
  React.useEffect(() => {
    const strip = stripRef.current;
    const btn = strip && strip.children[index];
    if (btn) strip.scrollLeft = btn.offsetLeft - (strip.clientWidth - btn.offsetWidth) / 2;
  }, [index]);
  if (!photo) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={event.title} data-campus-lightbox="true"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(15,13,10,0.9)", display: "flex", alignItems: "center", justifyContent: "center", padding: 10, boxSizing: "border-box" }}>
      <div style={{ width: "min(1100px, 100%)", maxHeight: "100%", display: "flex", flexDirection: "column", gap: 8, background: "var(--paper)", color: "var(--ink)", border: "4px solid var(--ink)", boxShadow: "6px 6px 0 var(--accent-red)", padding: 10, boxSizing: "border-box", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, minWidth: 0 }}>
          <div style={{ minWidth: 0 }}>
            <div className="h-display" style={{ fontSize: "clamp(17px, 2.4vw, 26px)", lineHeight: 1.25, overflowWrap: "anywhere" }}>{event.title}</div>
            <div style={{ fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14, marginTop: 2 }}>
              <span>{event.date}</span><span> · </span><span>{index + 1} / {n}</span>
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="關閉" style={{ ...PV_BTN, flexShrink: 0, fontSize: 18, padding: "4px 12px", background: "var(--accent-red)", color: "#fff" }}>✕</button>
        </div>
        <div style={{ position: "relative", background: "var(--ink)", border: "3px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0 }}>
          <img key={photo.src} src={photo.src} alt={photo.alt} style={{ display: "block", maxWidth: "100%", maxHeight: "calc(100vh - 250px)", minHeight: 160, objectFit: "contain" }} />
          {n > 1 && <button type="button" onClick={() => setIndex((i) => (i - 1 + n) % n)} aria-label="上一張" style={{ ...CAMPUS_NAV_BTN, left: 6 }}>‹</button>}
          {n > 1 && <button type="button" onClick={() => setIndex((i) => (i + 1) % n)} aria-label="下一張" style={{ ...CAMPUS_NAV_BTN, right: 6 }}>›</button>}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontWeight: 900, fontSize: 15 }}>{photo.alt}</div>
          <div className="campus-keys-hint" style={{ fontSize: 12, fontWeight: 700, opacity: 0.6 }}>Esc 關閉 · ← → 切換</div>
        </div>
        <div ref={stripRef} role="group" aria-label="照片縮圖" style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4, minWidth: 0 }}>
          {photos.map((p, i) => (
            <button key={p.src} type="button" onClick={() => setIndex(i)} aria-label={p.alt} aria-current={i === index ? "true" : undefined}
              style={{ flex: "0 0 auto", width: 76, height: 57, padding: 0, cursor: "pointer", background: "var(--ink)", border: i === index ? "3px solid var(--accent-red)" : "3px solid var(--ink)", opacity: i === index ? 1 : 0.7 }}>
              <img src={p.thumb} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const CampusDetail = ({ slug }) => {
  const data = useDataset("campus");
  const [cat, setCat] = React.useState("all");
  const [open, setOpen] = React.useState(null); // { slug, index }
  const trigger = React.useRef(null);
  const events = ((data && data.events) || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const cats = (data && data.categories) || [];
  // 網址帶活動 slug（#/campus/2026-09-30-welcome）→ 直接打開該活動
  React.useEffect(() => {
    if (slug && slug !== "all" && events.some((e) => e.slug === slug)) setOpen({ slug, index: 0 });
  }, [data, slug]);
  if (!data) return <Loading />;
  const list = cat === "all" ? events : events.filter((e) => e.category === cat);
  const current = open && events.find((e) => e.slug === open.slug);
  const openAlbum = (ev, index, el) => { trigger.current = el; setOpen({ slug: ev.slug, index }); };
  const close = () => { setOpen(null); const el = trigger.current; if (el) setTimeout(() => el.focus(), 0); };
  const catLabel = (s) => (cats.find((c) => c.slug === s) || {}).label;
  return (
    <section className="chapter">
      <div className="container">
        <BackBar />
        <DetailHeader tag="花" title="校園花絮" sub={`CAMPUS LIFE · ${list.length} ALBUMS`} />
        <div role="tablist" aria-label="相簿分類" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {[{ slug: "all", label: "全部" }, ...cats].map((c) => {
            const count = c.slug === "all" ? events.length : events.filter((e) => e.category === c.slug).length;
            const on = c.slug === cat;
            return (
              <button key={c.slug} type="button" role="tab" aria-selected={on} onClick={() => setCat(c.slug)} style={{
                ...PV_BTN, fontSize: 14, padding: "4px 12px", boxShadow: "2px 2px 0 var(--ink)",
                color: on ? "#fff" : "var(--ink)", background: on ? "var(--ink)" : "var(--paper)"
              }}><span>{c.label}</span><span> · {count}</span></button>
            );
          })}
        </div>
        <div className="pv-grid pv-grid--cards">
          {list.map((ev) => {
            const photos = ev.photos || [];
            const coverIndex = Math.max(0, photos.findIndex((p) => p.src === ev.cover));
            const cover = photos[coverIndex] || {};
            return (
              <Panel key={ev.slug} style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <button type="button" onClick={(e) => openAlbum(ev, coverIndex, e.currentTarget)} aria-label={ev.title}
                  style={{ position: "relative", display: "block", width: "100%", aspectRatio: "4/3", padding: 0, border: 0, borderBottom: "3px solid var(--ink)", background: "var(--ink)", cursor: "pointer", overflow: "hidden" }}>
                  {cover.thumb && <img src={cover.thumb} alt={cover.alt} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
                  <span style={{ position: "absolute", right: 6, bottom: 6, background: "var(--accent-yellow)", color: "var(--ink)", fontWeight: 900, fontSize: 12, padding: "1px 8px", border: "2px solid var(--ink)" }}>{photos.length} 張照片</span>
                </button>
                <div style={{ padding: "10px 12px 12px", flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, fontWeight: 900, color: "#fff", background: CAMPUS_CAT_COLOR[ev.category] || "var(--ink)", padding: "1px 8px", border: "2px solid var(--ink)" }}>{catLabel(ev.category)}</span>
                  </div>
                  <div style={{ fontWeight: 900, fontSize: 16, lineHeight: 1.4 }}>{ev.title}</div>
                  <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.75 }}>
                    <span style={{ fontFamily: "'Bangers',sans-serif", letterSpacing: "0.06em", fontSize: 13 }}>{ev.date}</span>
                    {ev.organizer && <><span> · </span><span>主辦</span><span> </span><span>{ev.organizer}</span></>}
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.6 }}>{ev.summary}</div>
                  <button type="button" onClick={(e) => openAlbum(ev, 0, e.currentTarget)} style={{ marginTop: "auto", alignSelf: "flex-end", background: "none", border: 0, padding: 0, cursor: "pointer", fontWeight: 900, fontSize: 13, color: "var(--ink)", textDecoration: "underline" }}>看全部照片 →</button>
                </div>
              </Panel>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "20px 4px 12px", borderTop: "3px dashed var(--ink)", fontFamily: "'Bangers',sans-serif", letterSpacing: "0.08em", fontSize: 14, flexWrap: "wrap", gap: 10 }}>
          <a href="#" className="back-link" style={{ color: "var(--ink)", textDecoration: "none" }}>回首頁 →</a>
        </div>
      </div>
      {current && <CampusLightbox event={current} index={open.index} setIndex={(f) => setOpen((o) => o && { ...o, index: typeof f === "function" ? f(o.index) : f })} onClose={close} />}
    </section>
  );
};
// CAMPUS-LIFE-END

// =========================================================
// Detail dispatcher
// =========================================================
// 詳細頁最下面接「下一話」，像漫畫一樣一頁接一頁看下去
const NEXT_EPISODES = {
  works: { to: "#/curriculum/map", title: "這些作品，四年怎麼練出來？", go: "看課程地圖" },
  course: { to: "#/works/all", title: "學完這些，學長姐做出了什麼？", go: "看作品集牆" },
  japan: { to: "#/stats/international", title: "學長姐去日本公司實習了！", go: "看日本實習" },
  quiz: { to: "#/quiz/start", title: "你是動畫派，還是遊戲派？", go: "做 8 題測驗" },
  guide: { to: "#/guide/start", title: "想加入？找出你的入學管道", go: "做 3 題找管道" },
  visit: { to: "#/admission/visit", title: "百聞不如一見，來系上走走", go: "預約參訪" },
};
const nextEpisode = (type, slug) => {
  const n = NEXT_EPISODES;
  if (type === "news") return /japan/.test(slug) ? n.quiz : n.course;
  if (type === "works" || type === "videos") return n.works;
  if (type === "curriculum") return n.course;
  if (type === "faculty") return n.course;
  if (type === "labs") return n.course;
  if (type === "stats") return slug === "international" ? n.quiz : n.japan;
  if (type === "campus") return n.visit;
  if (type === "guide" || type === "parents") return n.visit;
  if (type === "admission") return slug === "visit" ? n.guide : n.visit;
  return null; // 測驗、滑影片、在校指南有自己的結尾
};
const NextEpisode = ({ type, slug }) => {
  const n = nextEpisode(type, slug);
  if (!n) return null;
  return (
    <div className="container next-episode" style={{ paddingBottom: 32 }}>
      <a href={n.to} data-next-episode="true" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px 20px", padding: "18px 20px", background: "var(--accent-yellow)", color: "var(--ink)", border: "5px solid var(--ink)", boxShadow: "6px 6px 0 var(--ink)", textDecoration: "none" }}>
        <span style={{ flex: "1 1 260px", minWidth: 0 }}>
          <span style={{ display: "inline-block", background: "var(--ink)", color: "var(--accent-yellow)", fontWeight: 900, fontSize: 14, padding: "3px 10px" }}>下一話</span>
          <span className="h-display" style={{ display: "block", fontSize: "clamp(22px, 3.2vw, 32px)", lineHeight: 1.25, marginTop: 8 }}>{n.title}</span>
        </span>
        <span style={{ background: "var(--accent-red)", color: "#fff", fontWeight: 900, fontSize: 16, padding: "10px 16px", border: "3px solid var(--ink)" }}>{n.go}</span>
      </a>
    </div>
  );
};

const DetailView = ({ type, slug }) => {
  React.useEffect(() => { window.scrollTo(0, 0); }, [type, slug]);
  return <>{type === "students" && <PageTitle title="在校指南" />}<DetailPage type={type} slug={slug} /><NextEpisode type={type} slug={slug} /></>;
};
const DetailPage = ({ type, slug }) => {
  switch (type) {
    case "students": return <StudentGuideDetail />;
    case "news":     return <NewsDetail slug={slug} />;
    case "faculty":  return <FacultyDetail slug={slug} />;
    case "labs":     return <LabDetail slug={slug} />;
    case "works":    return slug === "all" && isPreviewNew() ? <WorksWall /> : <WorksDetail slug={slug} />;
    case "admission":return <AdmissionDetail slug={slug} />;
    case "videos":   return <VideoDetail slug={slug} />;
    case "stats":    return <StatsDetail slug={slug} />;
    case "en":       return <EnglishDetail slug={slug} />;
    case "curriculum": return <CurriculumDetail />;
    case "quiz":     return isPreviewQuiz() ? <QuizDetail slug={slug} /> : <NotFound type={type} slug={slug} />;
    case "reels":    return <ReelsDetail slug={slug} />;
    case "campus":   return <CampusDetail slug={slug} />;
    // 以下兩條只在 ?preview=new 開放，否則與原站一樣顯示 404
    case "guide":    return isPreviewNew() ? <GuideDetail /> : <NotFound type={type} slug={slug} />;
    case "parents":  return isPreviewNew() ? <ParentsGuide /> : <NotFound type={type} slug={slug} />;
    default:        return <NotFound type={type} slug={slug} />;
  }
};

Object.assign(window, { useHashRoute, localHref, DetailView, useDataset, FloatingCTA, LINE_URL, PreviewWorksLink, QuizEntry });
