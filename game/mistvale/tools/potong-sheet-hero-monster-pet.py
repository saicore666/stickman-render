#!/usr/bin/env python3
"""Potong sheet contoh aset (hero/monster/pet/mata uang/alat/latar/efek)
lalu pasang ke aset Godot dengan nama file yang sama seperti aset lama.

Sumber: ../media-generation-buat-satu-sheet-contoh-aset-ga-0-*.webp (1408x1760)
Latar krem sheet dibuang flood-fill dari tepi kotak potong, jadi putih di
dalam ikon (mata, awan, kelinci) tetap utuh. Aset lama dibackup ke
assets-hd-raw/backup-pra-sheet-hero/ (dikecualikan dari APK).
"""
import glob
import os
import shutil
from collections import deque

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEET = sorted(glob.glob(os.path.join(
    ROOT, "..", "media-generation-buat-satu-sheet-contoh-aset-ga-0-*.webp")))[-1]
BACKUP = os.path.join(ROOT, "assets-hd-raw", "backup-pra-sheet-hero")

# (nama, kotak fraksi x0,y0,x1,y1, [tujuan relatif], mode)
# mode: "kaki" = rata bawah (karakter), "tengah" = ikon di tengah kanvas.
POTONGAN = [
    # 1 HERO
    ("hero-pedang", (.020, .180, .120, .330),
     ["assets/player/player-pedang-diam.png", "assets/hd/hero-pedang.png"], "kaki"),
    ("hero-busur", (.122, .180, .220, .330),
     ["assets/player/player-busur-diam.png", "assets/hd/hero-busur.png"], "kaki"),
    ("hero-tongkat", (.222, .175, .320, .330),
     ["assets/player/player-tongkat-diam.png", "assets/hd/hero-tongkat.png"], "kaki"),
    # 2 MONSTER
    ("monster-slime", (.495, .183, .575, .258),
     ["assets/monster/monster-slime-kabut.png"], "kaki"),
    ("monster-daun", (.565, .180, .638, .258),
     ["assets/monster/monster-slime-daun.png"], "kaki"),
    ("monster-goblin", (.605, .180, .698, .258),
     ["assets/monster/monster-goblin-rimba.png"], "kaki"),
    ("monster-jamur", (.672, .183, .768, .258),
     ["assets/monster/monster-jamur-berjalan.png"], "kaki"),
    ("monster-kepiting", (.742, .183, .838, .258),
     ["assets/monster/monster-kepiting-danau.png"], "kaki"),
    ("monster-serigala", (.812, .183, .908, .258),
     ["assets/monster/monster-serigala-kabut.png"], "kaki"),
    ("monster-golem", (.888, .178, .985, .258),
     ["assets/monster/monster-golem-kristal.png"], "kaki"),
    ("boss-raja-slime", (.538, .278, .712, .377),
     ["assets/hd/boss-raja-slime.png"], "kaki"),
    ("boss-raja-kurcaci", (.692, .278, .858, .374),
     ["assets/hd/boss-raja-kurcaci-kristal.png"], "kaki"),
    ("boss-ratu-kabut", (.838, .272, .978, .374),
     ["assets/hd/boss-ratu-kabut.png"], "kaki"),
    # 3 PET
    ("pet-slime", (.038, .432, .162, .512),
     ["assets/ikon/companion/companion-01-slime-daun.png"], "kaki"),
    ("pet-rubah-api", (.190, .436, .308, .512),
     ["assets/ikon/companion/companion-04-rubah-api.png"], "kaki"),
    ("pet-naga-kecil", (.328, .425, .452, .512),
     ["assets/companion/companion-naga-kecil.png"], "kaki"),
    ("pet-kelinci-bulan", (.038, .540, .162, .635),
     ["assets/companion/companion-kelinci-bulan.png"], "kaki"),
    ("pet-panda-bambu", (.183, .540, .308, .622),
     ["assets/companion/companion-panda-bambu.png"], "kaki"),
    ("pet-penguin-es", (.328, .538, .452, .622),
     ["assets/companion/companion-penguin-es.png"], "kaki"),
    # 4 MATA UANG
    ("koin-bintang", (.588, .462, .702, .540), ["assets/ikon-hd/gold.png"], "tengah"),
    ("gem-biru", (.688, .462, .802, .540), ["assets/ikon-hd/gem.png"], "tengah"),
    ("peti", (.782, .462, .902, .540), ["assets/ikon-hd/peti.png"], "tengah"),
    ("kunci", (.888, .458, .978, .540), ["assets/ikon-hd/kunci.png"], "tengah"),
    ("tiket", (.798, .542, .972, .614), ["assets/ikon-hd/tiket.png"], "tengah"),
    # 5 ALAT
    ("beliung", (.018, .705, .132, .790), ["assets/ikon-hd/beliung.png"], "tengah"),
    ("bom", (.112, .705, .228, .790), ["assets/ikon-hd/bom.png"], "tengah"),
    ("bor", (.192, .700, .308, .790), ["assets/ikon-hd/bor.png"], "tengah"),
    ("peta", (.268, .703, .378, .790), ["assets/ikon-hd/peta.png"], "tengah"),
    ("kompas", (.352, .700, .468, .790), ["assets/ikon-hd/kompas.png"], "tengah"),
    # 7 EFEK
    ("efek-slash", (.028, .882, .162, .950),
     ["assets/efek/efek-tebasan-1.png"], "tengah"),
    ("efek-arc", (.178, .882, .302, .950),
     ["assets/efek/efek-tebasan-2.png"], "tengah"),
    ("efek-burst", (.318, .880, .442, .950),
     ["assets/efek/efek-tebasan-3.png"], "tengah"),
    ("efek-api", (.608, .880, .722, .950),
     ["assets/efek/efek-api-1.png", "assets/ikon-hd/skill-api.png"], "tengah"),
    ("efek-petir", (.728, .880, .838, .950),
     ["assets/efek/efek-petir-1.png", "assets/ikon-hd/skill-petir.png"], "tengah"),
    ("efek-air", (.838, .882, .978, .950),
     ["assets/efek/efek-air-1.png", "assets/ikon-hd/skill-air.png"], "tengah"),
]

ARENA_MINI = (.565, .766, .918, .836)  # -> latar desa kertawangi


def buang_latar(im):
    """Flood-fill dari tepi: piksel terang krem jadi transparan."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    terlihat = [[False] * w for _ in range(h)]
    antre = deque()
    for x in range(w):
        antre += [(x, 0), (x, h - 1)]
    for y in range(h):
        antre += [(0, y), (w - 1, y)]

    def latar(p):
        r, g, b, _ = p
        return min(r, g, b) > 185 and max(r, g, b) - min(r, g, b) < 55

    while antre:
        x, y = antre.popleft()
        if not (0 <= x < w and 0 <= y < h) or terlihat[y][x]:
            continue
        terlihat[y][x] = True
        if not latar(px[x, y]):
            continue
        px[x, y] = (0, 0, 0, 0)
        antre += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return im


def rapikan(im, mode, multi=False):
    """Ambil komponen terbesar (buang label/border/tetangga), trim,
    taruh di kanvas 512x512 isi maks 440."""
    import numpy as np
    from scipy import ndimage
    a = np.array(im)
    lab, n = ndimage.label(a[:, :, 3] > 0)
    if n:
        ukuran = ndimage.sum_labels(np.ones_like(lab), lab, range(1, n + 1))
        terbesar = ukuran.max()
        simpan = [i + 1 for i, u in enumerate(ukuran)
                  if u == terbesar or (multi and u >= 0.03 * terbesar)]
        a[~np.isin(lab, simpan)] = 0
        im = Image.fromarray(a)
    kotak = im.getbbox()
    if kotak:
        im = im.crop(kotak)
    skala = min(440 / im.width, 440 / im.height)
    im = im.resize((max(1, round(im.width * skala)),
                    max(1, round(im.height * skala))), Image.LANCZOS)
    kanvas = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    x = (512 - im.width) // 2
    y = 512 - 20 - im.height if mode == "kaki" else (512 - im.height) // 2
    kanvas.alpha_composite(im, (x, y))
    return kanvas


def pasang(im, tujuan):
    for rel in tujuan:
        dst = os.path.join(ROOT, rel)
        if os.path.exists(dst):
            bak = os.path.join(BACKUP, rel)
            os.makedirs(os.path.dirname(bak), exist_ok=True)
            if not os.path.exists(bak):
                shutil.copy2(dst, bak)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        im.save(dst)
        print("pasang", rel)


def main():
    sheet = Image.open(SHEET).convert("RGB")
    W, H = sheet.size
    print("sheet", SHEET, sheet.size)
    hasil = []
    for nama, (x0, y0, x1, y1), tujuan, mode in POTONGAN:
        potong = sheet.crop((round(x0 * W), round(y0 * H),
                             round(x1 * W), round(y1 * H)))
        jadi = rapikan(buang_latar(potong), mode, nama.startswith("efek-"))
        pasang(jadi, tujuan)
        hasil.append((nama, jadi))

    # Latar arena mini -> latar desa (1536x768): lebarkan, langit/rumput
    # diperpanjang dari baris tepi biar nggak distorsi.
    x0, y0, x1, y1 = ARENA_MINI
    arena = sheet.crop((round(x0 * W), round(y0 * H),
                        round(x1 * W), round(y1 * H))).convert("RGBA")
    # Label "ARENA MINI" di tengah bawah ditimpa potongan rumput/tanah
    # dari sebelahnya biar nggak ikut tampil di game.
    aw, ah = arena.size
    tambal = arena.crop((round(.03 * aw), round(.64 * ah),
                         round(.27 * aw), ah))
    arena.paste(tambal, (round(.29 * aw), round(.64 * ah)))
    arena = arena.resize((1536, round(1536 * arena.height / arena.width)),
                         Image.LANCZOS)
    # Langit diperpanjang warna solid dari langit arena (bukan stretch
    # baris, yang bikin garis vertikal matahari/pohon).
    langit = arena.getpixel((60, 12))
    latar = Image.new("RGBA", (1536, 768), langit)
    latar.alpha_composite(arena, (0, 768 - arena.height))
    pasang(latar, ["assets/latar/latar-desa-kertawangi.png"])

    # Sheet pratinjau hasil potongan
    kolom = 6
    baris = (len(hasil) + kolom - 1) // kolom
    prev = Image.new("RGBA", (kolom * 220, baris * 220), (247, 240, 220, 255))
    for i, (_, im) in enumerate(hasil):
        kecil = im.resize((210, 210), Image.LANCZOS)
        prev.alpha_composite(kecil, ((i % kolom) * 220 + 5, (i // kolom) * 220 + 5))
    prev.save(os.path.join(ROOT, "..", "sheet-potongan-hero-monster-pet.png"))
    print("total", len(hasil), "potongan + 1 latar")


if __name__ == "__main__":
    main()
