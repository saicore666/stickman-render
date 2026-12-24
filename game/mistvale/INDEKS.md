# Indeks Proyek Godot Mistvale Legends

Diperbarui 2026-12-21 (perapian). Proyek Godot 4.7.2, portrait 720×1280,
GL Compatibility. Aturan main dan toolchain ada di `README.md`;
rencana tahap di `~/workspace/proactivity/rencana-godot-mistvale.md`.

## Struktur

```
godot-mistvale/
├── project.godot        konfigurasi proyek (nama, main scene, display)
├── export_presets.cfg   preset Android: package id.my.pes.arunika,
│                        versionCode 9 / 1.9, arm64-v8a, signed
├── build-apk.sh         build satu perintah -> ../apk-godot/
├── main.tscn            scene utama (tipis, isi dibangun main.gd)
├── main.gd              UI idle + arena (bar atas, stage, kotak arena,
│                        panel bawah 10 tab 5+5, upgrade/gacha/shop/quest dasar)
├── icon.png             ikon aplikasi (+ .import)
├── pratinjau-ui.png     pratinjau render UI 720×1280
├── README.md            toolchain, cara build, peringatan jangan kirim
│                        APK inti sebagai update sebelum fitur+save siap
├── INDEKS.md            berkas ini
├── scripts/
│   └── save_game.gd     save lokal atomik + impor/ekspor kode ARUNIKA1.
│                        (format sama WebView v11.1, field tak dikenal
│                        tidak dibuang)
├── sistem/
│   └── ekonomi.gd       angka upgrade/equip/gacha/shop pola v11.1
├── tests/
│   └── test_save.gd     uji save/kode ARUNIKA1
├── tools/
│   └── siapkan-aset.py  salin+perkecil aset dari ../aset-blender/
│                        (bisa dijalankan ulang)
├── assets/              228 PNG ±4,7 MB + manifest.json + README.md
│   ├── brand/           logo hijau desa + ikon aplikasi
│   ├── ikon/<jenis>/    162 ikon item (9 jenis × 18) 128×128
│   ├── ikon/shop/       20 ikon shop 128×128
│   ├── monster/         12 monster arena 256×256
│   ├── companion/       12 companion 256×256
│   ├── efek/            12 efek serangan (4 jenis × 3 frame)
│   └── latar/           8 latar stage 1024×640
└── .godot/              cache editor/impor Godot (hasil generate,
                         jangan diedit manual; lihat .gitignore)
```

Catatan: tiap PNG aset punya berkas `.png.import` pasangan dari Godot;
itu sebabnya jumlah berkas `assets/` (±458) dua kali jumlah PNG.
Daftar aset lengkap + path `res://` ada di `assets/manifest.json`,
penjelasan per folder di `assets/README.md`.

## Di luar folder ini (terkait)

- `../apk-godot/MistvaleLegends-godot.apk` — hasil export (28 MB,
  signed keystore lama, terbukti bisa menimpa APK WebView).
- `../apk/arunika.keystore` + `../apk/build.sh` — keystore lama
  (password dibaca build-apk.sh dari sana, tidak dicetak).
- `~/workspace/tools/godot/`, `~/workspace/tools/jdk17`,
  `~/workspace/tools/android-sdk/` — toolchain tanpa login.
- `../aset-blender/` — sumber aset orisinal sebelum diperkecil.
- Desain/referensi idle: `../referensi-los.md`, `../desain-*.md`,
  `../INDEKS-IDLE.md`.

## Aturan perapian

- Kode baru: UI/arena di `main.gd` atau scene sendiri; logika murni
  (angka, save) di `sistem/` atau `scripts/`; uji di `tests/`.
- Aset baru masuk lewat `tools/siapkan-aset.py` agar manifest tetap
  sinkron, bukan salin manual.
- `.godot/` hasil generate, tidak perlu diarsipkan/diedit.
- Jangan naikkan versionCode tanpa build baru; APK Godot jangan
  dikirim ke Sai sebelum fitur inti + impor `ARUNIKA1.` siap
  (peringatan lengkap di README.md).
