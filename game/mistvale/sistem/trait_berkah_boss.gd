class_name MistvaleTraitBerkahBoss
extends RefCounted
## Trait "Sifat Kabut" + Berkah Kabut + Boss Mingguan solo.
## Pola dari info-fitur-kurang.md (LOS/idle lain), angka orisinal Mistvale:
## - Trait: 5 baris bonus acak grade F..SSS, reroll pakai Titik Sifat
##   (dari dungeon Raja Kurcaci Kristal / boss mingguan), baris bisa
##   dikunci (makin banyak kunci makin mahal), sinergi set elemen,
##   2 preset simpan/muat. Tanpa gem/uang.
## - Berkah: pengganti blessing iklan LOS. Energi Berkah didapat dari
##   klaim quest harian/peti poin; 1 energi = 1 jam berkah pilihan
##   (Gold+/ATK+/cooldown skill-/kecepatan 2x). Level berkah naik
##   permanen tiap aktivasi dengan cap; kecepatan 2x tidak naik level.
## - Boss Mingguan: solo, bergiliran 4 boss, reset Senin waktu HP,
##   3 percobaan/hari, skor = damage terbaik pribadi (tanpa online),
##   hadiah bertingkat sekali klaim per minggu.
## Semua fungsi murni atas state Dictionary (field di state["idle"]),
## waktu/RNG disuntik pemanggil supaya bisa diuji headless.

# ------------------------------------------------------------------ trait

const ELEMEN := ["Api", "Air", "Alam", "Es", "Kabut"]
const STAT_SIFAT := [
	{"kode": "atk", "nama": "ATK", "bobot": 30},
	{"kode": "atk_teman", "nama": "ATK Teman", "bobot": 15},
	{"kode": "dmg_skill", "nama": "Damage Skill", "bobot": 15},
	{"kode": "krit_dmg", "nama": "Damage Kritikal", "bobot": 15},
	{"kode": "gold", "nama": "Gold", "bobot": 15},
	{"kode": "hp", "nama": "HP", "bobot": 10},
]
## Grade F (terkecil) .. SSS (terbesar): bobot peluang + rentang persen.
const GRADE := [
	{"kode": "F", "bobot": 340, "min": 0.5, "maks": 1.5},
	{"kode": "E", "bobot": 260, "min": 1.5, "maks": 3.0},
	{"kode": "D", "bobot": 180, "min": 3.0, "maks": 5.0},
	{"kode": "C", "bobot": 110, "min": 5.0, "maks": 8.0},
	{"kode": "B", "bobot": 60, "min": 8.0, "maks": 12.0},
	{"kode": "A", "bobot": 30, "min": 12.0, "maks": 18.0},
	{"kode": "S", "bobot": 14, "min": 18.0, "maks": 26.0},
	{"kode": "SS", "bobot": 5, "min": 26.0, "maks": 38.0},
	{"kode": "SSS", "bobot": 1, "min": 38.0, "maks": 55.0},
]
## Baris sifat terbuka bertahap mengikuti stage tertinggi (1-1, 1-5, ...).
const BUKA_BARIS := [1, 5, 10, 20, 30]
const BIAYA_MUAT_PRESET := 1

## Bonus sinergi per elemen bila >=2 baris elemen sama (x2 bila >=4,
## x3 bila 5). Kunci = stat, nilai = persen dasar.
const SINERGI := {
	"Api": {"stat": "atk", "persen": 4.0, "nama": "Api Membara"},
	"Air": {"stat": "dmg_skill", "persen": 4.0, "nama": "Arus Danau"},
	"Alam": {"stat": "hp", "persen": 4.0, "nama": "Akar Rimba"},
	"Es": {"stat": "krit_dmg", "persen": 6.0, "nama": "Beku Tajam"},
	"Kabut": {"stat": "gold", "persen": 4.0, "nama": "Kabut Emas"},
}

# ----------------------------------------------------------------- berkah

const BERKAH := {
	"gold": {"nama": "Berkah Gold", "dasar": 10.0, "per_level": 1.0,
		"cap_level": 20, "maks_persen": 30.0},
	"atk": {"nama": "Berkah ATK", "dasar": 8.0, "per_level": 0.8,
		"cap_level": 20, "maks_persen": 24.0},
	"cooldown": {"nama": "Berkah Cooldown Skill", "dasar": 5.0,
		"per_level": 0.5, "cap_level": 20, "maks_persen": 15.0},
	"kecepatan": {"nama": "Berkah Kecepatan 2x", "dasar": 0.0,
		"per_level": 0.0, "cap_level": 0, "maks_persen": 0.0},
}
const DURASI_BERKAH_DETIK := 3600  # 1 energi = 1 jam
const MAKS_ENERGI_BERKAH := 9

# ------------------------------------------------------------ boss mingguan

const BOSS_MINGGUAN := [
	{"nama": "Ratu Kabut Nirmala", "elemen": "Kabut"},
	{"nama": "Raja Kurcaci Kristal", "elemen": "Alam"},
	{"nama": "Nila Penjaga Danau", "elemen": "Air"},
	{"nama": "Raka Sang Penjaga", "elemen": "Api"},
]
const PERCOBAAN_PER_HARI := 3
const DURASI_SERANG_DETIK := 30.0
## Ambang hadiah = kelipatan target damage (HP boss stage tertinggi).
const TINGKAT_BOSS := [0.25, 0.5, 1.0, 2.0, 4.0]


# ------------------------------------------------------------------ umum

static func _hasil(ok: bool, pesan: String, ekstra: Dictionary = {}) -> Dictionary:
	var h := {"ok": ok, "pesan": pesan}
	for k in ekstra:
		h[k] = ekstra[k]
	return h


## Pastikan field trait/berkah/boss ada di state["idle"] (save lama aman).
static func pastikan(state: Dictionary) -> Dictionary:
	if not (state.get("idle") is Dictionary):
		state["idle"] = {}
	var idle: Dictionary = state["idle"]
	if not (idle.get("sifat") is Dictionary):
		idle["sifat"] = {}
	var sifat: Dictionary = idle["sifat"]
	if not (sifat.get("baris") is Array) or (sifat["baris"] as Array).size() != 5:
		var rng := RandomNumberGenerator.new()
		rng.seed = 20261221
		var baris: Array = []
		for i in 5:
			baris.append(_baris_awal(rng))
		sifat["baris"] = baris
	if not (sifat.get("preset") is Dictionary):
		sifat["preset"] = {}
	idle["titikSifat"] = clampi(int(idle.get("titikSifat", 0)), 0, 99999)
	if not (idle.get("berkah") is Dictionary):
		idle["berkah"] = {}
	var berkah: Dictionary = idle["berkah"]
	berkah["energi"] = clampi(int(berkah.get("energi", 0)), 0, MAKS_ENERGI_BERKAH)
	if not (berkah.get("level") is Dictionary):
		berkah["level"] = {}
	if not (berkah.get("sampai") is Dictionary):
		berkah["sampai"] = {}
	if not (idle.get("bossMingguan") is Dictionary):
		idle["bossMingguan"] = {}
	var boss: Dictionary = idle["bossMingguan"]
	for k in ["minggu", "hari", "percobaanHari"]:
		boss[k] = int(boss.get(k, -1 if k != "percobaanHari" else 0))
	boss["rekor"] = maxf(0.0, float(boss.get("rekor", 0.0)))
	if not (boss.get("klaim") is Array):
		boss["klaim"] = []
	return idle


static func _pilih_bobot(rng: RandomNumberGenerator, daftar: Array) -> Dictionary:
	var total := 0
	for d in daftar:
		total += int(d["bobot"])
	var lempar := rng.randi_range(1, total)
	for d in daftar:
		lempar -= int(d["bobot"])
		if lempar <= 0:
			return d
	return daftar[daftar.size() - 1]


static func _baris_baru(rng: RandomNumberGenerator) -> Dictionary:
	var grade := _pilih_bobot(rng, GRADE)
	var stat := _pilih_bobot(rng, STAT_SIFAT)
	return {
		"stat": str(stat["kode"]),
		"elemen": ELEMEN[rng.randi_range(0, ELEMEN.size() - 1)],
		"grade": str(grade["kode"]),
		"persen": snappedf(rng.randf_range(float(grade["min"]),
				float(grade["maks"])), 0.1),
		"kunci": false,
	}


## Baris awal sengaja grade rendah (F/E) supaya reroll terasa naiknya.
static func _baris_awal(rng: RandomNumberGenerator) -> Dictionary:
	var baris := _baris_baru(rng)
	if not (str(baris["grade"]) in ["F", "E"]):
		baris["grade"] = "F"
		baris["persen"] = snappedf(rng.randf_range(0.5, 1.5), 0.1)
	return baris


static func nama_stat(kode: String) -> String:
	for s in STAT_SIFAT:
		if str(s["kode"]) == kode:
			return str(s["nama"])
	return kode


static func baris_terbuka(state: Dictionary, indeks: int) -> bool:
	var idle := pastikan(state)
	return int(idle.get("tertinggi", 1)) >= int(BUKA_BARIS[indeks])


## Daftar baris untuk UI: isi + terbuka + syarat stage.
static func daftar_baris(state: Dictionary) -> Array:
	var idle := pastikan(state)
	var hasil: Array = []
	var baris: Array = idle["sifat"]["baris"]
	for i in 5:
		var b: Dictionary = (baris[i] as Dictionary).duplicate()
		b["indeks"] = i
		b["terbuka"] = baris_terbuka(state, i)
		b["buka_stage"] = int(BUKA_BARIS[i])
		b["nama_stat"] = nama_stat(str(b.get("stat", "")))
		hasil.append(b)
	return hasil


static func jumlah_kunci(state: Dictionary) -> int:
	var idle := pastikan(state)
	var n := 0
	for i in 5:
		var b: Dictionary = idle["sifat"]["baris"][i]
		if baris_terbuka(state, i) and bool(b.get("kunci", false)):
			n += 1
	return n


## Reroll 1 Titik Sifat; tiap baris terkunci menambah biaya.
static func biaya_reroll(state: Dictionary) -> int:
	return 1 + jumlah_kunci(state) * 2


static func beri_titik_sifat(state: Dictionary, jumlah: int) -> int:
	var idle := pastikan(state)
	idle["titikSifat"] = clampi(int(idle["titikSifat"]) + jumlah, 0, 99999)
	return int(idle["titikSifat"])


static func toggle_kunci(state: Dictionary, indeks: int) -> Dictionary:
	var idle := pastikan(state)
	if indeks < 0 or indeks > 4 or not baris_terbuka(state, indeks):
		return _hasil(false, "Baris sifat belum terbuka.")
	var b: Dictionary = idle["sifat"]["baris"][indeks]
	b["kunci"] = not bool(b.get("kunci", false))
	return _hasil(true, "Baris %d %s." % [indeks + 1,
			"dikunci" if b["kunci"] else "dibuka kuncinya"],
			{"kunci": bool(b["kunci"]), "biaya_reroll": biaya_reroll(state)})


## Reroll semua baris terbuka yang tidak dikunci.
static func reroll(state: Dictionary, rng: RandomNumberGenerator) -> Dictionary:
	var idle := pastikan(state)
	var bisa := 0
	for i in 5:
		var b: Dictionary = idle["sifat"]["baris"][i]
		if baris_terbuka(state, i) and not bool(b.get("kunci", false)):
			bisa += 1
	if bisa == 0:
		return _hasil(false, "Semua baris terkunci atau belum terbuka.")
	var biaya := biaya_reroll(state)
	if int(idle["titikSifat"]) < biaya:
		return _hasil(false, "Titik Sifat kurang (%d/%d). Dapat dari dungeon "
				% [int(idle["titikSifat"]), biaya]
				+ "Raja Kurcaci Kristal dan Boss Mingguan.")
	idle["titikSifat"] = int(idle["titikSifat"]) - biaya
	for i in 5:
		var b: Dictionary = idle["sifat"]["baris"][i]
		if baris_terbuka(state, i) and not bool(b.get("kunci", false)):
			idle["sifat"]["baris"][i] = _baris_baru(rng)
	return _hasil(true, "Sifat Kabut diacak ulang (%d baris)." % bisa,
			{"biaya": biaya, "sisa_titik": int(idle["titikSifat"])})


static func simpan_preset(state: Dictionary, slot: int) -> Dictionary:
	var idle := pastikan(state)
	if slot < 1 or slot > 2:
		return _hasil(false, "Preset hanya 1 dan 2.")
	idle["sifat"]["preset"][str(slot)] = \
			(idle["sifat"]["baris"] as Array).duplicate(true)
	return _hasil(true, "Preset sifat %d disimpan." % slot)


static func muat_preset(state: Dictionary, slot: int) -> Dictionary:
	var idle := pastikan(state)
	var preset: Dictionary = idle["sifat"]["preset"]
	if not preset.has(str(slot)):
		return _hasil(false, "Preset %d masih kosong." % slot)
	if int(idle["titikSifat"]) < BIAYA_MUAT_PRESET:
		return _hasil(false, "Muat preset butuh %d Titik Sifat." % BIAYA_MUAT_PRESET)
	idle["titikSifat"] = int(idle["titikSifat"]) - BIAYA_MUAT_PRESET
	idle["sifat"]["baris"] = (preset[str(slot)] as Array).duplicate(true)
	return _hasil(true, "Preset sifat %d dimuat." % slot,
			{"sisa_titik": int(idle["titikSifat"])})


## Sinergi aktif: [{elemen, nama, jumlah, stat, persen}].
static func daftar_sinergi(state: Dictionary) -> Array:
	var idle := pastikan(state)
	var hitung := {}
	for i in 5:
		if baris_terbuka(state, i):
			var e := str((idle["sifat"]["baris"][i] as Dictionary).get("elemen", ""))
			hitung[e] = int(hitung.get(e, 0)) + 1
	var hasil: Array = []
	for e in ELEMEN:
		var n := int(hitung.get(e, 0))
		if n >= 2:
			var s: Dictionary = SINERGI[e]
			var kali := 3 if n >= 5 else (2 if n >= 4 else 1)
			hasil.append({"elemen": e, "nama": str(s["nama"]), "jumlah": n,
					"stat": str(s["stat"]),
					"persen": float(s["persen"]) * kali})
	# Pola 4+1 (seperti 4 Hydra + 1 Fiend di LOS): bonus campuran.
	var nilai: Array = hitung.values()
	nilai.sort()
	if nilai.size() == 2 and int(nilai[0]) == 1 and int(nilai[1]) == 4:
		hasil.append({"elemen": "Campuran", "nama": "Empat Satu Kabut",
				"jumlah": 5, "stat": "atk", "persen": 5.0})
		hasil.append({"elemen": "Campuran", "nama": "Empat Satu Kabut",
				"jumlah": 5, "stat": "gold", "persen": 5.0})
	return hasil


## Total bonus persen per stat dari baris terbuka + sinergi.
static func bonus_sifat(state: Dictionary) -> Dictionary:
	var idle := pastikan(state)
	var total := {}
	for s in STAT_SIFAT:
		total[str(s["kode"])] = 0.0
	for i in 5:
		if baris_terbuka(state, i):
			var b: Dictionary = idle["sifat"]["baris"][i]
			var kode := str(b.get("stat", ""))
			if total.has(kode):
				total[kode] = float(total[kode]) + float(b.get("persen", 0.0))
	for s in daftar_sinergi(state):
		total[str(s["stat"])] = float(total[str(s["stat"])]) + float(s["persen"])
	return total


# ----------------------------------------------------------------- berkah

## Energi Berkah dari klaim quest harian/peti poin (pengganti iklan).
static func beri_energi_berkah(state: Dictionary, jumlah: int = 1) -> int:
	var idle := pastikan(state)
	var berkah: Dictionary = idle["berkah"]
	berkah["energi"] = clampi(int(berkah["energi"]) + jumlah, 0,
			MAKS_ENERGI_BERKAH)
	return int(berkah["energi"])


static func persen_berkah(state: Dictionary, jenis: String) -> float:
	var idle := pastikan(state)
	if not BERKAH.has(jenis):
		return 0.0
	var b: Dictionary = BERKAH[jenis]
	var level := int((idle["berkah"]["level"] as Dictionary).get(jenis, 0))
	return minf(float(b["maks_persen"]),
			float(b["dasar"]) + float(b["per_level"]) * level)


## Aktifkan berkah 1 jam memakai 1 Energi Berkah; durasi menumpuk.
## sekarang = unix detik. Level naik permanen (kecuali kecepatan 2x).
static func aktifkan_berkah(state: Dictionary, jenis: String,
		sekarang: int) -> Dictionary:
	var idle := pastikan(state)
	if not BERKAH.has(jenis):
		return _hasil(false, "Berkah tidak dikenal.")
	var berkah: Dictionary = idle["berkah"]
	if int(berkah["energi"]) < 1:
		return _hasil(false, "Energi Berkah kosong. Klaim quest harian "
				+ "atau peti poin untuk mengisinya.")
	berkah["energi"] = int(berkah["energi"]) - 1
	var sampai: Dictionary = berkah["sampai"]
	sampai[jenis] = maxi(sekarang, int(sampai.get(jenis, 0))) \
			+ DURASI_BERKAH_DETIK
	var level: Dictionary = berkah["level"]
	var cap := int(BERKAH[jenis]["cap_level"])
	if cap > 0:
		level[jenis] = mini(cap, int(level.get(jenis, 0)) + 1)
	return _hasil(true, "%s aktif 1 jam." % str(BERKAH[jenis]["nama"]),
			{"sampai": int(sampai[jenis]),
			"level": int(level.get(jenis, 0)),
			"persen": persen_berkah(state, jenis),
			"sisa_energi": int(berkah["energi"])})


## Efek berkah yang sedang aktif pada waktu sekarang (unix detik).
static func efek_berkah(state: Dictionary, sekarang: int) -> Dictionary:
	var idle := pastikan(state)
	var sampai: Dictionary = idle["berkah"]["sampai"]
	var aktif := {}
	for jenis in BERKAH:
		var sisa := int(sampai.get(jenis, 0)) - sekarang
		if sisa > 0:
			aktif[jenis] = sisa
	return {
		"gold_persen": persen_berkah(state, "gold") if aktif.has("gold") else 0.0,
		"atk_persen": persen_berkah(state, "atk") if aktif.has("atk") else 0.0,
		"cooldown_persen": -persen_berkah(state, "cooldown")
				if aktif.has("cooldown") else 0.0,
		"kecepatan_pengali": 2.0 if aktif.has("kecepatan") else 1.0,
		"aktif": aktif,
		"energi": int(idle["berkah"]["energi"]),
	}


## Pengali gabungan trait + berkah, siap dipakai arena/UI.
static func pengali_total(state: Dictionary, sekarang: int) -> Dictionary:
	var bonus := bonus_sifat(state)
	var efek := efek_berkah(state, sekarang)
	return {
		"damage": (1.0 + float(bonus["atk"]) / 100.0)
				* (1.0 + float(efek["atk_persen"]) / 100.0),
		"gold": 1.0 + (float(bonus["gold"]) + float(efek["gold_persen"])) / 100.0,
		"jeda_serang": 1.0 + float(efek["cooldown_persen"]) / 100.0,
		"kecepatan": float(efek["kecepatan_pengali"]),
		"bonus_sifat": bonus,
		"efek_berkah": efek,
	}


# ------------------------------------------------------------ boss mingguan

## Minggu berbasis Senin: unix_lokal = unix UTC + offset zona HP.
static func minggu_dari_unix(unix_lokal: int) -> int:
	var hari := int(floor(float(unix_lokal) / 86400.0))
	return int(floor(float(hari + 3) / 7.0))


static func hari_dari_unix(unix_lokal: int) -> int:
	return int(floor(float(unix_lokal) / 86400.0))


static func _segarkan_boss(state: Dictionary, sekarang_lokal: int) -> Dictionary:
	var idle := pastikan(state)
	var boss: Dictionary = idle["bossMingguan"]
	var minggu := minggu_dari_unix(sekarang_lokal)
	if int(boss["minggu"]) != minggu:
		boss["minggu"] = minggu
		boss["rekor"] = 0.0
		boss["klaim"] = []
	var hari := hari_dari_unix(sekarang_lokal)
	if int(boss["hari"]) != hari:
		boss["hari"] = hari
		boss["percobaanHari"] = 0
	return boss


## Target damage = HP boss stage tertinggi (40 x 1,15^(S-1) x 12).
static func target_damage(state: Dictionary) -> float:
	var idle := pastikan(state)
	return 480.0 * pow(1.15, maxi(1, int(idle.get("tertinggi", 1))) - 1)


static func _gold_dasar(state: Dictionary) -> int:
	var idle := pastikan(state)
	return int(round(300.0 * pow(1.14, maxi(1, int(idle.get("tertinggi", 1))) - 1)))


## Hadiah tingkat i sebagai daftar {jenis, jumlah, teks}.
static func hadiah_tingkat(state: Dictionary, indeks: int) -> Array:
	var gold := _gold_dasar(state)
	match indeks:
		0:
			return [{"jenis": "gold", "jumlah": gold}]
		1:
			return [{"jenis": "gold", "jumlah": gold * 2},
					{"jenis": "batuTempa", "jumlah": 3}]
		2:
			return [{"jenis": "permata", "jumlah": 8},
					{"jenis": "titikSifat", "jumlah": 2}]
		3:
			return [{"jenis": "permata", "jumlah": 16},
					{"jenis": "embun", "jumlah": 1},
					{"jenis": "titikSifat", "jumlah": 3}]
		4:
			return [{"jenis": "permata", "jumlah": 24},
					{"jenis": "embun", "jumlah": 2},
					{"jenis": "titikSifat", "jumlah": 5},
					{"jenis": "gold", "jumlah": gold * 5}]
	return []


static func _teks_hadiah(daftar: Array) -> String:
	var nama := {"gold": "Gold", "permata": "Permata Kabut",
			"batuTempa": "Batu Tempa", "embun": "Air Mata Kabut",
			"titikSifat": "Titik Sifat"}
	var bagian: Array = []
	for h in daftar:
		bagian.append("%s %d" % [str(nama.get(str(h["jenis"]), h["jenis"])),
				int(h["jumlah"])])
	return " + ".join(bagian)


## Info boss minggu ini untuk UI (sekalian reset minggu/hari).
static func info_boss(state: Dictionary, sekarang_lokal: int) -> Dictionary:
	var boss := _segarkan_boss(state, sekarang_lokal)
	var info: Dictionary = BOSS_MINGGUAN[int(boss["minggu"]) % BOSS_MINGGUAN.size()]
	var target := target_damage(state)
	var tingkat: Array = []
	for i in TINGKAT_BOSS.size():
		var ambang := target * float(TINGKAT_BOSS[i])
		tingkat.append({
			"indeks": i, "ambang": ambang,
			"hadiah": _teks_hadiah(hadiah_tingkat(state, i)),
			"sudah": (boss["klaim"] as Array).has(i),
			"siap": float(boss["rekor"]) >= ambang
					and not (boss["klaim"] as Array).has(i),
		})
	return {
		"nama": str(info["nama"]), "elemen": str(info["elemen"]),
		"minggu": int(boss["minggu"]), "rekor": float(boss["rekor"]),
		"target": target, "tingkat": tingkat,
		"sisa_percobaan": maxi(0, PERCOBAAN_PER_HARI
				- int(boss["percobaanHari"])),
	}


## Satu percobaan: damage race 30 detik dari DPS pemain saat ini.
static func serang_boss(state: Dictionary, dps: float,
		sekarang_lokal: int, rng: RandomNumberGenerator) -> Dictionary:
	var boss := _segarkan_boss(state, sekarang_lokal)
	if int(boss["percobaanHari"]) >= PERCOBAAN_PER_HARI:
		return _hasil(false, "Percobaan hari ini habis (3x). "
				+ "Coba lagi besok, boss berganti tiap Senin.")
	boss["percobaanHari"] = int(boss["percobaanHari"]) + 1
	var damage := maxf(0.0, dps) * DURASI_SERANG_DETIK \
			* rng.randf_range(0.9, 1.1)
	var rekor_baru := damage > float(boss["rekor"])
	if rekor_baru:
		boss["rekor"] = damage
	var info := info_boss(state, sekarang_lokal)
	return _hasil(true, "Damage %d%s." % [int(round(damage)),
			" — rekor baru!" if rekor_baru else ""],
			{"damage": damage, "rekor": float(boss["rekor"]),
			"rekor_baru": rekor_baru,
			"sisa_percobaan": int(info["sisa_percobaan"]),
			"boss": str(info["nama"])})


## Klaim hadiah tingkat i (sekali per minggu), langsung masuk state.
static func klaim_tingkat(state: Dictionary, indeks: int,
		sekarang_lokal: int) -> Dictionary:
	var boss := _segarkan_boss(state, sekarang_lokal)
	if indeks < 0 or indeks >= TINGKAT_BOSS.size():
		return _hasil(false, "Tingkat hadiah tidak dikenal.")
	if (boss["klaim"] as Array).has(indeks):
		return _hasil(false, "Hadiah tingkat ini sudah diklaim minggu ini.")
	var ambang := target_damage(state) * float(TINGKAT_BOSS[indeks])
	if float(boss["rekor"]) < ambang:
		return _hasil(false, "Rekor damage belum sampai %d." % int(round(ambang)))
	var idle := pastikan(state)
	var daftar := hadiah_tingkat(state, indeks)
	for h in daftar:
		match str(h["jenis"]):
			"gold":
				state["gold"] = int(state.get("gold", 0)) + int(h["jumlah"])
			"permata":
				idle["permata"] = int(idle.get("permata", 0)) + int(h["jumlah"])
			"batuTempa":
				state["batuTempa"] = int(state.get("batuTempa", 0)) \
						+ int(h["jumlah"])
			"embun":
				idle["embun"] = int(idle.get("embun", 0)) + int(h["jumlah"])
			"titikSifat":
				beri_titik_sifat(state, int(h["jumlah"]))
	(boss["klaim"] as Array).append(indeks)
	return _hasil(true, "Hadiah Boss Mingguan: " + _teks_hadiah(daftar),
			{"hadiah": daftar})
