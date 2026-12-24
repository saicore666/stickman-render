#!/usr/bin/env python3
"""Potong sheet gerakan hero 8x2 (8 jalan + 8 serang) jadi frame transparan.

Sumber: assets-hd-raw/player/sheet-<job>.webp (2048x1024, latar putih).
Hasil: assets/player/player-<job>-jalan-1..8.png dan -serang-1..8.png (512x512).

Karakter di sheet hampir bersentuhan dan melewati batas grid, jadi pemotongan
memakai komponen terhubung (connected component), bukan kotak grid, agar
tidak ada sisa frame tetangga di tepi. Skala sama per job; jangkar x dari
centroid kaki, baseline kaki di y=500.
"""
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(__file__), "..")
RAW = os.path.join(ROOT, "assets-hd-raw/player")
OUT = os.path.join(ROOT, "assets/player")
JOBS = ["pedang", "busur", "tongkat"]


def alpha_latar_putih(im):
    a = np.asarray(im).astype(int)
    dekat_putih = (a.min(axis=2) > 232) & ((a.max(axis=2) - a.min(axis=2)) < 22)
    label, _ = ndimage.label(dekat_putih)
    tepi = set(np.unique(np.concatenate(
        [label[0], label[-1], label[:, 0], label[:, -1]]))) - {0}
    # Area putih besar yang terkurung (dalam busur/tongkat) juga latar;
    # putih kecil di pakaian dipertahankan.
    luas = ndimage.sum(dekat_putih, label, range(1, label.max() + 1))
    besar_putih = {i + 1 for i, v in enumerate(luas) if v > 900}
    latar = np.isin(label, list(tepi | besar_putih))
    alpha = np.where(latar, 0, 255).astype(np.uint8)
    return Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.8))


def batas_minima(nonwhite_band, total, jumlah):
    """Batas antar karakter: kolom paling kosong dekat garis grid."""
    cols = nonwhite_band.sum(axis=0)
    langkah = total // jumlah
    batas = [0]
    for g in range(langkah, total, langkah):
        lo, hi = g - 48, g + 48
        batas.append(lo + int(np.argmin(cols[lo:hi])))
    batas.append(total)
    return batas


def potong_frame(src, alpha):
    """16 frame: segmentasi batas minima + komponen terbesar per segmen."""
    a = np.asarray(src).astype(int)
    nonwhite = (a.min(axis=2) < 232) | ((a.max(axis=2) - a.min(axis=2)) >= 22)
    rgba = src.convert("RGBA")
    rgba.putalpha(alpha)
    arr = np.asarray(rgba).copy()
    frames = []
    for row in range(2):
        y0, y1 = row * 512, (row + 1) * 512
        batas = batas_minima(nonwhite[y0:y1], src.width, 8)
        for col in range(8):
            x0, x1 = batas[col], batas[col + 1]
            seg = arr[y0:y1, x0:x1].copy()
            mask = seg[:, :, 3] > 40
            label, n = ndimage.label(mask)
            if n:
                luas = ndimage.sum(mask, label, range(1, n + 1))
                utama = int(np.argmax(luas)) + 1
                # Simpan komponen utama + serpihan kecil dekat dia (panah/percik),
                # buang potongan karakter tetangga yang menyeberang batas.
                simpan = [utama]
                oy, ox = ndimage.center_of_mass(mask, label, utama)
                for i in range(1, n + 1):
                    if i == utama or luas[i - 1] < 30 or luas[i - 1] > 2500:
                        continue
                    # Serpihan menyentuh tepi kiri = potongan tetangga.
                    if (label[:, 0] == i).any():
                        continue
                    cy, cx = ndimage.center_of_mass(mask, label, i)
                    if (cx - ox) ** 2 + (cy - oy) ** 2 < 220 ** 2:
                        simpan.append(i)
                seg[~np.isin(label, simpan), 3] = 0
            im = Image.fromarray(seg)
            bb = im.getchannel("A").getbbox()
            frames.append((im.crop(bb), bb))
    return frames


def main():
    for job in JOBS:
        src = Image.open(os.path.join(RAW, f"sheet-{job}.webp")).convert("RGB")
        alpha = alpha_latar_putih(src)
        frames = potong_frame(src, alpha)
        if job == "busur":
            # Frame jalan-6 hasil generate menghadap kiri; cerminkan agar
            # searah monster (kanan) seperti frame lain.
            im, bb = frames[5]
            frames[5] = (im.transpose(Image.FLIP_LEFT_RIGHT), bb)

        tinggi = [bb[3] - bb[1] for _, bb in frames[:8]]
        skala = 460.0 / float(np.median(tinggi))
        for idx, (frame, bb) in enumerate(frames):
            jenis = "jalan" if idx < 8 else "serang"
            nomor = idx % 8 + 1
            s = skala
            # Frame pedang/tongkat terangkat bisa lebih tinggi dari kanvas.
            if frame.height * s > 496:
                s = 496.0 / frame.height
            besar_im = frame.resize(
                (max(1, round(frame.width * s)), max(1, round(frame.height * s))),
                Image.LANCZOS)
            # Jangkar x: centroid piksel 15% terbawah (kaki).
            a = np.asarray(besar_im)[:, :, 3] > 40
            bawah = a[int(a.shape[0] * 0.85):]
            xs = np.where(bawah.any(axis=0))[0]
            jangkar_x = xs.mean() if len(xs) else besar_im.width / 2
            kanvas = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
            x = round(240 - jangkar_x)
            y = 500 - besar_im.height
            kanvas.alpha_composite(besar_im, (x, y))
            nama = f"player-{job}-{jenis}-{nomor}.png"
            kanvas.save(os.path.join(OUT, nama), optimize=True)
            print(nama, "bbox", kanvas.getchannel("A").getbbox())
        print(job, "skala", round(skala, 3))


if __name__ == "__main__":
    main()
