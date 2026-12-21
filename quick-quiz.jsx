// 30 秒快閃測驗 #/quiz/quick：快問快答 → 接元素 → 消彈窗，結果接到原本的 #/quiz/<派>
// 圖片都在 images/quiz/quick/（生成紀錄見同資料夾 GENERATION.md），進到這一頁才載入，不影響首頁
const QUICK_IMG = "images/quiz/quick/";
const QUICK_BADGE = {
  ghost:    { name: "幽靈組員", line: "群組已讀不回，死線前 3 小時才會現身。" },
  hands:    { name: "手速怪物", line: "彈窗還沒站穩，就被你點掉了。" },
  instinct: { name: "第六感玩家", line: "題目還沒看完，手已經按下去了。" },
  steady:   { name: "穩定輸出", line: "不慌不忙，交件那天大家都想跟你同組。" },
};
const QUICK_STAGE = [
  { title: "快問快答", how: "4 題二選一，每題 4 秒，憑直覺選" },
  { title: "搶接元素", how: "左右拖曳籃子，接想要的，閃開炸彈" },
  { title: "消滅彈窗", how: "看到彈窗就點掉，越多越好" },
];
const QUICK_NAMES = ["動畫派", "遊戲派", "美術派", "跨域派"];

const quickLoad = () => { try { return JSON.parse(window.sessionStorage.getItem("agd-quick-result")); } catch (e) { return null; } };
const quickSave = (v) => { try { window.sessionStorage.setItem("agd-quick-result", JSON.stringify(v)); } catch (e) { /* 無痕模式存不了就不顯示徽章 */ } };

// 結果頁上方的附加徽章；直接點分享連結進來的人沒有快閃紀錄，就不顯示
const QuickBadge = ({ type }) => {
  const [r] = React.useState(quickLoad);
  if (!r || r.type !== type || !QUICK_BADGE[r.badge]) return null;
  const b = QUICK_BADGE[r.badge];
  return (
    <div className="comic-tier tier-1">
      <div className="qq-badge">
        <div className="qq-badge-pic">
          <img src={QUICK_IMG + (r.badge === "ghost" ? "ghost" : "burst") + ".png"} alt="" />
          {r.badge !== "ghost" && <img src={`${QUICK_IMG}${type}.png`} alt="" />}
        </div>
        <div className="qq-badge-text">
          <div className="qq-badge-tag">隱藏徽章</div>
          <div className="qq-badge-name">{b.name}</div>
          <div>{b.line}</div>
        </div>
        <a href="#/quiz/start">想測更準？玩 8 題完整版 →</a>
      </div>
    </div>
  );
};

const QuickQuiz = () => {
  const [, redraw] = React.useReducer((n) => n + 1, 0);
  const field = React.useRef(null);
  const box = React.useRef(null);
  // 量遊戲框上方實際佔多高，讓整個框剛好放進一個畫面
  React.useLayoutEffect(() => {
    const fit = () => { if (box.current) box.current.style.setProperty("--qq-top", Math.round(box.current.getBoundingClientRect().top + window.scrollY) + "px"); };
    fit(); window.addEventListener("resize", fit);
    const seen = new ResizeObserver(fit); // 字型晚載入會把上方撐高，變動就重量
    [document.body, box.current.previousElementSibling].forEach((el) => el && seen.observe(el));
    return () => { window.removeEventListener("resize", fit); seen.disconnect(); };
  }, []);
  const g = React.useRef(null);
  const fresh = () => ({ phase: "title", stage: 0, t: 0, q: 0, answers: [], times: [], caught: [0, 0, 0, 0], items: [], bag: [], next: 0, id: 0, x: 0.5, keys: 0, hit: null, stun: 0, popups: [], popped: 0, popNext: 0 });
  if (!g.current) g.current = fresh();
  const s = g.current;

  const go = (phase, stage) => { s.phase = phase; if (stage !== undefined) s.stage = stage; s.t = 0; s.hit = null; };
  const answer = (k) => {
    if (s.phase !== "play" || s.stage !== 0) return;
    s.answers.push(k);
    if (k !== null) s.times.push(s.t);
    s.q += 1; s.t = 0;
    if (s.q >= QUICK_Q.length) go("card", 1);
    redraw();
  };
  const pop = (id) => {
    const p = s.popups.find((v) => v.id === id);
    if (!p) return;
    s.popups = s.popups.filter((v) => v.id !== id);
    s.popped += 1; s.hit = { slot: p.slot, at: s.t, text: "+1" };
    redraw();
  };
  const finish = () => {
    const avg = s.times.length ? s.times.reduce((a, b) => a + b, 0) / s.times.length : null;
    const r = quickResult({ answers: s.answers, caught: s.caught, popped: s.popped, avg });
    if (!r.type) { go("idle"); return; }
    quickSave(r);
    s.result = r.type; go("done"); // 先停一下，免得連點的手指誤按到結果頁的連結
  };
  const start = () => { window.scrollTo(0, 0); g.current = Object.assign(fresh(), { phase: "card" }); redraw(); };

  // 每一格最多只算 0.05 秒：切到別的分頁時畫面會停，回來接著玩，不會偷跑時間
  React.useEffect(() => {
    let raf = 0, prev = performance.now();
    const step = (now) => {
      const c = g.current, dt = Math.min((now - prev) / 1000, 0.05);
      prev = now; raf = requestAnimationFrame(step);
      if (c.phase !== "card" && c.phase !== "play" && c.phase !== "done") return;
      c.t += dt;
      if (c.phase === "card") { if (c.t >= 3) { c.phase = "play"; c.t = 0; } }
      else if (c.phase === "done") { if (c.t >= 1.1) { c.phase = "left"; window.location.hash = "#/quiz/" + c.result; } return; }
      else if (c.stage === 0) { if (c.t >= QUICK_SECONDS.question) { answerRef.current(null); return; } }
      else if (c.stage === 1) tickCatch(c, dt);
      else tickPopup(c);
      redraw();
    };
    const tickCatch = (c, dt) => {
      if (c.t >= QUICK_SECONDS.catch) { c.phase = "card"; c.stage = 2; c.t = 0; c.hit = null; return; }
      if (c.keys) c.x = Math.max(0.12, Math.min(0.88, c.x + c.keys * dt * 1.1));
      c.stun = Math.max(0, c.stun - dt);
      if (c.t >= c.next && c.t < QUICK_SECONDS.catch - 1.4) {
        if (!c.bag.length) c.bag = quickBag();
        const kind = c.bag.pop(), lane = [0.12, 0.31, 0.5, 0.69, 0.88].filter((v) => v !== c.lane);
        c.lane = lane[Math.floor(Math.random() * lane.length)];
        c.items.push({ id: ++c.id, kind, x: c.lane, y: -0.1 });
        c.next = c.t + 0.45;
      }
      c.items = c.items.filter((it) => {
        const before = it.y; it.y += dt * 0.62;
        if (before < 0.8 && it.y >= 0.8 && Math.abs(it.x - c.x) < 0.15 && !c.stun) {
          if (it.kind === "bomb") { c.stun = 0.7; c.hit = { x: it.x, at: c.t, text: "碰！", bad: true }; }
          else { c.caught[it.kind] += 1; c.hit = { x: it.x, at: c.t, text: "+1" }; }
          return false;
        }
        return it.y < 1.1;
      });
    };
    const tickPopup = (c) => {
      if (c.t >= QUICK_SECONDS.popup) { finishRef.current(); return; }
      if (c.t >= c.popNext && c.popups.length < 4) {
        // 6 個固定位置，彈窗不會互相蓋住；剛消掉的位置先空著
        const used = c.popups.map((p) => p.slot).concat(c.hit ? [c.hit.slot] : []);
        const free = [0, 1, 2, 3, 4, 5].filter((n) => !used.includes(n));
        const id = ++c.id;
        c.popups.push({ id, slot: free[Math.floor(Math.random() * free.length)], text: QUICK_POPUPS[id % QUICK_POPUPS.length], alt: id % 2 });
        c.popNext = c.t + 0.28;
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  const answerRef = React.useRef(answer); answerRef.current = answer;
  const finishRef = React.useRef(finish); finishRef.current = finish;

  React.useEffect(() => {
    const down = (e) => {
      const c = g.current;
      if (c.phase !== "play" || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      const dir = e.key === "ArrowLeft" ? 0 : 1;
      if (c.stage === 0) { if (!e.repeat) answerRef.current(QUICK_Q[c.q].a[dir].k); e.preventDefault(); }
      else if (c.stage === 1) { c.keys = dir ? 1 : -1; e.preventDefault(); }
    };
    const up = () => { g.current.keys = 0; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  const move = (e) => {
    if (s.phase !== "play" || s.stage !== 1 || !field.current) return;
    const r = field.current.getBoundingClientRect();
    s.x = Math.max(0.12, Math.min(0.88, (e.clientX - r.left) / r.width));
  };

  const playing = s.phase === "play";
  const limit = [QUICK_SECONDS.question, QUICK_SECONDS.catch, QUICK_SECONDS.popup][s.stage];
  const left = Math.max(0, limit - s.t);
  const hitOn = s.hit && s.t - s.hit.at < 0.45;

  return (
    <section className="chapter qq-chapter">
      <div className="container">
        <BackBar />
        <div className="qq-box" ref={box} data-no-fx="true" data-no-splat="true">
          <div className="qq-top">
            <b>{s.phase === "title" || s.phase === "idle" ? "30 秒快閃測驗" : QUICK_STAGE[s.stage].title}</b>
            {s.phase !== "title" && s.phase !== "idle" && <span>{`${s.stage + 1} / 3`}</span>}
          </div>

          {s.phase === "title" && (
            <div className="qq-center">
              <div className="qq-icons">{QUICK_KEYS.map((k) => <img key={k} src={`${QUICK_IMG}${k}.png`} alt="" />)}</div>
              <h1 className="qq-title">你是哪一派？</h1>
              <p>動畫派、遊戲派、美術派、跨域派，30 秒見真章。</p>
              <button className="qq-plate qq-red qq-start" onClick={start}><span>開始玩</span></button>
              <a href="#/quiz/start">不想趕時間？玩 8 題完整版 →</a>
            </div>
          )}

          {s.phase === "idle" && (
            <div className="qq-center">
              <img className="qq-ghost" src={QUICK_IMG + "ghost.png"} alt="" />
              <h1 className="qq-title">你還沒出手！</h1>
              <p>剛剛沒有收到任何操作，再來一次吧。</p>
              <button className="qq-plate qq-red qq-start" onClick={start}><span>再玩一次</span></button>
              <a href="#/quiz/start">不想趕時間？玩 8 題完整版 →</a>
            </div>
          )}

          {s.phase === "card" && (
            <div className="qq-center">
              <div className="qq-plate qq-yellow qq-card">
                <h2>{QUICK_STAGE[s.stage].title}</h2>
                <p>{QUICK_STAGE[s.stage].how}</p>
                <div className="qq-count">{Math.max(1, 3 - Math.floor(s.t))}</div>
              </div>
            </div>
          )}

          {(s.phase === "done" || s.phase === "left") && (
            <div className="qq-center"><div className="qq-plate qq-yellow qq-card"><h2>結果出爐！</h2></div></div>
          )}

          {playing && (
            <div className="qq-time">
              <div className="qq-bar"><i style={{ transform: `scaleX(${left / limit})` }} /></div>
              <b>{left.toFixed(1)}</b>
            </div>
          )}

          {playing && s.stage === 0 && (
            <div className="qq-ask" key={s.q}>
              <div className="qq-plate qq-paper qq-question"><small>{`${s.q + 1} / ${QUICK_Q.length}`}</small><div>{QUICK_Q[s.q].q}</div></div>
              <div className="qq-choices">
                {QUICK_Q[s.q].a.map((o, i) => (
                  <button key={i} className={"qq-plate " + (i ? "qq-yellow" : "qq-blue")} onClick={() => answer(o.k)}><span>{o.t}</span></button>
                ))}
              </div>
            </div>
          )}

          {playing && s.stage === 1 && (
            <React.Fragment>
              <div className="qq-tally">
                {QUICK_KEYS.map((k, i) => <div key={k}><img src={`${QUICK_IMG}${k}.png`} alt="" />{siteLanguage === "zh" && <span>{QUICK_NAMES[i]}</span>}<b>{s.caught[i]}</b></div>)}
              </div>
              <div className="qq-field" ref={field} onPointerDown={move} onPointerMove={move}>
                {s.items.map((it) => (
                  <img key={it.id} className="qq-item" src={`${QUICK_IMG}${it.kind === "bomb" ? "bomb" : QUICK_KEYS[it.kind]}.png`} alt="" draggable="false" style={{ left: it.x * 100 + "%", top: it.y * 100 + "%" }} />
                ))}
                <img className={"qq-basket" + (s.stun ? " is-stun" : "")} src={QUICK_IMG + "basket.png"} alt="" draggable="false" style={{ left: s.x * 100 + "%" }} />
                {hitOn && <b className={"qq-hit" + (s.hit.bad ? " is-bad" : "")} style={{ left: s.hit.x * 100 + "%" }}>{s.hit.text}</b>}
              </div>
            </React.Fragment>
          )}

          {playing && s.stage === 2 && (
            <React.Fragment>
              <div className="qq-score">消滅 <b>{s.popped}</b> 個</div>
              <div className="qq-popups">
                {s.popups.map((p) => (
                  <button key={p.id} className={"qq-plate " + (p.alt ? "qq-pop-y" : "qq-pop-w")} style={{ gridColumn: (p.slot % 2) + 1, gridRow: Math.floor(p.slot / 2) + 1 }}
                    onPointerDown={() => pop(p.id)} onClick={() => pop(p.id)}><span>{p.text}</span></button>
                ))}
                {hitOn && <b className="qq-hit is-pop" style={{ gridColumn: (s.hit.slot % 2) + 1, gridRow: Math.floor(s.hit.slot / 2) + 1 }}>{s.hit.text}</b>}
              </div>
            </React.Fragment>
          )}
        </div>
      </div>
    </section>
  );
};
Object.assign(window, { QuickQuiz, QuickBadge });
