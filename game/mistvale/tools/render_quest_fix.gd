extends SceneTree
## Render Quest state awal (Lv.1) 720x1600 + ukur tepi kanan
## semua kontrol, buat bukti card tidak tembus layar.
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
	scene.state["namaPemain"] = "Foza"
	scene._buat_sistem()
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	scene._tampilkan_tab("Quest")
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	var maks := 0.0
	var tumpuk: Array = [scene]
	while not tumpuk.is_empty():
		var n: Node = tumpuk.pop_back()
		if n is Control and (n as Control).is_visible_in_tree():
			var r := (n as Control).get_global_rect()
			if r.position.y < 1400.0:
				maks = maxf(maks, r.end.x)
				if r.end.x > 705.0:
					print("TEMBUS ", n.get_path(), " rect=", r,
							" min=", (n as Control).get_combined_minimum_size())
		for c in n.get_children():
			tumpuk.append(c)
	print("TEPI_KANAN_MAKS=", maks, " viewport=", root.size)
	var gambar := root.get_texture().get_image()
	var keluar := "/home/hatch/workspace/game-mmorpg/pratinjau-quest-fix.png"
	print("SIMPAN ", gambar.get_size(), " err=", gambar.save_png(keluar))
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
