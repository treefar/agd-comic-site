# 把 Codex 生的兩張素材表去背、切開、縮小（不畫任何新像素）
# 用法：python scripts/cut-quick-quiz-art.py <原圖資料夾> images/quiz/quick
import sys, os
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]


def key(path):
    """洋紅底轉透明：依洋紅成分算透明度，並把邊緣混進去的洋紅扣掉"""
    a = np.asarray(Image.open(path).convert("RGB")).astype(float)
    bg = a[:8, :8].reshape(-1, 3).mean(0)
    m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    full = min(bg[0], bg[2]) - bg[1]
    alpha = np.clip(1 - (m - 25) / (full * 0.9 - 25), 0, 1)
    al = np.maximum(alpha, 0.05)[..., None]
    rgb = np.where(alpha[..., None] >= 1, a, np.clip((a - (1 - al) * bg) / al, 0, 255))
    return Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype("uint8"), "RGBA")


def cells(im, cols, rows, names, height):
    h = im.height // rows
    # 素材表第二列的炸彈與籃子靠得近，欄界照實際空隙切，不用等分
    xs = [0, 365, 770, 1140, 1536] if cols == 4 else [0, 768, 1536]
    for i, n in enumerate(names):
        c = im.crop((xs[i % cols], (i // cols) * h, xs[i % cols + 1], (i // cols + 1) * h))
        box = c.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
        c = c.crop(box)
        c = c.resize((max(1, round(c.width * height / c.height)), height), Image.LANCZOS)
        px = np.array(c)
        px[..., 3][px[..., 3] >= 250] = 255
        c = Image.fromarray(px, "RGBA")
        c.save(os.path.join(out, n + ".png"), optimize=True)
        A = np.asarray(c)
        op = A[..., 3] > 200
        pink = op & (np.minimum(A[..., 0], A[..., 2]).astype(int) - A[..., 1] > 60)
        print(n, c.size, "透明比例 %.2f" % (A[..., 3] < 20).mean(), "殘留洋紅", int(pink.sum()), "格", box, (xs[i % cols + 1] - xs[i % cols], h))


cells(key(os.path.join(src, "icons.png")), 4, 2, ["anim", "game", "art", "cross", "bomb", "basket", "ghost", "burst"], 176)
cells(key(os.path.join(src, "plates.png")), 2, 3, ["plate-yellow", "plate-blue", "plate-paper", "plate-red", "popup-white", "popup-yellow"], 132)
