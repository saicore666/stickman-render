extends SceneTree
## Render menu Teman + Gacha neo brutalism 720x1600 state mirip
## contoh Sai (Foza Lv.19, gold 12.5K, gem 356, 5 teman terpasang
## set Api x3, grid Epic/Rare/Uncommon, Jaminan Epic 37/50) buat
## banding kiri contoh kanan hasil. xvfb-run godot --path .
##   --resolution 720x1600 --script tools/render_teman_gacha_neo.gd

const Save := preload("res://scripts/save_game.gd")


func _init() -> void:
	_jalan.call_deferred()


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
	scene.state["idle"]["stage"] = 21
	scene.state["idle"]["tertinggi"] = 21
	# Terpasang 5 (Api x3 buat Bonus Set persis contoh) + grid 6.
	scene.state["idle"]["teman"] = {
		"slimeDaun": {"tingkat": 1, "salinan": 11},
		"rubahApi": {"tingkat": 2, "salinan": 14},
		"anjingEmber": {"tingkat": 2, "salinan": 10},
		"nagaKecil": {"tingkat": 3, "salinan": 13},
		"kelinciBulan": {"tingkat": 2, "salinan": 12},
		"hantuUngu": {"tingkat": 3, "salinan": 7},
		"kuraDanau": {"tingkat": 2, "salinan": 9},
		"pandaBambu": {"tingkat": 1, "salinan": 6},
		"kucingJingga": {"tingkat": 2, "salinan": 5},
		"penguinEs": {"tingkat": 1, "salinan": 5},
		"kupuKabut": {"tingkat": 3, "salinan": 12},
	}
	scene.state["idle"]["temanPasang"] = [
		"slimeDaun", "rubahApi", "anjingEmber", "nagaKecil",
		"kelinciBulan"]
	scene.state["idle"]["gachaSejakEpik"] = 37
	scene.gold = 12480
	scene.gem = 356
	scene._buat_sistem()
	scene.arena.stage = 21
	scene.arena.gelombang = 1
	scene._terapkan_stat_arena()
	scene._segarkan_bar()
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	for pasangan in [["Teman", "pratinjau-teman-neo.png"],
			["Gacha", "pratinjau-gacha-neo.png"]]:
		scene._tampilkan_tab(str(pasangan[0]))
		await create_timer(0.9).timeout
		await RenderingServer.frame_post_draw
		var keluar := "/home/hatch/workspace/game-mmorpg/" + str(pasangan[1])
		var gambar := root.get_texture().get_image()
		var err := gambar.save_png(keluar)
		print("SIMPAN ", pasangan[0], " ", gambar.get_size(),
				" err=", err, " ke=", keluar)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
