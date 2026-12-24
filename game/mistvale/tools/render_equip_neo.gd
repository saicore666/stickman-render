extends SceneTree
## Render menu Equip neo brutalism 720x1600 state mirip contoh Sai
## (Foza Lv.19, item beda rarity/slot, ada terpakai, Pedang Void
## terpilih di detail) buat dibandingkan kiri contoh kanan hasil.
## xvfb-run godot --path . --resolution 720x1600 \
##   --script tools/render_equip_neo.gd -- [path-keluaran.png]

const Save := preload("res://scripts/save_game.gd")


func _barang(id: String, nama: String, jenis: String, langka: String,
		atk: int, def: int, hp: int, krit: int, set_kode: String) -> Dictionary:
	return {"id": id, "nama": nama, "jenis": jenis, "job": "pedang",
		"tier": 3, "langka": langka, "set": set_kode, "kunci": false,
		"atk": atk, "def": def, "hp": hp, "mp": 0, "krit": krit,
		"spd_a": 0, "spd_j": 0, "exp_b": 0, "harga": 320}


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	var lama := Save.muat()
	var scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 20:
		await process_frame
	# State mirip contoh Equip: Lv.19 Foza, gold 12.480 (tampil 12.5K),
	# gem 356, EXP 62%.
	scene.state = Save.state_baru()
	scene.state["lv"] = 19
	scene.state["xp"] = int(0.625 * round(90.0 * pow(1.25, 18)))
	scene.state["namaPemain"] = "Foza"
	scene.state["class"] = "pedang"
	scene.state["idle"]["skillPasang"] = []
	scene.state["idle"]["stage"] = 21
	scene.state["idle"]["tertinggi"] = 21
	scene.state["tas"] = [
		_barang("kayu", "Pedang Kayu", "senjata", "biasa", 12, 0, 0, 0, "fajar"),
		_barang("besi", "Pedang Besi", "senjata", "bagus", 28, 0, 0, 0, "danau"),
		_barang("void", "Pedang Void", "senjata", "epik", 72, 0, 0, 5, "kabut"),
		_barang("armorbesi", "Armor Besi", "armor", "legendaris", 0, 18, 40, 0, "naga"),
		_barang("cincinkayu", "Cincin Kayu", "aksesori", "biasa", 5, 0, 0, 0, "fajar"),
		_barang("cincinapi", "Cincin Api", "aksesori", "langka", 22, 0, 0, 0, "naga"),
		_barang("cincinberkat", "Cincin Berkat", "aksesori", "eksotik", 15, 0, 30, 2, "bintang"),
	]
	scene.state["pakai"] = {
		"senjata": _barang("ksatria", "Pedang Ksatria", "senjata", "langka",
				45, 0, 0, 2, "fajar"),
		"armor": _barang("armornaga", "Armor Naga", "armor", "mitik",
				0, 35, 90, 0, "naga"),
		"aksesori": {},
	}
	scene.state["idle"]["slotEkstra"] = {
		"kalung": {"tingkat": 3, "tier": 3, "salinan": 1, "varian": 2,
				"set": "bintang"},
		"anting": {"tingkat": 1, "tier": 2, "salinan": 0, "varian": 0,
				"set": "kabut"},
		"mainan": {"tingkat": 4, "tier": 2, "salinan": 2, "varian": 1,
				"set": "danau"},
	}
	scene.gold = 12480
	scene.gem = 356
	scene._buat_sistem()
	scene.arena.stage = 21
	scene.arena.gelombang = 1
	scene._terapkan_stat_arena()
	scene._segarkan_bar()
	if scene.get("equip_terpilih_id") != null:
		scene.equip_terpilih_id = "void"
	scene._tampilkan_tab("Equip")
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	var args := OS.get_cmdline_user_args()
	var keluar := str(args[0]) if args.size() > 0 else \
			"/home/hatch/workspace/game-mmorpg/pratinjau-equip-neo.png"
	var gambar := root.get_texture().get_image()
	var err := gambar.save_png(keluar)
	print("SIMPAN equip-neo ", gambar.get_size(), " err=", err, " ke=", keluar)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
