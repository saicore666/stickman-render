extends SceneTree
## Render menu Tambang model sheet 720x1600 state mirip sheet
## (Foza Lv.19, 12.5K, gem 356, Kedalaman 250m, Pecahan 128/200,
## Beliung x12 Bom x5 Bor x3, Bijih 1250) + scroll bawah
## (panel Bijih/Riset) + keadaan terkunci.
## xvfb-run godot --path . --resolution 720x1600 \
##   --script tools/render_tambang_sheet.gd

const Save := preload("res://scripts/save_game.gd")
const TambangSys := preload("res://sistem/tambang.gd")


func _init() -> void:
	_jalan.call_deferred()


func _simpan(nama: String) -> void:
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	print("SIMPAN ", nama, " ", gambar.get_size(), " err=",
			gambar.save_png("/home/hatch/workspace/game-mmorpg/" + nama))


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
	scene.state["idle"]["stage"] = 51
	scene.state["idle"]["tertinggi"] = 51
	scene.state["idle"]["shard"] = 128
	scene.gold = 12480
	scene.gem = 356
	scene.arena.stage = 51
	scene._buat_sistem()
	scene.state["idle"]["tertinggi"] = 51
	scene.arena.gelombang = 1
	var t := TambangSys.tambang(scene.state)
	t["dalam"] = 250
	t["beliung"] = 12
	t["bom"] = 5
	t["bor"] = 3
	t["bijih"] = 1250
	# Level riset contoh biar bar jalur kelihatan terisi.
	t["riset"] = {"gali1": 5, "gali2": 2, "tempur1": 4, "hasil1": 5,
			"hasil2": 4}
	var digali := {}
	for y in range(248, 253):
		for x in 7:
			var isi := TambangSys.isi_kotak(scene.state, x, y)
			if isi in ["kristal", "permata", "peti"]:
				digali["%d,%d" % [x, y]] = true
	t["digali"] = digali
	scene._terapkan_stat_arena()
	scene._segarkan_bar()
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	scene._tampilkan_tab("Tambang")
	await create_timer(0.9).timeout
	await _simpan("pratinjau-tambang-sheet.png")
	# Scroll ke bawah: panel Bijih + Riset Kabut + baris riset.
	var gulir: ScrollContainer = scene.gulir_isi
	if gulir:
		gulir.scroll_vertical = 900
	await create_timer(0.5).timeout
	await _simpan("pratinjau-tambang-sheet-bawah.png")
	# Keadaan terkunci (belum lolos Stage 3-10).
	scene.state["idle"]["tertinggi"] = 30
	scene.arena.stage = 30
	scene._segarkan_bar()
	scene._tampilkan_tab("Tambang")
	await create_timer(0.9).timeout
	await _simpan("pratinjau-tambang-sheet-terkunci.png")
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
