# 30 秒快閃測驗圖示生成紀錄（第二版：剪紙）

- 生成入口：Codex CLI（ImageGen），codex-image skill，訂閱額度；日期 2026-12-21
- 畫風：使用者 2026-12-21 於對話從兩種樣稿選定剪紙（v2-elems-cut）；整套成品待使用者確認
- 提示詞：prompts/v3-*.txt 是正式圖；v2-*.txt 是兩種畫風樣稿；icons.txt、plates.txt 是已淘汰的第一版
- 原圖：1536x1024 PNG，本機 _quiz-raw/v2/，不進版控
- 重畫：v3-cast 第 4 格第一版整張臉塗黑，改成只有煤灰污漬；中文第一個狀聲詞寫成錯字，另畫「啊姆！」
- 後製：scripts/cut-quick-quiz-art.py，只做洋紅底去背、切開、縮小、壓成 256 色
