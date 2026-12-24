class_name MistvaleEkonomi
extends RefCounted
## Keadaan pemain + upgrade 10 stat pola LOS, angka persis v11.1
## (mistvale-v11.1.html: STAT_IDLE, biayaStat, beliStat, atkIdle dkk).
## State satu Dictionary agar gampang disimpan/diimpor (ARUNIKA1).

const STATS := [
	{"kode": "atk", "field": "atk_lv", "nama": "ATK", "dasar": 20.0, "tumbuh": 1.13, "buka": 1, "cap": 500, "naik": "+12"},
	{"kode": "hp", "field": "hp_lv", "nama": "HP", "dasar": 20.0, "tumbuh": 1.12, "buka": 1, "cap": 500, "naik": "+80"},
	{"kode": "regen", "field": "regen_lv", "nama": "Pemulihan HP", "dasar": 15.0, "tumbuh": 1.12, "buka": 2, "cap": 300, "naik": "+5%"},
	{"kode": "spd", "field": "spd_lv", "nama": "Kecepatan Serang", "dasar": 40.0, "tumbuh": 1.16, "buka": 3, "cap": 300, "naik": "+1,2%"},
	{"kode": "krit", "field": "krit_lv", "nama": "Peluang Kritikal", "dasar": 20.0, "tumbuh": 1.15, "buka": 1, "cap": 140, "naik": "+2%"},
	{"kode": "krit_dmg", "field": "krit_dmg_lv", "nama": "Damage Kritikal", "dasar": 35.0, "tumbuh": 1.15, "buka": 6, "cap": 300, "naik": "+4%"},
	{"kode": "double", "field": "double_lv", "nama": "Double Shot", "dasar": 80.0, "tumbuh": 1.17, "buka": 8, "cap": 100, "naik": "+0,6%"},
	{"kode": "normal", "field": "normal_lv", "nama": "Damage Monster Biasa", "dasar": 50.0, "tumbuh": 1.15, "buka": 10, "cap": 300, "naik": "+2%"},
	{"kode": "greater", "field": "greater_lv", "nama": "Greater ATK", "dasar": 60.0, "tumbuh": 1.16, "buka": 14, "cap": 300, "naik": "+1,5%"},
	{"kode": "triple", "field": "triple_lv", "nama": "Triple Shot", "dasar": 150.0, "tumbuh": 1.18, "buka": 20, "cap": 100, "naik": "+0,35%"},
]

var s: Dictionary  # state
var rng := RandomNumberGenerator.new()


func _init(state: Dictionary = {}) -> void:
	s = state_baru()
	for k in state:
		s[k] = state[k]
	rng.randomize()


static func state_baru() -> Dictionary:
	return {
		"gold": 0.0, "permata": 0, "stage": 1, "tertinggi": 1,
		"job": "pedang",
		"atk_lv": 0, "hp_lv": 0, "regen_lv": 0, "spd_lv": 0,
		"krit_lv": 0, "krit_dmg_lv": 0, "double_lv": 0,
		"normal_lv": 0, "greater_lv": 0, "triple_lv": 0,
		"tas": [], "pakai": {"senjata": {}, "armor": {}, "aksesori": {}},
		"slot_ekstra": {}, "gacha_tarik": 0, "gacha_sejak_epik": 0,
		"batu_tempa": 0, "shard": 0, "kunci": 0, "tiket": 0,
		"beliung": 0, "beliung_maks": 30,
		"loadout": {}, "loadout_aktif": "", "antrean": [],
		"shop": {},
	}


func stat_dari(kode: String) -> Dictionary:
	for st in STATS:
		if st.kode == kode:
			return st
	return {}


func biaya_stat(kode: String, lv: int = -1) -> float:
	var st := stat_dari(kode)
	if st.is_empty():
		return 0.0
	if lv < 0:
		lv = int(s[st.field])
	return roundf(st.dasar * pow(st.tumbuh, lv))


## Beli 1 level. Kembali "" bila sukses, alasan gagal bila tidak.
func beli_stat(kode: String) -> String:
	var st := stat_dari(kode)
	if st.is_empty():
		return "Stat tidak dikenal"
	if int(s.tertinggi) < int(st.buka):
		return "%s terbuka di Stage %s" % [st.nama, nama_stage(int(st.buka))]
	var lv := int(s[st.field])
	if lv >= int(st.cap):
		return "%s sudah MAKS di Lv %d" % [st.nama, int(st.cap)]
	var biaya := biaya_stat(kode, lv)
	if float(s.gold) < biaya:
		return "Gold kurang — berburu sebentar lagi"
	s.gold = float(s.gold) - biaya
	s[st.field] = lv + 1
	return ""


## Tahan tombol: beli berkali-kali selama gold cukup. Kembali jumlah terbeli.
func beli_stat_banyak(kode: String, maks: int = 100) -> int:
	var n := 0
	while n < maks and beli_stat(kode) == "":
		n += 1
	return n


# --- nilai turunan (rumus v11.1; persen_koleksi dari skill/teman/relic/set) ---

func atk_idle(atk_dasar: float, bonus_milik_atk: float, persen_koleksi_atk: float = 0.0) -> float:
	# +12 ATK per level persis contoh neo.
	return roundf((atk_dasar + bonus_milik_atk + 12.0 * int(s.atk_lv))
		* (1.0 + 0.015 * int(s.greater_lv)) * (1.0 + persen_koleksi_atk / 100.0))


func hp_idle_maks(hp_dasar: float, bonus_milik_hp: float, persen_koleksi_hp: float = 0.0) -> float:
	# +80 HP per level persis contoh neo.
	return roundf((hp_dasar + bonus_milik_hp + 80.0 * int(s.hp_lv))
		* (1.0 + persen_koleksi_hp / 100.0))


func regen_idle(hp_maks: float, persen_koleksi_regen: float = 0.0) -> float:
	return hp_maks * 0.008 * pow(1.05, int(s.regen_lv)) * (1.0 + persen_koleksi_regen / 100.0)


func spd_persen(persen_koleksi: float = 0.0) -> float:
	return 1.2 * int(s.spd_lv) + persen_koleksi


func krit_persen(persen_koleksi: float = 0.0) -> float:
	# +2% Crit per level persis contoh neo.
	return minf(75.0, 5.0 + 2.0 * int(s.krit_lv) + persen_koleksi)


func krit_damage_persen(bonus_anting: float = 0.0, persen_koleksi: float = 0.0) -> float:
	return 160.0 + 4.0 * int(s.krit_dmg_lv) + bonus_anting + persen_koleksi


func double_persen(persen_koleksi: float = 0.0) -> float:
	return minf(60.0, 0.6 * int(s.double_lv) + persen_koleksi)


func triple_persen() -> float:
	return minf(35.0, 0.35 * int(s.triple_lv))


func normal_persen() -> float:
	return 2.0 * int(s.normal_lv)


static func nama_stage(stage: int) -> String:
	return "%d-%d" % [int((stage - 1) / 10) + 1, int((stage - 1) % 10) + 1]


## Gold & harga sistem K saja (permintaan Sai, sama kayak Power):
## di bawah 1000 angka polos, di atasnya satu desimal titik + K,
## lanjut M/B/T sesudah 999.9K biar tidak jadi "1000.0K".
## Contoh: 20 -> "20", 2200 -> "2.2K", 12480 -> "12.5K".
static func fmt(n: float) -> String:
	var satuan := ["", "K", "M", "B", "T", "A"]
	var i := 0
	var v := absf(n)
	while v >= 999.5 and i < satuan.size() - 1:
		v /= 1000.0
		i += 1
	if i == 0:
		return str(int(roundf(n)))
	return ("-" if n < 0 else "") + ("%.1f" % v) + satuan[i]
