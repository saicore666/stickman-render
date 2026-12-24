extends SceneTree
## Render menu Quest + Shop neo brutalism 720x1600 state mirip
## contoh Sai (Foza Lv.19, gold 12.5K, gem 356, poin 40/80,
## upgrade selesai, login hari 4) buat banding kiri contoh kanan
## hasil. xvfb-run godot --path . --resolution 720x1600
##   --script tools/render_quest_shop_neo.gd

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
	scene.state["idle"]["stage"] = 31
	scene.state["idle"]["tertinggi"] = 31
	var harian: Dictionary = scene.state["idle"]["harian"]
	harian["tanggal"] = scene._tanggal()
	harian["poin"] = 40
	harian["progres"] = {"bunuh": 72, "upgrade": 10, "gacha": 0,
			"dungeon": 0, "tambang": 3, "boss": 1, "coba_boss": 1,
			"fuse": 0}
	harian["klaim"] = {"coba_boss": true}
	scene.state["idle"]["login"] = {"hari": 4, "siklus": 1,
			"tanggal": "2000-01-01"}
	scene.state["idle"]["tiket"] = 2
	scene.gold = 12480
	scene.gem = 356
	scene.arena.stage = 31
	scene._buat_sistem()
	scene.arena.gelombang = 1
	scene._terapkan_stat_arena()
	scene._segarkan_bar()
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	scene._tampilkan_tab("Shop")
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	var keluar := "/home/hatch/workspace/game-mmorpg/pratinjau-shop-sheet-awal.png"
	print("SIMPAN Quest ", gambar.get_size(), " err=",
			gambar.save_png(keluar), " ke=", keluar)
	# Shop: stage lulus rendah biar harga gold dekat contoh.
	scene.state["idle"]["stage"] = 6
	scene.gold = 12480
	scene.state["idle"]["tertinggi"] = 6
	scene.state["idle"]["shop"] = {}
	scene.arena.stage = 6
	scene._buat_sistem()
	scene._segarkan_bar()
	scene._tampilkan_tab("Shop")
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	gambar = root.get_texture().get_image()
	keluar = "/home/hatch/workspace/game-mmorpg/pratinjau-shop-sheet.png"
	print("SIMPAN Shop ", gambar.get_size(), " err=",
			gambar.save_png(keluar), " ke=", keluar)
	# Bawah: paket diskon coret + barang lain + Refresh.
	scene.gulir_isi.scroll_vertical = 1050
	await create_timer(0.6).timeout
	await RenderingServer.frame_post_draw
	gambar = root.get_texture().get_image()
	keluar = "/home/hatch/workspace/game-mmorpg/pratinjau-shop-sheet-bawah.png"
	print("SIMPAN ShopBawah ", gambar.get_size(), " err=",
			gambar.save_png(keluar), " ke=", keluar)
	# Keadaan Gold/Gem Kurang abu-abu persis sheet grup 5.
	scene.gold = 100
	scene.gem = 0
	scene._segarkan_bar()
	scene._tampilkan_tab("Shop")
	await create_timer(0.6).timeout
	await RenderingServer.frame_post_draw
	gambar = root.get_texture().get_image()
	keluar = "/home/hatch/workspace/game-mmorpg/pratinjau-shop-sheet-kurang.png"
	print("SIMPAN ShopKurang ", gambar.get_size(), " err=",
			gambar.save_png(keluar), " ke=", keluar)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
