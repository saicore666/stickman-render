extends SceneTree
## Render bar atas + ukur rect kotak pink / bar EXP / label EXP,
## bukti bar di dalam border dan teks di tengah bar.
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
	scene.state["level"] = 1
	scene.state["xp"] = 60
	scene.state["exp"] = 60
	scene._buat_sistem()
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	scene._tampilkan_tab("Upgrade")
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	var kotak: Control = scene.tombol_karakter
	var bar: Control = scene.bar_exp
	var lab: Control = scene.label_exp
	print("KOTAK_PINK rect=", kotak.get_global_rect())
	print("BAR_EXP rect=", bar.get_global_rect(),
			" isi_rect=", scene.isi_exp.get_global_rect())
	print("LABEL_EXP rect=", lab.get_global_rect(),
			" teks=", lab.text,
			" align=", lab.horizontal_alignment,
			" valign=", lab.vertical_alignment)
	var rk := kotak.get_global_rect()
	var rb := bar.get_global_rect()
	var rl := lab.get_global_rect()
	print("BAR_DI_DALAM_BORDER=",
			rb.position.x >= rk.position.x + 3.0
			and rb.end.x <= rk.end.x - 3.0
			and rb.position.y >= rk.position.y + 3.0
			and rb.end.y <= rk.end.y - 3.0)
	var ri: Rect2 = scene.isi_exp.get_global_rect()
	print("ISI_DI_DALAM_BORDER=",
			ri.position.x >= rb.position.x + 3.0
			and ri.end.x <= rb.end.x - 3.0
			and ri.position.y >= rb.position.y + 3.0
			and ri.end.y <= rb.end.y - 3.0)
	print("LABEL_SEPUSAT_BAR=",
			absf(rl.get_center().x - rb.get_center().x) < 1.0
			and absf(rl.get_center().y - rb.get_center().y) < 1.0)
	var gambar := root.get_texture().get_image()
	var keluar := "/home/hatch/workspace/game-mmorpg/pratinjau-exp-border.png"
	print("SIMPAN ", gambar.get_size(), " err=", gambar.save_png(keluar))
	var potong := gambar.get_region(Rect2i(0, 0, gambar.get_width(), 260))
	potong.resize(potong.get_width() * 2, potong.get_height() * 2,
			Image.INTERPOLATE_NEAREST)
	var keluar2 := "/home/hatch/workspace/game-mmorpg/pratinjau-exp-border-atas.png"
	print("SIMPAN2 ", potong.get_size(), " err=", potong.save_png(keluar2))
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
