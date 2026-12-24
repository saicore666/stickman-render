extends SceneTree
## Tes headless: godot --headless --path . --script sistem/tes_sistem.gd

var gagal := 0


func cek(nama: String, kondisi: bool) -> void:
	if kondisi:
		print("OK   ", nama)
	else:
		gagal += 1
		printerr("GAGAL ", nama)


func _init() -> void:
	var eko := MistvaleEkonomi.new()
	eko.rng.seed = 12345
	var equip := MistvaleEquip.new(eko)
	var gacha := MistvaleGacha.new(eko, equip)
	var shop := MistvaleShop.new(eko, equip, gacha)

	# upgrade: biaya & kunci stage & cap
	cek("biaya atk lv0=20", eko.biaya_stat("atk", 0) == 20.0)
	cek("biaya atk lv10", eko.biaya_stat("atk", 10) == roundf(20 * pow(1.13, 10)))
	cek("regen terkunci stage1", eko.beli_stat("regen") != "")
	eko.s.gold = 100000.0
	cek("beli atk", eko.beli_stat("atk") == "" and eko.s.atk_lv == 1)
	eko.s.tertinggi = 25
	eko.s.gold = 1e12
	var n := eko.beli_stat_banyak("krit", 200)
	cek("krit cap 140", eko.s.krit_lv == 140 and n == 140)
	cek("krit persen cap 75", eko.krit_persen() == 75.0)
	cek("atk idle rumus", eko.atk_idle(100, 0) == roundf((100 + 12.0 * eko.s.atk_lv)
		* (1 + 0.015 * eko.s.greater_lv)))
	cek("fmt gold K 63.8K", MistvaleEkonomi.fmt(63800) == "63.8K")
	cek("fmt gold K 12.5K", MistvaleEkonomi.fmt(12480) == "12.5K")
	cek("fmt harga K 2.2K", MistvaleEkonomi.fmt(2200) == "2.2K")
	cek("fmt harga kecil polos", MistvaleEkonomi.fmt(20) == "20")
	cek("fmt gold M", MistvaleEkonomi.fmt(1500000) == "1.5M")
	cek("nama stage 15=2-5", MistvaleEkonomi.nama_stage(15) == "2-5")

	# equip: buat, pakai terbaik, owned, set, fuse
	eko.s.permata = 1000
	var b := equip.buat_barang(4, {"jenis": "senjata", "langka": "eksotik", "set": "fajar"})
	cek("senjata eksotik atk 45", b.atk == 45)
	equip.masuk_tas(b)
	equip.pakai_terbaik()
	cek("pakai terbaik", eko.s.pakai.senjata.id == b.id)
	cek("owned 12%", equip.bonus_milik().atk == roundf(45 * 0.12))
	for i in 6:
		var slot: String = ["senjata", "armor", "aksesori"][i % 3]
		var it := equip.buat_barang(2, {"jenis": slot, "langka": "langka", "set": "fajar"})
		if i < 3:
			eko.s.pakai[slot] = it
		else:
			var kode: String = MistvaleEquip.SLOT_EKSTRA[i - 3].kode
			eko.s.slot_ekstra[kode] = {"tingkat": 2, "tier": 2, "salinan": 0,
				"varian": 0, "set": "fajar"}
	var bonus := equip.bonus_set()
	cek("set fajar 6: atk 40 boss 15 spd 6",
		bonus.get("atk", 0) == 40 and bonus.get("boss", 0) == 15 and bonus.get("spd", 0) == 6)
	cek("bonus kalung", equip.bonus_slot_ekstra("kalung") == 4 + 8 + 4)
	eko.s.tas.clear()
	for i in 5:
		equip.masuk_tas(equip.buat_barang(1, {"jenis": "armor", "langka": "biasa", "set": "naga"}))
	var f := equip.fuse_semua()
	cek("fuse 5 biasa->bagus", f.total == 1 and eko.s.tas.size() == 1
		and eko.s.tas[0].langka == "bagus" and eko.s.tas[0].set == "naga")

	# loadout
	equip.simpan_loadout("push")
	eko.s.pakai.senjata = {}
	var ter := equip.terapkan_loadout("push")
	cek("loadout terapkan", ter.diganti.size() >= 0 and eko.s.loadout_aktif == "push")

	# gacha: biaya, jaminan Rare 10x, tas penuh
	eko.s.tas.clear()
	var sebelum: int = eko.s.permata
	var g10 := gacha.tarik_equip(10)
	cek("gacha 10x biaya 72", g10.ok and sebelum - eko.s.permata == 72)
	var ada_rare := false
	for h in g10.hasil:
		if MistvaleEquip.GRADE[h.langka].tingkat >= 2:
			ada_rare = true
	cek("gacha 10x jaminan Rare+", ada_rare)
	eko.s.permata = 0
	cek("gacha permata kurang", not gacha.tarik_equip(1).ok)

	# shop: kunci, harga gold stage, stok, kunci gabungan, convert
	eko.s.tertinggi = 5
	cek("shop terkunci sblm 1-5 lolos", not shop.terbuka())
	eko.s.tertinggi = 15  # stage lulus 14
	cek("gold_stage stage14", is_equal_approx(shop.gold_stage(), 300 * pow(1.14, 13)))
	eko.s.gold = 10000000.0
	eko.s.permata = 100
	shop.segarkan_hari("2026-12-21")
	var peti_bahan: Dictionary = MistvaleShop.BARANG.filter(
		func(x): return x.kode == "peti_bahan")[0]
	var r1 := shop.beli(peti_bahan)
	cek("beli peti bahan", r1.ok and eko.s.batu_tempa > 0)
	var kunci_gold: Dictionary = MistvaleShop.BARANG.filter(
		func(x): return x.kode == "kunci_gold")[0]
	var kunci_gem: Dictionary = MistvaleShop.BARANG.filter(
		func(x): return x.kode == "kunci_gem")[0]
	cek("kunci gold", shop.beli(kunci_gold).ok)
	cek("kunci gem", shop.beli(kunci_gem).ok)
	cek("kunci ke-3 ditolak gabungan", not shop.beli(kunci_gem).ok)
	var harga8 := shop.harga_tukar_total(8)
	cek("convert 8 harga naik", harga8 > shop.harga_tukar_ke(0) * 8)
	var permata_sebelum: int = eko.s.permata
	cek("convert 8", shop.tukar_gold(8) == "" and eko.s.permata == permata_sebelum + 8)
	cek("convert ke-9 ditolak", shop.tukar_gold(1) != "")
	shop.segarkan_hari("2026-12-20")  # mundur: jatah tidak kembali
	cek("tanggal mundur jatah tetap", shop.sisa_tukar() == 0)
	shop.segarkan_hari("2026-12-22")
	cek("hari baru jatah kembali", shop.sisa_tukar() == 8)
	cek("penawaran 2 barang", shop.segarkan_hari("2026-12-22").penawaran.size() == 2)
	cek("refresh gratis pertama", shop.refresh_penawaran() == "")

	print("SELESAI gagal=", gagal)
	quit(1 if gagal > 0 else 0)
