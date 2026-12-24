# Aset Mistvale (Godot)

Disiapkan 2026-12-21 dari aset orisinal di `../aset-blender/`
(script: `../tools/siapkan-aset.py`, bisa dijalankan ulang).
Daftar lengkap + path `res://`: `manifest.json`.

| Folder | Isi | Ukuran |
|---|---|---|
| `ikon/<jenis>/` | 162 ikon item: senjata, armor, cincin, kalung, anting, mainan, skill, companion, relic (18/jenis) | 128×128 |
| `ikon/shop/` | 20 ikon shop: peti, kunci, tiket, shard, pet, convert | 128×128 |
| `monster/` | 12 monster arena (slime daun/api/es/kabut, jamur, goblin, serigala, kepiting, capung, kura, roh kunang, golem) | 256×256 |
| `companion/` | 12 companion | 256×256 |
| `efek/` | 12 efek serangan: tebasan/api/petir/air × 3 frame | 256×256 |
| `latar/` | 8 latar stage (desa, danau, hutan, lembah, tebing, reruntuhan, ladang, gua) | 1024×640 |
| `brand/` | logo hijau desa + ikon aplikasi pilihan Sai | 1024 / 512 |
| `player/` | sprite player/job render Blender: Pedang/Busur/Tongkat × diam + jalan 1-4 + serang 1-4 | 384×384 |

Total 255 berkas, ±5,1 MB. Semua PNG transparan kecuali latar/ikon aplikasi.

Contoh pakai di GDScript:

```gdscript
var tex: Texture2D = load("res://assets/monster/monster-slime-daun.png")
var latar: Texture2D = load("res://assets/latar/latar-desa-kertawangi.png")
var ikon: Texture2D = load("res://assets/ikon/senjata/senjata-01-pedang-fajar.png")
var player: Texture2D = load("res://assets/player/player-busur-diam.png")
```

Sprite player dirender dari rig Blender (`petualang-rig.blend` untuk
Pedang, `job-busur.blend`, `job-tongkat.blend`) dengan kamera orto
kiri-depan: karakter menghadap agak ke kanan (ke monster), senjata
mengarah kanan. Render ulang: `tools/render-sprite-player.py` lalu
`tools/rapikan-sprite-player.py` (512→384px, kuantisasi 256 warna).
`tools/siapkan-aset.py` mempertahankan folder `player/` saat aset
dibangun ulang. Titik kaki kira-kira di (0,46 × lebar, 0,90 × tinggi)
kanvas; `diam` sama dengan `jalan-1` (pose netral awal loop jalan,
jalan 1-4 berputar 1→2→3→4). Belum dipasang ke `scripts/arena.gd`
(player di arena masih gambar prosedural) dan belum diuji di HP Sai.
