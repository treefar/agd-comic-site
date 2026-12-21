// 30 秒快閃測驗：題目與計分（純資料與純函式，不碰畫面，scripts/test-quick-quiz.mjs 直接測這一支）
// 派別順序與 pages.jsx 的 QUIZ_KEYS 相同：0 動畫派、1 遊戲派、2 美術派、3 跨域派
const QUICK_KEYS = ["anim", "game", "art", "cross"];
const QUICK_SECONDS = { card: 2, question: 4, react: 1.3, catch: 9, popup: 8 };
// 4 題共 8 個選項，每一派剛好出現 2 次，機會均等
const QUICK_Q = [
  { q: "明天要交作業，你還沒開始", a: [{ t: "腦中已經播完成品了", k: 0, r: "檔案呢？還在腦中。" }, { t: "拆成小關卡，一關一關打", k: 1, r: "第一關：打開電腦。卡關。" }] },
  { q: "組員想把主角改成「會噴火的倉鼠」", a: [{ t: "馬上畫一張給他看", k: 2, r: "倉鼠很滿意，組長沒有。" }, { t: "用 AR 讓牠站到桌上", k: 3, r: "牠現在不肯下來了。" }] },
  { q: "天上掉下一種超能力，你要？", a: [{ t: "一秒畫出神級背景", k: 2, r: "背景太強，主角沒人看。" }, { t: "程式永遠沒有 Bug", k: 1, r: "這已經是奇幻片了。" }] },
  { q: "軟體突然閃退，剛剛沒存檔", a: [{ t: "當場重演一遍給大家看", k: 0, r: "大家鼓掌，檔案還是沒了。" }, { t: "做個會自動存檔的小工具", k: 3, r: "小工具也閃退了。" }] },
];
const QUICK_POPUPS = ["還沒存檔！", "靈感斷線", "最終版_真的最終", "還沒吃飯", "印表機卡紙", "更新要重開機", "群組訊息 99+", "電量剩 1%"];

const quickCatchComment = (total) => {
  if (total === 0) return "組員餓到啃桌腳";
  if (total < 8) return "組員說：就這？";
  return "組員吃撐了，不想做事";
};

// answers：每題選到的派別（沒選到是 null）；caught：第二關四種元素各接到幾個；popped：第三關消掉幾個
// 一題 3 分、一個元素 1 分但每派最多算 4 分，所以題目的分量比手速重
const quickResult = ({ answers, caught, popped, avg }) => {
  const picked = answers.filter((k) => k !== null);
  const score = caught.map((n, k) => Math.min(n, 4) + 3 * picked.filter((p) => p === k).length);
  const max = Math.max(...score);
  if (max === 0) return { type: null, score, badge: "ghost" }; // 全程沒動：請他再玩一次，不亂給派別
  const tied = score.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0);
  // 同分時看最後一次選到的派別，往前找第一個在同分名單裡的
  const last = [...picked].reverse().find((k) => tied.includes(k));
  const type = QUICK_KEYS[last === undefined ? tied[0] : last];
  // 搞笑徽章只是附加，不影響派別
  const badge = picked.length <= 1 && popped === 0 ? "ghost" : popped >= 14 ? "hands" : avg !== null && avg <= 1.5 ? "instinct" : "steady";
  return { type, score, badge };
};

// 第二關的掉落順序：每一袋四種元素各 1 個加 1 顆炸彈，洗牌後依序掉，不會整場只掉同一種
const quickBag = (rand = Math.random) => {
  const bag = [0, 1, 2, 3, "bomb"];
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  return bag;
};
