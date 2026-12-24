#!/usr/bin/env python3
"""Gambar ulang 8 latar stage Mistvale: bukit berlapis, pohon rimbun
bercabang (bukan balon), rumah desa, jalan tanah, bunga, langit gradasi.
Output menimpa assets/latar/*.png (1024x640, nama sama)."""
import math, random
from PIL import Image, ImageDraw, ImageFilter

W, H = 2048, 1280  # HD: digambar 2x ukuran tampil arena
K = 2  # skala koordinat desain 1024x640 -> kanvas HD

class SD:
    """ImageDraw pembungkus: semua koordinat desain dikali K."""
    def __init__(self, d): self.d = d
    def _c(self, pts):
        if isinstance(pts, (list, tuple)) and pts and isinstance(pts[0], (list, tuple)):
            return [(x * K, y * K) for x, y in pts]
        return [v * K for v in pts]
    def line(self, pts, fill=None, width=1):
        self.d.line(self._c(pts), fill=fill, width=max(1, int(width * K)))
    def polygon(self, pts, fill=None):
        self.d.polygon(self._c(pts), fill=fill)
    def ellipse(self, box, fill=None):
        self.d.ellipse(self._c(box), fill=fill)
    def rectangle(self, box, fill=None):
        self.d.rectangle(self._c(box), fill=fill)
    def rounded_rectangle(self, box, radius, fill=None, outline=None, width=1):
        self.d.rounded_rectangle(self._c(box), radius * K, fill=fill,
                                 outline=outline, width=max(1, int(width * K)))
    def arc(self, box, a0, a1, fill=None, width=1):
        self.d.arc(self._c(box), a0, a1, fill=fill, width=max(1, int(width * K)))

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def gradasi(d, atas, bawah, y0=0, y1=640):
    for y in range(y0, y1):
        d.line([(0, y), (1024, y)], fill=lerp(atas, bawah, (y - y0) / max(1, y1 - y0)))

def bukit(d, y_base, amp, warna, fase, rng):
    pts = [(x, y_base + math.sin(x / 1024 * math.pi * 2 + fase) * amp
            + math.sin(x / 1024 * math.pi * 5 + fase * 2) * amp * 0.3)
           for x in range(0, 1040, 16)]
    d.polygon(pts + [(1024, 640), (0, 640)], fill=warna)
    # garis cahaya di punggung bukit
    d.line(pts, fill=lerp(warna, (255, 255, 255), 0.18), width=3)

def awan(img, x, y, s, alfa=200):
    x, y, s = x * K, y * K, s * K
    lay = Image.new("RGBA", (int(240 * s), int(90 * s)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for cx, cy, r in [(70, 55, 34), (115, 42, 44), (160, 55, 36), (115, 62, 40)]:
        d.ellipse([ (cx - r) * s, (cy - r * 0.62) * s,
                    (cx + r) * s, (cy + r * 0.62) * s], fill=(255, 255, 255, alfa))
    lay = lay.filter(ImageFilter.GaussianBlur(6 * s))
    img.paste(lay, (int(x), int(y)), lay.split()[3])

def matahari(img, x, y, r, warna=(255, 236, 170)):
    x, y, r = x * K, y * K, r * K
    lay = Image.new("RGBA", (r * 8, r * 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for i in range(12, 0, -1):
        rr = r * (1 + i * 0.24)
        d.ellipse([r * 4 - rr, r * 4 - rr, r * 4 + rr, r * 4 + rr],
                  fill=warna + (int(110 / i),))
    d.ellipse([r * 4 - r, r * 4 - r, r * 4 + r, r * 4 + r], fill=warna + (255,))
    lay = lay.filter(ImageFilter.GaussianBlur(4))
    img.paste(lay, (x - r * 4, y - r * 4), lay.split()[3])

def pohon(d, x, y, s, daun, daun_gelap, daun_terang, rng, pinus=False):
    # batang bercabang
    tb = int(46 * s)
    d.polygon([(x - 5 * s, y), (x + 5 * s, y), (x + 2.5 * s, y - tb),
               (x - 2.5 * s, y - tb)], fill=(110, 76, 48))
    for arah in (-1, 1):
        d.line([(x, y - tb * 0.72), (x + arah * 20 * s, y - tb * 1.12)],
               fill=(110, 76, 48), width=max(2, int(5 * s)))
    cy = y - tb - 26 * s
    if pinus:
        for i, (ww, yy) in enumerate([(52, 0), (42, -34), (30, -66), (17, -94)]):
            d.polygon([(x - ww * s, cy + yy * s + 30 * s),
                       (x + ww * s, cy + yy * s + 30 * s),
                       (x, cy + yy * s - 26 * s)],
                      fill=lerp(daun_gelap, daun, i / 3))
        return
    # kanopi: banyak lingkaran tumpang tindih, gelap di bawah, terang di atas-kiri
    gumpal = []
    for _ in range(26):
        ang = rng.uniform(0, math.tau)
        rad = rng.uniform(0, 34) * s
        gumpal.append((x + math.cos(ang) * rad * 1.15,
                       cy + math.sin(ang) * rad * 0.78, rng.uniform(15, 27) * s))
    gumpal.sort(key=lambda g: -g[1])
    for gx, gy, gr in gumpal:
        t = max(0.0, min(1.0, (cy + 30 * s - gy) / (70 * s)))
        warna = lerp(daun_gelap, daun, t)
        d.ellipse([gx - gr, gy - gr, gx + gr, gy + gr], fill=warna)
    for gx, gy, gr in gumpal[:9]:  # sorot cahaya atas-kiri, lembut
        d.ellipse([gx - gr * 0.75, gy - gr * 0.95, gx + gr * 0.15, gy - gr * 0.1],
                  fill=daun_terang)

def rumah(d, x, y, s, dinding, atap):
    w, h = 92 * s, 58 * s
    d.rectangle([x - w / 2, y - h, x + w / 2, y], fill=dinding)
    d.polygon([(x - w * 0.62, y - h), (x + w * 0.62, y - h), (x, y - h - 40 * s)], fill=atap)
    d.rectangle([x - 11 * s, y - 34 * s, x + 11 * s, y], fill=(120, 82, 50))
    for wx in (-30, 30):
        d.rounded_rectangle([x + wx * s - 10 * s, y - 44 * s,
                             x + wx * s + 10 * s, y - 26 * s], 4 * s,
                            fill=(255, 232, 160), outline=(120, 82, 50), width=max(1, int(3 * s)))

def bunga_rumput(d, rng, y0, warna_bunga):
    for _ in range(260):
        x, y = rng.uniform(0, 1024), rng.uniform(y0, 634)
        s = 0.5 + (y - y0) / (640 - y0)
        d.line([(x, y), (x + rng.uniform(-3, 3), y - 9 * s)],
               fill=(52, 140, 66), width=2)
    for _ in range(34):
        x, y = rng.uniform(0, 1024), rng.uniform(y0 + 14, 632)
        r = rng.uniform(2.5, 4.5)
        c = rng.choice(warna_bunga)
        for dx, dy in [(-r, 0), (r, 0), (0, -r), (0, r)]:
            d.ellipse([x + dx - r * 0.8, y + dy - r * 0.8,
                       x + dx + r * 0.8, y + dy + r * 0.8], fill=c)
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(255, 214, 90))

TEMA = {
 # nama: (langit_atas, langit_bawah, bukit_jauh, bukit_dekat, tanah,
 #        daun, daun_gelap, daun_terang, pinus, rumah?, air?)
 "latar-desa-kertawangi": ((96, 186, 240), (205, 240, 250), (140, 205, 150),
   (96, 186, 104), (74, 170, 84), (70, 165, 80), (42, 120, 58), (130, 210, 120),
   False, True, False),
 "latar-ladang-sungai": ((110, 196, 245), (215, 245, 240), (150, 212, 145),
   (105, 195, 100), (86, 182, 86), (76, 170, 78), (46, 126, 56), (140, 218, 122),
   False, False, True),
 "latar-hutan-pinus": ((88, 170, 220), (190, 232, 238), (104, 170, 140),
   (62, 146, 96), (48, 132, 78), (44, 138, 92), (26, 98, 66), (104, 190, 140),
   True, False, False),
 "latar-danau-cermin": ((104, 190, 248), (220, 246, 252), (138, 206, 190),
   (96, 190, 150), (80, 178, 120), (66, 168, 116), (40, 124, 88), (128, 216, 168),
   False, False, True),
 "latar-tebing-angin": ((120, 198, 242), (228, 244, 248), (168, 206, 168),
   (122, 192, 118), (100, 180, 96), (84, 172, 84), (54, 130, 62), (152, 222, 132),
   False, False, False),
 "latar-lembah-kabut": ((150, 190, 228), (226, 238, 246), (160, 196, 190),
   (116, 176, 150), (96, 164, 128), (88, 160, 128), (58, 122, 98), (150, 210, 180),
   True, False, False),
 "latar-reruntuhan-selatan": ((246, 196, 140), (252, 232, 196), (214, 186, 140),
   (188, 168, 112), (170, 152, 96), (150, 158, 92), (110, 122, 66), (196, 202, 128),
   False, False, False),
 "latar-gua-kristal": ((70, 84, 150), (150, 170, 220), (96, 116, 170),
   (72, 104, 150), (58, 92, 132), (96, 150, 190), (58, 104, 150), (160, 210, 240),
   True, False, True),
}

for nama, (la, lb, bj, bd, tanah, daun, dg, dt, pinus, ada_rumah, ada_air) in TEMA.items():
    rng = random.Random(hash(nama) & 0xffff)
    img = Image.new("RGB", (W, H))
    d = SD(ImageDraw.Draw(img, "RGBA"))
    gradasi(d, la, lb, 0, 640)
    matahari(img, 862, 96, 40)
    d = SD(ImageDraw.Draw(img, "RGBA"))
    for x, y, s in [(60, 40, 1.0), (330, 22, 0.75), (560, 64, 0.6)]:
        awan(img, x, y, s, 190)
    d = SD(ImageDraw.Draw(img, "RGBA"))
    bukit(d, 330, 34, bj, rng.uniform(0, 6), rng)
    # pohon jauh kecil di bukit belakang
    for x in range(30, 1024, 86):
        pohon(d, x + rng.uniform(-16, 16), 352 + rng.uniform(-8, 14),
              rng.uniform(0.42, 0.6), daun, dg, dt, rng, pinus)
    bukit(d, 428, 26, bd, rng.uniform(0, 6), rng)
    if ada_rumah:
        rumah(d, 312, 458, 0.95, (250, 238, 214), (196, 92, 64))
        rumah(d, 716, 452, 0.8, (246, 230, 204), (176, 84, 62))
    # tanah depan
    d.rectangle([0, 486, 1024, 640], fill=tanah)
    d.line([(0, 486), (1024, 486)], fill=lerp(tanah, (255, 255, 255), 0.22), width=3)
    # jalan tanah melengkung ke tengah
    jalan = [(430, 640), (492, 540), (512, 500), (528, 486), (556, 486),
             (548, 540), (590, 640)]
    d.polygon(jalan, fill=lerp(tanah, (226, 196, 148), 0.75))
    if ada_air:
        d.ellipse([120, 516, 470, 606], fill=(110, 200, 238))
        d.ellipse([140, 526, 450, 596], fill=(140, 216, 248))
        for _ in range(9):
            x, y = rng.uniform(180, 420), rng.uniform(540, 588)
            d.arc([x, y, x + rng.uniform(26, 52), y + 10], 15, 165,
                  fill=(235, 250, 255), width=3)
    # pohon dekat besar di tepi (tidak menutupi tengah arena)
    for x, s in [(66, 1.25), (196, 0.9), (838, 0.95), (958, 1.3)]:
        pohon(d, x, 512, s, daun, dg, dt, rng, pinus)
    bunga_rumput(d, rng, 496, [(255, 150, 180), (255, 255, 255),
                               (255, 214, 110), (200, 160, 255)])
    if "kabut" in nama:  # kabut lembut berlapis
        for y in (380, 440, 500):
            lay = Image.new("RGBA", (W, 70 * K), (0, 0, 0, 0))
            ImageDraw.Draw(lay).ellipse([-120 * K, 6 * K, W + 120 * K, 64 * K],
                                        fill=(240, 248, 252, 66))
            kab=lay.filter(ImageFilter.GaussianBlur(16)); img.paste(kab, (0, y * K), kab.split()[3])
    img.save(f"assets/latar/{nama}.png")
    print("jadi", nama)
