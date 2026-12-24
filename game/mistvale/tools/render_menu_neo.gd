extends SceneTree
## Render popup MENU neo brutalism 720x1600 state mirip contoh Sai
## (Foza Lv.19, gold 12.480 tampil 12.5K, gem 356, EXP 62%,
## Peti AFK siap klaim badge !, Hemat Daya OFF) buat banding kiri
## contoh kanan hasil. xvfb-run godot --path . --resolution 720x1600
##   --script tools/render_menu_neo.gd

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
	scene.state["idle"]["stage"] = 1
	scene.state["idle"]["tertinggi"] = 1
	scene.state["idle"]["petiT"] = int(
			Time.get_unix_time_from_system() * 1000.0) - 2 * 3600 * 1000
	scene.gold = 12480
	scene.gem = 356
	scene.hemat_daya = false
	scene._buat_sistem()
	scene.arena.stage = 1
	scene.arena.gelombang = 1
	scene._terapkan_stat_arena()
	scene._segarkan_bar()
	scene.set_process(false)
	scene.arena.set_process(false)
	scene._popup_menu()
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	var keluar := "/home/hatch/workspace/game-mmorpg/pratinjau-menu-neo.png"
	var gambar := root.get_texture().get_image()
	var err := gambar.save_png(keluar)
	print("SIMPAN MENU ", gambar.get_size(), " err=", err, " ke=", keluar)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
