// 30 秒快閃測驗計分回歸測試：node scripts/test-quick-quiz.mjs → 全過離開碼 0
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "quick-quiz-model.js"), "utf8");
const M = new Function(src + "\nreturn { QUICK_KEYS, QUICK_Q, QUICK_SECONDS, QUICK_POPUPS, quickResult, quickBag };")();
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
eq("手速徽章", run([0, 2, 2, 0], [0, 0, 0, 0], 12).badge, "hands");
eq("直覺徽章", run([0, 2, 2, 0], [0, 0, 0, 0], 5, 1.2).badge, "instinct");
// 16 種作答組合都要有結果，且四派都測得到
const seen = {};
for (let i = 0; i < 16; i++) { const t = run(M.QUICK_Q.map((q, j) => q.a[(i >> j) & 1].k)).type; seen[t] = (seen[t] || 0) + 1; }
eq("16 種組合涵蓋四派", M.QUICK_KEYS.every((k) => seen[k]), true);
// 掉落順序：每一袋都是四種各一加一顆炸彈
for (let i = 0; i < 10; i++) { const b = M.quickBag(); if (i < 10) console.log("掉落樣本", b.join(" ")); eq("袋子內容", [...b].map(String).sort().join(), "0,1,2,3,bomb"); }
// 圖檔與三語文案
for (const f of [...M.QUICK_KEYS, "bomb", "basket", "ghost", "burst", "plate-yellow", "plate-blue", "plate-paper", "plate-red", "popup-white", "popup-yellow"])
  if (!existsSync(join(root, "images/quiz/quick", f + ".png"))) fails.push("缺圖 " + f);
const jsx = readFileSync(join(root, "quick-quiz.jsx"), "utf8");
const words = [...M.QUICK_Q.flatMap((q) => [q.q, ...q.a.map((o) => o.t)]), ...M.QUICK_POPUPS, ...[...jsx.matchAll(/(?:name|line|title|how): "([^"]+)"/g)].map((m) => m[1])];
for (const f of ["data/en/ui.json", "data/ja/messages.json"]) { const d = JSON.parse(readFileSync(join(root, f), "utf8")); for (const w of words) if (!d[w]) fails.push(`${f} 缺「${w}」`); }

if (fails.length) { console.error("FAIL\n" + fails.join("\n")); process.exit(1); }
console.log(`PASS 快閃測驗：計分、徽章、16 種作答組合 ${JSON.stringify(seen)}、圖檔與英日文 ${words.length} 句`);
