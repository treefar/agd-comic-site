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
  { title: "餵飽組員", how: "左右拖曳，讓他吃到靈感，別吃到炸彈" },
  { title: "彈窗大暴走", how: "看到彈窗就拍掉，老師來了先別動" },
];
const QUICK_NAMES = ["動畫派", "遊戲派", "美術派", "跨域派"];
const QUICK_BOSS = ["確定要關閉嗎？", "真的確定？", "不再考慮一下？", "我還有家人耶！", "好啦我走……"];
const QUICK_FX = { gulp: "啊姆！", crunch: "喀滋！", boom: "碰！", slap: "啪！", crash: "轟！", swish: "唰！", pfft: "噗！", ding: "噔！" };
const quickFxSrc = (name) => `${QUICK_IMG}sfx-${siteLanguage}-${name}.png`;
const quickFrame = (kind, frame) => `${QUICK_IMG}${kind}-${frame}.png`;
const quickPreload = () => [
  ...[...QUICK_KEYS, "bomb"].flatMap((kind) => [quickFrame(kind, "a"), quickFrame(kind, "b")]),
  ...["head-wait", "head-bite", "head-chew", "head-burnt", "teacher-a", "teacher-b", "ghost", "burst", "boss-a", "boss-b", "plate-yellow", "plate-blue", "plate-paper", "plate-red", "popup-white", "popup-yellow"].map((name) => QUICK_IMG + name + ".png"),
  ...["title", "catch", "popup"].map((name) => `${QUICK_IMG}bg-${name}.jpg`),
  ...Object.keys(QUICK_FX).map(quickFxSrc),
].map((src) => { const img = new Image(); img.src = src; return img; });

// 單次音效只依賴傳入的 AudioContext、輸出端與音高，可用 OfflineAudioContext 獨立量測。
const quickVoice = (ctx, output, name, when, pitch = 1) => {
  // 音高、長度、波形、雜訊音量、低音、本體音量、雜訊長度（重擊的雜訊比較長）
  const [notes, length, wave, noiseLevel, bass, level = .32, noiseLength = .045] = {
    swish: [[[900, 260]], .16, "triangle", .3, 0, .5, .12],
    gulp: [[[300, 140]], .18, "sine", .1, 95, .4],
    crunch: [[[260, 110]], .13, "triangle", .3, 75, .34, .09],
    boom: [[[140, 45]], .32, "triangle", .5, 55, .6, .2],
    slap: [[[560, 180]], .12, "triangle", .5, 110, .42, .07],
    crash: [[[190, 45]], .55, "triangle", .7, 48, .7, .4],
    pfft: [[[240, 75]], .19, "triangle", .35, 0, .5, .14],
    ding: [[[660, 990]], .24, "sine", .045, 0, .45],
    tick: [[[680, 520]], .07, "sine", .045, 0, .32],
    teacher: [[[165, 125], [135, 95]], .17, "triangle", .08, 70],
    grow: [[[110, 440]], .40, "triangle", .08, 60],
    cheer: [[[523, 523], [659, 659], [784, 784]], .12, "sine", .045, 0],
  }[name];
  const tone = (from, to, start, duration, type, level) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from * pitch, start);
    osc.frequency.exponentialRampToValueAtTime(to * pitch, start + duration);
    gain.gain.setValueAtTime(.001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + .003);
    gain.gain.exponentialRampToValueAtTime(.001, start + duration);
    osc.connect(gain).connect(output);
    osc.start(start); osc.stop(start + duration);
  };
  notes.forEach(([from, to], i) => {
    const start = when + i * (length + .025);
    tone(from, to, start, length, wave, level);
    if (bass) tone(bass, bass * .75, start, length, "sine", level * .5);
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * noiseLength), ctx.sampleRate);
    const samples = buf.getChannelData(0);
    let seed = 12345 + i;
    for (let j = 0; j < samples.length; j++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[j] = (seed / 2147483648 - 1) * (1 - j / samples.length) ** 2 * noiseLevel;
    }
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = buf; filter.type = "lowpass"; filter.frequency.value = 2400;
    source.connect(filter).connect(output); source.start(start);
  });
};

let quickAudio, quickVolume, quickCompressor;
const QUICK_GAIN = .85;
const quickSound = (name, combo = 0) => {
  try {
    if (!quickAudio) {
      quickAudio = new (window.AudioContext || window.webkitAudioContext)();
      quickCompressor = quickAudio.createDynamicsCompressor();
      quickCompressor.threshold.value = -14;
      quickCompressor.knee.value = 12;
      quickCompressor.ratio.value = 4;
      quickCompressor.attack.value = .003;
      quickCompressor.release.value = .12;
      quickVolume = quickAudio.createGain();
      quickVolume.gain.value = QUICK_GAIN;
      quickCompressor.connect(quickVolume).connect(quickAudio.destination);
    }
    const ctx = quickAudio;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const pitch = (.94 + Math.random() * .12) * 2 ** (Math.min(8, Math.max(0, combo - 1)) / 12);
    quickVoice(ctx, quickCompressor, name, ctx.currentTime, pitch);
  } catch (e) { /* 音效不可用時靜音 */ }
};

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
          {r.badge !== "ghost" && <img src={`${QUICK_IMG}${type}-a.png`} alt="" />}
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
  const fresh = () => ({
    phase: "title", stage: 0, t: 0, clock: 0, tick: 0, acted: false,
    q: 0, answers: [], times: [], selected: -1, questionLeft: 0,
    caught: [0, 0, 0, 0], items: [], bag: [], next: 0, lastDrop: -Infinity, id: 0,
    x: .5, keys: 0, stun: 0, headUntil: 0, combo: 0, bites: 0,
    popups: [], popped: 0, popNext: 0, teacher: false, teacherAt: 0,
    teacherHit: false, teacherBonus: false, busyUntil: 0, boss: false, bossHits: 0, bossHitUntil: 0, crashLeft: 0,
    hit: null, fx: [], fxId: 0, freeze: 0, shake: null,
  });
  if (!g.current) g.current = fresh();
  const s = g.current;
  const [sound, setSound] = React.useState(() => { try { return localStorage.getItem("agd-quick-sound") !== "off"; } catch (e) { return true; } });
  const soundRef = React.useRef(sound); soundRef.current = sound;
  const motion = React.useRef(false);
  const [bossRatio, setBossRatio] = React.useState(4 / 3);
  React.useEffect(() => {
    const loaded = quickPreload();
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { motion.current = query.matches; redraw(); };
    update(); query.addEventListener("change", update);
    return () => { query.removeEventListener("change", update); loaded.length = 0; };
  }, []);
  const toggleSound = () => {
    const next = !soundRef.current; soundRef.current = next; setSound(next);
    try { localStorage.setItem("agd-quick-sound", next ? "on" : "off"); } catch (e) { /* 無痕模式 */ }
    if (quickVolume) quickVolume.gain.value = next ? QUICK_GAIN : 0;
    if (!next) { try { navigator.vibrate?.(0); } catch (e) { /* 不支援震動 */ } }
    else quickSound("tick");
  };
  const playSound = (name, combo) => { if (soundRef.current) quickSound(name, combo); };
  const effect = (c, name, position = {}) => {
    c.fx = [...c.fx, { id: ++c.fxId, name, at: c.clock, ...position }].slice(-3);
    playSound(name, name === "gulp" || name === "crunch" ? c.combo : 0);
  };
  const impact = (c, big) => {
    c.freeze = big ? .1 : .08;
    c.shake = { at: c.clock, duration: big ? .32 : .22, peak: big ? 1.1 : .6 };
    if (soundRef.current) { try { navigator.vibrate?.(big ? [40, 30, 80] : 60); } catch (e) { /* 不支援震動 */ } }
  };

  const addPopup = (c) => {
    // 剛消掉的格子先保留給加分文字與狀聲詞。
    const used = c.popups.map((p) => p.slot).concat(c.hit ? [c.hit.slot] : []);
    const free = [0, 1, 2, 3, 4, 5].filter((n) => !used.includes(n) && !c.fx.some((fx) => fx.slot === n) && !(n === 0 && c.t < c.busyUntil));
    if (!free.length) return;
    const id = ++c.id;
    c.popups.push({ id, slot: free[Math.floor(Math.random() * free.length)], text: QUICK_POPUPS[id % QUICK_POPUPS.length], alt: id % 2 });
    c.popNext = c.t + .28;
  };
  const seedPopups = (c) => { for (let i = 0; i < 3; i++) addPopup(c); };
  const go = (c, phase, stage) => {
    c.phase = phase; if (stage !== undefined) c.stage = stage;
    c.t = 0; c.hit = null; c.fx = []; c.keys = 0; c.tick = 0;
    if (phase === "play" && c.stage === 2) seedPopups(c);
  };
  const answer = (k) => {
    if (s.phase !== "play" || s.stage !== 0) return;
    s.answers.push(k);
    if (k !== null) { s.times.push(s.t); s.acted = true; }
    s.selected = QUICK_Q[s.q].a.findIndex((o) => o.k === k);
    s.questionLeft = Math.max(0, QUICK_SECONDS.question - s.t);
    go(s, "react");
    effect(s, k === null ? "pfft" : "swish", { slot: s.selected === 0 ? 1 : 0 });
    redraw();
  };
  const pop = (id) => {
    if (s.phase !== "play" || s.stage !== 2 || s.teacher || s.t >= 5) return;
    const p = s.popups.find((v) => v.id === id);
    if (!p) return;
    s.popups = s.popups.filter((v) => v.id !== id);
    s.acted = true; s.popped += 1; s.hit = { slot: p.slot, at: s.clock, text: "+1" };
    effect(s, "slap", { slot: p.slot });
    redraw();
  };
  const tapTeacher = () => {
    if (s.phase !== "play" || !s.teacher || s.teacherHit || s.t - s.teacherAt < .25) return;
    s.acted = true; s.teacherHit = true; s.popped = Math.max(0, s.popped - 1);
    effect(s, "pfft"); redraw();
  };
  const tapBoss = () => {
    if (s.phase !== "play" || s.t < 5 || s.t >= QUICK_SECONDS.popup || s.bossHits >= 8) return;
    s.acted = true; s.bossHits += 1;
    s.bossHitUntil = s.clock + .12;
    if (s.bossHits === 8) {
      s.crashLeft = Math.max(0, QUICK_SECONDS.popup - s.t);
      s.popped += 3; go(s, "crash"); effect(s, "slap", { slot: 1 }); effect(s, "crash"); impact(s, true);
    } else effect(s, "slap", { slot: (s.bossHits - 1) % 4 });
    redraw();
  };
  const finish = () => {
    const avg = s.times.length ? s.times.reduce((a, b) => a + b, 0) / s.times.length : null;
    const r = quickResult({ answers: s.answers, caught: s.caught, popped: s.popped, avg });
    if (!s.acted || !r.type) { go(s, "idle"); return; }
    quickSave(r);
    s.result = r.type; go(s, "done"); // 先停一下，免得連點的手指誤按到結果頁的連結
    playSound("cheer");
  };
  const start = () => {
    window.scrollTo(0, 0); g.current = Object.assign(fresh(), { phase: "card", tick: 2 });
    try { sessionStorage.removeItem("agd-quick-result"); } catch (e) { /* 無痕模式 */ }
    if (quickVolume) quickVolume.gain.value = soundRef.current ? QUICK_GAIN : 0;
    playSound("tick"); redraw();
  };

  // 每一格最多只算 0.05 秒：切到別的分頁時畫面會停，回來接著玩，不會偷跑時間
  React.useEffect(() => {
    let raf = 0, prev = performance.now();
    const step = (now) => {
      const c = g.current, dt = Math.min((now - prev) / 1000, 0.05);
      prev = now; raf = requestAnimationFrame(step);
      if (document.hidden || c.phase === "idle" || c.phase === "left") return;
      c.clock += dt;
      c.fx = c.fx.filter((fx) => c.clock - fx.at < (c.phase === "react" ? QUICK_SECONDS.react : .5));
      if (c.hit && c.clock - c.hit.at >= .45) c.hit = null;
      if (c.shake && c.clock - c.shake.at >= c.shake.duration) c.shake = null;
      if (c.phase === "title") { redraw(); return; }
      const paused = Math.min(c.freeze, dt); c.freeze -= paused;
      const gameDt = dt - paused;
      c.t += gameDt;
      if (c.phase === "play" && !c.teacher) {
        const count = Math.ceil([QUICK_SECONDS.question, QUICK_SECONDS.catch, QUICK_SECONDS.popup][c.stage] - c.t);
        if (count >= 1 && count <= 3 && count !== c.tick) { c.tick = count; playSound("tick"); }
      }
      if (c.phase === "card") {
        if (c.t >= QUICK_SECONDS.card) go(c, "play");
        else { const count = QUICK_SECONDS.card - Math.floor(c.t); if (count !== c.tick) { c.tick = count; playSound("tick"); } }
      }
      else if (c.phase === "done") { if (c.t >= 1.1) { c.phase = "left"; window.location.hash = "#/quiz/" + c.result; } return; }
      else if (c.phase === "react") {
        if (c.t >= QUICK_SECONDS.react) { c.q += 1; go(c, c.q === QUICK_Q.length ? "card" : "play", c.q === QUICK_Q.length ? 1 : 0); }
      }
      else if (c.phase === "crash") { if (c.t >= .7) finishRef.current(); }
      else if (c.stage === 0) { if (c.t >= QUICK_SECONDS.question) { answerRef.current(null); return; } }
      else if (c.stage === 1) tickCatch(c, gameDt);
      else tickPopup(c);
      redraw();
    };
    const tickCatch = (c, dt) => {
      if (c.t >= QUICK_SECONDS.catch) { go(c, "card", 2); return; }
      if (c.keys) c.x = Math.max(0.15, Math.min(0.85, c.x + c.keys * dt * 1.1));
      c.stun = Math.max(0, c.stun - dt);
      const rush = c.t >= QUICK_SECONDS.catch - 3;
      if (rush) c.next = Math.min(c.next, c.lastDrop + .32);
      if (c.t >= c.next && c.t < QUICK_SECONDS.catch - (rush ? 1.1 : 1.4)) {
        if (!c.bag.length) c.bag = quickBag();
        const kind = c.bag.pop(), lane = [0.12, 0.31, 0.5, 0.69, 0.88].filter((v) => v !== c.lane);
        c.lane = lane[Math.floor(Math.random() * lane.length)];
        c.items.push({ id: ++c.id, kind, x: c.lane, y: -0.1 });
        c.lastDrop = c.t;
        c.next = c.t + (rush ? .32 : .4);
      }
      c.items = c.items.filter((it) => {
        const before = it.y; it.y += dt * .62 * (rush ? 1.35 : 1);
        if (before < .8 && it.y >= .8 && Math.abs(it.x - c.x) < .15 && !c.stun) {
          if (it.kind === "bomb") {
            c.stun = .7; c.combo = 0; c.headUntil = 0; c.hit = null;
            effect(c, "boom"); impact(c, false);
          } else {
            c.caught[it.kind] += 1; c.combo += 1; c.headUntil = c.t + .37;
            c.hit = { at: c.clock, text: "+1" };
            effect(c, c.bites++ % 2 ? "crunch" : "gulp");
          }
          return false;
        }
        return it.y < 1.1;
      });
    };
    const tickPopup = (c) => {
      if (c.t >= QUICK_SECONDS.popup) { finishRef.current(); return; }
      if (c.t >= 5) { if (!c.boss) { c.boss = true; c.popups = []; c.hit = null; c.fx = []; playSound("grow"); } return; }
      if (c.t >= 1.8 && c.t < 2.9) {
        if (!c.teacher) { c.teacher = true; c.teacherAt = c.t; c.teacherBonus = c.popped > 0; c.popups = []; c.fx = []; c.hit = null; playSound("teacher"); }
        return;
      }
      if (c.teacher) {
        c.teacher = false; c.fx = [];
        if (!c.teacherHit) { c.busyUntil = c.t + .6; if (c.teacherBonus) c.popped += 2; effect(c, "ding", { busy: true }); }
        seedPopups(c);
      }
      if (c.t >= c.popNext && c.popups.length < 4) addPopup(c);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  const answerRef = React.useRef(answer); answerRef.current = answer;
  const finishRef = React.useRef(finish); finishRef.current = finish;

  React.useEffect(() => {
    const down = (e) => {
      const c = g.current;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (c.phase === "react") { e.preventDefault(); return; }
      if (c.phase !== "play") return;
      const dir = e.key === "ArrowLeft" ? 0 : 1;
      if (c.stage === 0) { if (!e.repeat) answerRef.current(QUICK_Q[c.q].a[dir].k); e.preventDefault(); }
      else if (c.stage === 1) { c.acted = true; c.keys = dir ? 1 : -1; e.preventDefault(); }
    };
    const up = () => { g.current.keys = 0; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", up);
    document.addEventListener("visibilitychange", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", up); document.removeEventListener("visibilitychange", up); };
  }, []);

  const move = (e) => {
    if (s.phase !== "play" || s.stage !== 1 || !field.current || s.freeze) return;
    const r = field.current.getBoundingClientRect();
    s.acted = true;
    s.x = Math.max(0.15, Math.min(0.85, (e.clientX - r.left) / r.width));
  };

  const reacting = s.phase === "react", crashing = s.phase === "crash";
  const playing = s.phase === "play" || reacting || crashing;
  const limit = [QUICK_SECONDS.question, QUICK_SECONDS.catch, QUICK_SECONDS.popup][s.stage];
  const left = reacting ? s.questionLeft : crashing ? s.crashLeft : Math.max(0, limit - s.t);
  const frame = motion.current || Math.floor(s.clock / .18) % 2 === 0 ? "a" : "b";
  const head = s.stun ? "burnt" : s.t < s.headUntil ? (s.headUntil - s.t > .25 ? "bite" : "chew") : "wait";
  const noRepeat = (e) => { if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault(); };
  const fxImage = (fx, style = {}) => (
    <span key={fx.id} className={`qq-effect qq-effect-${fx.name}`} style={{ ...style, "--qq-tilt": `${(fx.id * 8 % 21) - 10}deg` }}>
      <img className="qq-fx" src={quickFxSrc(fx.name)} alt="" />
      <span className="qq-sr" role="status">{QUICK_FX[fx.name]}</span>
    </span>
  );
  let shakeStyle;
  if (s.shake && !motion.current) {
    const age = s.clock - s.shake.at, envelope = Math.max(0, 1 - age / s.shake.duration) ** 2 * s.shake.peak;
    shakeStyle = { transform: `translate(${Math.sin(age * 2 * Math.PI * 9) * envelope * .6}vh, ${Math.sin(age * 2 * Math.PI * 11) * envelope * .8}vh)` }; // 全遊戲框果汁
  }

  return (
    <section className="chapter qq-chapter">
      <div className="container">
        <BackBar />
        <div className="qq-box" ref={box} data-no-fx="true" data-no-splat="true">
          <div className="qq-inner" style={shakeStyle}>
          <div className="qq-top">
            <b>{s.phase === "title" || s.phase === "idle" ? "30 秒快閃測驗" : QUICK_STAGE[s.stage].title}</b>
            {s.phase !== "title" && s.phase !== "idle" && <span className="qq-stage-count">{`${s.stage + 1} / 3`}</span>}
            <button className="qq-sound" aria-pressed={sound} onClick={toggleSound}>{sound ? "音效：開" : "音效：關"}</button>
          </div>
          <div className="qq-content">

          {s.phase === "title" && (
            <div className="qq-center qq-title-page">
              <div className="qq-icons">{QUICK_KEYS.map((k) => <img key={k} src={quickFrame(k, frame)} alt="" />)}</div>
              <div className="qq-plate qq-paper qq-title-copy">
                <h1 className="qq-title">你是哪一派？</h1>
                <p>動畫派、遊戲派、美術派、跨域派，30 秒見真章。</p>
              </div>
              <button className="qq-plate qq-red qq-start" onClick={start}><span>開始玩</span></button>
              <div className="qq-plate qq-paper qq-link-copy"><a href="#/quiz/start">不想趕時間？玩 8 題完整版 →</a></div>
            </div>
          )}

          {s.phase === "idle" && (
            <div className="qq-center qq-title-page">
              <img className="qq-ghost" src={QUICK_IMG + "ghost.png"} alt="" />
              <div className="qq-plate qq-paper qq-title-copy">
                <h1 className="qq-title">你還沒出手！</h1>
                <p>你剛剛是不是在滑手機？再來一次。</p>
              </div>
              <button className="qq-plate qq-red qq-start" onClick={start}><span>再玩一次</span></button>
              <div className="qq-plate qq-paper qq-link-copy"><a href="#/quiz/start">不想趕時間？玩 8 題完整版 →</a></div>
            </div>
          )}

          {s.phase === "card" && (
            <div className="qq-center">
              <div className="qq-plate qq-yellow qq-card">
                {s.stage === 2 && <p className="qq-catch-comment">{quickCatchComment(s.caught.reduce((a, b) => a + b, 0))}</p>}
                <h2>{QUICK_STAGE[s.stage].title}</h2>
                <p>{QUICK_STAGE[s.stage].how}</p>
                <div className="qq-count">{Math.max(1, QUICK_SECONDS.card - Math.floor(s.t))}</div>
              </div>
            </div>
          )}

          {(s.phase === "done" || s.phase === "left") && (
            <div className="qq-center"><div className="qq-plate qq-yellow qq-card"><h2>結果出爐！</h2></div></div>
          )}

          {playing && (
            <div className="qq-time">
              <div className="qq-bar"><i style={{ transform: `scaleX(${left / limit})` }} /></div>
              <b className={left <= 1.5 ? "is-urgent" : undefined}>{left.toFixed(1)}</b>
            </div>
          )}

          {playing && s.stage === 0 && (
            <div className={`qq-ask${reacting ? " is-react" : ""}`} key={s.q}>
              <div className="qq-plate qq-paper qq-question"><small>{`${s.q + 1} / ${QUICK_Q.length}`}</small><div>{reacting ? (QUICK_Q[s.q].a[s.selected]?.r || "發呆也是一種選擇。") : QUICK_Q[s.q].q}</div></div>
              <div className="qq-choices">
                {QUICK_Q[s.q].a.map((o, i) => (
                  <button key={i} className={"qq-plate " + (i ? "qq-yellow" : "qq-blue")} disabled={reacting} style={{ gridColumn: i + 1, gridRow: 1, visibility: reacting && i !== s.selected ? "hidden" : undefined }} onClick={() => answer(o.k)} onKeyDown={noRepeat}><span>{o.t}</span></button>
                ))}
                {reacting && (
                  <div className="qq-react-slot" style={{ gridColumn: s.selected < 0 ? "1 / -1" : s.selected === 0 ? 2 : 1, gridRow: 1 }}>
                    <img className="qq-react-art" src={s.selected < 0 ? QUICK_IMG + "ghost.png" : quickFrame(QUICK_KEYS[QUICK_Q[s.q].a[s.selected].k], frame)} alt="" />
                    {s.fx.map((fx) => fxImage(fx))}
                  </div>
                )}
              </div>
            </div>
          )}

          {playing && s.stage === 1 && (
            <React.Fragment>
              <div className="qq-tally">
                {QUICK_KEYS.map((k, i) => <div key={k}><img src={quickFrame(k, frame)} alt="" />{siteLanguage === "zh" && <span>{QUICK_NAMES[i]}</span>}<b>{s.caught[i]}</b></div>)}
              </div>
              <div className="qq-field" ref={field} onPointerDown={move} onPointerMove={move}>
                {s.items.map((it) => (
                  <img key={it.id} className="qq-item" src={quickFrame(it.kind === "bomb" ? "bomb" : QUICK_KEYS[it.kind], frame)} alt="" draggable="false" style={{ left: it.x * 100 + "%", top: it.y * 100 + "%" }} />
                ))}
                {left <= 3 && <b className="qq-deadline">死線到了！</b>}
                {s.combo >= 3 && <b key={s.combo} className="qq-combo"><span>神之一口！</span><span>×{s.combo}</span></b>}
                <img className="qq-head" src={`${QUICK_IMG}head-${head}.png`} alt="" draggable="false" style={{ left: s.x * 100 + "%" }} />
                {s.hit && <b key={s.fxId} className="qq-hit" style={{ left: s.x * 100 + "%" }}>{s.hit.text}</b>}
                {s.fx.slice(-1).map((fx) => fxImage(fx, { left: (s.x * 100 + (s.x < .5 ? 30 : -30)) + "%" }))}
              </div>
            </React.Fragment>
          )}

          {playing && s.stage === 2 && (
            <React.Fragment>
              <div className="qq-score">消滅 <b>{s.popped}</b> 個</div>
              <div className="qq-popup-field">
                {crashing ? (
                  <div className="qq-crash">
                    <img className="qq-burst" src={QUICK_IMG + "burst.png"} alt="" />
                    {s.fx.map((fx) => fxImage(fx))}
                  </div>
                ) : s.t >= 5 ? (
                  <button className="qq-boss" onClick={tapBoss} onKeyDown={noRepeat} style={{ "--qq-boss-ratio": bossRatio }}>
                    <img className="qq-boss-art" src={`${QUICK_IMG}boss-${s.bossHits >= 7 || s.clock < s.bossHitUntil ? "b" : "a"}.png`} alt="" onLoad={(e) => { const { naturalWidth, naturalHeight } = e.currentTarget; if (naturalHeight) setBossRatio(naturalWidth / naturalHeight); }} />
                    <span className="qq-boss-text">{QUICK_BOSS[Math.min(4, Math.floor(s.bossHits * QUICK_BOSS.length / 8))]}</span>
                    {s.fx.map((fx) => fxImage(fx, { left: `${fx.slot % 2 ? 88 : 12}%`, top: `${fx.slot < 2 ? 10 : 90}%` }))}
                  </button>
                ) : s.teacher ? (
                  <button className="qq-teacher" onClick={tapTeacher} onKeyDown={noRepeat}>
                    <img src={quickFrame("teacher", s.teacherHit ? "b" : "a")} alt="" />
                    <b className="qq-plate qq-paper">{s.teacherHit ? "老師：你很閒喔？" : "老師來了，先別動！"}</b>
                    {s.fx.map((fx) => fxImage(fx))}
                  </button>
                ) : (
                  <React.Fragment>
                    <div className="qq-popups">
                      {s.t < s.busyUntil && <div className="qq-busy"><b className="qq-plate qq-paper">裝忙成功！</b>{s.fx.filter((fx) => fx.busy).map((fx) => fxImage(fx))}</div>}
                      {s.popups.map((p) => (
                        <button key={p.id} className={"qq-plate " + (p.alt ? "qq-pop-y" : "qq-pop-w")} style={{ gridColumn: (p.slot % 2) + 1, gridRow: Math.floor(p.slot / 2) + 1 }}
                          onClick={() => pop(p.id)} onKeyDown={noRepeat}><span>{p.text}</span></button>
                      ))}
                      {s.hit && <b key={s.fxId} className="qq-hit is-pop" style={{ gridColumn: (s.hit.slot % 2) + 1, gridRow: Math.floor(s.hit.slot / 2) + 1 }}>{s.hit.text}</b>}
                      {s.fx.filter((fx) => !fx.busy).map((fx) => fxImage(fx, { gridColumn: (fx.slot % 2) + 1, gridRow: Math.floor(fx.slot / 2) + 1 }))}
                    </div>
                  </React.Fragment>
                )}
              </div>
            </React.Fragment>
          )}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};
Object.assign(window, { QuickQuiz, QuickBadge, quickVoice });
