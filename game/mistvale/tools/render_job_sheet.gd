extends SceneTree
## Render menu Job sheet neo 720x1600 (atas + scroll bawah).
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
	scene.state["idle"]["jobLv"] = {"pedang": 35, "busur": 3, "tongkat": 1}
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
	scene._tampilkan_tab("Job")
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("/home/hatch/workspace/game-mmorpg/pratinjau-job-sheet.png")
	print("SIMPAN atas")
	scene.gulir_isi.scroll_vertical = 900
	await create_timer(0.5).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("/home/hatch/workspace/game-mmorpg/pratinjau-job-sheet-bawah.png")
	print("SIMPAN bawah scroll=", scene.gulir_isi.scroll_vertical)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
