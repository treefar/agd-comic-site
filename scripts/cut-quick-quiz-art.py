# 把 Codex 生的剪紙素材表去背、切開、縮小（不畫任何新像素）
# 用法：python scripts/cut-quick-quiz-art.py <原圖資料夾> images/quiz/quick [只切哪幾張表]
import sys, os
import numpy as np
from scipy import ndimage
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
V4 = {"elems", "cast", "boss", "teacher"}  # 第三版重畫的表；底板與狀聲詞沿用 v2


def key(name):
    """洋紅底轉透明：依洋紅成分算透明度，再把混進邊緣的洋紅扣掉"""
    a = np.asarray(Image.open(os.path.join(src, ("v4/" if name in V4 else "v2/v3-") + name + ".png")).convert("RGB")).astype(float)
    bg = a[:8, :8].reshape(-1, 3).mean(0)
    m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    full = min(bg[0], bg[2]) - bg[1]
    alpha = np.clip(1 - (m - 25) / (full * 0.9 - 25), 0, 1)
    al = np.maximum(alpha, 0.05)[..., None]
    rgb = np.where(alpha[..., None] >= 1, a, np.clip((a - (1 - al) * bg) / al, 0, 255))
    spill = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1])  # 素材沒有粉紅色，殘留的都是底色反光
    rgb[..., 1] += spill  # 外圈是米白紙，補回綠色才不會變成髒髒的咖啡色
    return np.dstack([rgb, alpha * 255]).round().astype("uint8")


def grid(a, cols, rows):
    """每一塊連在一起的圖，依中心點落在哪一格來分；兩格的手腳靠很近也不會互切"""
    lab, n = ndimage.label(a[..., 3] > 40, structure=np.ones((3, 3)))
    h, w = a.shape[0] / rows, a.shape[1] / cols
    area = np.bincount(lab.ravel())
    owner = np.zeros(n + 1, int) - 1
    for i, (y, x) in enumerate(ndimage.center_of_mass(lab > 0, lab, range(1, n + 1)), 1):
        if area[i] > 60:  # 太小的是雜點，不要
            owner[i] = int(y // h) * cols + int(x // w)
    cell = []
    for k in range(cols * rows):
        mine = ndimage.binary_dilation(owner[lab] == k, iterations=3) & ~((lab > 0) & (owner[lab] != k))
        assert mine.any(), f"第 {k + 1} 格沒有圖"
        cell.append(np.where(mine[..., None], a, 0).astype("uint8"))
    big = [i for i in range(1, n + 1) if area[i] > a.shape[0] * a.shape[1] / cols / rows]
    assert cols * rows == 1 or not big, "有兩格的圖黏在一起"
    return cell


def bbox(c):
    ys, xs = np.nonzero(c[..., 3] > 40)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def save(group, height):
    """同一組（A、B 兩格或同一顆頭）用同樣比例縮放，左右對齊中線、上下對齊底線，輪播時不會忽大忽小"""
    boxes = {n: bbox(c) for n, c in group.items()}
    W = max(b[2] - b[0] for b in boxes.values())
    H = max(b[3] - b[1] for b in boxes.values())
    for n, c in group.items():
        x0, y0, x1, y1 = boxes[n]
        im = Image.new("RGBA", (int(W), int(H)))
        im.paste(Image.fromarray(c[y0:y1, x0:x1], "RGBA"), (int(W - x1 + x0) // 2, int(H - y1 + y0)))
        im = im.resize((max(1, round(W * height / H)), height), Image.LANCZOS)
        px = np.array(im)
        px[..., 3][px[..., 3] >= 250] = 255
        px[..., 3][px[..., 3] < 20] = 0
        q = Image.fromarray(px, "RGBA").quantize(256, Image.Quantize.FASTOCTREE)  # 256 色，檔案小很多
        pal = q.getpalette("RGBA")
        pal[3::4] = [255 if v >= 240 else v for v in pal[3::4]]  # 縮色會讓實心處變微透明，補回實心
        q.putpalette(pal, "RGBA")
        q.save(os.path.join(out, n + ".png"), optimize=True)
        op = px[..., 3] > 200
        pink = op & (np.minimum(px[..., 0], px[..., 2]).astype(int) - px[..., 1] > 40)
        print(n, im.size, "透明比例 %.2f" % (px[..., 3] < 20).mean(), "殘留洋紅", int(pink.sum()))


only = set(sys.argv[3:])
want = lambda s: not only or s in only

if want("elems"):
    c = grid(key("elems"), 4, 2)
    for i, n in enumerate(["anim", "game", "art", "cross"]):
        save({n + "-a": c[i], n + "-b": c[i + 4]}, 176)
if want("cast"):
    c = grid(key("cast"), 4, 2)
    save(dict(zip(["head-wait", "head-bite", "head-chew", "head-burnt"], c[:4])), 260)
    save({"bomb-a": c[4], "bomb-b": c[5]}, 176)
    save({"ghost": c[7]}, 240)
if want("boss"):
    c = grid(key("boss"), 2, 1)
    save({"boss-a": c[0], "boss-b": c[1]}, 480)
if want("teacher"):
    c = grid(key("teacher"), 2, 1)
    save({"teacher-a": c[0], "teacher-b": c[1]}, 400)
if want("bg"):  # 背景不去背，只縮小、轉檔
    for n in ["title", "catch", "popup"]:
        Image.open(os.path.join(src, "v4", f"bg-{n}.png")).convert("RGB").resize((900, 900), Image.LANCZOS).save(os.path.join(out, f"bg-{n}.jpg"), quality=78, optimize=True)
if want("plates"):
    a = key("plates")
    count = (a[..., 3] > 40).sum(axis=0)
    gap = [x for x in range(850, 1200) if count[x] == 0]
    mid = gap[len(gap) // 2]
    for n, c in zip(["plate-yellow", "plate-blue", "plate-paper", "plate-red", "popup-white", "popup-yellow"], grid(a[:, :mid], 2, 3)):
        save({n: c}, 132)
    save({"burst": a[:, mid:]}, 260)
for lang in ["zh", "en", "ja"]:
    if want("sfx-" + lang):
        c = grid(key("sfx-" + lang), 4, 2)
        for n, cell in zip(["gulp", "crunch", "boom", "slap", "crash", "swish", "pfft", "ding"], c):
            save({f"sfx-{lang}-{n}": cell}, 170)
if want("sfx-zh"):  # 原表的「嗷嗚」寫成錯字，這一個單獨重畫成「啊姆！」
    save({"sfx-zh-gulp": grid(key("sfx-zh-gulp"), 1, 1)[0]}, 170)
