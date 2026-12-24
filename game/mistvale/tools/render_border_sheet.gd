extends SceneTree
## Render sheet border baru: popup Save, Hasil Gacha 10x, Hadiah
## Offline, Mode PUSH/FARM+toast+naik level, Koleksi Monster.
## xvfb-run godot --path . --resolution 720x1600 --script tools/render_border_sheet.gd

const Save := preload("res://scripts/save_game.gd")


func _init() -> void:
	_jalan.call_deferred()


func _simpan(nama: String) -> void:
	await create_timer(0.7).timeout
	await RenderingServer.frame_post_draw
	var keluar := "/home/hatch/workspace/game-mmorpg/pratinjau-border-%s.png" % nama
	var gambar := root.get_texture().get_image()
	print("SIMPAN ", nama, " ", gambar.get_size(), " err=",
			gambar.save_png(keluar), " ke=", keluar)


func _jalan() -> void:
	var lama := Save.muat()
	var scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 20:
		await process_frame
	scene.state = Save.state_baru()
	scene.state["lv"] = 19
	scene.state["xp"] = int(0.625 * round(90.0 * pow(1.25, 18)))
	scene.state["namaPemain"] = "Foza"
	scene.state["class"] = "pedang"
	scene.state["idle"]["stage"] = 6
	scene.state["idle"]["tertinggi"] = 6
	scene.state["idle"]["totalBunuh"] = 1240
	scene.state["idle"]["petiT"] = int(
			Time.get_unix_time_from_system() * 1000.0) - 2 * 3600 * 1000
	scene.gold = 12480
	scene.gem = 356
	scene.hemat_daya = false
	scene._buat_sistem()
	scene.arena.stage = 6
	scene.arena.gelombang = 3
	scene._terapkan_stat_arena()
	scene._segarkan_bar()
	scene.set_process(false)
	scene.arena.set_process(false)

	scene._popup_save()
	await _simpan("save")

	scene._popup_hasil_gacha([
		"Rare Pedang Danau", "Epic Tongkat Kabut", "Uncommon Belati Daun",
		"Legendary Pedang Fajar", "Common Pedang Latihan",
		"Rare Busur Danau", "Mythic Tombak Naga", "Epic Armor Kabut",
		"Uncommon Cincin Giok", "Exotic Pedang Raja"], 10, func(): pass)
	await _simpan("gacha")

	scene._offline_pending = {"menit": 240, "stage": 5, "gold": 12480,
			"exp": 3200, "batu": 8, "equip": 2}
	scene._popup_offline()
	await _simpan("hadiah")

	scene._popup_koleksi()
	await _simpan("koleksi")

	scene._popup_mode()
	await _simpan("mode")

	scene.popup.visible = false
	scene._toast("Berhasil disalin!", "berhasil")
	scene._tampilkan_naik_level(20)
	await _simpan("naiklevel")

	if scene.toast_aktif: scene.toast_aktif.visible = false
	if scene.naik_level_aktif: scene.naik_level_aktif.visible = false
	scene._popup_sifat()
	await _simpan("sifat")
	scene._popup_berkah()
	await _simpan("berkah")
	scene.state["idle"]["tertinggi"] = 30
	scene._popup_tower()
	await _simpan("tower")
	scene._popup_event()
	await _simpan("event")

	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
