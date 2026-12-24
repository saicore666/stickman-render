class_name MistvaleQuest
extends RefCounted
## Quest harian, login 7 hari, Roda Kabut, peti terbang, pencapaian.
## Logika murni sesuai docs/desain-dungeon-tambang-quest.md §4:
## menerima state save (field datar + idle.*), waktu/tanggal disuntik,
## hasil {"ok": bool, "pesan": String, "hadiah": [String]}.
## Modul ini juga fondasi bersama: reset harian + Kunci Kabut dan
## pemberi hadiah dipakai dungeon.gd/tambang.gd.

const KUNCI_MAKS := 9
const TIKET_MAKS := 9
const PETI_TERBANG_MAKS := 10

# buka = stage linear tertinggi yang dibutuhkan (1-10 = 10).
const QUEST := [
	{"kode": "bunuh", "nama": "Kalahkan monster", "buka": 1,
		"hadiah": "Gold 15 menit"},
	{"kode": "boss", "nama": "Kalahkan boss stage", "buka": 1,
		"hadiah": "2 Permata Kabut"},
	{"kode": "coba_boss", "nama": "Coba boss tertinggi", "buka": 1,
		"hadiah": "Gold 15 menit"},
	{"kode": "upgrade", "nama": "Upgrade stat", "buka": 1,
		"hadiah": "Gold 15 menit"},
	{"kode": "gacha", "nama": "Gacha apa saja", "buka": 1,
		"hadiah": "1 Tiket Putar"},
	{"kode": "dungeon", "nama": "Selesaikan dungeon", "buka": 10,
		"hadiah": "1 Kunci Kabut"},
	{"kode": "tambang", "nama": "Gali tambang", "buka": 30,
		"hadiah": "5 Pecahan Kristal"},
	{"kode": "fuse", "nama": "Fuse / enhance equip", "buka": 1,
		"hadiah": "3 Batu Tempa"},
]

const PETI_POIN := [
	{"ambang": 20, "hadiah": "Gold 30 menit + 2 Batu Tempa"},
	{"ambang": 40, "hadiah": "4 Permata + 1 Kunci Kabut"},
	{"ambang": 60, "hadiah": "10 Pecahan Kristal + 1 Tiket Putar"},
	{"ambang": 80, "hadiah": "8 Permata + 1 Air Mata Kabut"},
]

# Peluang Roda Kabut mengikuti v11.1 terpasang (total 100%).
const RODA := [
	{"kode": "gold_kecil", "nama": "Gold kecil", "peluang": 25},
	{"kode": "permata5", "nama": "5 Permata Kabut", "peluang": 20},
	{"kode": "batu", "nama": "5 Batu Tempa", "peluang": 15},
	{"kode": "gold_besar", "nama": "Gold besar", "peluang": 10},
	{"kode": "kunci", "nama": "1 Kunci Kabut", "peluang": 10},
	{"kode": "shard", "nama": "10 Pecahan Kristal", "peluang": 10},
	{"kode": "permata15", "nama": "15 Permata Kabut", "peluang": 5},
	{"kode": "jackpot", "nama": "JACKPOT 40 Permata + Air Mata", "peluang": 5},
]

const PENCAPAIAN := [
	{"kode": "stage20", "nama": "Lolos Stage 2-10", "stage": 20, "permata": 4},
	{"kode": "stage30", "nama": "Lolos Stage 3-10", "stage": 30, "permata": 6},
	{"kode": "stage50", "nama": "Lolos Stage 5-10", "stage": 50, "permata": 10,
		"gelar": "Penjaga Lembah"},
	{"kode": "stage80", "nama": "Lolos Stage 8-10", "stage": 80, "permata": 20},
	{"kode": "stage100", "nama": "Lolos Stage 10-10", "stage": 100, "permata": 40,
		"gelar": "Legenda Mistvale"},
	{"kode": "kuat10k", "nama": "Kekuatan 10.000", "kekuatan": 10000, "permata": 8},
	{"kode": "kuat100k", "nama": "Kekuatan 100.000", "kekuatan": 100000, "permata": 20},
	{"kode": "kuat1m", "nama": "Kekuatan 1.000.000", "kekuatan": 1000000, "permata": 80,
		"gelar": "Penguasa Kabut"},
	{"kode": "job50", "nama": "Job Lv50", "job_lv": 50, "permata": 10},
	{"kode": "job100", "nama": "Job Lv100", "job_lv": 100, "permata": 30},
	{"kode": "promo1", "nama": "Promosi job pertama", "promo": 1, "permata": 15},
]


# ------------------------------------------------------------- fondasi state

## Pastikan struktur idle ada; field tak dikenal tidak dibuang.
static func idle(state: Dictionary) -> Dictionary:
	if not (state.get("idle") is Dictionary):
		state["idle"] = {}
	var a: Dictionary = state["idle"]
	var bawaan := {
		"stage": 1, "tertinggi": 1, "permata": 0, "shard": 0, "embun": 0,
		"kunci": 3, "lencana": 0, "tiket": 0, "dungeon": {},
		"tukarKunciHari": "", "airMataArenaHari": "",
		"harian": {"tanggal": "", "progres": {}, "klaim": {}, "poin": 0,
			"petiPoin": {}, "gratisPutar": false, "petiTerbang": 0},
		"login": {"hari": 1, "siklus": 1, "tanggal": ""},
		"pencapaian": {},
		"statistik": {"putaran": 0, "jackpot": 0, "peti": 0},
		"antrean": [], "slotEkstra": {},
	}
	for k in bawaan:
		if not a.has(k):
			a[k] = bawaan[k]
	for k in ["harian", "login", "statistik"]:
		if not (a[k] is Dictionary):
			a[k] = bawaan[k]
		for kk in bawaan[k]:
			if not a[k].has(kk):
				a[k][kk] = bawaan[k][kk]
	if not (a["antrean"] is Array):
		a["antrean"] = []
	return a


static func gold_monster(stage: int) -> int:
	return int(round(10.0 * pow(1.14, maxi(1, stage) - 1)))


## Sama dengan goldMenit() v11.1.
static func gold_menit(state: Dictionary) -> int:
	var a := idle(state)
	return gold_monster(maxi(1, int(a["tertinggi"]) - 1)) * 18


static func nama_stage(stage: int) -> String:
	return "%d-%d" % [int((stage - 1) / 10) + 1, int((stage - 1) % 10) + 1]


## Beri hadiah terstruktur; kunci/tiket penuh berubah permata.
## hadiah: Array of {"jenis": String, "jumlah": int, ...}
## Kembali baris teks untuk toast/panel hasil.
static func beri(state: Dictionary, daftar: Array) -> Array:
	var a := idle(state)
	var baris: Array = []
	for h in daftar:
		var jenis := str(h.get("jenis", ""))
		var n := int(h.get("jumlah", 0))
		match jenis:
			"gold":
				state["gold"] = int(state.get("gold", 0)) + n
				baris.append("+%d Gold" % n)
			"permata":
				a["permata"] = int(a["permata"]) + n
				baris.append("+%d Permata Kabut" % n)
			"kunci":
				for i in n:
					if int(a["kunci"]) < KUNCI_MAKS:
						a["kunci"] = int(a["kunci"]) + 1
						baris.append("+1 Kunci Kabut")
					else:
						a["permata"] = int(a["permata"]) + 4
						baris.append("Kunci penuh → +4 Permata Kabut")
			"tiket":
				for i in n:
					if int(a["tiket"]) < TIKET_MAKS:
						a["tiket"] = int(a["tiket"]) + 1
						baris.append("+1 Tiket Putar")
					else:
						a["permata"] = int(a["permata"]) + 1
						baris.append("Tiket penuh → +1 Permata Kabut")
			"shard":
				a["shard"] = int(a["shard"]) + n
				baris.append("+%d Pecahan Kristal" % n)
			"embun":
				a["embun"] = int(a["embun"]) + n
				baris.append("+%d Air Mata Kabut" % n)
			"lencana":
				a["lencana"] = int(a["lencana"]) + n
				baris.append("+%d Lencana Desa" % n)
			"batu_tempa":
				state["batuTempa"] = int(state.get("batuTempa", 0)) + n
				baris.append("+%d Batu Tempa" % n)
			"equip":
				var item := {"jenis": "equip", "slot": str(h.get("slot", "senjata")),
					"grade": str(h.get("grade", "langka")),
					"sumber": str(h.get("sumber", "")),
					"pilihan": h.get("pilihan", [])}
				(a["antrean"] as Array).append(item)
				baris.append("Equip %s (%s) masuk antrean" % [item["slot"], item["grade"]])
			"gelar":
				state["gelar"] = str(h.get("nama", ""))
				baris.append("Gelar: " + str(h.get("nama", "")))
	return baris


static func hasil(ok: bool, pesan: String, hadiah: Array = []) -> Dictionary:
	return {"ok": ok, "pesan": pesan, "hadiah": hadiah}


# ------------------------------------------------------------------- reset

## Reset tengah malam. Tanggal mundur: tidak reset. Lompat maju
## berapa hari pun: reset sekali, kunci +3 (maks 9).
static func reset_harian(state: Dictionary, tanggal: String) -> Dictionary:
	var a := idle(state)
	var h: Dictionary = a["harian"]
	var lama := str(h.get("tanggal", ""))
	if lama == "":
		h["tanggal"] = tanggal
		return hasil(true, "Hari baru dimulai. Kunci Kabut: %d" % int(a["kunci"]))
	if tanggal <= lama:
		return hasil(false, "Sudah reset hari ini.")
	h["tanggal"] = tanggal
	h["progres"] = {}
	h["klaim"] = {}
	h["poin"] = 0
	h["petiPoin"] = {}
	h["gratisPutar"] = false
	h["petiTerbang"] = 0
	a["kunci"] = mini(KUNCI_MAKS, int(a["kunci"]) + 3)
	return hasil(true, "Quest harian reset. Kunci Kabut +3 (sekarang %d)." % int(a["kunci"]))


# ------------------------------------------------------------------- quest

static func target_quest(state: Dictionary, kode: String) -> int:
	var a := idle(state)
	var bab := int((int(a["tertinggi"]) - 1) / 10) + 1
	match kode:
		"bunuh": return mini(500, 100 + 10 * bab)
		"boss": return 3
		"coba_boss": return 1
		"upgrade": return 10
		"gacha": return 1
		"dungeon": return 1
		"tambang": return 10
		"fuse": return 1
	return 1


static func quest_dari(kode: String) -> Dictionary:
	for q in QUEST:
		if q["kode"] == kode:
			return q
	return {}


## Satu pintu laporan peristiwa gameplay.
static func catat(state: Dictionary, jenis: String, jumlah: int = 1) -> void:
	var a := idle(state)
	var h: Dictionary = a["harian"]
	if not (h["progres"] is Dictionary):
		h["progres"] = {}
	h["progres"][jenis] = int(h["progres"].get(jenis, 0)) + jumlah


static func daftar_quest(state: Dictionary) -> Array:
	var a := idle(state)
	var h: Dictionary = a["harian"]
	var keluar: Array = []
	for q in QUEST:
		var kode := str(q["kode"])
		var terbuka := int(a["tertinggi"]) >= int(q["buka"])
		var target := target_quest(state, kode)
		var progres := int((h["progres"] as Dictionary).get(kode, 0))
		var diklaim := bool((h["klaim"] as Dictionary).get(kode, false))
		keluar.append({
			"kode": kode, "nama": q["nama"], "hadiah": q["hadiah"],
			"terbuka": terbuka, "buka": int(q["buka"]),
			"target": target, "progres": mini(progres, target),
			"diklaim": diklaim,
			"siap": terbuka and not diklaim and progres >= target,
		})
	return keluar


static func _hadiah_quest(state: Dictionary, kode: String) -> Array:
	var gm := gold_menit(state)
	match kode:
		"bunuh", "coba_boss", "upgrade":
			return [{"jenis": "gold", "jumlah": gm * 15}]
		"boss":
			return [{"jenis": "permata", "jumlah": 2}]
		"gacha":
			return [{"jenis": "tiket", "jumlah": 1}]
		"dungeon":
			return [{"jenis": "kunci", "jumlah": 1}]
		"tambang":
			return [{"jenis": "shard", "jumlah": 5}]
		"fuse":
			return [{"jenis": "batu_tempa", "jumlah": 3}]
	return []


static func klaim_quest(state: Dictionary, kode: String) -> Dictionary:
	var a := idle(state)
	var h: Dictionary = a["harian"]
	for q in daftar_quest(state):
		if q["kode"] != kode:
			continue
		if not q["terbuka"]:
			return hasil(false, "Quest terbuka di Stage %s." % nama_stage(int(q["buka"])))
		if q["diklaim"]:
			return hasil(false, "Quest sudah diklaim hari ini.")
		if not q["siap"]:
			return hasil(false, "Progres %d/%d." % [int(q["progres"]), int(q["target"])])
		h["klaim"][kode] = true
		h["poin"] = int(h["poin"]) + 10
		var baris := beri(state, _hadiah_quest(state, kode))
		return hasil(true, "Quest selesai: " + str(q["nama"]), baris)
	return hasil(false, "Quest tidak dikenal.")


## Ambang peti diskalakan proporsional bila ada quest terkunci,
## supaya pemain baru tetap bisa poin penuh.
static func ambang_peti(state: Dictionary) -> Array:
	var terbuka := 0
	for q in daftar_quest(state):
		if q["terbuka"]:
			terbuka += 1
	var keluar: Array = []
	for p in PETI_POIN:
		keluar.append(maxi(10, int(round(float(p["ambang"]) * terbuka / 8.0))))
	return keluar


static func daftar_peti_poin(state: Dictionary) -> Array:
	var a := idle(state)
	var h: Dictionary = a["harian"]
	var ambang := ambang_peti(state)
	var keluar: Array = []
	for i in PETI_POIN.size():
		var diklaim := bool((h["petiPoin"] as Dictionary).get(str(i), false))
		keluar.append({
			"indeks": i, "ambang": int(ambang[i]),
			"hadiah": PETI_POIN[i]["hadiah"], "diklaim": diklaim,
			"siap": not diklaim and int(h["poin"]) >= int(ambang[i]),
		})
	return keluar


static func klaim_peti_poin(state: Dictionary, indeks: int) -> Dictionary:
	var a := idle(state)
	var h: Dictionary = a["harian"]
	if indeks < 0 or indeks >= PETI_POIN.size():
		return hasil(false, "Peti poin tidak dikenal.")
	var peti: Dictionary = daftar_peti_poin(state)[indeks]
	if peti["diklaim"]:
		return hasil(false, "Peti poin sudah diklaim.")
	if not peti["siap"]:
		return hasil(false, "Poin %d/%d." % [int(h["poin"]), int(peti["ambang"])])
	h["petiPoin"][str(indeks)] = true
	var gm := gold_menit(state)
	var daftar: Array
	match indeks:
		0: daftar = [{"jenis": "gold", "jumlah": gm * 30},
				{"jenis": "batu_tempa", "jumlah": 2}]
		1: daftar = [{"jenis": "permata", "jumlah": 4},
				{"jenis": "kunci", "jumlah": 1}]
		2: daftar = [{"jenis": "shard", "jumlah": 10},
				{"jenis": "tiket", "jumlah": 1}]
		_: daftar = [{"jenis": "permata", "jumlah": 8},
				{"jenis": "embun", "jumlah": 1}]
	return hasil(true, "Peti poin %d terbuka!" % int(peti["ambang"]),
			beri(state, daftar))


static func ada_siap_klaim(state: Dictionary) -> bool:
	for q in daftar_quest(state):
		if q["siap"]:
			return true
	for p in daftar_peti_poin(state):
		if p["siap"]:
			return true
	return false


# ------------------------------------------------------------------- login

static func _pengali_login(siklus: int) -> float:
	return minf(4.0, pow(1.5, maxi(0, siklus - 1)))


static func hadiah_login_teks(state: Dictionary) -> String:
	var a := idle(state)
	var hari := clampi(int(a["login"].get("hari", 1)), 1, 7)
	var teks := ["Gold 30 menit", "4 Permata", "2 Tiket + 5 Batu Tempa",
		"2 Kunci Kabut", "15 Pecahan Kristal", "8 Permata",
		"Air Mata + 12 Permata + peti equip Rare/Epic"]
	return "Hari %d: %s" % [hari, teks[hari - 1]]


static func klaim_login(state: Dictionary, tanggal: String,
		rng: RandomNumberGenerator) -> Dictionary:
	var a := idle(state)
	var login: Dictionary = a["login"]
	if str(login.get("tanggal", "")) == tanggal:
		return hasil(false, "Login hari ini sudah diklaim.")
	var hari := clampi(int(login.get("hari", 1)), 1, 7)
	var mult := _pengali_login(int(login.get("siklus", 1)))
	var gm := gold_menit(state)
	var daftar: Array
	match hari:
		1: daftar = [{"jenis": "gold", "jumlah": int(gm * 30 * mult)}]
		2: daftar = [{"jenis": "permata", "jumlah": int(round(4 * mult))}]
		3: daftar = [{"jenis": "tiket", "jumlah": 2},
				{"jenis": "batu_tempa", "jumlah": int(round(5 * mult))}]
		4: daftar = [{"jenis": "kunci", "jumlah": 2}]
		5: daftar = [{"jenis": "shard", "jumlah": int(round(15 * mult))}]
		6: daftar = [{"jenis": "permata", "jumlah": int(round(8 * mult))}]
		_:
			var grade := "epik" if rng.randf() < 0.30 else "langka"
			daftar = [{"jenis": "embun", "jumlah": 1},
				{"jenis": "permata", "jumlah": int(round(12 * mult))},
				{"jenis": "equip", "slot": "senjata", "grade": grade,
					"sumber": "login"}]
	login["tanggal"] = tanggal
	if hari >= 7:
		login["hari"] = 1
		login["siklus"] = int(login.get("siklus", 1)) + 1
	else:
		login["hari"] = hari + 1
	return hasil(true, "Login hari %d diklaim." % hari, beri(state, daftar))


# -------------------------------------------------------------------- roda

static func putar_roda(state: Dictionary, rng: RandomNumberGenerator) -> Dictionary:
	var a := idle(state)
	var h: Dictionary = a["harian"]
	if not bool(h.get("gratisPutar", false)):
		h["gratisPutar"] = true
	elif int(a["tiket"]) > 0:
		a["tiket"] = int(a["tiket"]) - 1
	else:
		return hasil(false, "Putaran gratis habis dan Tiket Putar kosong.")
	var lempar := rng.randi_range(1, 100)
	var terpilih: Dictionary = RODA[0]
	var jalan := 0
	for r in RODA:
		jalan += int(r["peluang"])
		if lempar <= jalan:
			terpilih = r
			break
	var gm := gold_menit(state)
	var daftar: Array
	match str(terpilih["kode"]):
		"gold_kecil": daftar = [{"jenis": "gold", "jumlah": gm * 10}]
		"gold_besar": daftar = [{"jenis": "gold", "jumlah": gm * 50}]
		"permata5": daftar = [{"jenis": "permata", "jumlah": 5}]
		"permata15": daftar = [{"jenis": "permata", "jumlah": 15}]
		"batu": daftar = [{"jenis": "batu_tempa", "jumlah": 5}]
		"kunci": daftar = [{"jenis": "kunci", "jumlah": 1}]
		"shard": daftar = [{"jenis": "shard", "jumlah": 10}]
		_: daftar = [{"jenis": "permata", "jumlah": 40},
				{"jenis": "embun", "jumlah": 1}]
	var stat: Dictionary = a["statistik"]
	stat["putaran"] = int(stat.get("putaran", 0)) + 1
	if str(terpilih["kode"]) == "jackpot":
		stat["jackpot"] = int(stat.get("jackpot", 0)) + 1
	var keluar := hasil(true, "Roda Kabut: " + str(terpilih["nama"]),
			beri(state, daftar))
	keluar["petak"] = str(terpilih["kode"])
	return keluar


# -------------------------------------------------------------- peti terbang

## Jenis ditentukan saat peti muncul (Peti Emas 3% tampil beda).
static func jenis_peti_terbang(rng: RandomNumberGenerator) -> String:
	return "emas" if rng.randf() < 0.03 else "biasa"


static func buka_peti_terbang(state: Dictionary, jenis: String,
		rng: RandomNumberGenerator) -> Dictionary:
	var a := idle(state)
	var h: Dictionary = a["harian"]
	if int(h.get("petiTerbang", 0)) >= PETI_TERBANG_MAKS:
		return hasil(false, "Peti terbang hari ini sudah maks.")
	h["petiTerbang"] = int(h.get("petiTerbang", 0)) + 1
	var stat: Dictionary = a["statistik"]
	stat["peti"] = int(stat.get("peti", 0)) + 1
	var gm := gold_menit(state)
	if jenis == "emas":
		return hasil(true, "Peti Emas terbuka!", beri(state, [
			{"jenis": "permata", "jumlah": 20},
			{"jenis": "equip", "slot": "armor", "grade": "langka",
				"sumber": "peti_terbang"}]))
	var lempar := rng.randf()
	var daftar: Array
	if lempar < 0.40:
		daftar = [{"jenis": "gold", "jumlah": gm * 10}]
	elif lempar < 0.65:
		daftar = [{"jenis": "permata", "jumlah": rng.randi_range(2, 5)}]
	elif lempar < 0.80:
		daftar = [{"jenis": "batu_tempa", "jumlah": 3}]
	elif lempar < 0.90:
		daftar = [{"jenis": "tiket", "jumlah": 1}]
	else:
		daftar = [{"jenis": "shard", "jumlah": 5}]
	return hasil(true, "Peti terbang terbuka!", beri(state, daftar))


# --------------------------------------------------------------- pencapaian

static func _job_lv_maks(state: Dictionary) -> int:
	var a := idle(state)
	var maks := 1
	if a.get("jobLv") is Dictionary:
		for k in a["jobLv"]:
			maks = maxi(maks, int(a["jobLv"][k]))
	return maks


static func _promo_maks(state: Dictionary) -> int:
	var a := idle(state)
	var maks := 0
	if a.get("jobPromo") is Dictionary:
		for k in a["jobPromo"]:
			maks = maxi(maks, int(a["jobPromo"][k]))
	return maks


static func daftar_pencapaian(state: Dictionary, kekuatan: float = 0.0) -> Array:
	var a := idle(state)
	var keluar: Array = []
	for p in PENCAPAIAN:
		var tercapai := true
		if p.has("stage"):
			tercapai = int(a["tertinggi"]) >= int(p["stage"])
		elif p.has("kekuatan"):
			tercapai = kekuatan >= float(p["kekuatan"])
		elif p.has("job_lv"):
			tercapai = _job_lv_maks(state) >= int(p["job_lv"])
		elif p.has("promo"):
			tercapai = _promo_maks(state) >= int(p["promo"])
		var diklaim := bool((a["pencapaian"] as Dictionary).get(str(p["kode"]), false))
		keluar.append({"kode": p["kode"], "nama": p["nama"],
			"permata": int(p["permata"]), "tercapai": tercapai,
			"diklaim": diklaim, "siap": tercapai and not diklaim})
	return keluar


static func klaim_pencapaian(state: Dictionary, kode: String,
		kekuatan: float = 0.0) -> Dictionary:
	var a := idle(state)
	for p in daftar_pencapaian(state, kekuatan):
		if p["kode"] != kode:
			continue
		if p["diklaim"]:
			return hasil(false, "Pencapaian sudah diklaim.")
		if not p["tercapai"]:
			return hasil(false, "Belum tercapai: " + str(p["nama"]))
		a["pencapaian"][kode] = true
		var daftar: Array = [{"jenis": "permata", "jumlah": int(p["permata"])}]
		for def in PENCAPAIAN:
			if def["kode"] == kode and def.has("gelar"):
				daftar.append({"jenis": "gelar", "nama": def["gelar"]})
		return hasil(true, "Pencapaian: " + str(p["nama"]), beri(state, daftar))
	return hasil(false, "Pencapaian tidak dikenal.")
