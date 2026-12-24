#!/usr/bin/env python3
"""Pasang logo emblem Mistvale (pilihan Sai 2026-12-21) jadi boot splash + ikon aplikasi.

Sumber: sheet logo emblem hero+slime di folder game-mmorpg.
Latar krem bertitik dibuang flood-fill dari tepi (putih awan/teks di dalam
outline hitam tetap utuh), lalu dibuat:
- assets/brand/logo-emblem.png          transparan, crop rapat (boot splash)
- icon.png                               1024x1024 krem + emblem (config/icon)
- assets/brand/ikon-launcher-192.png     ikon launcher utama
- assets/brand/ikon-adaptive-foreground-432.png  emblem di zona aman adaptive
- assets/brand/ikon-adaptive-background-432.png  latar krem polos adaptive
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
SUMBER = ROOT.parent / (
    "media-generation-buat-logo-game-mistvale-legend-0-"
    "5cc47732-a1a4-4914-a8f5-511a0beafb2c.webp"
)
KREM = (255, 243, 211, 255)  # sama boot_splash/bg_color + clear color game


def emblem_transparan() -> Image.Image:
    im = Image.open(SUMBER).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # Piksel latar: krem terang / titik tan, tidak jenuh, r>=g>=b.
    latar = (r > 222) & (g > 208) & (b > 176) & ((r - b) < 48) & (r >= g) & (g >= b)
    label, _ = ndimage.label(latar)
    tepi = np.unique(
        np.concatenate([label[0, :], label[-1, :], label[:, 0], label[:, -1]])
    )
    latar_terhubung = np.isin(label, tepi[tepi != 0])
    # Titik-titik latar yang terkurung krem ikut dibuang kalau komponennya kecil
    # dan seluruhnya piksel latar (bukan bagian emblem).
    ukuran = ndimage.sum_labels(latar, label, index=np.arange(1, label.max() + 1))
    kecil = np.zeros(label.max() + 1, dtype=bool)
    kecil[1:] = ukuran < 4000
    buang = latar_terhubung | (latar & kecil[label])

    # Sisa titik latar jadi komponen alpha kecil terpisah; emblem utuh satu
    # komponen terbesar, jadi hanya itu yang dipertahankan.
    sisa = ~buang
    label_sisa, jumlah = ndimage.label(sisa)
    if jumlah > 1:
        ukuran_sisa = ndimage.sum_labels(
            sisa, label_sisa, index=np.arange(1, jumlah + 1)
        )
        buang |= label_sisa != (int(np.argmax(ukuran_sisa)) + 1)
    rgba = np.dstack([np.asarray(im), np.where(buang, 0, 255).astype(np.uint8)])
    out = Image.fromarray(rgba, "RGBA")
    bbox = out.getchannel("A").getbbox()
    pad = 24
    bbox = (
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(out.width, bbox[2] + pad),
        min(out.height, bbox[3] + pad),
    )
    return out.crop(bbox)


def di_kotak(emblem: Image.Image, ukuran: int, fraksi: float, latar) -> Image.Image:
    kanvas = Image.new("RGBA", (ukuran, ukuran), latar)
    target = int(ukuran * fraksi)
    skala = min(target / emblem.width, target / emblem.height)
    kecil = emblem.resize(
        (round(emblem.width * skala), round(emblem.height * skala)),
        Image.LANCZOS,
    )
    kanvas.alpha_composite(
        kecil, ((ukuran - kecil.width) // 2, (ukuran - kecil.height) // 2)
    )
    return kanvas


def main() -> None:
    emblem = emblem_transparan()
    brand = ROOT / "assets" / "brand"
    brand.mkdir(parents=True, exist_ok=True)
    # Boot splash fullsize=false: kecilkan ke lebar 640 biar muat viewport 720.
    splash = emblem.resize(
        (640, round(640 * emblem.height / emblem.width)), Image.LANCZOS
    )
    splash.save(brand / "logo-emblem.png")
    # Ikon utama: emblem hampir penuh di atas krem.
    di_kotak(emblem, 1024, 0.96, KREM).convert("RGB").save(ROOT / "icon.png")
    di_kotak(emblem, 192, 0.96, KREM).save(brand / "ikon-launcher-192.png")
    # Adaptive: foreground harus muat zona aman tengah (~66%) biar teks
    # MISTVALE tidak kepotong mask lingkaran Android; background krem polos.
    di_kotak(emblem, 432, 0.60, (0, 0, 0, 0)).save(
        brand / "ikon-adaptive-foreground-432.png"
    )
    Image.new("RGBA", (432, 432), KREM).save(
        brand / "ikon-adaptive-background-432.png"
    )
    print("emblem", emblem.size)


if __name__ == "__main__":
    main()
