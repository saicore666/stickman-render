extends SceneTree
## Render layar KARAKTER neo brutalism + arena hero/monster chibi.
## xvfb-run godot --path . --resolution 720x1600 --script tools/render_karakter_neo.gd

const Save := preload("res://scripts/save_game.gd")


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	var lama := Save.muat()
	var scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 20:
		await process_frame
	# State persis contoh: Lv.19 Foza Pedang, gold 12.480, gem 356.
	scene.state = Save.state_baru()
	scene.state["lv"] = 19
	scene.state["xp"] = int(0.625 * round(90.0 * pow(1.25, 18)))
	scene.state["namaPemain"] = "Foza"
	scene.state["class"] = "pedang"
	scene.state["idle"]["skillPasang"] = ["petir", "danau"]
	scene.state["pakai"] = {
		"senjata": {"id": "k1", "jenis": "senjata", "job": "pedang",
				"tier": 3, "langka": "legendaris", "set": "fajar",
				"nama": "Pedang Fajar", "atk": 320, "def": 0, "hp": 0},
		"armor": {"id": "k2", "jenis": "armor", "job": "semua",
				"tier": 2, "langka": "epik", "set": "fajar",
				"nama": "Armor Fajar", "atk": 0, "def": 90, "hp": 400},
		"aksesori": {"id": "k3", "jenis": "aksesori", "job": "semua",
				"tier": 2, "langka": "langka", "set": "danau",
				"nama": "Cincin Danau", "atk": 40, "def": 0, "hp": 120},
	}
	scene.state["idle"]["slotEkstra"] = {
		"kalung": {"tingkat": 2, "tier": 1, "varian": 2, "set": "danau"},
		"anting": {"tingkat": 1, "tier": 1, "varian": 1, "set": "kabut"},
		"mainan": {"tingkat": 0, "tier": 1, "varian": 0, "set": "fajar"}}
	scene.gold = 12480
	scene.gem = 356
	scene._buat_sistem()
	scene.arena.stage = 1
	scene.arena.gelombang = 1
	scene.arena.monster_hp_maks = 320.0
	scene.arena.monster_hp = 320.0
	scene.arena._hp_tampil = 320.0
	scene._terapkan_stat_arena()
	scene.arena.monster_x = scene.arena._x_target_monster()
	scene._segarkan_bar()
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	# 1) Layar KARAKTER.
	scene._popup_info_karakter()
	await create_timer(0.8).timeout
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	var err := gambar.save_png(
			"/home/hatch/workspace/game-mmorpg/pratinjau-karakter-neo.png")
	print("SIMPAN karakter-neo ", gambar.get_size(), " err=", err)
	# 2) Arena hero/monster chibi sesudah keluar dari karakter.
	scene._tampilkan_tab("Upgrade")
	scene.arena.queue_redraw()
	await create_timer(0.8).timeout
	await RenderingServer.frame_post_draw
	gambar = root.get_texture().get_image()
	err = gambar.save_png(
			"/home/hatch/workspace/game-mmorpg/pratinjau-arena-chibi-neo.png")
	print("SIMPAN arena-chibi-neo ", gambar.get_size(), " err=", err)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
