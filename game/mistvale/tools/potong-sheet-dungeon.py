#!/usr/bin/env python3
"""Potong ilustrasi 6 dungeon dari sheet neo Sai jadi aset game.

Sumber: media-generation sheet Menu Dungeon (1152x2048).
Hasil: assets/dungeon/dungeon-<kode>.png (ikut APK, bukan
assets/hd yang ke-exclude). Baris bawah sheet ada badge d2
menimpa pojok kanan ilustrasi, jadi sisi kanan dipotong
sebelum badge (badge d asli digambar UI, angkanya dinamis).
"""
from PIL import Image
import os

SUMBER = ("/home/hatch/workspace/game-mmorpg/"
          "media-generation-buat-satu-sheet-contoh-aset-me-0-"
          "6de80ee7-8668-46c6-bc93-b27a953de14b.webp")
TUJUAN = os.path.join(os.path.dirname(__file__), "..", "assets", "dungeon")

# (kode, kotak potong x1,y1,x2,y2 di sheet 1152x2048)
POTONGAN = [
    ("arena",   (68, 456, 372, 574)),
    ("kereta",  (418, 456, 722, 574)),
    ("benteng", (768, 456, 1072, 574)),
    ("raja",    (68, 846, 322, 964)),
    ("legiun",  (418, 846, 672, 964)),
    ("roh",     (768, 846, 1022, 964)),
]


def main() -> None:
    im = Image.open(SUMBER).convert("RGB")
    os.makedirs(TUJUAN, exist_ok=True)
    for kode, kotak in POTONGAN:
        hasil = im.crop(kotak)
        # Samakan lebar 456 biar tajam di kartu ~320px (retina HP).
        lebar = 456
        tinggi = round(hasil.height * lebar / hasil.width)
        hasil = hasil.resize((lebar, tinggi), Image.LANCZOS)
        jalur = os.path.join(TUJUAN, f"dungeon-{kode}.png")
        hasil.save(jalur, optimize=True)
        print(kode, hasil.size, os.path.getsize(jalur))


if __name__ == "__main__":
    main()
