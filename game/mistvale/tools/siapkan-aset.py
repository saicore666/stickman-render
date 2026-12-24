#!/usr/bin/env python3
"""Siapkan aset 2D Mistvale untuk Godot dari aset-blender/ (sumber orisinal).
Ikon tetap 256, monster/companion/efek tetap 512 (HD, jangan dikecilin).
Hasil: assets/{ikon,monster,companion,latar,efek,brand,player}/ + manifest.json
PERINGATAN: latar 2048 hasil tools/buat-latar-baru.py akan tertimpa
sumber lama 1024 bila script ini dijalankan; jalankan buat-latar-baru.py
sesudahnya. Folder assets/ dibangun ulang bersih, kecuali
assets/player/ (sprite render Blender, lihat tools/render-sprite-player.py)
yang dipertahankan apa adanya.
"""
import json, shutil, tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]          # game-mmorpg/
PROYEK = Path(__file__).resolve().parents[1]        # godot-mistvale/
SRC = ROOT / "aset-blender"
OUT = PROYEK / "assets"
simpanan_player = None
if (OUT / "player").exists():
    simpanan_player = Path(tempfile.mkdtemp(prefix="player-"))
    for p in (OUT / "player").glob("player-*.png"):
        shutil.copy2(p, simpanan_player / p.name)
if OUT.exists():
    shutil.rmtree(OUT)
manifest = []

def simpan(src: Path, rel: str, maks: int, kategori: str):
    im = Image.open(src).convert("RGBA")
    if max(im.size) > maks:
        im.thumbnail((maks, maks), Image.LANCZOS)
    tujuan = OUT / rel
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    im.save(tujuan, optimize=True)
    manifest.append({"kategori": kategori, "path": "res://assets/" + rel,
                     "sumber": str(src.relative_to(ROOT)),
                     "ukuran": list(im.size), "byte": tujuan.stat().st_size})

# Ikon item batch 1+2 (9 jenis), dikelompokkan per jenis
for batch in ("ikon-idle", "ikon-idle-2"):
    for p in sorted((SRC / batch).glob("*.png")):
        if p.name.startswith("sheet-"):
            continue
        jenis = p.name.split("-")[0]
        simpan(p, f"ikon/{jenis}/{p.name}", 256, f"ikon-{jenis}")
# Ikon shop
for p in sorted((SRC / "ikon-shop").glob("*.png")):
    if p.name.startswith("sheet-"):
        continue
    simpan(p, f"ikon/shop/{p.name}", 256, "ikon-shop")
# Monster, companion, efek, latar dari tambahan-idle
tamb = SRC / "tambahan-idle"
for p in sorted(tamb.glob("monster-*.png")):
    simpan(p, f"monster/{p.name}", 512, "monster")
for p in sorted(tamb.glob("companion-*.png")):
    simpan(p, f"companion/{p.name}", 512, "companion")
for p in sorted(tamb.glob("efek-*.png")):
    simpan(p, f"efek/{p.name}", 512, "efek")
for p in sorted(tamb.glob("latar-*.png")):
    simpan(p, f"latar/{p.name}", 1024, "latar")
# Brand: logo hijau desa pilihan Sai + ikon aplikasi pilihan Sai
simpan(ROOT / "logo-mistvale-3.png", "brand/logo-mistvale.png", 1024, "brand")
simpan(ROOT / "ikon-mistvale-1.png", "brand/ikon-mistvale.png", 512, "brand")
# Sprite player/job: hasil render Blender, dipertahankan dari assets/player/
# lama (render ulang: tools/render-sprite-player.py + rapikan-sprite-player.py)
SUMBER_PLAYER = {"pedang": "aset-blender/petualang-rig.blend",
                 "busur": "aset-blender/job-busur.blend",
                 "tongkat": "aset-blender/job-tongkat.blend"}
if simpanan_player:
    (OUT / "player").mkdir(parents=True, exist_ok=True)
    for p in sorted(simpanan_player.glob("player-*.png")):
        tujuan = OUT / "player" / p.name
        shutil.copy2(p, tujuan)
        job = p.name.split("-")[1]
        manifest.append({"kategori": "player",
                         "path": "res://assets/player/" + p.name,
                         "sumber": SUMBER_PLAYER.get(job, "aset-blender"),
                         "ukuran": list(Image.open(tujuan).size),
                         "byte": tujuan.stat().st_size})
    shutil.rmtree(simpanan_player)

manifest.sort(key=lambda m: (m["kategori"], m["path"]))
(OUT / "manifest.json").write_text(json.dumps(
    {"total": len(manifest), "total_byte": sum(m["byte"] for m in manifest),
     "aset": manifest}, indent=1, ensure_ascii=False))
from collections import Counter
print(Counter(m["kategori"] for m in manifest))
print("total", len(manifest), "byte", sum(m["byte"] for m in manifest))
