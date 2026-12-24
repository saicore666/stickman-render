class_name MistvaleTower
extends RefCounted
## Menara Kabut (tower) Mistvale: 100 lantai solo, boss tiap lantai 10,
## hadiah sekali per lantai + sweep harian lantai lulus. Tanpa PvP,
## tanpa percobaan berbayar. Menara job bergiliran hari memberi bonus.
## State di idle.tower (dipertahankan save_game.gd / kode ARUNIKA1).

const LANTAI_MAKS := 100
const STAGE_BUKA := 11  # tertinggi=11 berarti stage 1-10 lulus


static func pastikan(state: Dictionary) -> Dictionary:
	if not (state.get("idle") is Dictionary):
		state["idle"] = {}
	var idle: Dictionary = state["idle"]
	if not (idle.get("tower") is Dictionary):
		idle["tower"] = {"lantai": 0, "sweepHari": "", "rekorJob": {}}
	return idle["tower"]


static func terbuka(state: Dictionary) -> bool:
	return int(state.get("idle", {}).get("tertinggi", 1)) >= STAGE_BUKA


## Kekuatan yang disarankan untuk lantai n (boss tiap 10 jauh lebih kuat).
static func syarat_kekuatan(lantai: int) -> float:
	var dasar := 120.0 * pow(1.085, maxi(0, lantai - 1))
	if lantai % 10 == 0:
		dasar *= 2.2
	return dasar


static func hadiah_lantai(lantai: int) -> Dictionary:
	var gold := int(150.0 * pow(1.10, maxi(0, lantai - 1)))
	if lantai % 10 == 0:
		return {"gold": gold * 3, "permata": 4 + lantai / 10, "batuTempa": 5}
	if lantai % 5 == 0:
		return {"gold": gold * 2, "batuTempa": 2}
	return {"gold": gold}


## Menara job hari ini: bergiliran Pedang/Busur/Tongkat per hari pekan.
static func job_hari_ini(tanggal: Dictionary) -> String:
	# weekday Godot: 0=Minggu..6=Sabtu; pakai sisa bagi 3.
	return ["pedang", "busur", "tongkat"][int(tanggal.get("weekday", 1)) % 3]


## Tantang lantai berikutnya. kekuatan = Kekuatan pemain sekarang;
## job cocok menara hari ini = +15% kekuatan efektif. rng 0..1 suntikan
## agar bisa diuji. Kalah tidak menghukum (lantai tidak turun).
static func tantang(state: Dictionary, kekuatan: float,
		tanggal: Dictionary, rng: float) -> Dictionary:
	if not terbuka(state):
		return {"ok": false, "pesan": "Menara Kabut terbuka sesudah Stage 1-%d lulus." % (STAGE_BUKA - 1)}
	var tw := pastikan(state)
	var lantai := int(tw["lantai"]) + 1
	if lantai > LANTAI_MAKS:
		return {"ok": false, "pesan": "Menara Kabut sudah tamat 100 lantai."}
	var efektif := kekuatan
	if str(state.get("class", "pedang")) == job_hari_ini(tanggal):
		efektif *= 1.15
	var syarat := syarat_kekuatan(lantai) * (0.92 + 0.16 * clampf(rng, 0.0, 1.0))
	if efektif < syarat:
		return {"ok": false, "lantai": lantai,
				"pesan": "Kalah di lantai %d%s. Naikkan Kekuatan dulu (perlu ±%d, punyamu %d)." % [
					lantai, " (BOSS)" if lantai % 10 == 0 else "",
					int(syarat_kekuatan(lantai)), int(efektif)]}
	tw["lantai"] = lantai
	var rekor: Dictionary = tw["rekorJob"]
	var job := str(state.get("class", "pedang"))
	rekor[job] = maxi(int(rekor.get(job, 0)), lantai)
	return {"ok": true, "lantai": lantai, "hadiah": hadiah_lantai(lantai),
			"pesan": "Lantai %d lulus%s!" % [lantai, " — BOSS tumbang" if lantai % 10 == 0 else ""]}


## Sweep: gold harian dari lantai tertinggi lulus, sekali per hari.
static func sweep(state: Dictionary, tanggal: Dictionary) -> Dictionary:
	var tw := pastikan(state)
	var lantai := int(tw["lantai"])
	if lantai <= 0:
		return {"ok": false, "pesan": "Luluskan lantai 1 dulu sebelum sweep."}
	var hari := "%04d-%02d-%02d" % [int(tanggal.get("year", 2026)),
			int(tanggal.get("month", 1)), int(tanggal.get("day", 1))]
	if str(tw["sweepHari"]) == hari:
		return {"ok": false, "pesan": "Sweep hari ini sudah diambil."}
	tw["sweepHari"] = hari
	var gold := 0
	for l in range(1, lantai + 1):
		gold += int(hadiah_lantai(l).get("gold", 0)) / 4
	return {"ok": true, "hadiah": {"gold": gold},
			"pesan": "Sweep %d lantai: +%d gold." % [lantai, gold]}
