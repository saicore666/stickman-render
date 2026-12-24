#!/usr/bin/env python3
"""Potong sheet item neo brutalism (grid, latar putih) jadi PNG transparan 512."""
import os, sys
from collections import deque
from PIL import Image

BASE = os.path.expanduser("~/workspace/game-mmorpg/godot-mistvale")
RAW = os.path.join(BASE, "assets-hd-raw/item-neo-gambar")
OUT = os.path.join(BASE, "assets/ikon-neo-gambar")

SHEETS = {
 "senjata": ("media-generation-use-the-first-image-only-as-ar-0-5dc363d6-d43f-44ec-a251-88b0c9c2f025.webp", 6, 3,
  "senjata-01-pedang-fajar senjata-01-pedang-kabut senjata-02-busur-angin senjata-02-busur-danau senjata-03-tongkat-danau senjata-03-tongkat-kabut senjata-04-kapak-bara senjata-04-kapak-rimba senjata-05-tombak-naga senjata-05-tombak-petir senjata-06-belati-giok senjata-06-palu-bulan senjata-07-pedang-gunung senjata-08-busur-samudra senjata-09-tongkat-bayangan senjata-10-kapak-kristal senjata-11-tombak-bintang senjata-12-palu-naga".split()),
 "armor": ("media-generation-use-the-first-image-only-as-ar-0-ea02c8c7-a074-4be6-8a13-0db374ad9278.webp", 6, 3,
  "armor-01-zirah-bintang armor-01-zirah-kabut armor-02-zirah-angin armor-02-zirah-surya armor-03-zirah-daun armor-03-zirah-samudra armor-04-zirah-bara armor-04-zirah-danau armor-05-zirah-bulan armor-05-zirah-petir armor-06-zirah-api armor-06-zirah-bulan armor-07-zirah-gunung armor-08-zirah-kristal armor-09-zirah-bayangan armor-10-zirah-pelangi armor-11-zirah-rimba armor-12-zirah-naga".split()),
 "cincin": ("media-generation-use-the-first-image-only-as-ar-0-4b268a0e-3c53-48ee-9a6c-7cc4ec432a7a.webp", 6, 3,
  "cincin-01-cincin-rubi cincin-01-cincin-topas cincin-02-cincin-ametis cincin-02-cincin-safir cincin-03-cincin-opal cincin-03-cincin-zamrud cincin-04-cincin-berlian cincin-04-cincin-hati cincin-05-cincin-bintang cincin-05-cincin-onyx cincin-06-cincin-raja cincin-06-cincin-turkuois cincin-07-cincin-koral cincin-08-cincin-amber cincin-09-cincin-kuarsa cincin-10-cincin-obsidian cincin-11-cincin-bulan-perak cincin-12-cincin-naga-emas".split()),
 "kalung": ("media-generation-use-the-first-image-only-as-ar-0-c23e85d0-8c7d-4cf1-837f-212380447558.webp", 6, 3,
  "kalung-01-liontin-tetes kalung-01-liontin-topas kalung-02-liontin-ametis kalung-02-liontin-bulan kalung-03-liontin-daun kalung-03-liontin-opal kalung-04-liontin-berlian kalung-04-liontin-hati kalung-05-liontin-bintang kalung-05-liontin-onyx kalung-06-liontin-giok kalung-06-liontin-turkuois kalung-07-liontin-koral kalung-08-liontin-amber kalung-09-liontin-kuarsa kalung-10-liontin-obsidian kalung-11-liontin-bulan-perak kalung-12-liontin-naga-emas".split()),
}

def hapus_putih(im):
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    def putih(x, y):
        r, g, b, a = px[x, y]
        return min(r, g, b) > 238
    seen = [[False]*w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h-1):
            if putih(x, y) and not seen[y][x]:
                seen[y][x] = True; q.append((x, y))
    for y in range(h):
        for x in (0, w-1):
            if putih(x, y) and not seen[y][x]:
                seen[y][x] = True; q.append((x, y))
    while q:
        x, y = q.popleft()
        r, g, b, a = px[x, y]
        px[x, y] = (r, g, b, 0)
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx, ny = x+dx, y+dy
            if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and putih(nx, ny):
                seen[ny][nx] = True; q.append((nx, ny))
    # lembutkan tepi: piksel nyaris putih yang nempel transparan jadi setengah transparan
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a and min(r, g, b) > 205:
                dekat = any(0 <= x+dx < w and 0 <= y+dy < h and px[x+dx, y+dy][3] == 0
                            for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)))
                if dekat:
                    px[x, y] = (r, g, b, int(a * (255 - min(r, g, b)) / 50))
    return im

total = 0
for kat, (fn, cols, rows, names) in SHEETS.items():
    src = Image.open(os.path.join(RAW, fn)).convert("RGB")
    # salin sheet mentah dengan nama rapi
    src.save(os.path.join(RAW, f"sheet-{kat}.webp"), quality=92)
    W, H = src.size
    cw, ch = W // cols, H // rows
    os.makedirs(os.path.join(OUT, kat), exist_ok=True)
    for i, name in enumerate(names):
        cx, cy = (i % cols) * cw, (i // cols) * ch
        cell = hapus_putih(src.crop((cx, cy, cx + cw, cy + ch)))
        bbox = cell.getchannel("A").getbbox()
        if bbox:
            cell = cell.crop(bbox)
        skala = min(440 / cell.width, 440 / cell.height)
        cell = cell.resize((round(cell.width*skala), round(cell.height*skala)), Image.LANCZOS)
        kanvas = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        kanvas.alpha_composite(cell, ((512 - cell.width)//2, (512 - cell.height)//2))
        kanvas.save(os.path.join(OUT, kat, name + ".png"), optimize=True)
        total += 1
    print(kat, len(names), "ok")
print("total", total)

# sheet pratinjau 4 kategori, latar krem
kats = list(SHEETS)
cell = 170
sheet = Image.new("RGB", (6*cell, len(kats)*3*cell), (255, 246, 220))
for ki, kat in enumerate(kats):
    for i, name in enumerate(SHEETS[kat][3]):
        im = Image.open(os.path.join(OUT, kat, name + ".png")).resize((cell-16, cell-16), Image.LANCZOS)
        x = (i % 6)*cell + 8
        y = (ki*3 + i//6)*cell + 8
        sheet.paste(im, (x, y), im)
sheet.save(os.path.expanduser("~/workspace/game-mmorpg/sheet-item-neo-gambar.png"))
print("pratinjau", sheet.size)
