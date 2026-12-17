#!/usr/bin/env python3
"""Render the 4 screenshots mirroring game/scene.js layout exactly:
bright scene-first garden, per-warden translucent cones shading the
unsafe floor, suspicion decay bars above every warden, one slim
priced strip (no coaching rail), totals footer. 1024x640 each."""
import math, os
from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 640
INK = (36, 26, 16); CREAM = (255, 246, 223); DARK = (43, 29, 14)
YELLOW = (255, 210, 63); RED = (216, 31, 6)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def font(size, bold=True):
    return ImageFont.truetype(FB if bold else FR, size)
def rr(d, box, r, **kw): d.rounded_rectangle(box, r, **kw)
def text(d, xy, s, size, fill=INK, anchor="la", bold=True):
    d.text(xy, s, font=font(size, bold), fill=fill, anchor=anchor)
def pill(d, x, y, s, bg, fg, size=17):
    w = d.textlength(s, font=font(size)) + 28
    rr(d, [x, y, x + w, y + size + 16], (size + 16) // 2, fill=bg)
    text(d, (x + 14, y + (size + 16) / 2), s, size, fg, "lm")
    return w

COVER = [(120, 300, 310, 344), (430, 150, 600, 194),
         (700, 250, 900, 294), (180, 452, 390, 496),
         (600, 420, 790, 464)]

def cone(img, x, y, facing_deg, reach, half_deg, hot):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    a0, a1 = facing_deg - half_deg, facing_deg + half_deg
    d.pieslice([x - reach, y - reach, x + reach, y + reach], a0, a1,
               fill=(232, 48, 28, 88) if hot else (245, 150, 20, 78))
    r2 = reach * 0.45
    d.pieslice([x - r2, y - r2, x + r2, y + r2], a0, a1,
               fill=(232, 48, 28, 52))
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    for a in (a0, a1):  # dotted rim
        for t in range(0, int(reach), 16):
            px = x + math.cos(math.radians(a)) * t
            py = y + math.sin(math.radians(a)) * t
            d.ellipse([px - 3, py - 3, px + 3, py + 3],
                      fill=(200, 30, 8) if hot else (217, 111, 0))
    for t in range(0, 360, 9):  # dotted arc
        a = math.radians(a0 + (a1 - a0) * t / 360)
        px, py = x + math.cos(a) * reach, y + math.sin(a) * reach
        d.ellipse([px - 3, py - 3, px + 3, py + 3],
                  fill=(200, 30, 8) if hot else (217, 111, 0))

def warden(img, x, y, facing, color, name, tell, suspicion, rising=False):
    d = ImageDraw.Draw(img)
    bw, bx, by = 96, x - 48, y - 62
    rr(d, [bx - 3, by - 3, bx + bw + 3, by + 27], 8, fill=CREAM)
    rr(d, [bx, by, bx + bw, by + 12], 6, fill=(227, 211, 174))
    if suspicion > 1:
        c = RED if suspicion >= 70 else (239, 125, 0) if suspicion >= 35 \
            else (46, 158, 91)
        rr(d, [bx, by, bx + bw * suspicion / 100, by + 12], 6, fill=c)
    arrow = "▲" if rising else "▼"
    text(d, (x, by + 20), f"{suspicion}% {arrow}", 14, INK, "mm")
    d.ellipse([x - 35, y - 35, x + 35, y + 35], fill=color,
              outline=INK, width=4)
    d.ellipse([x - 20, y - 28, x + 20, y + 12], fill=(255, 217, 176),
              outline=INK, width=3)
    d.ellipse([x - 28, y - 34, x + 28, y - 14],
              fill=tuple(max(0, c - 45) for c in color), outline=INK, width=3)
    for ex in (-8, 8):
        d.ellipse([x + ex - 3, y - 12, x + ex + 3, y - 6], fill=INK)
    nx = x + math.cos(math.radians(facing)) * 27
    ny = y + math.sin(math.radians(facing)) * 27
    d.ellipse([nx - 8, ny - 8, nx + 8, ny + 8], fill=(232, 138, 90),
              outline=INK, width=3)
    label = f"{name} · {tell}"
    w = d.textlength(label, font=font(15)) + 20
    rr(d, [x - w / 2, y + 42, x + w / 2, y + 68], 8, fill=CREAM)
    text(d, (x, y + 55), label, 15, INK, "mm")

def player(img, x, y, vial=500):
    d = ImageDraw.Draw(img)
    d.ellipse([x - 31, y - 31, x + 31, y + 31], fill=(15, 118, 110),
              outline=INK, width=4)
    d.ellipse([x - 18, y - 26, x + 18, y + 10], fill=(255, 217, 176),
              outline=INK, width=3)
    rr(d, [x + 15, y - 28, x + 31, y - 2], 5, fill=(236, 72, 153),
       outline=INK, width=3)
    pill(d, x - 84, y + 38, f"you · ${vial} vial", CREAM, INK, 15)

def garden(img, floor_a, floor_b):
    d = ImageDraw.Draw(img)
    for gy in range(8):
        for gx in range(16):
            d.rectangle([gx * 64, 52 + gy * 56, gx * 64 + 64,
                         52 + gy * 56 + 56],
                        fill=floor_a if (gx + gy) % 2 else floor_b)
    d.ellipse([497, 237, 593, 333], fill=(127, 212, 232),
              outline=(29, 127, 158), width=5)
    d.ellipse([515, 255, 575, 315], fill=(189, 238, 248),
              outline=(29, 127, 158), width=3)
    rr(d, [860, 438, 1012, 498], 9, fill=(20, 83, 45))
    text(d, (936, 468), "GATE · EXIT →", 19, CREAM, "mm")
    for (cx, cy) in [(70, 150), (930, 140), (80, 470), (760, 470)]:
        rr(d, [cx - 34, cy - 22, cx + 34, cy + 22], 8, fill=(180, 83, 9))
        for i in range(6):
            fx, fy = cx - 24 + i * 10, cy - 8 + (i % 2) * 16
            d.ellipse([fx - 5, fy - 5, fx + 5, fy + 5],
                      fill=[(236, 72, 153), (245, 179, 1), (220, 38, 38)][i % 3])
    for (cx, cy) in [(640, 120), (150, 360), (920, 350)]:
        rr(d, [cx - 26, cy - 26, cx + 26, cy + 26], 6, fill=(146, 64, 14),
           outline=INK, width=3)
        d.line([cx - 26, cy - 26, cx + 26, cy + 26], fill=INK, width=3)
        d.line([cx + 26, cy - 26, cx - 26, cy + 26], fill=INK, width=3)
    for (x0, y0, x1, y1) in COVER:
        rr(d, [x0, y0, x1, y1], 20, fill=(30, 125, 70))
        for i in range(7):
            cx = x0 + 24 + i * (x1 - x0 - 48) / 6
            cy = y0 + 15 + (i % 2) * 14
            d.ellipse([cx - 15, cy - 15, cx + 15, cy + 15],
                      fill=(53, 168, 94))

def chrome(img, level_line, headline, rule, banner, wary=True):
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 52], fill=DARK)
    text(d, (14, 27), "EVERY NOSE PAINTS THE FLOOR", 21, YELLOW, "lm")
    text(d, (428, 27), level_line, 14, CREAM, "lm")
    text(d, (856, 27), "$118", 23, YELLOW, "lm")
    pill(d, 922, 9, "WARY" if wary else "CALM",
         RED if wary else (46, 158, 91), (255, 255, 255), 17)
    pill(d, 14, 60, headline, DARK, YELLOW, 20)
    pill(d, 14, 104, rule, CREAM, INK, 16)
    if banner:
        w = d.textlength(banner, font=font(25)) + 48
        rr(d, [(W - w) / 2, 140, (W + w) / 2, 188], 11, fill=RED)
        text(d, (W / 2, 164), banner, 25, (255, 255, 255), "mm")
    d.rectangle([0, 500, W, 552], fill=CREAM)
    d.line([0, 500, W, 500], fill=INK, width=2)
    opts = ["1 SPRINT the cone edge · 4s · free",
            "2 WASH $16 · lose the $60 medal",
            "3 CEDAR $22 · sneeze, search +2s"]
    for i, o in enumerate(opts):
        x = 14 + i * 338
        rr(d, [x, 507, x + 324, 545], 9,
           fill=[(220, 245, 227), (255, 241, 201), (255, 225, 214)][i],
           outline=(138, 109, 59), width=2)
        text(d, (x + 12, 526), o, 15, INK, "lm")
    d.rectangle([0, 552, W, H], fill=DARK)
    text(d, (14, 572), "WASD move · Shift sprint (plume widens) · "
         "C crouch (plume thins) · 1–6 tools · E gate · G almanac · "
         "T next wind · R retry", 14, CREAM, "lm")
    text(d, (14, 609), "40 GARDENS × 4 WINDS = 160 LEVELS · "
         "10 DISTRICTS · 9 NOSE KINDS · 480 MEDALS · BOT 160/160 UNSEEN",
         16, YELLOW, "lm")

def plume(img, x, y, dx, dy, steps=7):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(1, steps + 1):
        t = i / steps
        cx, cy = x + dx * 300 * t, y + dy * 300 * t
        r = 12 + 34 * t
        d.ellipse([cx - r, cy - r, cx + r, cy + r],
                  fill=(236, 72, 153, int(58 * (1 - t * 0.5))))
    img.alpha_composite(layer)
    return x + dx * 300, y + dy * 300

def ghost(img, x, y):
    d = ImageDraw.Draw(img)
    for a in range(0, 360, 14):
        px = x + math.cos(math.radians(a)) * 31
        py = y + math.sin(math.radians(a)) * 31
        d.ellipse([px - 3, py - 3, px + 3, py + 3], fill=(124, 45, 18))
    pill(d, x - 158, y - 98, "she hunts HERE →",
         CREAM, (124, 45, 18), 15)

def shot_cover():
    img = Image.new("RGBA", (W, H), CREAM + (255,))
    garden(img, (243, 223, 174), (251, 238, 203))
    # Cones shade the floor first — the whole safety language.
    cone(img, 190, 245, 38, 285, 28, False)    # Odo
    cone(img, 455, 240, 95, 205, 25, False)    # Bram dozing
    cone(img, 845, 235, 155, 275, 30, False)   # Tove
    cone(img, 675, 345, 178, 325, 33, True)    # Odile, hot
    cone(img, 480, 405, -18, 270, 27, False)   # Mireille
    gx, gy = plume(img, 295, 402, 1, 0)
    warden(img, 190, 245, 38, (13, 148, 136), "Odo", "turns in 3.1s", 34)
    warden(img, 455, 240, 95, (124, 58, 237), "Bram", "dozing", 12)
    warden(img, 845, 235, 155, (37, 99, 235), "Tove", "cone fixed", 58)
    warden(img, 675, 345, 178, (220, 38, 38), "Odile March",
           "losing you", 87)
    warden(img, 480, 405, -18, (22, 163, 74), "Mireille",
           "patrols the path", 41)
    ghost(img, gx, gy)
    player(img, 275, 402)
    chrome(img, "LEVEL 65 OF 160 · Fountain Market · East wind",
           "Cross Odile's cone in 4s — or the $500 vial is hers",
           "Cones paint unsafe floor · scent drifts east 9m · "
           "wind veers in 6.2s",
           "NEAR MISS 87% — she smelled you, not saw you ♪ sneeze")
    return img

def shot_veer():
    img = Image.new("RGBA", (W, H), CREAM + (255,))
    garden(img, (246, 214, 170), (253, 232, 196))
    cone(img, 240, 258, 82, 300, 30, False)
    cone(img, 520, 252, 105, 260, 27, True)
    cone(img, 820, 262, 65, 285, 32, False)
    cone(img, 650, 420, 195, 270, 28, False)
    cone(img, 330, 425, -35, 250, 26, False)
    plume(img, 150, 360, 0, 0.42)
    warden(img, 240, 258, 82, (234, 88, 12), "Ansel", "forgets slowest", 63)
    warden(img, 520, 252, 105, (190, 24, 93), "Petra",
           "smells twice as far", 76)
    warden(img, 820, 262, 65, (8, 145, 178), "Sorin", "cone sweeps wide", 29)
    warden(img, 650, 420, 195, (101, 163, 13), "Lise",
           "hears sprinting", 18)
    warden(img, 330, 425, -35, (147, 51, 234), "Odo", "losing you", 47)
    player(img, 150, 360, 600)
    chrome(img, "LEVEL 97 OF 160 · Glass Arcade · South wind",
           "Wind veered — every cone swung south, move upwind now",
           "Safe floor is unpainted floor · scent drifts south 10m · "
           "bars fall as they forget",
           "WIND VEERED — cones swung, suspicion decaying ▼")
    return img

def shot_almanac():
    img = Image.new("RGBA", (W, H), (251, 238, 203, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 64], fill=DARK)
    text(d, (18, 34), "THE CONE ALMANAC — every floor, painted", 29,
         YELLOW, "lm")
    stats = [(160, "levels"), (40, "gardens"), (4, "winds"),
             (10, "districts"), (9, "nose kinds"), (480, "medals")]
    for i, (n, label) in enumerate(stats):
        x = 18 + i * 166
        rr(d, [x, 78, x + 152, 152], 10, fill=CREAM,
           outline=(138, 109, 59), width=2)
        text(d, (x + 76, 108), str(n), 40, INK, "mm")
        text(d, (x + 76, 140), label, 15, INK, "mm")
    cols = [(46, 158, 91), (127, 212, 232), (245, 179, 1), (236, 72, 153)]
    for i in range(160):
        gx, gy = 18 + (i % 40) * 24, 168 + (i // 40) * 26
        rr(d, [gx, gy, gx + 20, gy + 20], 3, fill=cols[i % 4])
    text(d, (18, 288), "160 levels · 4 winds each garden · bot finishes "
         "160/160 never noticed, worst peak 66.1%, spent $3,408",
         16, INK, "lm")
    kinds = [
        ("Master Nose — names it fastest", "cone 9.5m · 66° · names in 2.2s · forgets 9%/s"),
        ("Sniffer — smells twice as far", "cone 12m · 44° · names in 3.0s · forgets 11%/s"),
        ("Watcher — cone never moves", "cone 8m · 60° · names in 2.8s · forgets 14%/s"),
        ("Dozer — wakes on a sneeze", "cone 6m · 50° · names in 3.4s · forgets 18%/s"),
        ("Turner — turns on a timer", "cone 8.5m · 56° · names in 2.9s · forgets 12%/s"),
        ("Searcher — forgets slowest", "cone 8m · 62° · names in 2.7s · forgets 6%/s"),
        ("Sweeper — cone sweeps wide", "cone 7.5m · 84° · names in 3.1s · forgets 13%/s"),
        ("Patroller — walks the path", "cone 8.5m · 54° · names in 2.8s · forgets 12%/s"),
        ("Listener — hears sprinting", "cone 7m · 58° · names in 2.6s · forgets 10%/s"),
    ]
    for i, (a, b) in enumerate(kinds):
        x, y = 18 + (i % 3) * 338, 308 + (i // 3) * 62
        rr(d, [x, y, x + 324, y + 52], 9, fill=CREAM,
           outline=(138, 109, 59), width=2)
        text(d, (x + 12, y + 17), a, 16, INK, "lm")
        text(d, (x + 12, y + 38), b, 13, INK, "lm", bold=False)
    tools = ["1 Wash $16 — lose the $60 medal",
             "2 Cedar $22 — search +2s after",
             "3 Onion $28 — -1 medal",
             "4 Rose $35 — vial value -$40",
             "5 Coat $44 — slow walk 30s",
             "6 Key $55 — one use, then gone"]
    for i, s in enumerate(tools):
        x, y = 18 + (i % 3) * 338, 502 + (i // 3) * 52
        rr(d, [x, y, x + 324, y + 42], 9, fill=(255, 233, 201))
        text(d, (x + 12, y + 22), s, 15, INK, "lm")
    return img

def shot_debrief():
    img = Image.new("RGBA", (W, H), CREAM + (255,))
    garden(img, (243, 223, 174), (251, 238, 203))
    cone(img, 300, 292, 40, 260, 28, False)
    cone(img, 620, 335, 180, 300, 33, False)
    cone(img, 800, 268, 150, 240, 30, False)
    d = ImageDraw.Draw(img)
    route = [(110, 450), (250, 430), (360, 470), (500, 440),
             (640, 465), (790, 455), (905, 465)]
    for a, b in zip(route, route[1:]):
        steps = 26
        for i in range(steps):
            if i % 2: continue
            px = a[0] + (b[0] - a[0]) * i / steps
            py = a[1] + (b[1] - a[1]) * i / steps
            d.ellipse([px - 4, py - 4, px + 4, py + 4], fill=(15, 118, 110))
    warden(img, 300, 292, 40, (13, 148, 136), "Odo", "never noticed", 0)
    warden(img, 620, 335, 180, (220, 38, 38), "Odile March",
           "hunted the ghost", 23)
    warden(img, 800, 268, 150, (37, 99, 235), "Tove", "cone fixed", 8)
    player(img, 828, 452)
    chrome(img, "LEVEL 65 OF 160 · Fountain Market · East wind",
           "Out unseen — the cones never held you",
           "Peak 62% · under the 70% near-miss line · 3 of 3 medals",
           "OUT UNSEEN — never noticed · Grade S", wary=False)
    return img

SHOTS = [("1-every-nose-paints-the-floor.png", shot_cover),
         ("2-the-wind-veers-cones-swing.png", shot_veer),
         ("3-the-cone-almanac.png", shot_almanac),
         ("4-out-unseen.png", shot_debrief)]

if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "screenshots")
    os.makedirs(out, exist_ok=True)
    for name, fn in SHOTS:
        path = os.path.join(out, name)
        fn().convert("RGB").save(path, optimize=True)
        print(name, os.path.getsize(path))
