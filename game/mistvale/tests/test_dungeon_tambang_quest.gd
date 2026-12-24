extends SceneTree
## Uji dungeon/tambang/quest Godot. Jalankan:
## godot --headless --path . --script tests/test_dungeon_tambang_quest.gd

const Save := preload("res://scripts/save_game.gd")
const Quest := preload("res://sistem/quest.gd")
const Dungeon := preload("res://sistem/dungeon.gd")
const Tambang := preload("res://sistem/tambang.gd")

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func state_di(stage: int) -> Dictionary:
	var s := Save.state_baru()
	s["idle"]["stage"] = stage
	s["idle"]["tertinggi"] = stage
	return s


func _init() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 12345

	# --- Reset harian ---
	var s := state_di(15)
	s["idle"]["kunci"] = 8
	Quest.reset_harian(s, "2026-12-21")
	Quest.catat(s, "bunuh", 999)
	cek("reset pertama tidak dobel kunci", int(s["idle"]["kunci"]) == 8)
	Quest.reset_harian(s, "2026-12-22")
	cek("reset maju kunci +3 maks 9", int(s["idle"]["kunci"]) == 9)
	cek("reset progres kosong",
		int(s["idle"]["harian"]["progres"].get("bunuh", 0)) == 0)
	Quest.catat(s, "bunuh", 5)
	Quest.reset_harian(s, "2026-12-20")
	cek("tanggal mundur tidak reset",
		int(s["idle"]["harian"]["progres"].get("bunuh", 0)) == 5)
	Quest.reset_harian(s, "2026-12-27")
	cek("lompat 5 hari reset sekali, kunci tetap maks",
		int(s["idle"]["kunci"]) == 9
		and int(s["idle"]["harian"]["progres"].get("bunuh", 0)) == 0)

	# --- Quest + peti poin (quest terkunci tidak menghalangi) ---
	s = state_di(15) # dungeon terbuka, tambang terkunci
	Quest.reset_harian(s, "2026-12-21")
	for kode in ["bunuh", "boss", "coba_boss", "upgrade", "gacha", "dungeon", "fuse"]:
		Quest.catat(s, kode, 9999)
		var hasil: Dictionary = Quest.klaim_quest(s, kode)
		cek("klaim quest " + kode, hasil["ok"])
	cek("poin penuh tanpa tambang", int(s["idle"]["harian"]["poin"]) == 70)
	for i in 4:
		cek("peti poin %d siap" % i, Quest.daftar_peti_poin(s)[i]["siap"])
	var permata_sebelum := int(s["idle"]["permata"])
	cek("klaim peti poin 80", Quest.klaim_peti_poin(s, 3)["ok"])
	cek("peti 80 memberi 8 permata + Air Mata",
		int(s["idle"]["permata"]) == permata_sebelum + 8
		and int(s["idle"]["embun"]) == 1)
	cek("klaim quest dobel ditolak", not Quest.klaim_quest(s, "bunuh")["ok"])

	# --- Login + roda ---
	s = state_di(15)
	Quest.reset_harian(s, "2026-12-21")
	cek("login hari 1", Quest.klaim_login(s, "2026-12-21", rng)["ok"])
	cek("login dobel ditolak", not Quest.klaim_login(s, "2026-12-21", rng)["ok"])
	cek("login maju hari 2", int(s["idle"]["login"]["hari"]) == 2)
	var putar1: Dictionary = Quest.putar_roda(s, rng)
	cek("roda gratis", putar1["ok"])
	cek("roda kedua tanpa tiket ditolak", not Quest.putar_roda(s, rng)["ok"])
	s["idle"]["tiket"] = 1
	cek("roda pakai tiket", Quest.putar_roda(s, rng)["ok"])
	# Simulasi peluang roda mendekati tabel.
	var hitung := {}
	for i in 1000:
		s["idle"]["harian"]["gratisPutar"] = false
		var p: Dictionary = Quest.putar_roda(s, rng)
		hitung[p["petak"]] = int(hitung.get(p["petak"], 0)) + 1
	cek("roda jackpot ~5%% (%d/1000)" % int(hitung.get("jackpot", 0)),
		int(hitung.get("jackpot", 0)) >= 20 and int(hitung.get("jackpot", 0)) <= 90)
	cek("roda gold kecil ~25%% (%d/1000)" % int(hitung.get("gold_kecil", 0)),
		int(hitung.get("gold_kecil", 0)) >= 180 and int(hitung.get("gold_kecil", 0)) <= 330)

	# --- Peti terbang ---
	s = state_di(15)
	Quest.reset_harian(s, "2026-12-21")
	for i in 10:
		Quest.buka_peti_terbang(s, "biasa", rng)
	cek("peti terbang maks 10/hari",
		not Quest.buka_peti_terbang(s, "biasa", rng)["ok"])

	# --- Dungeon: kunci, Arena total tepat, gagal sebagian ---
	s = state_di(15)
	s["idle"]["kunci"] = 3
	Quest.reset_harian(s, "2026-12-21")
	var mulai: Dictionary = Dungeon.mulai(s, "arena", 1)
	cek("arena mulai", mulai["ok"])
	var run: Dictionary = mulai["run"]
	Dungeon.selesai_run(s, run, rng, "2026-12-21")
	cek("keluar sebelum hadiah kunci utuh", int(s["idle"]["kunci"]) == 3)
	mulai = Dungeon.mulai(s, "arena", 1)
	run = mulai["run"]
	for i in 4:
		Dungeon.langkah_selesai(s, run, rng, "2026-12-21")
	cek("kunci terpotong sesudah hadiah pertama", int(s["idle"]["kunci"]) == 2)
	var permata_4 := int(s["idle"]["permata"])
	Dungeon.selesai_run(s, run, rng, "2026-12-21")
	cek("gagal di penjaga 5 membawa bagian 1-4", permata_4 > 0 and permata_4 < 8)
	s["idle"]["permata"] = 0
	mulai = Dungeon.mulai(s, "arena", 1)
	run = mulai["run"]
	for i in 10:
		Dungeon.langkah_selesai(s, run, rng, "2026-12-21")
	cek("arena d1 lolos penuh tepat 8 permata", int(s["idle"]["permata"]) == 8)
	cek("kesulitan 2 terbuka", int(Dungeon.data(s, "arena")["terbuka"]) == 2)
	cek("sapu kesulitan belum lolos ditolak",
		not Dungeon.sapu(s, "arena", 2, 1, rng, "2026-12-21")["ok"])
	s["idle"]["permata"] = 0
	cek("sapu d1", Dungeon.sapu(s, "arena", 1, 1, rng, "2026-12-21")["ok"])
	cek("sapu d1 = 8 permata", int(s["idle"]["permata"]) == 8)

	# --- Benteng + toko lencana ---
	s = state_di(25)
	s["idle"]["kunci"] = 3
	run = Dungeon.mulai(s, "benteng", 1)["run"]
	for i in 5:
		Dungeon.langkah_selesai(s, run, rng, "2026-12-21")
	cek("benteng d1 = 20 lencana", int(s["idle"]["lencana"]) == 20)
	cek("tukar lencana kurang ditolak",
		not Dungeon.tukar_lencana(s, "kunci", "2026-12-21", rng)["ok"])
	s["idle"]["lencana"] = 120
	cek("tukar kunci lencana", Dungeon.tukar_lencana(s, "kunci", "2026-12-21", rng)["ok"])
	cek("tukar kunci 1x/hari",
		not Dungeon.tukar_lencana(s, "kunci", "2026-12-21", rng)["ok"])

	# --- Raja: rumus shard ---
	s = state_di(30)
	s["idle"]["kunci"] = 3
	run = Dungeon.mulai(s, "raja", 1)["run"]
	for i in 5:
		Dungeon.langkah_selesai(s, run, rng, "2026-12-21")
	cek("raja skor 5 = 25 shard", int(s["idle"]["shard"]) == 25)
	Dungeon.selesai_run(s, run, rng, "2026-12-21")
	cek("raja skor 5 lolos", Dungeon.lolos_penuh(s, "raja", 1))

	# --- Kereta sebagian + Legiun cincin turun grade + Roh ---
	s = state_di(45)
	s["idle"]["kunci"] = 9
	run = Dungeon.mulai(s, "kereta", 1)["run"]
	var gold_sebelum := int(s["gold"])
	Dungeon.selesai_run(s, run, rng, "2026-12-21", {"fraksi_kereta": 0.5})
	cek("kereta kabur tetap gold sebagian", int(s["gold"]) > gold_sebelum)
	run = Dungeon.mulai(s, "legiun", 1)["run"]
	Dungeon.langkah_selesai(s, run, rng, "2026-12-21")
	cek("legiun perlu pilih stat", bool(run["perlu_pilih"]))
	Dungeon.pilih_stat_cincin(run, "atk")
	Dungeon.selesai_run(s, run, rng, "2026-12-21")
	cek("legiun gagal tetap cincin + slot terbuka",
		(s["idle"]["antrean"] as Array).size() >= 1
		and (s["idle"]["slotEkstra"] as Dictionary).has("cincin"))
	run = Dungeon.mulai(s, "roh", 1)["run"]
	Dungeon.catat_roh(s, run, 10)
	Dungeon.selesai_run(s, run, rng, "2026-12-21")
	cek("roh di bawah target anting tetap, tanpa permata target",
		(s["idle"]["slotEkstra"] as Dictionary).has("anting")
		and int(s["idle"]["permata"]) == 0)

	# --- Tambang ---
	s = state_di(35)
	Quest.reset_harian(s, "2026-12-21")
	var isi1 := Tambang.isi_kotak(s, 3, 100)
	cek("isi kotak deterministik", isi1 == Tambang.isi_kotak(s, 3, 100))
	var t: Dictionary = Tambang.tambang(s)
	t["beliung"] = 0
	t["beliungT"] = 1000
	cek("beliung isi ulang offline",
		Tambang.segarkan_beliung(s, 1000 + 3600) == 6)
	t["beliung"] = 29
	t["beliungT"] = 1000
	cek("beliung maks 30", Tambang.segarkan_beliung(s, 1000 + 86400) == 30)
	var gali: Dictionary = Tambang.gali(s, 3, 0, "beliung", 2000)
	cek("gali beliung", gali["ok"])
	cek("gali kotak sama ditolak", not Tambang.gali(s, 3, 0, "beliung", 2000)["ok"])
	t["bom"] = 1
	cek("bom 3x3", Tambang.gali(s, 3, 5, "bom", 2000)["ok"]
		and Tambang.sudah_digali(s, 2, 4) and Tambang.sudah_digali(s, 4, 6))
	t["bor"] = 1
	cek("bor 1 kolom", Tambang.gali(s, 0, 10, "bor", 2000)["ok"]
		and Tambang.sudah_digali(s, 0, 14))
	# Kedalaman 650: peti sekali + hadiah 100m tidak dobel.
	t["beliung"] = 30
	Tambang.gali(s, 1, 650, "beliung", 3000)
	cek("peti 650m sekali", bool(t["peti650"]))
	var permata_650 := int(s["idle"]["permata"])
	Tambang.gali(s, 2, 651, "beliung", 3000)
	cek("hadiah 100m tidak dobel",
		int(s["idle"]["permata"]) <= permata_650 + 8)
	# Riset.
	t["bijih"] = 1000
	cek("mulai riset", Tambang.mulai_riset(s, "gali1", 10000)["ok"])
	cek("riset kedua ditolak selagi jalan",
		not Tambang.mulai_riset(s, "tempur1", 10000)["ok"])
	cek("riset selesai sesudah waktu",
		Tambang.segarkan_riset(s, 10000 + 601)["ok"]
		and Tambang.level_riset(s, "gali1") == 1)
	s["idle"]["permata"] = 20
	var bijih_sebelum := int(t["bijih"])
	cek("reset riset kembali 80% bijih",
		Tambang.reset_riset(s)["ok"] and int(t["bijih"]) > bijih_sebelum)

	# --- Save lama / kode ARUNIKA1 field baru ikut ---
	s = state_di(35)
	Quest.reset_harian(s, "2026-12-21")
	Tambang.gali(s, 1, 0, "beliung", 5000)
	var kode := Save.buat_kode(s)
	var balik: Dictionary = Save.baca_kode(kode)
	cek("kode ARUNIKA1 field dungeon/tambang/quest utuh",
		balik["ok"] and (balik["state"]["idle"]["tambang"]["digali"] as Dictionary).size() >= 1
		and str(balik["state"]["idle"]["harian"]["tanggal"]) == "2026-12-21")

	print("SELESAI gagal=", gagal)
	quit(1 if gagal > 0 else 0)
