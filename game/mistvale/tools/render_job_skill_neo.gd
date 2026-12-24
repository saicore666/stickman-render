extends SceneTree
## Render menu Skill + Job neo brutalism 720x1600 state mirip
## contoh Sai (Foza Lv.19, gold 12.480 tampil 12.5K, gem 356,
## EXP 62%, skill Api/Petir/Air/Cermin/Badai/Daun terpasang 4/4,
## Job Pedang aktif Mastery Lv.7) buat banding kiri contoh kanan
## hasil. xvfb-run godot --path . --resolution 720x1600 \
##   --script tools/render_job_skill_neo.gd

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
	# Rarity/Lv persis contoh: Api Common Lv.3, Petir Rare Lv.2,
	# Air Epic Lv.2, Cermin Rare Lv.1, Badai Epic Lv.5,
	# Daun Legendary Lv.1. Terpasang 4 pertama.
	scene.state["idle"]["skill"] = {
		"tungku": {"tingkat": 0, "salinan": 2},
		"petir": {"tingkat": 2, "salinan": 1},
		"danau": {"tingkat": 3, "salinan": 1},
		"cermin": {"tingkat": 2, "salinan": 0},
		"badai": {"tingkat": 3, "salinan": 4},
		"daun": {"tingkat": 4, "salinan": 0},
	}
	scene.state["idle"]["skillPasang"] = ["tungku", "petir", "danau", "cermin"]
	# Card detail footer persis sheet: Badai Epic Lv.5 terpilih.
	scene.skill_terpilih_id = "badai"
	scene.state["idle"]["jobLv"] = {"pedang": 7, "busur": 3, "tongkat": 1}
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
	for pasangan in [["Skill", "pratinjau-skill-neo.png"],
			["Job", "pratinjau-job-neo.png"]]:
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
