// WordPress 頁面 7135（常見問題）的 Q1、Q3 答案文字修補
// 只換答案句子，其餘一字不動；每個舊句必須剛好出現一次，否則丟錯；已是新文字則原樣回傳
// 同一份程式在 Node 與瀏覽器（全域名 AGDFaqPatch）都能用
(function (root) {
  const PAIRS = [
    {
      name: 'Q1',
      // 2026-12-16 稍早寫入的版本漏了境外生招生（使用者確認還在收），也視為舊句
      prev: '116 學年度四技日間部招生管道包含：特殊選才、科技繁星、甄選入學、技優甄審、登記分發入學、日間部單獨招生，另有四技進修部。各管道名額與時程請見招生資訊頁，正式內容以招生簡章為準。',
      old: '本系四技日間部招生管道包含：申請入學、甄選入學、科技繁星、技優甄審、登記分發入學、特殊選才，另有進修部與境外生招生。各管道名額與時程請見招生資訊頁，正式內容以教育部及本校招生組公告為準。',
      next: '116 學年度四技日間部招生管道包含：特殊選才、科技繁星、甄選入學、技優甄審、登記分發入學、日間部單獨招生，另有四技進修部與境外生招生。各管道名額與時程請見招生資訊頁，正式內容以招生簡章為準。',
    },
    {
      name: 'Q3',
      old: '四技申請入學面試通常會請同學準備作品集（可包含平時繪畫、手工創作、3D 或遊戲等）、自傳與學習歷程檔案。繁星與分發主要以在校成績及統測成績為依據。正式項目請依當年招生簡章為準。',
      next: '甄選入學、技優甄審與特殊選才，本系都只審書面資料，沒有面試。甄選入學的備審資料占 60%、專題實作占 35%（至少上傳 1 件），特殊選才要準備個人簡歷及作品集、自傳及讀書計畫。科技繁星是由就讀學校推薦，不採計統測，主要看在校成績排名。登記分發只看統測成績（本系採計國文與專業一），不用面試也不用作品集。',
    },
  ];

  const count = (s, sub) => s.split(sub).length - 1;

  function apply(raw) {
    let out = String(raw);
    for (const q of PAIRS) {
      if (q.prev && count(out, q.prev) === 1 && count(out, q.old) === 0) { out = out.replace(q.prev, () => q.next); continue; }
      const nOld = count(out, q.old);
      if (nOld === 1) { out = out.replace(q.old, () => q.next); continue; }
      if (nOld === 0 && count(out, q.next) >= 1) continue; // 已是新文字
      throw new Error(`${q.name} 舊句應剛好出現 1 次，實際 ${nOld} 次（且找不到新文字）`);
    }
    return out;
  }

  const api = { id: 7135, apply, PAIRS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AGDFaqPatch = api;
})(typeof window !== 'undefined' ? window : globalThis);
