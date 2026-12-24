#!/usr/bin/env python3
"""Kecilkan sprite player hasil render Blender 512px -> 384px dan
kuantisasi 256 warna (alpha tetap) agar APK ringan. Arena menggambar
player sekitar 110-140px, jadi 384px sudah tajam di HP Sai.
Jalankan sesudah tools/render-sprite-player.py; aman diulang
(berkas yang sudah 384px hanya dikuantisasi ulang)."""
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / "assets" / "player"
total = 0
for p in sorted(OUT.glob("player-*.png")):
    im = Image.open(p).convert("RGBA")
    if max(im.size) > 384:
        im = im.resize((384, 384), Image.LANCZOS)
    im.quantize(256, method=Image.FASTOCTREE).save(p, optimize=True)
    total += p.stat().st_size
    print(p.name, im.size, p.stat().st_size)
print("total byte", total)
