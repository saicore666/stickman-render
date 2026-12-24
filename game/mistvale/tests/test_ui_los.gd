extends SceneTree
## Uji tampilan ala LOS (docs/referensi-ui-los.md): overlay aktivitas
## di kotak arena, bar skill AUTO + slot, timer boss, tab di bawah.
## godot --headless --path . --script tests/test_ui_los.gd

const Save := preload("res://scripts/save_game.gd")

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _tombol_di(akar: Node) -> Array:
	var hasil := []
	for anak in akar.get_children():
		if anak is Button:
			hasil.append(anak)
		hasil.append_array(_tombol_di(anak))
	return hasil


func _barang_uji(id: String, nama: String, jenis: String,
		langka: String, atk: int, def: int) -> Dictionary:
	return {"id": id, "nama": nama, "jenis": jenis, "job": "pedang",
		"tier": 2, "langka": langka, "set": "fajar", "kunci": false,
		"atk": atk, "def": def, "hp": 10, "mp": 0, "krit": 1,
		"spd_a": 0, "spd_j": 0, "exp_b": 0, "harga": 140}


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	var lama := Save.muat()
	var adegan: PackedScene = load("res://main.tscn")
	var main = adegan.instantiate()
	root.add_child(main)
	await process_frame
	await process_frame

	main.state = Save.state_baru()
	main.state["idle"]["skillPasang"] = ["petir", "danau"]
	main._segarkan_bar_skill(true)
	main._segarkan_bar()

	cek("bar skill ada di arena", main.bar_skill != null
			and main.bar_skill.get_parent() == main.arena)
	cek("AUTO paling kiri bar skill", main.tombol_auto != null
			and main.bar_skill.get_child(0) == main.tombol_auto)
	cek("AUTO pill kiri bawah arena", main.tombol_auto.text.begins_with("AUTO"))
	cek("label Stage kuning di arena", main.label_stage.text.begins_with("Stage"))
	cek("bar Wave ada", main.bar_wave != null and main.label_wave.text.begins_with("Wave"))
	cek("tombol x2 ada", main.tombol_x2 != null)

	# Ikon tab BESAR memenuhi tombol persis mockup neo brutalism:
	# TextureRect anak di area atas tombol 126px, label chunky bawah.
	var ikon_tab_ok := true
	for nama_tab in main.tombol_tab:
		var bt: Button = main.tombol_tab[nama_tab]
		var ada_ikon := false
		for anak in bt.get_children():
			if anak is TextureRect and anak.texture != null:
				ada_ikon = true
		if not ada_ikon or bt.custom_minimum_size.y != 126:
			ikon_tab_ok = false
	cek("ikon tab besar memenuhi tombol", ikon_tab_ok)
	cek("tombol kecepatan kuning kanan atas", main.tombol_x2.custom_minimum_size == Vector2(66, 58)
			and main.tombol_x2.text in ["x1", "x2", "x3"])
	cek("tombol jeda ada", main.tombol_jeda != null)

	# Tab menu di paling bawah kolom utama (ala LOS).
	# Arena sekarang dibungkus clip membulat, jadi kolom diambil dari
	# induk grid tab, bukan dari rantai parent arena.
	var tab_grid = main.tombol_tab["Upgrade"].get_parent()
	var kolom = tab_grid.get_parent()
	cek("bar tab anak terakhir kolom",
			kolom.get_child(kolom.get_child_count() - 1) == tab_grid)

	# Skill manual benar-benar menyerang + cooldown jalan.
	main.arena.size = Vector2(656, 470)
	main.arena.monster_x = main.arena._x_target_monster()
	main.arena.monster_hp = 100000.0
	main.arena.monster_hp_maks = 100000.0
	main.arena._mati_timer = -1.0
	main._skill_cooldown.clear()
	var proyektil_awal: int = main.arena._proyektil.size()
	cek("skill slot bisa dipakai", main._pakai_skill_slot("petir"))
	cek("proyektil skill dibuat",
			main.arena._proyektil.size() > proyektil_awal)
	cek("cooldown menahan pakai ulang",
			not main._pakai_skill_slot("petir"))
	for i in 40:
		main.arena._process(1.0 / 60.0)
	cek("skill manual mengenai monster",
			main.arena.monster_hp < 100000.0)

	# AUTO memakai skill sendiri saat monster dekat.
	main.auto_skill = true
	main._skill_cooldown.clear()
	main._process(1.0 / 60.0)
	cek("AUTO memicu skill", float(main._skill_cooldown.get("petir", 0.0)) > 0.0)

	# Kecepatan siklus x1 -> x2 -> x3 -> x1, timer boss gelombang 10.
	main.kecepatan_level = 1
	main.tombol_x2.pressed.emit()
	cek("x2 aktif di arena", main.kecepatan_level == 2
			and main.arena.kecepatan_game == 2.0 and main.tombol_x2.text == "x2")
	main.tombol_x2.pressed.emit()
	cek("x3 aktif di arena", main.kecepatan_level == 3
			and main.arena.kecepatan_game == 3.0 and main.tombol_x2.text == "x3")
	main.tombol_x2.pressed.emit()
	cek("kecepatan balik x1", main.kecepatan_level == 1
			and main.arena.kecepatan_game == 1.0 and main.tombol_x2.text == "x1")
	main.arena.gelombang = 10
	main.arena.timer_boss = 12.0
	main._process(1.0 / 60.0)
	cek("timer boss tampil", main.bar_timer_boss.visible
			and main.bar_timer_boss.value <= 12.0)
	main.arena.gelombang = 1
	main._process(1.0 / 60.0)
	cek("timer boss sembunyi bukan boss", not main.bar_timer_boss.visible)


	# --- Menu Equip neo: panel penuh ganti arena, auto-battle jalan,
	# chip filter + grid kartu + detail Pakai/Fuse beneran berfungsi.
	main.state["tas"] = [
		_barang_uji("uji_void", "Pedang Void", "senjata", "epik", 72, 0),
		_barang_uji("uji_armor", "Armor Besi", "armor", "legendaris", 0, 18),
	]
	main.state["pakai"] = {
		"senjata": _barang_uji("uji_ksatria", "Pedang Ksatria",
				"senjata", "langka", 45, 0),
		"armor": {}, "aksesori": {},
	}
	main.state["idle"]["slotEkstra"] = {
		"kalung": {"tingkat": 3, "tier": 2, "salinan": 1, "varian": 2,
				"set": "bintang"},
	}
	main.equip_filter = "Semua"
	main.equip_terpilih_id = "uji_void"
	main._tampilkan_tab("Equip")
	await process_frame
	cek("Equip panel penuh arena sembunyi",
			not main.panel_arena.visible and main.panel_bawah.visible
			and main.jarak_banner.visible
			and main.jarak_banner.custom_minimum_size.y >= 36.0)
	cek("arena tetap proses saat Equip terbuka",
			main.arena.is_processing())
	main.arena.size = Vector2(656, 470)
	main.arena.monster_x = main.arena._x_target_monster()
	main.arena.monster_hp = 100000.0
	main.arena.monster_hp_maks = 100000.0
	main.arena._mati_timer = -1.0
	for i in 90:
		main.arena._process(1.0 / 60.0)
	cek("auto-battle jalan di belakang menu Equip",
			main.arena.monster_hp < 100000.0)
	var chip := _tombol_di(main.kotak_isi).filter(
			func(t): return t.has_meta("equip_filter"))
	var kartu := _tombol_di(main.kotak_isi).filter(
			func(t): return t.has_meta("equip_pilih"))
	cek("chip filter Equip ada 7 (sheet: +Mainan)", chip.size() == 7)
	cek("grid kartu Equip tas+terpasang+slot ekstra", kartu.size() == 4)
	var slot_equip := _tombol_di(main.kotak_isi).filter(
			func(t): return t.has_meta("equip_slot"))
	cek("baris Slot Equip 6 slot sheet", slot_equip.size() == 6)
	for t in chip:
		if str(t.get_meta("equip_filter")) == "Senjata":
			t.pressed.emit()
	await process_frame
	kartu = _tombol_di(main.kotak_isi).filter(
			func(t): return t.has_meta("equip_pilih"))
	cek("filter Senjata menyaring grid", main.equip_filter == "Senjata"
			and kartu.size() == 2)
	main.equip_filter = "Semua"
	main._tampilkan_tab("Equip")
	await process_frame
	for t in _tombol_di(main.kotak_isi):
		if t.has_meta("equip_pilih") \
				and str(t.get_meta("equip_pilih")) == "uji_armor":
			t.pressed.emit()
	await process_frame
	cek("ketuk kartu memilih item detail",
			main.equip_terpilih_id == "uji_armor")
	# Card Pakai/Fuse nempel di footer panel (di luar scroll),
	# bukan di isi scroll lagi.
	cek("card Pakai/Fuse di footer bawah Equip",
			main.kaki_panel.visible
			and main.kaki_panel.get_child_count() == 1)
	for t in _tombol_di(main.kaki_panel):
		if t.text == "Pakai" and not t.disabled:
			t.pressed.emit()
			break
	await process_frame
	cek("tombol Pakai detail memasang equip",
			str((main.state["pakai"]["armor"] as Dictionary).get("id", ""))
			== "uji_armor")
	for t in _tombol_di(main.kaki_panel):
		if t.text.begins_with("Fuse"):
			t.pressed.emit()
			break
	await process_frame
	cek("tombol Fuse detail membuka hasil fuse", main.popup.visible)
	main.popup.visible = false
	# Pakai Terbaik di card yang sama: Pedang Void (epik) di tas
	# lebih kuat dari Pedang Ksatria terpasang, harus terpasang.
	for t in _tombol_di(main.kaki_panel):
		if t.text == "Pakai Terbaik":
			t.pressed.emit()
			break
	await process_frame
	cek("tombol Pakai Terbaik memasang terkuat",
			str((main.state["pakai"]["senjata"] as Dictionary).get("id", ""))
			== "uji_void")
	main._tampilkan_tab("Upgrade")
	await process_frame
	cek("tab lain arena balik tampil", main.panel_arena.visible
			and main.jarak_banner.visible)
	cek("footer Equip sembunyi di tab lain",
			not main.kaki_panel.visible)

	print("SELESAI gagal=", gagal)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(1 if gagal > 0 else 0)
