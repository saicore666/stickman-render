extends SceneTree
## Regresi bug-godot.md + audit-menu-godot.md:
## save WebView tidak crash, shop skill/pet memberi isi, tas penuh
## ditolak, unlock off-by-one, popup tidak lebih lebar dari layar,
## Skill/Job/Teman tersimpan, EXP naik.
## godot --headless --path . --script tests/test_bug_audit.gd

const Save := preload("res://scripts/save_game.gd")
const Dungeon := preload("res://sistem/dungeon.gd")
const Tambang := preload("res://sistem/tambang.gd")
const Tower := preload("res://sistem/tower.gd")

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	var lama := Save.muat()
	root.size = Vector2i(720, 1460)
	var main = load("res://main.tscn").instantiate()
	root.add_child(main)
	await process_frame
	await process_frame

	# Save format WebView: tas tanpa langka, shop camelCase.
	main.state = Save.state_baru()
	main.state["class"] = "pedang"
	main.state["idle"]["tertinggi"] = 20
	main.state["idle"]["stage"] = 15
	main.state["idle"]["shop"] = {"stok": {"petiEquip": 2},
			"kunciHariIni": 1, "penawaran": ["petiEquip"]}
	main.state["tas"] = [{"atk": 65, "nama": "Busur Danau"}]
	main.arena.stage = 15
	main.gold = 1000000
	main.gem = 200
	main._sinkron_ke_eko()
	cek("tas WebView ternormalisasi", main.eko.s.tas.size() == 1
			and str(main.eko.s.tas[0].get("langka", "")) != ""
			and str(main.eko.s.tas[0].get("jenis", "")) == "senjata")
	cek("shop WebView ternormalisasi",
			int(main.eko.s.shop.get("kunci_hari_ini", -1)) == 1)
	main._tampilkan_tab("Equip")
	await process_frame
	main._tampilkan_tab("Shop")
	await process_frame
	cek("tab Equip+Shop save WebView tidak crash", true)

	# Shop peti skill/pet memberi isi nyata.
	for kode in ["peti_skill_kabut", "peti_pet_kabut", "paket_teman"]:
		for x in main.ShopSys.BARANG + main.ShopSys.PAKET:
			if x["kode"] == kode:
				main._beli_shop(x)
	cek("peti skill masuk koleksi",
			not (main.state["idle"].get("skill", {}) as Dictionary).is_empty())
	cek("peti pet masuk koleksi",
			not (main.state["idle"].get("teman", {}) as Dictionary).is_empty())

	# Tas penuh: peti equip ditolak, gem tidak terpotong.
	main._sinkron_ke_eko()
	while main.eko.s.tas.size() < 60:
		main.eko.s.tas.append(main.equip_sys.buat_barang(1))
	main.state["tas"] = main.eko.s.tas
	var gem_sebelum: int = main.gem
	for x in main.ShopSys.BARANG:
		if x["kode"] == "peti_equip_kabut":
			main._beli_shop(x)
	cek("tas penuh peti ditolak gem utuh", main.gem == gem_sebelum)
	main.state["tas"] = []
	main._sinkron_ke_eko()

	# Skill/Job/Teman tersimpan + berpengaruh.
	var skill_id := str((main.state["idle"]["skill"] as Dictionary).keys()[0])
	main._toggle_koleksi("skill", skill_id)
	cek("skill terpasang tersimpan",
			(main.state["idle"]["skillPasang"] as Array).has(skill_id))
	cek("bonus koleksi > 0", main._bonus_koleksi_persen() > 0.0)
	main._pilih_job("busur")
	cek("job ganti tersimpan", str(main.state["class"]) == "busur"
			and main.arena.job == "busur")

	# EXP naik level.
	main.state["lv"] = 1
	main.state["xp"] = 0
	main._beri_exp(200)
	cek("EXP naik level", int(main.state["lv"]) >= 2)

	# Unlock off-by-one: tertinggi=10 baru masuk 1-10, belum lolos.
	var s := Save.state_baru()
	s["idle"]["tertinggi"] = 10
	cek("dungeon belum buka saat baru masuk 1-10",
			not Dungeon.terbuka(s, "arena"))
	cek("tower belum buka saat baru masuk 1-10", not Tower.terbuka(s))
	s["idle"]["tertinggi"] = 11
	cek("dungeon buka sesudah lolos 1-10", Dungeon.terbuka(s, "arena"))
	cek("tower buka sesudah lolos 1-10", Tower.terbuka(s))
	s["idle"]["tertinggi"] = 30
	cek("tambang belum buka saat baru masuk 3-10", not Tambang.terbuka(s))
	s["idle"]["tertinggi"] = 31
	cek("tambang buka sesudah lolos 3-10", Tambang.terbuka(s))

	# Popup tidak lebih lebar dari layar 720.
	main._popup_boss_mingguan()
	await process_frame
	await process_frame
	await process_frame
	var lebar_popup: float = main.gulir_popup.custom_minimum_size.x
	cek("popup boss <= 92%% layar (%d)" % int(lebar_popup),
			lebar_popup <= 720.0 * 0.92)
	main._popup_tower()
	await process_frame
	await process_frame
	await process_frame
	cek("popup tower <= 92%% layar (%d)" % int(main.gulir_popup.custom_minimum_size.x),
			main.gulir_popup.custom_minimum_size.x <= 720.0 * 0.92)

	print("SELESAI gagal=", gagal)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(1 if gagal > 0 else 0)
