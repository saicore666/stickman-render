#!/usr/bin/env python3
"""Potong 2 sheet ikon HD generate (5x4) jadi PNG transparan 512px.

Latar putih yang terhubung ke tepi sel dibuang (flood dari tepi),
putih di dalam ikon (mis. muka jam) dipertahankan.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets-hd-raw"
OUT = ROOT / "assets" / "ikon-hd"
OUT.mkdir(parents=True, exist_ok=True)

SHEETS = [
    ("media-generation-create-one-exact-5-columns-by-0-f2812861-10a0-4127-b3d3-09e72e8edba3.webp",
     ["atk", "hp", "pemulihan", "kecepatan-serang", "peluang-kritikal",
      "damage-kritikal", "double-shot", "triple-shot", "greater-atk",
      "damage-monster", "gold", "gem", "kompas", "peta", "kunci",
      "peti", "tiket", "beliung", "bom", "bor"]),
    ("media-generation-create-one-exact-5-columns-by-0-751a2e0f-0acb-415f-a988-ad212835fe2a.webp",
     ["senjata", "armor", "cincin", "kalung", "anting", "mainan",
      "skill-api", "skill-air", "skill-petir", "skill-sembuh", "mahkota",
      "teman", "gacha", "dungeon", "kristal", "quest", "shop",
      "event", "tower", "sifat"]),
]


def bersihkan(sel: Image.Image) -> Image.Image:
    arr = np.asarray(sel.convert("RGB")).astype(np.int16)
    mx, mn = arr.max(axis=2), arr.min(axis=2)
    # Kandidat latar: terang dan nyaris netral (putih/abu bayangan).
    kandidat = (mn > 196) & ((mx - mn) < 26)
    label, n = ndimage.label(kandidat)
    tepi = set(np.unique(np.concatenate(
        [label[0, :], label[-1, :], label[:, 0], label[:, -1]]))) - {0}
    latar = np.isin(label, list(tepi)) if tepi else np.zeros_like(kandidat)
    alpha = np.where(latar, 0, 255).astype(np.uint8)
    # Feather 1px di batas latar agar tidak bergerigi.
    a = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(1.1))
    out = sel.convert("RGBA")
    out.putalpha(a)
    kotak = out.getbbox()
    if kotak:
        out = out.crop(kotak)
    # Pad persegi + margin, resize 512.
    sisi = max(out.size)
    kanvas = Image.new("RGBA", (sisi, sisi), (0, 0, 0, 0))
    kanvas.paste(out, ((sisi - out.width) // 2, (sisi - out.height) // 2))
    return kanvas.resize((512, 512), Image.LANCZOS)


for berkas, nama in SHEETS:
    img = Image.open(RAW / berkas).convert("RGB")
    w, h = img.size
    for i, n in enumerate(nama):
        x, y = (i % 5) * w // 5, (i // 5) * h // 4
        sel = img.crop((x, y, x + w // 5, y + h // 4))
        bersihkan(sel).save(OUT / f"{n}.png", optimize=True)
        print("ikon-hd/" + n + ".png")
print("selesai", len(list(OUT.glob('*.png'))), "ikon")
