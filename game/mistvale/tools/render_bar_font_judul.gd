extends SceneTree
## Render sheet bar/font/judul kesamping 1 line tanpa gradien:
## Upgrade (judul miring + bar Wave/EXP), Gacha (Jaminan Epic flat),
## Shop (banner pink flat), Quest (bar Poin Harian). 720x1600.
## xvfb-run godot --path . --resolution 720x1600 \
##   --script tools/render_bar_font_judul.gd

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
	for tab in ["Upgrade", "Gacha", "Shop", "Quest"]:
		scene._tampilkan_tab(tab)
		await create_timer(0.9).timeout
		await RenderingServer.frame_post_draw
		var keluar := "/home/hatch/workspace/game-mmorpg/pratinjau-bar-font-%s.png" % tab.to_lower()
		var gambar := root.get_texture().get_image()
		var err := gambar.save_png(keluar)
		print("SIMPAN ", tab, " ", gambar.get_size(), " err=", err, " ke=", keluar)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
