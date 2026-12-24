extends SceneTree
## Uji integrasi main.gd <-> sistem ekonomi/equip/gacha/shop.
## Regresi tes-bug-godot.md #3-#6: upgrade tersimpan, arena memakai
## stat pemain, tukar gold maks 8/hari, label stage 2-5.
## godot --headless --path . --script tests/test_integrasi_main.gd

const Save := preload("res://scripts/save_game.gd")

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	var lama := Save.muat()
	var adegan: PackedScene = load("res://main.tscn")
	var main = adegan.instantiate()
	root.add_child(main)

	main.state = Save.state_baru()
	main.state["idle"]["tertinggi"] = 20
	main.state["idle"]["stage"] = 15
	main.arena.stage = 15
	main.gold = 1000000000
	main.gem = 200
	main._sinkron_ke_eko()
	main._terapkan_stat_arena()
	main._segarkan_bar()
	cek("label stage 15 = 2-5", main.label_stage.text.contains("Stage 2-5"))

	var atk_awal: float = main.arena.atk_pemain
	main._beli_upgrade("atk")
	cek("upgrade atkLv naik di state", int(main.state["idle"]["atkLv"]) == 1)
	cek("arena atk naik sesudah upgrade", main.arena.atk_pemain > atk_awal)
	main._simpan_save()
	var dimuat := Save.muat()
	cek("upgrade tersimpan di save", int(dimuat["idle"]["atkLv"]) == 1)

	var gem_awal: int = main.gem
	for i in 12:
		main._tukar_gold(1)
	cek("tukar gold maks 8/hari", main.gem - gem_awal == 8)

	var tas_awal: int = (main.state.get("tas", []) as Array).size()
	main._gacha(1)
	var tas_baru: int = (main.state.get("tas", []) as Array).size()
	cek("gacha equip masuk tas/slot", tas_baru > tas_awal
			or not (main.state["idle"]["slotEkstra"] as Dictionary).is_empty())

	for x in main.ShopSys.BARANG:
		if x["kode"] == "peti_equip_biasa":
			main._beli_shop(x)
	cek("shop peti equip masuk tas",
			(main.state.get("tas", []) as Array).size() > tas_baru)

	print("SELESAI gagal=", gagal)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(1 if gagal > 0 else 0)
