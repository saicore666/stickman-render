# Sistem upgrade/equip/gacha/shop (angka v11.1)

Logika murni, sudah dipasang ke UI `main.gd` lewat adapter save ARUNIKA1 (upgrade/gacha/shop/equip + stat arena). Semua angka disalin dari
`../mistvale-v11.1.html`.

- `ekonomi.gd` — `MistvaleEkonomi`: state Dictionary bersama (gold,
  permata, stage/tertinggi, 10 level stat, tas, pakai, slot_ekstra,
  shop, loadout, bahan), `beli_stat`/`beli_stat_banyak` (biaya
  `dasar*tumbuh^lv`, unlock per stage, cap atk/hp 500, krit 140,
  double/triple 100, lain 300), nilai turunan atk/hp/regen/spd/krit/
  krit_dmg/double/triple/normal, `fmt` K/M/B/T/A, `nama_stage`.
- `equip.gd` — `MistvaleEquip`: grade Common–Exotic (mult 1–2,5),
  tier 1–4, nama varian per job, stat acak per grade, drop biasa/boss,
  pakai/pakai_terbaik, Owned Effect 12% dari 30 terkuat, set
  Fajar/Danau/Kabut/Naga/Bintang bonus 2/4/6, slot ekstra
  kalung (buka 20)/anting (30)/mainan (40), fuse 5 sama naik grade
  (set terbanyak), loadout PUSH/FARM/BOSS (+BEBAS bila
  `shop.loadout_tambahan`).
- `gacha.gd` — `MistvaleGacha`: 1x 8 / 10x 72 Permata, peluang
  0,8/2,2/5,5/10,5/19/28/34%, geser +1% tiap 100 tarikan, tarikan
  ke-10 jaminan Rare+, 16% slot ekstra, tas maks 60, `peti_tiga`.
- `shop.gd` — `MistvaleShop`: terbuka tertinggi>=6, harga gold
  `300*1,14^(stage_lulus-1)` × kali barang, 13 barang + 3 paket
  harian, stok harian, kunci/tiket shop maks 2/hari gabungan,
  penawaran diskon 20/30/40% + refresh 3x, convert gold→Permata
  maks 8/hari harga `2*gold_stage*1,1^i`. Peti skill/pet: isi
  `shop.tarik_skill`/`shop.tarik_teman` Callable dari sistem
  skill/teman; bila kosong hasil beli mengembalikan `grade_skill`/
  `grade_teman` untuk diproses pemanggil.

Contoh pasang:

```gdscript
var eko := MistvaleEkonomi.new(state_dari_save)
var equip := MistvaleEquip.new(eko)
var gacha := MistvaleGacha.new(eko, equip)
var shop := MistvaleShop.new(eko, equip, gacha)
eko.beli_stat("atk")          # "" sukses, selain itu alasan
gacha.tarik_equip(10)         # {ok, alasan, hasil}
shop.beli(MistvaleShop.BARANG[0])
shop.tukar_gold(1)
```

Tes: `godot --headless --path . --script sistem/tes_sistem.gd`
(30 cek, lolos 2026-12-21). Catatan: class_name baru terdaftar
sesudah editor scan sekali (`--headless --editor --quit`).
