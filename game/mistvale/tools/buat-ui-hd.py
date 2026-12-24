#!/usr/bin/env python3
"""Tekstur UI NEO BRUTALISM persis contoh Sai: isi warna rata,
border hitam tebal, bayangan keras offset, sudut kecil."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "ui"
OUT.mkdir(parents=True, exist_ok=True)
HITAM = (13, 13, 13, 255)


def buat(nama, isi, w=512, h=256, r=28, tebal=12, bayang=14):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Bayangan keras offset kanan-bawah (tanpa blur).
    d.rounded_rectangle([bayang, bayang, w - 3, h - 3], r, fill=HITAM)
    d.rounded_rectangle([2, 2, w - 3 - bayang, h - 3 - bayang], r,
                        fill=isi + (255,), outline=HITAM, width=tebal)
    img.save(OUT / nama, optimize=True)
    print("ui/" + nama)


buat("panel.png", (255, 243, 214))        # krem
buat("baris.png", (255, 253, 245))        # putih
buat("tombol.png", (223, 255, 0))         # kuning asam
buat("tombol-aktif.png", (255, 46, 147))  # pink
buat("kotak-ikon.png", (255, 46, 147), 256, 256, 36, 10, 10)
