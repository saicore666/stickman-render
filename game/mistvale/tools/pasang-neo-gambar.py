#!/usr/bin/env python3
"""Pasang aset neo-brutalism hasil generate gambar ke aset live Godot.

- UI 60 ikon (assets-hd-raw/neo-ui-gambar/potongan/, 512px):
  menu-* -> assets/ikon/menu/ + assets/hd/menu/, sisanya -> assets/ikon-hd/
  (termasuk 10 elemen kecil baru: bintang/hati/hamburger/dll).
- Item 182 ikon (assets/ikon-neo-gambar/<kategori>/, 512px) ->
  assets/ikon/<kategori>/ dikecilkan 256px (tampil di game <=68px,
  biar APK tidak bengkak). Nama file persis sama, kode tidak berubah.
- Folder sumber item dipindah ke assets-hd-raw/ (dikecualikan ekspor)
  supaya tidak dobel masuk APK.
- Aset live lama dibackup ke assets-hd-raw/backup-pra-neo-gambar/.
Sesudah ini wajib: godot --headless --import, lalu tools/cek-semua.sh.
"""
import os
import shutil
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_UI = os.path.join(BASE, "assets-hd-raw/neo-ui-gambar/potongan")
SRC_ITEM = os.path.join(BASE, "assets/ikon-neo-gambar")
BACKUP = os.path.join(BASE, "assets-hd-raw/backup-pra-neo-gambar")


def backup(rel):
    src = os.path.join(BASE, rel)
    dst = os.path.join(BACKUP, rel)
    if os.path.exists(src) and not os.path.exists(dst):
        shutil.copytree(src, dst, ignore=shutil.ignore_patterns("*.import"))


def main():
    for rel in ["assets/ikon", "assets/ikon-hd", "assets/hd/menu"]:
        backup(rel)

    n_menu = n_hd = 0
    for f in sorted(os.listdir(RAW_UI)):
        if not f.endswith(".png"):
            continue
        src = os.path.join(RAW_UI, f)
        if f.startswith("menu-"):
            shutil.copy2(src, os.path.join(BASE, "assets/ikon/menu", f))
            shutil.copy2(src, os.path.join(BASE, "assets/hd/menu", f))
            n_menu += 1
        else:
            shutil.copy2(src, os.path.join(BASE, "assets/ikon-hd", f))
            n_hd += 1
    print(f"UI terpasang: {n_menu} menu + {n_hd} ikon-hd/elemen")

    n_item = 0
    for cat in sorted(os.listdir(SRC_ITEM)):
        dst_dir = os.path.join(BASE, "assets/ikon", cat)
        os.makedirs(dst_dir, exist_ok=True)
        for f in sorted(os.listdir(os.path.join(SRC_ITEM, cat))):
            if not f.endswith(".png"):
                continue
            im = Image.open(os.path.join(SRC_ITEM, cat, f)).convert("RGBA")
            im = im.resize((256, 256), Image.LANCZOS)
            im.save(os.path.join(dst_dir, f), optimize=True)
            n_item += 1
    print(f"Item terpasang: {n_item} ikon 256px")

    tujuan = os.path.join(BASE, "assets-hd-raw/ikon-neo-gambar-512")
    if os.path.exists(tujuan):
        shutil.rmtree(tujuan)
    shutil.move(SRC_ITEM, tujuan)
    print("Sumber item 512px dipindah ke assets-hd-raw/ikon-neo-gambar-512/")


if __name__ == "__main__":
    main()
