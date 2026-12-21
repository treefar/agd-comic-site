// 30 秒快閃測驗計分回歸測試：node scripts/test-quick-quiz.mjs → 全過離開碼 0
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "quick-quiz-model.js"), "utf8");
const M = new Function(src + "\nreturn { QUICK_KEYS, QUICK_Q, QUICK_SECONDS, QUICK_POPUPS, quickResult, quickBag, quickCatchComment };")();
const fails = [];
const eq = (name, got, want) => { if (got !== want) fails.push(`${name}：得到 ${got}，應該是 ${want}`); };
const run = (answers, caught = [0, 0, 0, 0], popped = 5, avg = 2) => M.quickResult({ answers, caught, popped, avg });

// 派別順序要和原測驗一致
const pages = readFileSync(join(root, "pages.jsx"), "utf8");
eq("派別順序", JSON.stringify(M.QUICK_KEYS), JSON.stringify(JSON.parse(pages.match(/const QUIZ_KEYS = (\[[^\]]+\])/)[1])));
// 每派在選項裡剛好出現 2 次
const n = [0, 0, 0, 0]; M.QUICK_Q.forEach((q) => q.a.forEach((o) => n[o.k]++));
eq("選項分配", n.join(), "2,2,2,2");
eq("題數", M.QUICK_Q.length, 4);
eq("超能力題目", M.QUICK_Q[2].q, "天上掉下一種超能力，你要？");
eq("第三關彈窗文案", M.QUICK_POPUPS.join("|"), "還沒存檔！|靈感斷線|最終版_真的最終|還沒吃飯|印表機卡紙|更新要重開機|群組訊息 99+|電量剩 1%");

eq("全選動畫", run([0, null, null, 0]).type, "anim");
eq("全選遊戲", run([1, null, 1, null]).type, "game");
eq("全選美術", run([null, 2, 2, null]).type, "art");
eq("全選跨域", run([null, 3, null, 3]).type, "cross");
eq("四方同分看最後一題", run([1, 2, 1, 3], [0, 3, 3, 3]).type, "game");
eq("同分看最後選到的", run([0, 2, 1, 3]).type, "cross");
eq("最後一題不在同分名單就往前找", run([1, 2, null, 0], [0, 2, 2, 0]).type, "art");
eq("沒答題只接元素", run([null, null, null, null], [0, 0, 0, 2]).type, "cross");
eq("手速不能壓過兩題答案", run([0, null, null, 0], [0, 0, 20, 0]).type, "anim");
// Gemini 原版的問題：4 題都答、只是沒點彈窗也變幽靈組員
eq("四題都答不是幽靈", run([0, 2, 2, 0], [1, 1, 1, 1], 0).badge, "steady");
eq("幾乎沒動才是幽靈", run([null, null, null, null], [1, 0, 0, 0], 0).badge, "ghost");
eq("幽靈也有派別", run([null, null, null, null], [1, 0, 0, 0], 0).type, "anim");
eq("完全沒動不給派別", run([null, null, null, null], [0, 0, 0, 0], 0).type, null);
eq("13 下尚未達手速門檻", run([0, 2, 2, 0], [0, 0, 0, 0], 13).badge, "steady");
eq("14 下達手速門檻", run([0, 2, 2, 0], [0, 0, 0, 0], 14).badge, "hands");
eq("倒數與關卡時間", JSON.stringify(M.QUICK_SECONDS), JSON.stringify({ card: 2, question: 4, react: 1.3, catch: 9, popup: 8 }));
const comments = [[0, "組員餓到啃桌腳"], [1, "組員說：就這？"], [7, "組員說：就這？"], [8, "組員吃撐了，不想做事"]];
for (const [total, comment] of comments) eq(`接到 ${total} 個元素的評語`, M.quickCatchComment(total), comment);
eq("每個選項都有吐槽", M.QUICK_Q.every((q) => q.a.every((o) => typeof o.r === "string" && o.r.length > 0)), true);
eq("直覺徽章", run([0, 2, 2, 0], [0, 0, 0, 0], 5, 1.2).badge, "instinct");
// 16 種作答組合都要有結果，且四派都測得到
const seen = {};
for (let i = 0; i < 16; i++) { const t = run(M.QUICK_Q.map((q, j) => q.a[(i >> j) & 1].k)).type; seen[t] = (seen[t] || 0) + 1; }
eq("16 種組合涵蓋四派", M.QUICK_KEYS.every((k) => seen[k]), true);
// 掉落順序：每一袋都是四種各一加一顆炸彈
for (let i = 0; i < 10; i++) { const b = M.quickBag(); if (i < 10) console.log("掉落樣本", b.join(" ")); eq("袋子內容", [...b].map(String).sort().join(), "0,1,2,3,bomb"); }
// 圖檔與三語文案
const frames = [...M.QUICK_KEYS, "bomb"].flatMap((k) => [`${k}-a`, `${k}-b`]);
const effects = ["zh", "en", "ja"].flatMap((lang) => ["gulp", "crunch", "boom", "slap", "crash", "swish", "pfft", "ding"].map((name) => `sfx-${lang}-${name}`));
for (const f of [...frames, ...effects, "head-wait", "head-bite", "head-chew", "head-burnt", "teacher-a", "teacher-b", "ghost", "burst", "boss-a", "boss-b", "plate-yellow", "plate-blue", "plate-paper", "plate-red", "popup-white", "popup-yellow"])
  if (!existsSync(join(root, "images/quiz/quick", f + ".png"))) fails.push("缺圖 " + f);
const jsx = readFileSync(join(root, "quick-quiz.jsx"), "utf8");
const words = [...M.QUICK_Q.flatMap((q) => [q.q, ...q.a.flatMap((o) => [o.t, o.r])]), ...M.QUICK_POPUPS, ...[...jsx.matchAll(/(?:name|line|title|how): "([^"]+)"/g)].map((m) => m[1]),
  ...new Set(comments.map(([, comment]) => comment)),
  "你剛剛是不是在滑手機？再來一次。", "發呆也是一種選擇。", "神之一口！", "死線到了！", "老師來了，先別動！", "老師：你很閒喔？", "裝忙成功！",
  "確定要關閉嗎？", "真的確定？", "不再考慮一下？", "我還有家人耶！", "好啦我走……", "音效：開", "音效：關",
  "啊姆！", "喀滋！", "碰！", "啪！", "轟！", "唰！", "噗！", "噔！"];
for (const f of ["data/en/ui.json", "data/ja/messages.json"]) { const d = JSON.parse(readFileSync(join(root, f), "utf8")); for (const w of words) if (!d[w]) fails.push(`${f} 缺「${w}」`); }

for (const n of ["title", "catch", "popup"]) if (!existsSync(join(root, "images/quiz/quick", `bg-${n}.jpg`))) fails.push("缺圖 bg-" + n);
if (fails.length) { console.error("FAIL\n" + fails.join("\n")); process.exit(1); }
console.log(`PASS 快閃測驗：計分、徽章、16 種作答組合 ${JSON.stringify(seen)}、圖檔與英日文 ${words.length} 句`);
