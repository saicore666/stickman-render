#!/usr/bin/env python3
"""Stickman storytelling v2 — gaya mendekati referensi viral:
karakter kepala besar, background perspektif, kartu infografis, bubble,
caption satu kata, kamera zoom/pan, transisi dissolve, musik + SFX,
suara Gemini Charon."""
import math, os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
CW, CH = 1296, 2304  # canvas 1.2x untuk gerak kamera
BASE = os.path.dirname(os.path.abspath(__file__))
VO_DIR = os.path.join(BASE, "vo")
ASSETS = os.path.join(BASE, "assets")
FONT_PATH = next(p for p in [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
] if os.path.exists(p))

def font(size):
    return ImageFont.truetype(FONT_PATH, int(size))

INK = (32, 30, 34)
WHITE = (255, 255, 255)
RED = (205, 38, 38)
SKIN = (255, 217, 179)

def ease_out(t):
    return 1 - (1 - t) ** 3

def ease_inout(t):
    return t * t * (3 - 2 * t)

def pop_scale(t):
    if t <= 0:
        return 0.0
    if t >= 1:
        return 1.0
    c = 1.70158
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2

def vo_duration(path):
    with wave.open(path) as wf:
        return wf.getnframes() / wf.getframerate()

def vo_envelope(path):
    """RMS per video frame, ternormalisasi 0..1 untuk lip-sync mulut."""
    with wave.open(path) as wf:
        rate, n = wf.getframerate(), wf.getnframes()
        x = np.frombuffer(wf.readframes(n), dtype=np.int16).astype(np.float64) / 32768
    hop = int(rate / FPS)
    frames = max(1, len(x) // hop)
    rms = np.sqrt(np.mean(x[:frames * hop].reshape(frames, hop) ** 2, axis=1))
    peak = np.percentile(rms, 95) or 1.0
    env = np.clip(rms / peak, 0, 1)
    # smoothing
    env = np.convolve(env, [0.25, 0.5, 0.25], mode="same")
    return env

# ---------------- backgrounds ----------------

def gradient(w, h, top, bottom):
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        f = y / h
        d.line([(0, y), (w, y)],
               fill=tuple(int(top[i] + (bottom[i] - top[i]) * f) for i in range(3)))
    return img

def cloud(d, cx, cy, s, color=(255, 255, 255, 235)):
    for dx, dy, r in [(-80, 12, 62), (0, -20, 86), (86, 10, 66), (12, 26, 70)]:
        d.ellipse([cx + dx * s - r * s, cy + dy * s - r * 0.6 * s,
                   cx + dx * s + r * s, cy + dy * s + r * 0.6 * s], fill=color)

def tiled_floor(d, y_horizon, base, line, vp_x=CW // 2):
    d.rectangle([0, y_horizon, CW, CH], fill=base)
    # garis horizontal perspektif (jarak membesar ke bawah)
    y, gap = y_horizon, 26
    while y < CH:
        d.line([(0, y), (CW, y)], fill=line, width=4)
        y += gap
        gap = int(gap * 1.32)
    # garis vertikal konvergen
    for i in range(-9, 10):
        x_bottom = vp_x + i * 330
        d.line([(vp_x + i * 52, y_horizon), (x_bottom, CH)], fill=line, width=4)

def plant_pot(d, cx, ground_y, s=1.0):
    d.polygon([(cx - 52 * s, ground_y - 92 * s), (cx + 52 * s, ground_y - 92 * s),
               (cx + 38 * s, ground_y), (cx - 38 * s, ground_y)],
              fill=(196, 116, 78), outline=INK, width=4)
    for dx, dy, r in [(-42, -140, 48), (0, -178, 58), (44, -138, 48), (-14, -118, 40), (20, -116, 38)]:
        d.ellipse([cx + dx * s - r * s, ground_y + dy * s - r * s,
                   cx + dx * s + r * s, ground_y + dy * s + r * s],
                  fill=(86, 168, 92), outline=(58, 128, 66), width=4)

def bg_yard(dusk=False):
    if dusk:
        img = gradient(CW, CH, (255, 166, 102), (255, 224, 178))
        wall, wall_dark = (168, 205, 188), (140, 178, 162)
    else:
        img = gradient(CW, CH, (150, 212, 245), (232, 248, 255))
        wall, wall_dark = (191, 227, 208), (162, 203, 184)
    d = ImageDraw.Draw(img, "RGBA")
    # matahari + awan
    sx, sy = (1050, 300) if dusk else (1080, 215)
    for r, a in [(170, 42), (128, 66), (92, 255)]:
        d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(255, 222, 110, a))
    cloud(d, 270, 200, 1.05)
    cloud(d, 720, 130, 0.8)
    # dinding rumah
    d.rectangle([0, 470, CW, 1190], fill=wall)
    d.rectangle([0, 470, 120, 1190], fill=wall_dark)
    d.rectangle([1176, 470, CW, 1190], fill=wall_dark)
    # atap slab + bayangan
    d.polygon([(-30, 470), (CW + 30, 470), (CW - 40, 392), (40, 392)], fill=(96, 100, 110))
    d.rectangle([0, 470, CW, 512], fill=(0, 0, 0, 46))
    # pintu
    d.rounded_rectangle([452, 712, 668, 1190], radius=10, fill=(128, 84, 54), outline=INK, width=6)
    d.rounded_rectangle([488, 770, 632, 1010], radius=8, outline=(100, 62, 38), width=6)
    d.ellipse([618, 940, 648, 970], fill=(240, 200, 80), outline=INK, width=4)
    # jendela kanan berjeruji
    d.rounded_rectangle([880, 650, 1160, 950], radius=10, fill=(168, 216, 242), outline=(110, 78, 52), width=12)
    for x in range(916, 1160, 48):
        d.line([(x, 650), (x, 950)], fill=(70, 70, 78), width=7)
    d.line([(880, 800), (1160, 800)], fill=(110, 78, 52), width=9)
    # jendela kiri kecil
    d.rounded_rectangle([180, 680, 380, 920], radius=10, fill=(168, 216, 242), outline=(110, 78, 52), width=12)
    for x in range(216, 380, 48):
        d.line([(x, 680), (x, 920)], fill=(70, 70, 78), width=7)
    # lampu dinding + plakat
    d.ellipse([726, 640, 786, 700], fill=(255, 244, 200), outline=INK, width=5)
    if dusk:
        for r, a in [(150, 36), (100, 52)]:
            d.ellipse([756 - r, 670 - r, 756 + r, 670 + r], fill=(255, 220, 130, a))
    d.rounded_rectangle([726, 760, 836, 822], radius=8, fill=(52, 58, 52), outline=INK, width=4)
    f = font(34)
    d.text((742, 772), "KEL. RT 05", font=f, fill=(240, 220, 150))
    # lantai ubin halaman
    tiled_floor(d, 1190, (216, 210, 196), (178, 170, 154))
    d.rectangle([0, 1190, CW, 1236], fill=(0, 0, 0, 34))
    # rumput strip + jalan
    d.rectangle([0, 2040, CW, 2110], fill=(96, 184, 96))
    d.rectangle([0, 2110, CW, CH], fill=(92, 96, 104))
    d.rectangle([0, 2110, CW, 2146], fill=(205, 205, 205))
    for x in range(-30, CW, 230):
        d.rounded_rectangle([x, 2206, x + 130, 2236], radius=12, fill=(245, 245, 245))
    # pagar gerbang kanan + pilar bata
    d.rectangle([1046, 800, CW, 1560], fill=(44, 96, 66))
    for x in range(1072, CW, 44):
        d.rectangle([x, 820, x + 17, 1540], fill=(30, 72, 48))
    d.rectangle([1046, 800, CW, 842], fill=(30, 72, 48))
    d.rectangle([1046, 1480, CW, 1560], fill=(30, 72, 48))
    # pilar bata
    d.rectangle([946, 780, 1052, 1580], fill=(178, 92, 70), outline=INK, width=5)
    for y in range(820, 1580, 56):
        d.line([(946, y), (1052, y)], fill=(150, 72, 54), width=4)
    d.rectangle([932, 742, 1066, 792], fill=(210, 205, 195), outline=INK, width=5)
    d.rounded_rectangle([958, 920, 1042, 992], radius=8, fill=(46, 130, 76), outline=WHITE, width=4)
    d.text((972, 936), "NO. 14", font=font(33), fill=WHITE)
    # pot tanaman
    plant_pot(d, 150, 1245, 1.0)
    plant_pot(d, 850, 1245, 0.92)
    if dusk:
        overlay = gradient(CW, CH, (255, 140, 60), (120, 60, 90)).convert("RGBA")
        overlay.putalpha(52)
        img.paste(overlay, (0, 0), overlay)
    return img

def bg_interior(sepia=False):
    if sepia:
        img = gradient(CW, CH, (222, 192, 146), (196, 158, 112))
        wall_line, floor, floor_line = (200, 168, 120), (168, 124, 92), (138, 100, 72)
    else:
        img = gradient(CW, CH, (246, 228, 196), (236, 210, 172))
        wall_line, floor, floor_line = (230, 204, 164), (198, 152, 120), (166, 122, 94)
    d = ImageDraw.Draw(img, "RGBA")
    for x in range(0, CW, 162):
        d.line([(x, 0), (x, 1500)], fill=wall_line, width=4)
    # jendela berjeruji + gorden oranye
    d.rounded_rectangle([300, 330, 996, 1080], radius=14, fill=(255, 196, 120),
                        outline=(120, 82, 52), width=16)
    d.polygon([(300, 330), (470, 330), (420, 1080), (300, 1080)], fill=(240, 150, 70, 215))
    d.polygon([(996, 330), (826, 330), (876, 1080), (996, 1080)], fill=(240, 150, 70, 215))
    for x in range(420, 900, 96):
        d.line([(x, 330), (x, 1080)], fill=(80, 66, 58), width=10)
    d.rectangle([270, 1080, 1026, 1122], fill=(210, 200, 188), outline=INK, width=4)
    # lukisan
    d.rounded_rectangle([90, 420, 250, 620], radius=8, fill=WHITE, outline=(120, 82, 52), width=10)
    d.ellipse([128, 462, 182, 516], fill=(255, 205, 80))
    d.polygon([(104, 600), (170, 510), (236, 600)], fill=(96, 184, 96))
    # lampu gantung
    d.line([(648, 0), (648, 150)], fill=INK, width=7)
    d.polygon([(562, 252), (734, 252), (682, 150), (614, 150)], fill=(240, 180, 60), outline=INK, width=5)
    d.ellipse([606, 240, 690, 300], fill=(255, 242, 190))
    # lantai
    tiled_floor(d, 1500, floor, floor_line)
    d.rectangle([0, 1500, CW, 1546], fill=(0, 0, 0, 36))
    # meja kecil + mug kiri
    d.ellipse([60, 1560, 380, 1650], fill=(128, 84, 54), outline=INK, width=5)
    d.rectangle([196, 1640, 244, 1900], fill=(100, 64, 40))
    d.ellipse([130, 1886, 310, 1930], fill=(100, 64, 40))
    d.rounded_rectangle([150, 1492, 216, 1566], radius=10, fill=WHITE, outline=INK, width=5)
    d.arc([206, 1506, 252, 1554], 270, 90, fill=INK, width=7)
    # vignette
    vig = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vig)
    vd.ellipse([-420, -300, CW + 420, CH + 300], fill=(0, 0, 0, 0))
    vig = vig.filter(ImageFilter.GaussianBlur(180))
    # balik: gelapkan tepi dengan overlay hitam berlubang
    dark = Image.new("RGBA", (CW, CH), (40, 24, 10, 120))
    mask = Image.new("L", (CW, CH), 0)
    ImageDraw.Draw(mask).ellipse([-260, -180, CW + 260, CH + 180], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(200))
    img.paste(Image.new("RGB", (CW, CH), (40, 24, 10)), (0, 0),
              Image.eval(mask, lambda v: int((255 - v) * 0.55)))
    return img

# ---------------- props ----------------

def motorbike():
    img = Image.new("RGBA", (760, 600), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # bayangan
    sh = Image.new("RGBA", (760, 600), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([60, 500, 720, 575], fill=(0, 0, 0, 80))
    img.paste(sh.filter(ImageFilter.GaussianBlur(14)), (0, 0),
              sh.filter(ImageFilter.GaussianBlur(14)))
    d = ImageDraw.Draw(img)
    # roda
    for cx in (150, 610):
        d.ellipse([cx - 92, 392, cx + 92, 576], fill=(36, 36, 42), outline=INK, width=6)
        d.ellipse([cx - 40, 444, cx + 40, 524], fill=(190, 195, 205), outline=INK, width=5)
        d.ellipse([cx - 13, 471, cx + 13, 497], fill=(90, 95, 105))
    # bodi bawah + dek
    d.polygon([(120, 470), (300, 470), (340, 400), (560, 400), (640, 470), (560, 505), (220, 505)],
              fill=(205, 44, 44), outline=INK, width=6)
    # bodi belakang + jok
    d.rounded_rectangle([330, 300, 640, 430], radius=36, fill=(222, 52, 52), outline=INK, width=6)
    d.rounded_rectangle([360, 268, 610, 322], radius=26, fill=(52, 52, 60), outline=INK, width=6)
    # box pengantar
    d.rounded_rectangle([470, 96, 730, 272], radius=18, fill=(205, 52, 52), outline=INK, width=6)
    d.rectangle([470, 160, 730, 182], fill=(170, 36, 36))
    d.rounded_rectangle([560, 196, 640, 240], radius=8, fill=(240, 240, 240), outline=INK, width=4)
    # perisai depan + stang + spion
    d.polygon([(120, 470), (150, 250), (250, 220), (300, 400), (260, 470)],
              fill=(222, 52, 52), outline=INK, width=6)
    d.ellipse([168, 262, 238, 332], fill=(255, 244, 190), outline=INK, width=6)
    d.line([(215, 235), (290, 165)], fill=INK, width=13)
    d.line([(290, 165), (360, 150)], fill=INK, width=13)
    d.line([(300, 160), (320, 96)], fill=INK, width=8)
    d.ellipse([292, 58, 352, 104], fill=(190, 220, 240), outline=INK, width=5)
    # knalpot + plat
    d.rounded_rectangle([470, 478, 660, 522], radius=20, fill=(175, 180, 190), outline=INK, width=5)
    d.rounded_rectangle([636, 420, 742, 478], radius=8, fill=(30, 30, 36), outline=WHITE, width=4)
    d.text((652, 432), "B 4RU", font=font(38), fill=WHITE)
    # lampu belakang
    d.rounded_rectangle([618, 352, 668, 396], radius=10, fill=(255, 90, 80), outline=INK, width=4)
    return img

def chair():
    img = Image.new("RGBA", (520, 760), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    sh = Image.new("RGBA", (520, 760), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([50, 680, 480, 745], fill=(0, 0, 0, 80))
    img.paste(sh.filter(ImageFilter.GaussianBlur(12)), (0, 0),
              sh.filter(ImageFilter.GaussianBlur(12)))
    d = ImageDraw.Draw(img)
    # sandaran
    d.rounded_rectangle([70, 30, 450, 430], radius=26, fill=(146, 96, 60), outline=INK, width=6)
    d.rounded_rectangle([112, 78, 408, 382], radius=20, fill=(168, 116, 76), outline=(110, 72, 42), width=5)
    # dudukan + bantalan merah
    d.polygon([(50, 470), (470, 470), (440, 540), (80, 540)], fill=(146, 96, 60), outline=INK, width=6)
    d.rounded_rectangle([66, 428, 454, 486], radius=20, fill=(205, 52, 52), outline=INK, width=6)
    # kaki
    for x in (96, 392):
        d.rectangle([x, 536, x + 34, 716], fill=(120, 78, 48), outline=INK, width=5)
    return img

SHADOW = None
def shadow_sprite():
    global SHADOW
    if SHADOW is None:
        s = Image.new("RGBA", (420, 110), (0, 0, 0, 0))
        ImageDraw.Draw(s).ellipse([10, 10, 410, 100], fill=(0, 0, 0, 86))
        SHADOW = s.filter(ImageFilter.GaussianBlur(13))
    return SHADOW

# ---------------- kartu & bubble ----------------

def card_base(w, h, radius=34):
    img = Image.new("RGBA", (w + 24, h + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([16, 18, w + 16, h + 18], radius=radius, fill=(0, 0, 0, 70))
    d.rounded_rectangle([8, 8, w + 8, h + 8], radius=radius, fill=(253, 251, 246),
                        outline=INK, width=7)
    return img

def center_text(d, cx, y, text, f, fill):
    d.text((cx - d.textlength(text, font=f) / 2, y), text, font=f, fill=fill)

def debt_card():
    img = card_base(880, 430)
    d = ImageDraw.Draw(img)
    center_text(d, 452, 44, "UTANG KE GUE", font(76), INK)
    d.line([(70, 168), (834, 168)], fill=(210, 205, 195), width=5)
    d.text((84, 206), "Dibayar", font=font(60), fill=(90, 90, 96))
    t = "Rp 0"
    d.text((820 - d.textlength(t, font=font(66)), 200), t, font=font(66), fill=RED)
    d.line([(70, 306), (834, 306)], fill=(210, 205, 195), width=5)
    d.text((84, 340), "Status", font=font(60), fill=(90, 90, 96))
    t = "BELUM"
    d.text((820 - d.textlength(t, font=font(66)), 334), t, font=font(66), fill=RED)
    return img

def calendar_card():
    img = card_base(760, 520)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, 768, 150], radius=34, fill=RED)
    d.rectangle([8, 110, 768, 150], fill=RED)
    center_text(d, 392, 38, "JULI", font(84), WHITE)
    center_text(d, 392, 196, "JATUH TEMPO", font(56), (90, 90, 96))
    center_text(d, 392, 268, "10", font(190), INK)
    return img

def excuse_card(rows_visible=3):
    img = card_base(900, 560)
    d = ImageDraw.Draw(img)
    center_text(d, 462, 40, "ALASANNYA SELALU:", font(64), INK)
    rows = ["LAGI KRISIS", "BELUM GAJIAN", "MAKAN AJA SUSAH"]
    for i, row in enumerate(rows[:rows_visible]):
        y = 150 + i * 132
        d.rounded_rectangle([64, y, 860, y + 108], radius=26,
                            fill=(253, 246, 238), outline=(190, 180, 168), width=5)
        d.text((104, y + 24), f"{i + 1}.", font=font(58), fill=INK)
        center_text(d, 500, y + 22, row, font(60), RED)
    return img

def dilemma_card():
    img = card_base(860, 240)
    d = ImageDraw.Draw(img)
    center_text(d, 442, 84, "MAU NEKAT? SERBA SALAH", font(58), INK)
    return img

def question_card():
    img = card_base(940, 470)
    d = ImageDraw.Draw(img)
    center_text(d, 482, 52, "BIAR DIA SADAR", font(72), INK)
    center_text(d, 482, 142, "& MAU BAYAR UTANG?", font(72), INK)
    d.rounded_rectangle([150, 272, 814, 404], radius=30, fill=(46, 116, 220), outline=INK, width=6)
    center_text(d, 482, 300, "TRIKNYA APA?", font(76), WHITE)
    return img

def stamp(text, size=84):
    f = font(size)
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    tw = int(tmp.textlength(text, font=f))
    img = Image.new("RGBA", (tw + 100, size + 92), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, tw + 92, size + 84], radius=24, outline=RED + (238,), width=11)
    d.rounded_rectangle([27, 27, tw + 73, size + 65], radius=16, outline=RED + (238,), width=5)
    d.text((50, 40), text, font=f, fill=RED + (238,))
    return img.rotate(11, expand=True, resample=Image.BICUBIC)

def bubble(lines, tail_side="right"):
    """lines: list of string; kata di antara *...* berwarna merah."""
    f = font(58)
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    parsed = []
    for ln in lines:
        words, red = [], False
        for tok in ln.split(" "):
            if "*" in tok:
                words.append((tok.replace("*", ""), RED))
                red = tok.count("*") % 2 == 1 and not tok.startswith("*")
                if tok.startswith("*") and tok.count("*") == 1:
                    red = True
            else:
                words.append((tok, RED if red else INK))
        parsed.append(words)
    def line_w(words):
        return sum(tmp.textlength(w + " ", font=f) for w, _ in words)
    bw = int(max(line_w(w) for w in parsed)) + 92
    bh = len(parsed) * 78 + 58
    img = Image.new("RGBA", (bw, bh + 110), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    tx = bw * (0.74 if tail_side == "right" else 0.26)
    d.polygon([(tx - 40, bh - 6), (tx + 48, bh - 6), (tx + 8, bh + 102)],
              fill=WHITE, outline=INK, width=7)
    d.rounded_rectangle([6, 6, bw - 6, bh], radius=48, fill=WHITE, outline=INK, width=7)
    y = 34
    for words in parsed:
        x = (bw - line_w(words)) / 2
        for w, color in words:
            d.text((x, y), w, font=f, fill=color)
            x += d.textlength(w + " ", font=f)
        y += 78
    return img

def thought_bubbles(img, cx, cy, t):
    d = ImageDraw.Draw(img, "RGBA")
    for i, (dx, dy, r) in enumerate([(0, 0, 26), (52, -62, 40), (128, -138, 58)]):
        s = pop_scale((t - 0.5 - i * 0.22) / 0.25)
        if s <= 0:
            continue
        rr = r * s
        d.ellipse([cx + dx - rr, cy + dy - rr, cx + dx + rr, cy + dy + rr],
                  fill=(255, 255, 255, 235), outline=INK, width=5)

def sparkles(d, cx, cy, t, radius=210):
    for i in range(7):
        ang = t * 2.0 + i * math.pi * 2 / 7
        r = radius + 34 * math.sin(t * 5 + i)
        x, y = cx + r * math.cos(ang), cy + r * 0.7 * math.sin(ang)
        s = 21 + 9 * math.sin(t * 7 + i * 1.7)
        d.polygon([(x, y - s), (x + s * 0.32, y - s * 0.32), (x + s, y),
                   (x + s * 0.32, y + s * 0.32), (x, y + s),
                   (x - s * 0.32, y + s * 0.32), (x - s, y),
                   (x - s * 0.32, y - s * 0.32)],
                  fill=(255, 214, 64), outline=(200, 150, 20), width=3)

# ---------------- karakter v2 ----------------

# pose: (siku L, tangan L, siku R, tangan R) offset dalam satuan tinggi,
# x positif = ke luar dari bahu; akan dicerminkan untuk sisi kiri.
POSES = {
    "stand":   ((0.10, 0.15), (0.13, 0.29), (0.10, 0.15), (0.13, 0.29)),
    "beg":     ((0.14, 0.14), (-0.02, 0.12), (0.14, 0.14), (-0.02, 0.12)),
    "point":   ((0.10, 0.15), (0.13, 0.29), (0.21, 0.01), (0.40, -0.03)),
    "cross":   ((0.11, 0.16), (-0.15, 0.09), (0.11, 0.16), (-0.15, 0.13)),
    "shrug":   ((0.18, 0.09), (0.26, -0.09), (0.18, 0.09), (0.26, -0.09)),
    "hips":    ((0.21, 0.13), (0.06, 0.23), (0.21, 0.13), (0.06, 0.23)),
    "phone":   ((0.11, 0.17), (-0.01, 0.09), (0.11, 0.17), (-0.01, 0.09)),
    "wave":    ((0.10, 0.15), (0.13, 0.29), (0.19, -0.07), (0.28, -0.26)),
    "think":   ((0.10, 0.15), (0.13, 0.29), (0.17, 0.15), (0.03, -0.11)),
    "laugh":   ((0.15, 0.15), (0.03, 0.21), (0.15, 0.15), (0.03, 0.21)),
    "sit":     ((0.13, 0.13), (0.11, 0.25), (0.13, 0.13), (0.11, 0.25)),
}

def draw_char(img, cx, gy, h, who, expr, pose, t, mouth=0.0, blink=False,
              flip=False, walk=None, sit=False, seed=0):
    d = ImageDraw.Draw(img, "RGBA")
    u = h  # satuan
    bob = math.sin(t * 2.6 + seed) * 0.006 * u
    if walk is not None:
        bob = -abs(math.sin(walk)) * 0.018 * u
    if expr == "laugh":
        bob += math.sin(t * 16) * 0.008 * u
    # bayangan
    sh = shadow_sprite()
    sw = int(0.62 * u)
    sh2 = sh.resize((sw, int(sw * 110 / 420)), Image.BICUBIC)
    img.paste(sh2, (int(cx - sw / 2), int(gy - sh2.height * 0.62)), sh2)
    d = ImageDraw.Draw(img, "RGBA")
    hip_y = gy - (0.30 if sit else 0.27) * u + bob
    shoulder_y = gy - 0.565 * u + bob
    head_r = 0.235 * u
    head_cy = gy - 0.775 * u + bob
    tilt = math.sin(t * 1.7 + seed) * 0.012 * u
    if expr in ("pleading", "sad"):
        tilt += 0.02 * u
    head_cx = cx + tilt
    pants = (58, 64, 92) if who == "aku" else (96, 76, 56)
    lw = max(5, int(0.030 * u))  # ketebalan outline
    # kaki
    if sit:
        for s in (-1, 1):
            knee = (cx + s * 0.115 * u, hip_y + 0.035 * u)
            foot = (cx + s * 0.125 * u, gy)
            d.line([(cx + s * 0.07 * u, hip_y), knee], fill=pants, width=int(0.052 * u))
            d.line([knee, (foot[0], foot[1] - 0.02 * u)], fill=pants, width=int(0.046 * u))
            d.ellipse([foot[0] - 0.055 * u, foot[1] - 0.032 * u,
                       foot[0] + 0.065 * u, foot[1] + 0.008 * u],
                      fill=(42, 42, 48), outline=INK, width=4)
    else:
        for s in (-1, 1):
            swing = math.sin(walk + (0 if s < 0 else math.pi)) if walk is not None else 0
            foot_x = cx + s * 0.085 * u + swing * 0.11 * u
            foot_y = gy - max(0.0, math.cos(walk + (0 if s < 0 else math.pi))) * 0.045 * u \
                if walk is not None else gy
            knee_x = (cx + s * 0.07 * u + foot_x) / 2
            knee_y = (hip_y + foot_y) / 2
            d.line([(cx + s * 0.07 * u, hip_y), (knee_x, knee_y), (foot_x, foot_y - 0.02 * u)],
                   fill=pants, width=int(0.048 * u), joint="curve")
            d.ellipse([foot_x - 0.055 * u, foot_y - 0.034 * u,
                       foot_x + 0.068 * u, foot_y + 0.006 * u],
                      fill=(42, 42, 48), outline=INK, width=4)
    # torso + pola baju via mask (hanya area torso, biar cepat)
    torso = [(cx - 0.175 * u, shoulder_y), (cx + 0.175 * u, shoulder_y),
             (cx + 0.145 * u, hip_y + 0.03 * u), (cx - 0.145 * u, hip_y + 0.03 * u)]
    bx0, by0 = int(cx - 0.22 * u), int(shoulder_y - 6)
    bw, bh = int(0.44 * u), int(hip_y + 0.05 * u - by0)
    mask = Image.new("L", (bw, bh), 0)
    ImageDraw.Draw(mask).polygon([(x - bx0, y - by0) for x, y in torso], fill=255)
    pattern = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pattern)
    cx, shoulder_y, hip_y = cx - bx0, shoulder_y - by0, hip_y - by0
    if who == "aku":
        pd.rectangle([cx - 0.2 * u, shoulder_y, cx + 0.2 * u, hip_y + 0.04 * u],
                     fill=(246, 248, 252, 255))
        yy = shoulder_y + 0.035 * u
        while yy < hip_y + 0.03 * u:
            pd.rectangle([cx - 0.2 * u, yy, cx + 0.2 * u, yy + 0.034 * u],
                         fill=(66, 124, 214, 255))
            yy += 0.068 * u
        shirt_base = (66, 124, 214)
    else:
        pd.rectangle([cx - 0.2 * u, shoulder_y, cx + 0.2 * u, hip_y + 0.04 * u],
                     fill=(244, 142, 30, 255))
        # motif batik: daun hijau + bunga krem
        rows = 4
        for ri in range(rows):
            yy = shoulder_y + (0.05 + ri * 0.062) * u
            for xx in (cx - 0.11 * u, cx + 0.0 * u, cx + 0.11 * u):
                xx += (0.028 * u if ri % 2 else -0.01 * u)
                pd.ellipse([xx - 0.030 * u, yy - 0.016 * u, xx + 0.030 * u, yy + 0.016 * u],
                           fill=(62, 148, 84, 255))
                pd.ellipse([xx - 0.013 * u, yy - 0.013 * u, xx + 0.013 * u, yy + 0.013 * u],
                           fill=(255, 238, 200, 255))
                pd.ellipse([xx - 0.006 * u, yy - 0.006 * u, xx + 0.006 * u, yy + 0.006 * u],
                           fill=(200, 90, 30, 255))
        # belahan kancing tengah
        pd.rectangle([cx - 0.026 * u, shoulder_y, cx + 0.026 * u, hip_y + 0.04 * u],
                     fill=(255, 246, 232, 255))
        shirt_base = (244, 142, 30)
    img.paste(pattern, (bx0, by0), mask)
    cx, shoulder_y, hip_y = cx + bx0, shoulder_y + by0, hip_y + by0
    d = ImageDraw.Draw(img, "RGBA")
    d.polygon(torso, outline=INK, width=lw)
    if who == "aku":  # saku
        d.rounded_rectangle([cx + 0.055 * u, shoulder_y + 0.07 * u,
                             cx + 0.125 * u, shoulder_y + 0.135 * u],
                            radius=int(0.012 * u), outline=INK, width=4)
    # lengan
    le, lh, re_, rh = POSES[pose]
    gesture = math.sin(t * 6.2 + seed) * 0.012 * u if mouth > 0.08 else 0
    for s, (eo, ho) in ((-1, (le, lh)), (1, (re_, rh))):
        sh_x, sh_y = cx + s * 0.155 * u, shoulder_y + 0.03 * u
        el = (sh_x + s * eo[0] * u, sh_y + eo[1] * u)
        ha = (sh_x + s * ho[0] * u, sh_y + ho[1] * u + (gesture if s > 0 else -gesture * 0.6))
        if walk is not None:
            ha = (ha[0] + math.sin(walk + (math.pi if s < 0 else 0)) * 0.07 * u, ha[1])
        if pose == "wave" and s > 0:
            ha = (ha[0] + math.sin(t * 9) * 0.035 * u, ha[1])
        d.line([(sh_x, sh_y), el], fill=INK, width=int(0.052 * u))
        d.line([el, ha], fill=INK, width=int(0.048 * u))
        mx = sh_x + (el[0] - sh_x) * 0.55
        my = sh_y + (el[1] - sh_y) * 0.55
        d.line([(sh_x, sh_y), el], fill=SKIN, width=int(0.036 * u))
        d.line([(sh_x, sh_y), (mx, my)], fill=shirt_base, width=int(0.056 * u))
        d.line([el, ha], fill=SKIN, width=int(0.034 * u))
        hr = 0.034 * u
        d.ellipse([ha[0] - hr, ha[1] - hr, ha[0] + hr, ha[1] + hr],
                  fill=SKIN, outline=INK, width=4)
    if pose == "phone":
        px, py = cx, shoulder_y + 0.10 * u
        d.rounded_rectangle([px - 0.055 * u, py - 0.10 * u, px + 0.055 * u, py + 0.10 * u],
                            radius=int(0.018 * u), fill=(35, 35, 42), outline=INK, width=5)
        d.rounded_rectangle([px - 0.042 * u, py - 0.082 * u, px + 0.042 * u, py + 0.062 * u],
                            radius=int(0.01 * u), fill=(160, 220, 255))
    # telinga + kepala
    for s in (-1, 1):
        exx = head_cx + s * head_r * 0.98
        d.ellipse([exx - 0.036 * u, head_cy - 0.01 * u, exx + 0.036 * u, head_cy + 0.07 * u],
                  fill=WHITE, outline=INK, width=5)
    d.ellipse([head_cx - head_r, head_cy - head_r, head_cx + head_r, head_cy + head_r],
              fill=WHITE, outline=INK, width=lw + 2)
    # rambut cap hitam dengan poni bergelombang
    hair = []
    for i in range(25):
        ang = math.pi + i / 24 * math.pi  # setengah lingkaran atas
        hair.append((head_cx + head_r * math.cos(ang), head_cy + head_r * math.sin(ang)))
    for i in range(24, -1, -1):
        fx = -1 + i / 12
        wave_y = head_cy - head_r * (0.42 + 0.16 * math.cos(fx * math.pi * 1.6))
        hair.append((head_cx + fx * head_r * 0.99, wave_y))
    d.polygon(hair, fill=(38, 34, 40))
    draw_face(d, head_cx, head_cy, u, expr, mouth, blink, who)
    return head_cx, head_cy

def draw_face(d, cx, cy, u, expr, mouth, blink, who):
    ex = 0.088 * u
    ey = cy + 0.015 * u
    bw = max(5, int(0.016 * u))
    # alis
    if expr in ("angry", "annoyed"):
        d.line([(cx - ex - 0.055 * u, cy - 0.105 * u), (cx - ex + 0.048 * u, cy - 0.062 * u)],
               fill=INK, width=bw + 3)
        d.line([(cx + ex + 0.055 * u, cy - 0.105 * u), (cx + ex - 0.048 * u, cy - 0.062 * u)],
               fill=INK, width=bw + 3)
    elif expr in ("pleading", "sad"):
        for s in (-1, 1):
            d.arc([cx + s * ex - 0.055 * u, cy - 0.125 * u, cx + s * ex + 0.055 * u, cy - 0.055 * u],
                  200, 340, fill=INK, width=bw)
    elif expr not in ("laugh",):
        for s in (-1, 1):
            d.arc([cx + s * ex - 0.052 * u, cy - 0.118 * u, cx + s * ex + 0.052 * u, cy - 0.052 * u],
                  205, 335, fill=INK, width=bw)
    # mata
    if blink or expr in ("smug", "deadpan", "sad"):
        for s in (-1, 1):
            d.arc([cx + s * ex - 0.045 * u, ey - 0.035 * u, cx + s * ex + 0.045 * u, ey + 0.04 * u],
                  15, 165, fill=INK, width=bw + 2)
    elif expr == "laugh":
        for s in (-1, 1):
            x0 = cx + s * ex
            d.line([(x0 - 0.042 * u, ey - 0.038 * u), (x0 + 0.042 * u, ey + 0.038 * u)],
                   fill=INK, width=bw + 4)
            d.line([(x0 - 0.042 * u, ey + 0.038 * u), (x0 + 0.042 * u, ey - 0.038 * u)],
                   fill=INK, width=bw + 4)
    elif expr == "shocked":
        for s in (-1, 1):
            d.ellipse([cx + s * ex - 0.042 * u, ey - 0.05 * u, cx + s * ex + 0.042 * u, ey + 0.05 * u],
                      fill=WHITE, outline=INK, width=5)
            d.ellipse([cx + s * ex - 0.014 * u, ey - 0.014 * u, cx + s * ex + 0.014 * u, ey + 0.014 * u],
                      fill=INK)
    else:
        for s in (-1, 1):
            d.ellipse([cx + s * ex - 0.020 * u, ey - 0.027 * u, cx + s * ex + 0.020 * u, ey + 0.027 * u],
                      fill=INK)
            d.ellipse([cx + s * ex - 0.008 * u, ey - 0.020 * u, cx + s * ex + 0.006 * u, ey - 0.006 * u],
                      fill=WHITE)
    # hidung
    d.arc([cx - 0.018 * u, cy + 0.045 * u, cx + 0.024 * u, cy + 0.095 * u],
          300, 120, fill=INK, width=max(4, bw - 2))
    # kumis
    if who == "tetangga":
        d.arc([cx - 0.135 * u, cy + 0.055 * u, cx + 0.005 * u, cy + 0.155 * u],
              295, 100, fill=INK, width=int(0.026 * u))
        d.arc([cx - 0.005 * u, cy + 0.055 * u, cx + 0.135 * u, cy + 0.155 * u],
              80, 245, fill=INK, width=int(0.026 * u))
    # mulut
    my = cy + 0.128 * u
    if expr == "laugh":
        d.pieslice([cx - 0.105 * u, my - 0.075 * u, cx + 0.105 * u, my + 0.115 * u],
                   0, 180, fill=(120, 44, 44), outline=INK, width=6)
        d.rectangle([cx - 0.105 * u, my - 0.012 * u, cx + 0.105 * u, my + 0.028 * u], fill=WHITE)
        d.line([(cx - 0.105 * u, my - 0.012 * u), (cx + 0.105 * u, my - 0.012 * u)],
               fill=INK, width=5)
        d.ellipse([cx - 0.045 * u, my + 0.055 * u, cx + 0.045 * u, my + 0.105 * u],
                  fill=(240, 110, 130))
    elif expr == "grin":
        d.rounded_rectangle([cx - 0.095 * u, my - 0.035 * u, cx + 0.095 * u, my + 0.045 * u],
                            radius=int(0.03 * u), fill=WHITE, outline=INK, width=6)
        for fx in (-0.048, 0.0, 0.048):
            d.line([(cx + fx * u, my - 0.035 * u), (cx + fx * u, my + 0.045 * u)],
                   fill=INK, width=4)
        d.line([(cx - 0.095 * u, my + 0.005 * u), (cx + 0.095 * u, my + 0.005 * u)],
                fill=INK, width=4)
    elif mouth > 0.06:
        oh = 0.018 * u + mouth * 0.055 * u
        d.ellipse([cx - 0.042 * u, my - oh * 0.45, cx + 0.042 * u, my + oh],
                  fill=(140, 60, 60), outline=INK, width=5)
    elif expr in ("smile", "pleading"):
        d.arc([cx - 0.068 * u, my - 0.045 * u, cx + 0.068 * u, my + 0.05 * u],
              15, 165, fill=INK, width=bw + 2)
    elif expr == "smug":
        d.arc([cx - 0.012 * u, my - 0.04 * u, cx + 0.088 * u, my + 0.04 * u],
              20, 130, fill=INK, width=bw + 2)
    elif expr in ("angry", "annoyed", "sad"):
        d.arc([cx - 0.058 * u, my + 0.005 * u, cx + 0.058 * u, my + 0.08 * u],
              200, 340, fill=INK, width=bw + 2)
    elif expr == "shocked":
        d.ellipse([cx - 0.032 * u, my - 0.02 * u, cx + 0.032 * u, my + 0.05 * u],
                  fill=(140, 60, 60), outline=INK, width=5)
    else:
        d.line([(cx - 0.052 * u, my + 0.012 * u), (cx + 0.052 * u, my + 0.012 * u)],
               fill=INK, width=bw + 2)

# ---------------- adegan ----------------

GY = 1780
HH = 780
SCENES = [
    dict(bg="yard", line=1,
         text="Tetanggaku ngutang lima ratus ribu, dan sampai sekarang belum dibayar sepeser pun.",
         cam=(648, 1152, 1.0, 648, 1220, 1.18),
         chars=[dict(who="aku", x=400, pose="stand", expr="neutral", speaker=True, seed=1),
                dict(who="tetangga", x=905, pose="beg", expr="pleading", seed=2)],
         cards=[("debt", 648, 470, 0.55, 1.0)]),
    dict(bg="yard", line=2,
         text="Dia malah bilang, santai aja, uang segitu doang kok ditagih terus.",
         cam=(905, 1176, 1.95, 885, 1158, 2.18),
         chars=[dict(who="aku", x=380, pose="stand", expr="neutral", seed=1),
                dict(who="tetangga", x=905, pose="laugh", expr="laugh", speaker=True, seed=2)],
         bubble=(["Santai aja, uang *segitu*", "doang kok ditagih terus."], 875, 775, "right", 0.5, 0.56)),
    dict(bg="interior_sepia", line=3,
         text="Padahal dulu dia datang malam-malam, katanya kepepet banget buat keluarga.",
         cam=(700, 1250, 1.28, 770, 1196, 1.52),
         chars=[dict(who="aku", x=320, pose="stand", expr="neutral", seed=1),
                dict(who="tetangga", x=790, pose="beg", expr="pleading", speaker=True, seed=2)],
         bubble=(["Kepepet banget,", "buat *keluarga*..."], 770, 620, "right", 0.6, 0.9)),
    dict(bg="yard", line=4,
         text="Janji bayar tanggal sepuluh. Lewat berbulan-bulan, tidak ada kabar sama sekali.",
         cam=(648, 1240, 1.22, 648, 1224, 1.34),
         chars=[dict(who="aku", x=455, pose="stand", expr="sad", speaker=True, seed=1)],
         cards=[("calendar", 795, 625, 0.4, 0.96),
                ("stamp_lewat", 795, 680, 2.55, 1.0)],
         shake=2.55),
    dict(bg="yard", line=5,
         text="Alasannya selalu sama. Lagi krisis, belum gajian, makan aja susah.",
         cam=(560, 1080, 1.5, 575, 1064, 1.62),
         chars=[dict(who="aku", x=445, pose="point", expr="angry", speaker=True, seed=1),
                dict(who="tetangga", x=1035, pose="stand", expr="grin", seed=2)],
         cards=[("excuse0", 575, 585, 0.45, 0.9),
                ("excuse1", 575, 585, 1.55, 0.9),
                ("excuse2", 575, 585, 2.45, 0.9),
                ("excuse3", 575, 585, 3.35, 0.9)]),
    dict(bg="yard", line=6,
         text="Tapi minggu lalu, dia pamer motor baru di depan rumahku.",
         cam=(648, 1180, 1.05, 648, 1240, 1.2),
         chars=[dict(who="aku", x=345, pose="stand", expr="shocked", speaker=True, seed=1),
                dict(who="tetangga", x=1025, pose="hips", expr="grin", seed=2)],
         prop=("motor", 790, 1605, 0.55, 1.02), sparkle=(790, 1420)),
    dict(bg="yard", line=7,
         text="Pas aku tagih baik-baik, dia malah bilang aku pelit.",
         cam=(648, 1260, 1.26, 648, 1244, 1.38),
         chars=[dict(who="aku", x=400, pose="point", expr="angry", seed=1),
                dict(who="tetangga", x=905, pose="cross", expr="smug", speaker=True, seed=2)],
         bubble=(["Kamu *pelit* banget sih!"], 765, 655, "right", 1.15, 0.8)),
    dict(bg="yard", line=8,
         text="Bulan depannya dia datang lagi. Kali ini mau pinjam sejuta.",
         cam=(648, 1260, 1.2, 648, 1244, 1.32),
         chars=[dict(who="aku", x=400, pose="cross", expr="deadpan", seed=1),
                dict(who="tetangga", x=885, x_from=1330, pose="beg", expr="pleading",
                     speaker=True, seed=2)],
         bubble=(["Pinjam *sejuta* dong..."], 765, 655, "right", 1.5, 0.8)),
    dict(bg="yard_dusk", line=9,
         text="Aku bilang, yang kemarin saja belum balik. Dia jawab, ya sudah, berarti impas.",
         cam=(648, 1260, 1.26, 648, 1244, 1.4),
         chars=[dict(who="aku", x=400, pose="shrug", expr="deadpan", seed=1),
                dict(who="tetangga", x=905, pose="hips", expr="smug", speaker=True, seed=2)],
         bubble=(["Ya sudah, berarti *impas*."], 765, 655, "right", 2.75, 0.8),
         cards=[("stamp_impas", 648, 1360, 3.6, 0.95)], shake=3.6),
    dict(bg="interior", line=10,
         text="Mau nekat nagih terus, serba salah. Mau diikhlaskan, kok sakit hati.",
         cam=(648, 1280, 1.22, 648, 1264, 1.34),
         chars=[dict(who="aku", x=648, gy=1806, h=720, pose="sit", expr="sad",
                     speaker=True, sit=True, seed=1)],
         prop=("chair", 648, 1501, 0.0, 1.05),
         cards=[("dilemma", 648, 470, 0.6, 0.98)], thought=(760, 1010)),
    dict(bg="yard_dusk", line=11,
         text="Menurut kalian, biar dia sadar dan mau bayar utang, triknya apa?",
         cam=(648, 1075, 1.0, 648, 1152, 1.07),
         chars=[dict(who="aku", x=425, gy=1560, h=520, pose="sit", expr="neutral",
                     speaker=True, sit=True, seed=1),
                dict(who="tetangga", x=975, gy=1910, h=800, pose="laugh", expr="laugh", seed=2)],
         prop=("chair_small", 425, 1338, 0.0, 0.76),
         prop2=("motor", 690, 1745, 0.0, 0.92),
         cards=[("question", 648, 790, 0.7, 0.98)]),
]

def paste_center(img, sprite, cx, cy, scale=1.0):
    if scale <= 0.01:
        return
    if scale != 1.0:
        sprite = sprite.resize((max(1, int(sprite.width * scale)),
                                max(1, int(sprite.height * scale))), Image.BICUBIC)
    img.paste(sprite, (int(cx - sprite.width / 2), int(cy - sprite.height / 2)), sprite)

def caption_word(text, t, vd):
    """Kata caption saat ini + progres pop-nya."""
    words = text.replace(".", "").replace(",", "").replace("?", "").split()
    weights = [len(w) + 2 for w in words]
    total_w = sum(weights)
    local = t - 0.45
    if local < 0:
        return None, 0.0
    acc = 0.0
    for w, wt in zip(words, weights):
        dur = vd * wt / total_w
        if local < acc + dur:
            return w, (local - acc) / max(dur, 0.01)
        acc += dur
    return words[-1], 1.0

def draw_caption(img, word, prog):
    if not word:
        return
    scale = 1.14 - 0.14 * ease_out(min(1.0, prog * 3.2))
    f = font(96 * scale)
    d = ImageDraw.Draw(img)
    tw = d.textlength(word, font=f)
    d.text(((W - tw) / 2, 1635), word, font=f, fill=WHITE,
           stroke_width=13, stroke_fill=INK)

def main():
    bgs = {
        "yard": bg_yard(False),
        "yard_dusk": bg_yard(True),
        "interior": bg_interior(False),
        "interior_sepia": bg_interior(True),
    }
    cards = {
        "debt": debt_card(),
        "calendar": calendar_card(),
        "excuse0": excuse_card(0), "excuse1": excuse_card(1),
        "excuse2": excuse_card(2), "excuse3": excuse_card(3),
        "dilemma": dilemma_card(),
        "question": question_card(),
        "stamp_lewat": stamp("LEWAT BERBULAN-BULAN", 72),
        "stamp_impas": stamp("IMPAS?!", 96),
    }
    props = {"motor": motorbike(), "chair": chair(), "chair_small": chair()}

    scene_data, t_cursor, sfx_events = [], 0.0, []
    dissolve = 11 / FPS
    for si, sc in enumerate(SCENES):
        vo_path = os.path.join(VO_DIR, f"line{sc['line']:02d}.wav")
        vd = vo_duration(vo_path)
        dur = vd + 1.05
        start = t_cursor
        bubble_sprite = bubble(sc["bubble"][0], sc["bubble"][3]) if "bubble" in sc else None
        scene_data.append(dict(sc=sc, vo_path=vo_path, vd=vd, dur=dur, start=start,
                               env=vo_envelope(vo_path), bubble_sprite=bubble_sprite))
        # SFX
        if si > 0:
            sfx_events.append((start - 0.12, "whoosh.wav", 0.30))
        for name, px, py, t0, _s in sc.get("cards", []):
            if name.startswith("stamp"):
                sfx_events.append((start + t0, "stamp.wav", 0.9))
            elif name == "question":
                sfx_events.append((start + t0, "ding.wav", 0.8))
            elif name.startswith("excuse") and name != "excuse0":
                sfx_events.append((start + t0, "pop.wav", 0.55))
            else:
                sfx_events.append((start + t0, "pop.wav", 0.8))
        if "bubble" in sc:
            sfx_events.append((start + sc["bubble"][4], "pop.wav", 0.45))
        if sc.get("prop", (None,))[0] == "motor" and sc["prop"][3] > 0:
            sfx_events.append((start + sc["prop"][3] - 0.25, "whoosh.wav", 0.5))
        t_cursor = start + dur - dissolve
    total = t_cursor + dissolve
    print(f"total {total:.1f}s")

    os.makedirs(os.path.join(BASE, "output"), exist_ok=True)
    silent = os.path.join(BASE, "output", "silent.mp4")
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
         "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p",
         "-crf", "19", "-preset", "medium", silent],
        stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    held = []  # 11 frame terakhir belum ditulis, untuk dissolve tumpang-tindih
    for si, sd in enumerate(scene_data):
        sc, dur, vd = sd["sc"], sd["dur"], sd["vd"]
        nframes = int(dur * FPS)
        for fi in range(nframes):
            t = fi / FPS
            img = bgs[sc["bg"]].copy()
            # props di belakang karakter
            for key in ("prop", "prop2"):
                if key in sc:
                    name, px, py, t0, pscale = sc[key]
                    if name == "motor" and t0 > 0:
                        slide = ease_out(min(1.0, max(0.0, (t - t0) / 0.55)))
                        px = px + (1 - slide) * 620
                    paste_center(img, props[name], px, py, pscale)
            # karakter
            for ch in sc["chars"]:
                x = ch["x"]
                walk = None
                if "x_from" in ch:
                    p = ease_inout(min(1.0, t / 1.25))
                    x = ch["x_from"] + (ch["x"] - ch["x_from"]) * p
                    if p < 1.0:
                        walk = t * 10.5
                mouth = 0.0
                if ch.get("speaker"):
                    idx = int((t - 0.45) * FPS)
                    if 0 <= idx < len(sd["env"]):
                        mouth = float(sd["env"][idx]) * 1.15
                blink = (t + ch.get("seed", 0) * 1.37) % 3.1 < 0.12 and ch["expr"] != "laugh"
                draw_char(img, x, ch.get("gy", GY), ch.get("h", HH), ch["who"],
                          ch["expr"], ch["pose"], t, mouth=mouth, blink=blink,
                          walk=walk, sit=ch.get("sit", False), seed=ch.get("seed", 0))
            if "sparkle" in sc:
                sparkles(ImageDraw.Draw(img, "RGBA"), sc["sparkle"][0], sc["sparkle"][1], t)
            if "thought" in sc:
                thought_bubbles(img, sc["thought"][0], sc["thought"][1], t)
            if "bubble" in sc:
                _, bx, by, _, bt0, bscale = sc["bubble"]
                paste_center(img, sd["bubble_sprite"], bx, by,
                             pop_scale((t - bt0) / 0.28) * bscale)
            # kartu: hanya yang terakhir muncul yang digambar (excuse bertahap)
            visible = [c for c in sc.get("cards", []) if t >= c[3] - 0.001]
            if visible:
                name, px, py, t0, cscale = visible[-1]
                s = pop_scale((t - t0) / 0.3) * cscale
                paste_center(img, cards[name], px, py, s)
            # kamera
            x0c, y0c, z0, x1c, y1c, z1 = sc["cam"]
            p = ease_inout(min(1.0, t / dur))
            cam_x = x0c + (x1c - x0c) * p
            cam_y = y0c + (y1c - y0c) * p
            zoom = z0 + (z1 - z0) * p
            if "shake" in sc and t >= sc["shake"]:
                decay = math.exp(-(t - sc["shake"]) * 7)
                cam_x += math.sin(t * 71) * 13 * decay
                cam_y += math.cos(t * 83) * 11 * decay
            k = 1.2 / zoom
            cw, chh = int(W * k), int(H * k)
            cx0 = int(min(max(cam_x - cw / 2, 0), CW - cw))
            cy0 = int(min(max(cam_y - chh / 2, 0), CH - chh))
            frame = img.crop((cx0, cy0, cx0 + cw, cy0 + chh)).resize((W, H), Image.BILINEAR)
            word, prog = caption_word(sc["text"], t, vd)
            draw_caption(frame, word, prog)
            # dissolve: 11 frame pertama adegan dilebur ke frame tertahan
            # adegan sebelumnya, jadi total frame berkurang 11 per transisi
            # dan sinkron dengan timeline audio.
            if si > 0 and fi < 11:
                held[fi] = Image.blend(held[fi], frame, (fi + 1) / 12)
            else:
                held.append(frame)
                if len(held) > 11:
                    ff.stdin.write(held.pop(0).tobytes())
        print(f"adegan {si + 1}/11 selesai")
    for frame in held:
        ff.stdin.write(frame.tobytes())
    ff.stdin.close()
    ff.wait()
    print("video senyap selesai")

    # ---- mix audio: VO + musik + SFX, loudnorm -14 LUFS ----
    out = os.path.join(BASE, "output", "stickman.mp4")
    inputs, filters, labels = [], [], []
    idx = 1
    for sd in scene_data:
        inputs += ["-i", sd["vo_path"]]
        delay = int((sd["start"] + 0.45) * 1000)
        filters.append(f"[{idx}:a]adelay={delay}|{delay}[a{idx}]")
        labels.append(f"[a{idx}]")
        idx += 1
    inputs += ["-i", os.path.join(ASSETS, "music.wav")]
    filters.append(f"[{idx}:a]atrim=0:{total:.2f},afade=t=out:st={total - 2.5:.2f}:d=2.5,"
                   f"volume=0.10[a{idx}]")
    labels.append(f"[a{idx}]")
    idx += 1
    for when, fname, vol in sfx_events:
        inputs += ["-i", os.path.join(ASSETS, fname)]
        delay = max(0, int(when * 1000))
        filters.append(f"[{idx}:a]adelay={delay}|{delay},volume={vol}[a{idx}]")
        labels.append(f"[a{idx}]")
        idx += 1
    fc = ";".join(filters) + ";" + "".join(labels) + \
        f"amix=inputs={len(labels)}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11," \
        f"aresample=48000[aout]"
    subprocess.run(["ffmpeg", "-y", "-i", silent] + inputs +
                   ["-filter_complex", fc, "-map", "0:v", "-map", "[aout]",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                    "-t", f"{total:.2f}", out],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("selesai:", out)

if __name__ == "__main__":
    main()
