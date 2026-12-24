class_name MistvaleDungeon
extends RefCounted
## Enam dungeon berkunci sesuai docs/desain-dungeon-tambang-quest.md §2.
## Logika murni: UI menjalankan arena yang sama, tiap target kalah
## memanggil langkah_selesai(), timer habis/keluar memanggil
## selesai_run(). Kunci baru terpotong saat hadiah pertama diambil.
## Data per dungeon mengikuti save WebView:
## idle.dungeon.<id> = {"terbuka": int, "lolos": {d: 1}, "rekor": {d: n}}

const Quest := preload("res://sistem/quest.gd")

const DAFTAR := [
	{"kode": "arena", "nama": "Arena Para Penjaga", "buka": 11,
		"hadiah": "Permata Kabut", "target": 10, "timer": 30,
		"ket": "10 penjaga berurutan, timer 30 detik tiap penjaga."},
	{"kode": "kereta", "nama": "Kereta Harta Kabut", "buka": 16,
		"hadiah": "Gold besar", "target": 3, "timer": 30,
		"ket": "Kereta tidak menyerang, kabur dalam 30 detik. Maks 3 kereta."},
	{"kode": "benteng", "nama": "Benteng Goblin", "buka": 21,
		"hadiah": "Lencana Desa", "target": 5, "timer": 0,
		"ket": "5 gerbang goblin. Lencana ditukar di toko lencana."},
	{"kode": "raja", "nama": "Raja Kurcaci Kristal", "buka": 26,
		"hadiah": "Pecahan Kristal", "target": 0, "timer": 60,
		"ket": "Raja bangkit lagi makin kuat dalam 60 detik. Skor = kebangkitan kalah."},
	{"kode": "legiun", "nama": "Legiun Job", "buka": 31,
		"hadiah": "Cincin pilihan", "target": 6, "timer": 30,
		"ket": "Job lain mendampingi. Pilih stat cincin 3 kali, boss di akhir."},
	{"kode": "roh", "nama": "Ruang Roh Kunang", "buka": 41,
		"hadiah": "Anting + permata", "target": 0, "timer": 45,
		"ket": "45 detik roh kunang datang. Capai target untuk anting + permata."},
]

const GRADE_URUT := ["biasa", "bagus", "langka", "epik", "legendaris",
	"mitik", "eksotik"]
const GRADE_NAMA := ["Common", "Uncommon", "Rare", "Epic", "Legendary",
	"Mythic", "Exotic"]
const PILIHAN_CINCIN := ["atk", "krit", "hp", "spdA", "expB", "mp"]


static func dari(kode: String) -> Dictionary:
	for d in DAFTAR:
		if d["kode"] == kode:
			return d
	return {}


## Normalisasi data dungeon (terima juga bentuk desain {sulit,lolos:[],rekor}).
static func data(state: Dictionary, kode: String) -> Dictionary:
	var a := Quest.idle(state)
	if not (a.get("dungeon") is Dictionary):
		a["dungeon"] = {}
	var semua: Dictionary = a["dungeon"]
	if not (semua.get(kode) is Dictionary):
		semua[kode] = {"terbuka": 1, "lolos": {}, "rekor": {}}
	var d: Dictionary = semua[kode]
	if d.get("lolos") is Array:
		var peta := {}
		for x in d["lolos"]:
			peta[str(int(x))] = 1
		d["lolos"] = peta
	if not (d.get("lolos") is Dictionary):
		d["lolos"] = {}
	if d.get("rekor") is float or d.get("rekor") is int:
		d["rekor"] = {"1": d["rekor"]}
	if not (d.get("rekor") is Dictionary):
		d["rekor"] = {}
	var terbuka := int(d.get("terbuka", d.get("sulit", 1)))
	for k in d["lolos"]:
		terbuka = maxi(terbuka, int(k) + 1)
	d["terbuka"] = maxi(1, terbuka)
	return d


static func terbuka(state: Dictionary, kode: String) -> bool:
	var def := dari(kode)
	if def.is_empty():
		return false
	return int(Quest.idle(state)["tertinggi"]) >= int(def["buka"])


static func lolos_penuh(state: Dictionary, kode: String, sulit: int) -> bool:
	return bool(data(state, kode)["lolos"].get(str(sulit), false))


static func rekor(state: Dictionary, kode: String, sulit: int) -> float:
	return float(data(state, kode)["rekor"].get(str(sulit), 0))


## Kekuatan disarankan (rumus v11.1 saranKekuatan).
static func saran_kekuatan(kode: String, sulit: int) -> int:
	var def := dari(kode)
	if def.is_empty():
		return 0
	var buka := int(def["buka"])
	return int(round((400.0 + buka * 160.0) * pow(2.4, sulit - 1)
		* pow(1.13, buka - 10)))


static func warna_saran(kekuatan: float, saran: int) -> String:
	if saran <= 0 or kekuatan >= saran:
		return "hijau"
	if kekuatan >= saran * 0.7:
		return "kuning"
	return "merah"


static func info(state: Dictionary, kode: String, kekuatan: float = 0.0) -> Dictionary:
	var def := dari(kode)
	var d := data(state, kode)
	var sulit := int(d["terbuka"])
	return {
		"kode": kode, "nama": def.get("nama", kode), "ket": def.get("ket", ""),
		"hadiah": def.get("hadiah", ""), "buka": int(def.get("buka", 1)),
		"terbuka": terbuka(state, kode),
		"syarat": "Lolos Stage " + Quest.nama_stage(maxi(1, int(def.get("buka", 1)) - 1)),
		"sulit_maks": sulit, "kunci": int(Quest.idle(state)["kunci"]),
		"saran": saran_kekuatan(kode, sulit),
		"warna": warna_saran(kekuatan, saran_kekuatan(kode, sulit)),
		"rekor": rekor(state, kode, sulit),
		"bisa_sapu": lolos_penuh(state, kode, sulit - 1) if sulit > 1 else false,
	}


static func _potong_kunci(state: Dictionary, run: Dictionary) -> void:
	if bool(run.get("kunci", false)):
		return
	run["kunci"] = true
	var a := Quest.idle(state)
	a["kunci"] = maxi(0, int(a["kunci"]) - 1)


## Mulai run. Kunci belum terpotong di sini.
static func mulai(state: Dictionary, kode: String, sulit: int) -> Dictionary:
	var def := dari(kode)
	if def.is_empty():
		return Quest.hasil(false, "Dungeon tidak dikenal.")
	if not terbuka(state, kode):
		return Quest.hasil(false, "Lolos Stage %s untuk membuka %s." % [
			Quest.nama_stage(maxi(1, int(def["buka"]) - 1)), def["nama"]])
	var maks := int(data(state, kode)["terbuka"])
	if sulit < 1 or sulit > maks:
		return Quest.hasil(false, "Kesulitan %d belum terbuka (maks %d)." % [sulit, maks])
	if int(Quest.idle(state)["kunci"]) < 1:
		return Quest.hasil(false,
			"Kunci Kabut habis — jatah 3 tiap tengah malam, plus dari quest harian.")
	var keluar := Quest.hasil(true, "%s · Kesulitan %d. Kunci terpotong saat hadiah pertama." % [
		def["nama"], sulit])
	keluar["run"] = {
		"kode": kode, "sulit": sulit, "langkah": 1, "skor": 0,
		"kunci": false, "selesai": false, "lolos": false,
		"pilihan": [], "perlu_pilih": false, "diberi": 0,
		"target": int(def["target"]), "timer": int(def["timer"]),
	}
	return keluar


static func grade_dungeon(sulit: int, turun: bool,
		rng: RandomNumberGenerator) -> String:
	var tingkat := clampi(int(floor((sulit + 1) / 1.4))
		+ (1 if rng.randf() < 0.35 else 0) - (1 if turun else 0), 0, 6)
	return GRADE_URUT[tingkat]


static func _tingkat_grade(grade: String) -> int:
	return maxi(0, GRADE_URUT.find(grade))


static func _buka_slot(state: Dictionary, slot: String, grade: String,
		rng: RandomNumberGenerator) -> void:
	var a := Quest.idle(state)
	if not (a.get("slotEkstra") is Dictionary):
		a["slotEkstra"] = {}
	var tingkat := _tingkat_grade(grade)
	var lama: Dictionary = a["slotEkstra"].get(slot, {})
	if lama.is_empty():
		a["slotEkstra"][slot] = {"tingkat": tingkat, "tier": 1,
			"salinan": 0, "varian": rng.randi_range(0, 7)}
	elif tingkat > int(lama.get("tingkat", 0)):
		lama["tingkat"] = tingkat
		lama["salinan"] = int(lama.get("salinan", 0)) + 1
	else:
		lama["salinan"] = int(lama.get("salinan", 0)) + 1


static func _tandai_lolos(state: Dictionary, run: Dictionary,
		rng: RandomNumberGenerator) -> Array:
	var kode := str(run["kode"])
	var sulit := int(run["sulit"])
	var d := data(state, kode)
	var pertama := not bool(d["lolos"].get(str(sulit), false))
	d["lolos"][str(sulit)] = 1
	d["terbuka"] = maxi(int(d["terbuka"]), sulit + 1)
	run["lolos"] = true
	var baris: Array = []
	# Bonus manual: peluang drop equip (sweep tidak dapat ini).
	if kode != "legiun" and kode != "roh" and rng.randf() < 0.7:
		baris += Quest.beri(state, [{"jenis": "equip", "slot": "senjata",
			"grade": grade_dungeon(sulit, false, rng), "sumber": kode}])
	if pertama:
		baris.append("Kesulitan %d terbuka!" % (sulit + 1))
	return baris


static func _akhiri(state: Dictionary, run: Dictionary, lolos: bool,
		pesan: String, baris: Array) -> Dictionary:
	run["selesai"] = true
	run["lolos"] = lolos or bool(run.get("lolos", false))
	if bool(run.get("kunci", false)):
		Quest.catat(state, "dungeon", 1)
	var keluar := Quest.hasil(true, pesan, baris)
	keluar["run"] = run
	keluar["selesai"] = true
	keluar["lolos"] = bool(run["lolos"])
	return keluar


## Satu target kalah (penjaga/kereta/gerbang/kebangkitan/langkah legiun).
## Roh memakai catat_roh() + selesai_run().
static func langkah_selesai(state: Dictionary, run: Dictionary,
		rng: RandomNumberGenerator, tanggal: String) -> Dictionary:
	if bool(run.get("selesai", false)):
		return Quest.hasil(false, "Run sudah selesai.")
	var kode := str(run["kode"])
	var sulit := int(run["sulit"])
	var langkah := int(run["langkah"])
	var baris: Array = []
	match kode:
		"arena":
			_potong_kunci(state, run)
			var total := 8 + (sulit - 1) * 2
			# Kumulatif: penjaga 1-9 masing-masing 7%, ke-10 sisanya;
			# total lolos penuh tepat `total` permata.
			var persen := 0.07 * langkah if langkah < 10 else 1.0
			var kumulatif := int(round(total * persen))
			var dapat := maxi(0, kumulatif - int(run["diberi"]))
			run["diberi"] = kumulatif
			run["skor"] = langkah
			baris += Quest.beri(state, [{"jenis": "permata", "jumlah": dapat}])
			if langkah >= 10:
				var a := Quest.idle(state)
				if sulit >= 5 and str(a.get("airMataArenaHari", "")) != tanggal:
					a["airMataArenaHari"] = tanggal
					baris += Quest.beri(state, [{"jenis": "embun", "jumlah": 1}])
				baris += _tandai_lolos(state, run, rng)
				return _akhiri(state, run, true, "Arena lolos penuh!", baris)
		"kereta":
			_potong_kunci(state, run)
			var gold := int(round(Quest.gold_menit(state) * 25 * 1.5 * langkah
				* pow(1.8, sulit - 1)))
			run["diberi"] = int(run["diberi"]) + gold
			run["skor"] = langkah
			baris += Quest.beri(state, [{"jenis": "gold", "jumlah": gold}])
			if langkah >= 3:
				_simpan_rekor(state, run, float(run["diberi"]))
				baris += _tandai_lolos(state, run, rng)
				return _akhiri(state, run, true, "Semua kereta dirampas!", baris)
		"benteng":
			_potong_kunci(state, run)
			var total := 20 + (sulit - 1) * 10
			# Bobot gerbang 1,1,1,1,2 — total tepat, gerbang 5 dua kali lipat.
			var bobot: int = [1, 2, 3, 4, 6][langkah - 1]
			var kumulatif := int(round(total * bobot / 6.0))
			var dapat := maxi(0, kumulatif - int(run["diberi"]))
			run["diberi"] = kumulatif
			run["skor"] = langkah
			baris += Quest.beri(state, [{"jenis": "lencana", "jumlah": dapat}])
			if langkah >= 5:
				baris += _tandai_lolos(state, run, rng)
				return _akhiri(state, run, true, "Benteng Goblin lolos!", baris)
		"raja":
			_potong_kunci(state, run)
			run["skor"] = int(run["skor"]) + 1
			var shard := 2 + int(run["skor"])
			baris += Quest.beri(state, [{"jenis": "shard", "jumlah": shard}])
			# Raja tidak pernah "selesai" di langkah; timer yang mengakhiri.
			run["langkah"] = langkah + 1
			var keluar := Quest.hasil(true,
				"Raja bangkit lagi (skor %d)." % int(run["skor"]), baris)
			keluar["run"] = run
			return keluar
		"legiun":
			if langkah >= 6:
				_potong_kunci(state, run)
				baris += _beri_cincin(state, run, false, rng)
				baris += _tandai_lolos(state, run, rng)
				return _akhiri(state, run, true, "Legiun Job lolos!", baris)
			run["perlu_pilih"] = langkah in [1, 3, 5]
		"roh":
			return catat_roh(state, run, 1)
		_:
			return Quest.hasil(false, "Dungeon tidak dikenal.")
	run["langkah"] = langkah + 1
	var keluar := Quest.hasil(true, "Target %d kalah. Lanjut target %d." % [
		langkah, langkah + 1], baris)
	keluar["run"] = run
	keluar["perlu_pilih"] = bool(run.get("perlu_pilih", false))
	return keluar


static func _beri_cincin(state: Dictionary, run: Dictionary, turun: bool,
		rng: RandomNumberGenerator) -> Array:
	var grade := grade_dungeon(int(run["sulit"]), turun, rng)
	_buka_slot(state, "cincin", grade, rng)
	return Quest.beri(state, [{"jenis": "equip", "slot": "cincin",
		"grade": grade, "sumber": "legiun",
		"pilihan": (run["pilihan"] as Array).duplicate()}])


## Pilihan stat cincin Legiun (maks 3, dari langkah 1/3/5).
static func pilih_stat_cincin(run: Dictionary, kode_stat: String) -> Dictionary:
	if not (kode_stat in PILIHAN_CINCIN):
		return Quest.hasil(false, "Stat cincin tidak dikenal.")
	if (run["pilihan"] as Array).size() >= 3:
		return Quest.hasil(false, "Pilihan stat cincin sudah 3.")
	(run["pilihan"] as Array).append(kode_stat)
	run["perlu_pilih"] = false
	return Quest.hasil(true, "Stat cincin dipilih: " + kode_stat)


static func catat_roh(state: Dictionary, run: Dictionary, jumlah: int) -> Dictionary:
	if str(run.get("kode", "")) != "roh" or bool(run.get("selesai", false)):
		return Quest.hasil(false, "Bukan run Ruang Roh Kunang.")
	if jumlah > 0:
		_potong_kunci(state, run)
	run["skor"] = int(run["skor"]) + jumlah
	var keluar := Quest.hasil(true, "Roh dikalahkan %d/%d." % [
		int(run["skor"]), target_roh(int(run["sulit"]))])
	keluar["run"] = run
	return keluar


static func target_roh(sulit: int) -> int:
	return 30 + (sulit - 1) * 15


static func _simpan_rekor(state: Dictionary, run: Dictionary, nilai: float) -> void:
	var d := data(state, str(run["kode"]))
	var kunci := str(int(run["sulit"]))
	d["rekor"][kunci] = maxf(float(d["rekor"].get(kunci, 0)), nilai)


## Timer habis / keluar / kalah. Hadiah sebagian tetap dibawa.
## hasil: {"fraksi_kereta": 0..1} untuk kereta yang kabur.
static func selesai_run(state: Dictionary, run: Dictionary,
		rng: RandomNumberGenerator, tanggal: String,
		hasil_tambahan: Dictionary = {}) -> Dictionary:
	if bool(run.get("selesai", false)):
		return Quest.hasil(false, "Run sudah selesai.")
	var kode := str(run["kode"])
	var sulit := int(run["sulit"])
	var baris: Array = []
	var lolos := false
	match kode:
		"kereta":
			var fraksi := clampf(float(hasil_tambahan.get("fraksi_kereta", 0.0)), 0.0, 1.0)
			if fraksi > 0.0:
				_potong_kunci(state, run)
				var bagian := int(round(Quest.gold_menit(state) * 25 * fraksi
					* pow(1.8, sulit - 1)))
				run["diberi"] = int(run["diberi"]) + bagian
				baris += Quest.beri(state, [{"jenis": "gold", "jumlah": bagian}])
			_simpan_rekor(state, run, float(run["diberi"]))
			lolos = int(run["diberi"]) > 0
			if lolos and not lolos_penuh(state, kode, sulit):
				# Kereta: dapat gold = lolos kesulitan ini (pola v11.1).
				baris += _tandai_lolos(state, run, rng)
		"raja":
			_simpan_rekor(state, run, float(run["skor"]))
			lolos = int(run["skor"]) >= 5
			if lolos:
				baris += _tandai_lolos(state, run, rng)
		"roh":
			var target := target_roh(sulit)
			lolos = int(run["skor"]) >= target
			if bool(run.get("kunci", false)) or int(run["skor"]) > 0:
				_potong_kunci(state, run)
				var grade := grade_dungeon(sulit, not lolos, rng)
				_buka_slot(state, "anting", grade, rng)
				baris += Quest.beri(state, [{"jenis": "equip", "slot": "anting",
					"grade": grade, "sumber": "roh"}])
				if lolos:
					baris += Quest.beri(state, [{"jenis": "permata",
						"jumlah": 2 + (sulit - 1)}])
					baris += _tandai_lolos(state, run, rng)
		"legiun":
			if bool(run.get("kunci", false)) or not (run["pilihan"] as Array).is_empty():
				_potong_kunci(state, run)
				baris += _beri_cincin(state, run, true, rng)
		_:
			pass # arena/benteng: hadiah per target sudah diberikan.
	var pesan := "Run selesai."
	if not bool(run.get("kunci", false)):
		pesan = "Keluar sebelum hadiah pertama — kunci utuh."
	elif lolos:
		pesan = "Dungeon lolos!"
	return _akhiri(state, run, lolos, pesan, baris)


## Sapu (sweep) kesulitan yang pernah lolos penuh. 100% hadiah dasar,
## tanpa drop equip acak. jumlah 1 atau 3.
static func sapu(state: Dictionary, kode: String, sulit: int, jumlah: int,
		rng: RandomNumberGenerator, tanggal: String) -> Dictionary:
	var def := dari(kode)
	if def.is_empty():
		return Quest.hasil(false, "Dungeon tidak dikenal.")
	if not terbuka(state, kode):
		return Quest.hasil(false, "Dungeon belum terbuka.")
	if not lolos_penuh(state, kode, sulit):
		return Quest.hasil(false, "Sapu hanya untuk kesulitan yang pernah lolos penuh.")
	jumlah = clampi(jumlah, 1, 3)
	var a := Quest.idle(state)
	if int(a["kunci"]) < jumlah:
		return Quest.hasil(false, "Kunci Kabut kurang (%d/%d)." % [
			int(a["kunci"]), jumlah])
	a["kunci"] = int(a["kunci"]) - jumlah
	var baris: Array = []
	for i in jumlah:
		match kode:
			"arena":
				baris += Quest.beri(state, [{"jenis": "permata",
					"jumlah": 8 + (sulit - 1) * 2}])
				if sulit >= 5 and str(a.get("airMataArenaHari", "")) != tanggal:
					a["airMataArenaHari"] = tanggal
					baris += Quest.beri(state, [{"jenis": "embun", "jumlah": 1}])
			"kereta":
				var gold := int(rekor(state, kode, sulit))
				if gold <= 0:
					gold = int(round(Quest.gold_menit(state) * 25 * pow(1.8, sulit - 1)))
				baris += Quest.beri(state, [{"jenis": "gold", "jumlah": gold}])
			"benteng":
				baris += Quest.beri(state, [{"jenis": "lencana",
					"jumlah": 20 + (sulit - 1) * 10}])
			"raja":
				var s := mini(10, int(rekor(state, kode, sulit)))
				baris += Quest.beri(state, [{"jenis": "shard",
					"jumlah": 2 * s + s * (s + 1) / 2}])
			"legiun":
				var grade := grade_dungeon(sulit, false, rng)
				_buka_slot(state, "cincin", grade, rng)
				baris += Quest.beri(state, [{"jenis": "equip", "slot": "cincin",
					"grade": grade, "sumber": "legiun_sapu"}])
			"roh":
				var grade := grade_dungeon(sulit, false, rng)
				_buka_slot(state, "anting", grade, rng)
				baris += Quest.beri(state, [
					{"jenis": "equip", "slot": "anting", "grade": grade,
						"sumber": "roh_sapu"},
					{"jenis": "permata", "jumlah": 2 + (sulit - 1)}])
		Quest.catat(state, "dungeon", 1)
	return Quest.hasil(true, "Sapu %s x%d selesai." % [def["nama"], jumlah], baris)


## Toko lencana Benteng Goblin.
static func tukar_lencana(state: Dictionary, barang: String, tanggal: String,
		rng: RandomNumberGenerator) -> Dictionary:
	var a := Quest.idle(state)
	var harga := {"bahan_fuse": 30, "kunci": 50, "shard": 100, "equip": 200}
	if not harga.has(barang):
		return Quest.hasil(false, "Barang toko lencana tidak dikenal.")
	if barang == "kunci" and str(a.get("tukarKunciHari", "")) == tanggal:
		return Quest.hasil(false, "Tukar kunci dari lencana maks 1x/hari.")
	if int(a["lencana"]) < int(harga[barang]):
		return Quest.hasil(false, "Lencana kurang (%d/%d)." % [
			int(a["lencana"]), int(harga[barang])])
	a["lencana"] = int(a["lencana"]) - int(harga[barang])
	var daftar: Array
	match barang:
		"bahan_fuse": daftar = [{"jenis": "batu_tempa", "jumlah": 5}]
		"kunci":
			a["tukarKunciHari"] = tanggal
			daftar = [{"jenis": "kunci", "jumlah": 1}]
		"shard": daftar = [{"jenis": "shard", "jumlah": 10}]
		_: daftar = [{"jenis": "equip", "slot": "senjata", "grade": "langka",
				"sumber": "toko_lencana"}]
	return Quest.hasil(true, "Tukar lencana berhasil.", Quest.beri(state, daftar))
