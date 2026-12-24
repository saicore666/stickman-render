#!/usr/bin/env python3
"""Bersihkan sisa background putih di aset transparan Mistvale.

Aset hasil generate dipotong dari latar putih/cream dengan flood-fill,
jadi tepinya menyisakan halo putih semi-transparan dan bagian putih
di dalam ikon ikut semi-transparan. Script ini:
1. Un-multiply dari putih: warna semi-transparan dikembalikan ke
   warna aslinya (F = (C - (1-a)*255) / a).
2. Alpha di-erode 1px (MinFilter) lalu kurva alpha diketatkan,
   jadi halo tipis di pinggir hilang tapi tepi tetap halus
   (blur ringan sesudahnya).
Aset latar opaque (assets/latar*) tidak disentuh.
Backup asli: assets-hd-raw/backup-pra-bersih-bg/
"""
import os
import shutil

import numpy as np
from PIL import Image, ImageFilter

AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FOLDER = ["assets/ikon-hd", "assets/ikon", "assets/player",
          "assets/monster", "assets/monster-neo", "assets/companion",
          "assets/dungeon", "assets/gacha", "assets/efek",
          "assets/hd", "assets/brand"]
BACKUP = os.path.join(AKAR, "assets-hd-raw/backup-pra-bersih-bg")


def bersihkan(path):
    im = Image.open(path).convert("RGBA")
    a = np.asarray(im).astype(np.float32)
    alpha = a[..., 3] / 255.0
    if alpha.min() > 0.98:
        return False  # opaque penuh, bukan aset transparan
    # 1. Un-multiply dari putih untuk piksel semi-transparan.
    semi = (alpha > 0.02) & (alpha < 0.98)
    if semi.any():
        rgb = a[..., :3]
        pulih = (rgb - (1.0 - alpha[..., None]) * 255.0) / \
            np.maximum(alpha[..., None], 0.02)
        a[..., :3] = np.where(semi[..., None],
                              np.clip(pulih, 0, 255), rgb)
    # 2. Erode alpha 1px + ketatkan kurva + blur halus.
    alfa_img = Image.fromarray(a[..., 3].astype(np.uint8), "L")
    alfa_img = alfa_img.filter(ImageFilter.MinFilter(3))
    alfa = np.asarray(alfa_img).astype(np.float32) / 255.0
    alfa = np.clip((alfa - 0.10) / 0.82, 0.0, 1.0)
    alfa_img = Image.fromarray((alfa * 255).astype(np.uint8), "L")
    alfa_img = alfa_img.filter(ImageFilter.GaussianBlur(0.6))
    a[..., 3] = np.asarray(alfa_img).astype(np.float32)
    # Piksel transparan penuh: RGB dinolkan biar tidak bocor saat filter.
    a[a[..., 3] < 4, :3] = 0
    Image.fromarray(a.astype(np.uint8), "RGBA").save(path)
    return True


def main():
    total = diubah = 0
    for folder in FOLDER:
        dasar = os.path.join(AKAR, folder)
        for dp, _dn, fs in os.walk(dasar):
            for f in fs:
                if not f.endswith(".png"):
                    continue
                path = os.path.join(dp, f)
                total += 1
                rel = os.path.relpath(path, AKAR)
                tujuan = os.path.join(BACKUP, rel)
                if not os.path.exists(tujuan):
                    os.makedirs(os.path.dirname(tujuan), exist_ok=True)
                    shutil.copy2(path, tujuan)
                if bersihkan(path):
                    diubah += 1
    print(f"total={total} dibersihkan={diubah}")


if __name__ == "__main__":
    main()
