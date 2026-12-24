extends Control
## Arena Idle Hunt Godot: kotak kecil, karakter kecil agak ke kiri,
## monster datang dari kanan dan baru diserang sesudah agak dekat.
## Animasi/effect memakai aset yang sudah ada (latar, monster,
## tebasan/api/air/petir) + partikel prosedural ringan untuk HP Sai.
## Menu/panel di main.gd tidak menjeda _process arena ini.

signal hadiah(gold_dapat: int)
signal gelombang_berubah
signal boss_gagal
signal pemain_kalah

const LATAR: Array[Texture2D] = [
	preload("res://assets/latar/latar-desa-kertawangi.png"),
	preload("res://assets/latar/latar-ladang-sungai.png"),
	preload("res://assets/latar/latar-hutan-pinus.png"),
	preload("res://assets/latar/latar-danau-cermin.png"),
	preload("res://assets/latar/latar-tebing-angin.png"),
	preload("res://assets/latar/latar-lembah-kabut.png"),
	preload("res://assets/latar/latar-reruntuhan-selatan.png"),
	preload("res://assets/latar/latar-gua-kristal.png"),
]
const MONSTER: Array[Texture2D] = [
	preload("res://assets/monster/monster-slime-daun.png"),
	preload("res://assets/monster/monster-jamur-berjalan.png"),
	preload("res://assets/monster/monster-goblin-rimba.png"),
	preload("res://assets/monster/monster-kepiting-danau.png"),
	preload("res://assets/monster/monster-serigala-kabut.png"),
	preload("res://assets/monster/monster-capung-kaca.png"),
	preload("res://assets/monster/monster-kura-danau.png"),
	preload("res://assets/monster/monster-slime-api.png"),
	preload("res://assets/monster/monster-slime-es.png"),
	preload("res://assets/monster/monster-slime-kabut.png"),
	preload("res://assets/monster/monster-roh-kunang.png"),
	preload("res://assets/monster/monster-golem-kristal.png"),
]
const NAMA_MONSTER := [
	"Slime Daun", "Jamur Berjalan", "Goblin Rimba", "Kepiting Danau",
	"Serigala Kabut", "Capung Kaca", "Kura Danau", "Slime Api",
	"Slime Es", "Slime Kabut", "Roh Kunang", "Golem Kristal",
]
const EFEK := {
	"tebasan": [
		preload("res://assets/efek/efek-tebasan-1.png"),
		preload("res://assets/efek/efek-tebasan-2.png"),
		preload("res://assets/efek/efek-tebasan-3.png"),
	],
	"api": [
		preload("res://assets/efek/efek-api-1.png"),
		preload("res://assets/efek/efek-api-2.png"),
		preload("res://assets/efek/efek-api-3.png"),
	],
	"air": [
		preload("res://assets/efek/efek-air-1.png"),
		preload("res://assets/efek/efek-air-2.png"),
		preload("res://assets/efek/efek-air-3.png"),
	],
	"petir": [
		preload("res://assets/efek/efek-petir-1.png"),
		preload("res://assets/efek/efek-petir-2.png"),
		preload("res://assets/efek/efek-petir-3.png"),
	],
}
## Sprite player hasil render Blender (assets/player/): diam,
## jalan 8 bingkai, serang 8 bingkai per job (sheet gerakan HD).
const SPRITE_PLAYER := {
	"pedang": {
		"diam": preload("res://assets/player/player-pedang-diam.png"),
		"jalan": [
			preload("res://assets/player/player-pedang-jalan-1.png"),
			preload("res://assets/player/player-pedang-jalan-2.png"),
			preload("res://assets/player/player-pedang-jalan-3.png"),
			preload("res://assets/player/player-pedang-jalan-4.png"),
			preload("res://assets/player/player-pedang-jalan-5.png"),
			preload("res://assets/player/player-pedang-jalan-6.png"),
			preload("res://assets/player/player-pedang-jalan-7.png"),
			preload("res://assets/player/player-pedang-jalan-8.png"),
		],
		"serang": [
			preload("res://assets/player/player-pedang-serang-1.png"),
			preload("res://assets/player/player-pedang-serang-2.png"),
			preload("res://assets/player/player-pedang-serang-3.png"),
			preload("res://assets/player/player-pedang-serang-4.png"),
			preload("res://assets/player/player-pedang-serang-5.png"),
			preload("res://assets/player/player-pedang-serang-6.png"),
			preload("res://assets/player/player-pedang-serang-7.png"),
			preload("res://assets/player/player-pedang-serang-8.png"),
		],
	},
	"busur": {
		"diam": preload("res://assets/player/player-busur-diam.png"),
		"jalan": [
			preload("res://assets/player/player-busur-jalan-1.png"),
			preload("res://assets/player/player-busur-jalan-2.png"),
			preload("res://assets/player/player-busur-jalan-3.png"),
			preload("res://assets/player/player-busur-jalan-4.png"),
			preload("res://assets/player/player-busur-jalan-5.png"),
			preload("res://assets/player/player-busur-jalan-6.png"),
			preload("res://assets/player/player-busur-jalan-7.png"),
			preload("res://assets/player/player-busur-jalan-8.png"),
		],
		"serang": [
			preload("res://assets/player/player-busur-serang-1.png"),
			preload("res://assets/player/player-busur-serang-2.png"),
			preload("res://assets/player/player-busur-serang-3.png"),
			preload("res://assets/player/player-busur-serang-4.png"),
			preload("res://assets/player/player-busur-serang-5.png"),
			preload("res://assets/player/player-busur-serang-6.png"),
			preload("res://assets/player/player-busur-serang-7.png"),
			preload("res://assets/player/player-busur-serang-8.png"),
		],
	},
	"tongkat": {
		"diam": preload("res://assets/player/player-tongkat-diam.png"),
		"jalan": [
			preload("res://assets/player/player-tongkat-jalan-1.png"),
			preload("res://assets/player/player-tongkat-jalan-2.png"),
			preload("res://assets/player/player-tongkat-jalan-3.png"),
			preload("res://assets/player/player-tongkat-jalan-4.png"),
			preload("res://assets/player/player-tongkat-jalan-5.png"),
			preload("res://assets/player/player-tongkat-jalan-6.png"),
			preload("res://assets/player/player-tongkat-jalan-7.png"),
			preload("res://assets/player/player-tongkat-jalan-8.png"),
		],
		"serang": [
			preload("res://assets/player/player-tongkat-serang-1.png"),
			preload("res://assets/player/player-tongkat-serang-2.png"),
			preload("res://assets/player/player-tongkat-serang-3.png"),
			preload("res://assets/player/player-tongkat-serang-4.png"),
			preload("res://assets/player/player-tongkat-serang-5.png"),
			preload("res://assets/player/player-tongkat-serang-6.png"),
			preload("res://assets/player/player-tongkat-serang-7.png"),
			preload("res://assets/player/player-tongkat-serang-8.png"),
		],
	},
}
const TEMAN := preload("res://assets/ikon/companion/companion-01-slime-daun.png")
## Font Black buat bar HP / angka damage bold persis mockup.
const FONT_BOLD := preload("res://assets/font/Baloo2-ExtraBold.ttf")
const SKILL_ELEMEN := ["api", "air", "petir"]
const NAMA_SKILL := {"api": "Bola Api", "air": "Gelombang Air", "petir": "Petir Kabut"}
const WARNA_ELEMEN := {
	"tebasan": Color(0.65, 0.90, 1.0),
	"api": Color(1.0, 0.48, 0.16),
	"air": Color(0.25, 0.72, 1.0),
	"petir": Color(0.82, 0.62, 1.0),
}

# Antarmuka lama yang dipakai main.gd (jangan diganti namanya).
var stage := 1
var gelombang := 1
var monster_x := 900.0
var monster_hp := 40.0
var monster_hp_maks := 40.0

var job := "busur"
var label_pemain := "Foza"
var level_pemain := 1
var hemat_daya := false

## Pengali dari trait Sifat Kabut + Berkah Kabut (diatur main.gd).
var pengali_damage := 1.0
var pengali_gold := 1.0
var pengali_jeda_serang := 1.0  # <1 = cooldown skill lebih singkat
var pengali_kecepatan := 1.0    # berkah kecepatan 2x
var kecepatan_game := 1.0       # tombol x1/x2/x3 (terpisah dari berkah)

## Stat pemain dari sistem/ekonomi.gd (diatur main.gd, rumus v11.1).
var atk_pemain := 12.0
var hp_pemain := 1240.0
var hp_pemain_maks := 1240.0
var regen_per_detik := 0.0  # Pemulihan HP dari ekonomi.gd
var krit_persen := 5.0
var krit_dmg_persen := 160.0
var spd_persen := 0.0
var double_persen := 0.0
var triple_persen := 0.0
var normal_persen := 0.0
var boss_persen := 0.0
var mode_farm := false  # FARM: stage tidak naik sesudah boss
var timer_boss_aktif := true
var timer_boss := 30.0

var _waktu := 0.0
var _serang_timer := 0.35
var _hitungan_serangan := 0
var _fase_serang := -1.0 # <0 diam; 0..1 animasi tarik busur/ayun senjata
var _proyektil: Array = []
var _efek_kena: Array = []
var _partikel: Array = []
var _angka: Array = []
var _hp_tampil := 40.0
var _kena_timer := 0.0
var _mati_timer := -1.0
var _mundur := 0.0
var _guncang := 0.0
var _ambient_timer := 0.0
var _debu_timer := 0.0
var _lunge_timer := 1.6
var _serang_monster_timer := 1.2
var _kena_pemain_timer := 0.0
var _lunge := 0.0
var _stage_terlihat := 1
var _gelombang_terlihat := 1
var _sudah_siap := false


func _ready() -> void:
	# Gambar arena tajam HD (latar 2048, monster 512, player 384).
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_stage_terlihat = stage
	_gelombang_terlihat = gelombang
	_hp_tampil = monster_hp
	_mulai_monster(false)
	_sudah_siap = true


func atur_job(nama_job: String) -> void:
	var bersih := nama_job.to_lower()
	if SPRITE_PLAYER.has(bersih):
		job = bersih


func atur_hemat_daya(aktif: bool) -> void:
	hemat_daya = aktif
	if aktif:
		_partikel.clear()
		_guncang = 0.0


## Pemicu manual untuk skill/tombol di masa depan; auto-battle tetap jalan.
func picu_efek(jenis: String, posisi: Vector2) -> void:
	if EFEK.has(jenis):
		_tambah_efek(jenis, posisi, 1.15)
		_sembur(posisi, WARNA_ELEMEN.get(jenis, Color.WHITE), 18, 150.0)


func _process(delta_asli: float) -> void:
	var delta := minf(delta_asli, 0.05) * pengali_kecepatan * kecepatan_game
	_waktu += delta
	_sinkron_dari_luar()
	_hp_tampil = lerpf(_hp_tampil, monster_hp, minf(1.0, delta * 9.0))
	_kena_timer = maxf(0.0, _kena_timer - delta)
	_kena_pemain_timer = maxf(0.0, _kena_pemain_timer - delta)
	if _mati_timer < 0.0 and hp_pemain > 0.0:
		hp_pemain = minf(hp_pemain_maks, hp_pemain + regen_per_detik * delta)
	_guncang = lerpf(_guncang, 0.0, minf(1.0, delta * 10.0))
	_mundur = lerpf(_mundur, 0.0, minf(1.0, delta * 8.0))

	# Timer boss 30 detik jalan saat boss sudah dekat (bug #9).
	if timer_boss_aktif and gelombang >= 10 and _mati_timer < 0.0 \
			and monster_x <= _x_target_monster() + 2.0:
		timer_boss -= delta
		if timer_boss <= 0.0:
			gelombang = 1
			monster_hp_maks = 40.0 * pow(1.15, stage - 1)
			monster_hp = monster_hp_maks
			_hp_tampil = monster_hp
			_stage_terlihat = stage
			_gelombang_terlihat = gelombang
			_mulai_monster(false)
			boss_gagal.emit()
			gelombang_berubah.emit()
	if _mati_timer >= 0.0:
		_mati_timer += delta
		if _mati_timer >= 0.48:
			_selesaikan_kematian()
	elif size.x > 10.0:
		var target_x := _x_target_monster()
		if monster_x > target_x + 2.0:
			# Masuk dengan easing: cepat di kanan, melambat saat dekat.
			var jarak := monster_x - target_x
			var kecepatan := 62.0 + minf(105.0, jarak * 0.42)
			monster_x = maxf(target_x, monster_x - kecepatan * delta)
			_serang_timer = maxf(_serang_timer, 0.18)
		else:
			_serang_timer -= delta
			if _serang_timer <= 0.0 and _fase_serang < 0.0:
				_mulai_serangan()
			# Monster menyerang balik saat sudah dekat.
			_serang_monster_timer -= delta
			if _serang_monster_timer <= 0.0:
				_serang_monster_timer = 1.3 if gelombang >= 10 else 1.6
				_monster_menyerang()

	if _fase_serang >= 0.0:
		_fase_serang += delta / 0.34
		if _fase_serang >= 1.0:
			_fase_serang = -1.0

	# Monster sesekali menerjang kecil ke player (visual, halus).
	_lunge_timer -= delta
	if _lunge_timer <= 0.0:
		_lunge_timer = randf_range(2.0, 3.2)
		_lunge = 1.0
	_lunge = maxf(0.0, _lunge - delta / 0.55)
	# Debu kaki saat player jalan di tempat / monster mendekat.
	_debu_timer -= delta
	if _debu_timer <= 0.0 and not hemat_daya and _mati_timer < 0.0:
		_debu_timer = 0.16
		if monster_x > _x_target_monster() + 2.0:
			_tambah_partikel(Vector2(_x_player() + randf_range(-16, 10), _y_tanah() + 6),
					Vector2(randf_range(-26, -8), randf_range(-16, -4)), 0.55,
					Color(0.92, 0.88, 0.70, 0.55), randf_range(2.5, 4.5), -18.0)
			_tambah_partikel(Vector2(monster_x + randf_range(-8, 18), _y_tanah() + 6),
					Vector2(randf_range(8, 26), randf_range(-16, -4)), 0.55,
					Color(0.92, 0.88, 0.70, 0.5), randf_range(2.5, 4.5), -18.0)
	_perbarui_proyektil(delta)
	_perbarui_efek(delta)
	_perbarui_partikel(delta)
	_perbarui_angka(delta)
	_perbarui_ambient(delta)
	queue_redraw()


func _sinkron_dari_luar() -> void:
	# main.gd bisa mengganti stage/gelombang/HP saat memuat save.
	if _sudah_siap and (stage != _stage_terlihat or gelombang != _gelombang_terlihat):
		_stage_terlihat = stage
		_gelombang_terlihat = gelombang
		_hp_tampil = monster_hp
		_mulai_monster(false)


func _mulai_monster(dari_kematian: bool) -> void:
	timer_boss = 30.0
	_mati_timer = -1.0
	_kena_timer = 0.0
	_mundur = 0.0
	_serang_timer = 0.30 if dari_kematian else 0.45
	_serang_monster_timer = 1.2
	monster_x = maxf(size.x, 680.0) + 58.0
	if not dari_kematian:
		_hp_tampil = monster_hp


func _x_player() -> float:
	# Hero besar ~40% lebar arena (cape sampai ujung pedang thrust),
	# pusat agak kiri persis contoh.
	return size.x * 0.285


func _x_target_monster() -> float:
	# Monster besar ~34% lebar arena, pusat ~73% persis mockup.
	return minf(size.x - 118.0, size.x * 0.72)


func _y_tanah() -> float:
	return size.y * 0.84


func _pos_player() -> Vector2:
	var lunge := 0.0
	if _fase_serang >= 0.0:
		# Tarik ke belakang lalu lepas ke depan, tidak kaku diam.
		lunge = sin(_fase_serang * PI) * 13.0 - sin(minf(_fase_serang * 2.0, 1.0) * PI) * 5.0
	return Vector2(_x_player() + lunge + sin(_waktu * 1.7) * 1.6, _y_tanah() + sin(_waktu * 2.4) * 2.4 + sin(_waktu * 4.9) * 0.8)


func _pos_monster() -> Vector2:
	var jalan := monster_x > _x_target_monster() + 3.0
	# Lompatan jalan: naik-turun melengkung, bukan geser datar kaku.
	var siklus := _waktu * (6.4 if jalan else 2.6)
	var bob := -absf(sin(siklus)) * (13.0 if jalan else 4.0)
	var goyang := sin(siklus * 0.5) * (3.0 if jalan else 1.5)
	# Terjangan berkala: maju cepat lalu balik, easing sine.
	var terjangan := sin(clampf(_lunge, 0.0, 1.0) * PI) * 26.0 if not jalan else 0.0
	return Vector2(monster_x + _mundur + goyang - terjangan,
			_y_tanah() - 90.0 + bob)


## Monster sudah cukup dekat untuk diserang (aturan Sai).
func monster_dekat() -> bool:
	return size.x > 10.0 and _mati_timer < 0.0 \
			and monster_x <= _x_target_monster() + 2.0


## Monster menyerang pemain: ATK monster skala stage (desain idle:
## 4 x 1,12^(stage-1), boss x2,5), terjangan + angka merah di hero.
## HP habis = balik Wave 1 stage sama, HP pulih penuh (idle, tidak
## menghukum progres stage/gold yang sudah didapat).
func _monster_menyerang() -> void:
	if _mati_timer >= 0.0 or hp_pemain <= 0.0:
		return
	var dmg := 4.0 * pow(1.12, stage - 1) * randf_range(0.9, 1.1)
	if gelombang >= 10:
		dmg *= 2.5
	hp_pemain = maxf(0.0, hp_pemain - dmg)
	_kena_pemain_timer = 0.25
	_lunge = 1.0
	if not hemat_daya:
		_guncang = maxf(_guncang, 2.0)
	var pos := _pos_player() + Vector2(10, -70)
	_tambah_efek("tebasan", pos, 0.8)
	_sembur(pos, Color(1.0, 0.30, 0.30), 10, 130.0)
	_tambah_angka(_pos_player() + Vector2(-30, -150),
			"-" + str(int(round(dmg))), Color(1.0, 0.25, 0.25), 34)
	if hp_pemain <= 0.0:
		gelombang = 1
		hp_pemain = hp_pemain_maks
		monster_hp_maks = 40.0 * pow(1.15, stage - 1)
		monster_hp = monster_hp_maks
		_hp_tampil = monster_hp
		_stage_terlihat = stage
		_gelombang_terlihat = gelombang
		_mulai_monster(false)
		pemain_kalah.emit()
		gelombang_berubah.emit()


## Skill dari bar skill ala LOS: diketuk pemain / AUTO di main.gd.
## Benar-benar menyerang (proyektil elemen, damage 2,2x ATK).
func serang_skill_manual(jenis: String, nama_skill: String) -> bool:
	if _mati_timer >= 0.0 or size.x <= 10.0:
		return false
	if not EFEK.has(jenis):
		jenis = "tebasan"
	_fase_serang = 0.0
	var kritikal := randf() * 100.0 < krit_persen
	var dmg := atk_pemain * 2.2 * randf_range(0.92, 1.08) * pengali_damage
	dmg *= 1.0 + (boss_persen if gelombang >= 10 else normal_persen) / 100.0
	if kritikal:
		dmg *= krit_dmg_persen / 100.0
	_proyektil.append({
		"dari": _pos_player() + Vector2(34, -58),
		"ke": _pos_monster() + Vector2(-8, -8), "umur": 0.0,
		"durasi": 0.30, "jenis": jenis, "dmg": dmg,
		"kritikal": kritikal, "skill": true, "jejak_timer": 0.0,
	})
	_tambah_angka(_pos_player() + Vector2(8, -132), nama_skill,
			WARNA_ELEMEN[jenis], 21)
	return true


func _mulai_serangan() -> void:
	_hitungan_serangan += 1
	_fase_serang = 0.0
	_serang_timer = 0.82 * pengali_jeda_serang / (1.0 + spd_persen / 100.0)
	var skill := _hitungan_serangan % 4 == 0
	var jenis: String = SKILL_ELEMEN[(_hitungan_serangan / 4 - 1) % SKILL_ELEMEN.size()] if skill else "tebasan"
	var jumlah := 1
	if randf() * 100.0 < triple_persen:
		jumlah = 3
	elif randf() * 100.0 < double_persen:
		jumlah = 2
	for tembakan in jumlah:
		var kritikal := randf() * 100.0 < krit_persen
		var dmg := atk_pemain * randf_range(0.92, 1.08) * pengali_damage
		dmg *= 1.0 + (boss_persen if gelombang >= 10 else normal_persen) / 100.0
		if skill:
			dmg *= 1.65
		if kritikal:
			dmg *= krit_dmg_persen / 100.0
		var dari := _pos_player() + Vector2(34, -58)
		var ke := _pos_monster() + Vector2(-8, -8)
		_proyektil.append({
			"dari": dari, "ke": ke, "umur": -0.09 * tembakan,
			"durasi": 0.30 if skill else 0.24,
			"jenis": jenis, "dmg": dmg, "kritikal": kritikal, "skill": skill,
			"jejak_timer": 0.0,
		})
	if skill:
		_tambah_angka(_pos_player() + Vector2(8, -132), str(NAMA_SKILL[jenis]),
				WARNA_ELEMEN[jenis], 21)


func _perbarui_proyektil(delta: float) -> void:
	var sisa: Array = []
	for p in _proyektil:
		p.umur += delta
		p.jejak_timer -= delta
		var t := clampf(p.umur / p.durasi, 0.0, 1.0)
		var pos := _pos_proyektil(p, t)
		if p.umur < 0.0:
			sisa.append(p)
			continue
		if p.jejak_timer <= 0.0 and not hemat_daya:
			p.jejak_timer = 0.018
			_tambah_partikel(pos, Vector2(randf_range(-18, 4), randf_range(-12, 18)),
					0.28, WARNA_ELEMEN[p.jenis], 3.2 if p.skill else 2.2, 0.0)
		if t >= 1.0:
			_kena_monster(p)
		else:
			sisa.append(p)
	_proyektil = sisa


func _pos_proyektil(p: Dictionary, t: float) -> Vector2:
	# Target mengikuti monster yang masih bergeser/terpukul.
	var ke := _pos_monster() + Vector2(-8, -8)
	var te := t * t * (3.0 - 2.0 * t) # smoothstep: lepas pelan, kena cepat
	var pos := (p.dari as Vector2).lerp(ke, te)
	pos.y -= sin(te * PI) * (34.0 if p.skill else 18.0)
	return pos


func _kena_monster(p: Dictionary) -> void:
	if _mati_timer >= 0.0:
		return
	var dmg := float(p.dmg)
	monster_hp = maxf(0.0, monster_hp - dmg)
	_kena_timer = 0.22
	_mundur = 15.0 if p.kritikal else 8.0
	if not hemat_daya:
		_guncang = 4.5 if p.skill else (3.0 if p.kritikal else 1.2)
	var pos := _pos_monster() + Vector2(-6, -14)
	_tambah_efek(p.jenis, pos, 1.28 if p.skill else 0.92)
	_sembur(pos, WARNA_ELEMEN[p.jenis], 24 if p.skill else 13,
			190.0 if p.skill else 135.0)
	# Semburan bintang kuning/putih pas kena persis contoh.
	for i in (10 if p.skill else 7):
		var sudut := randf_range(-PI, PI)
		var laju := randf_range(60.0, 170.0)
		_tambah_partikel(pos, Vector2(cos(sudut), sin(sudut)) * laju,
				randf_range(0.35, 0.65),
				Color(1.0, 0.85, 0.10) if i % 3 != 0 else Color.WHITE,
				randf_range(7.0, 12.0), 200.0, true)
	_tambah_cincin(pos, WARNA_ELEMEN[p.jenis])
	var teks := "-" + str(int(round(dmg)))
	if p.kritikal:
		teks = "KRIT " + teks
	_tambah_angka(_pos_monster() + Vector2(-118 + randf_range(-6, 6), -40), teks,
			Color(1.0, 0.78, 0.18) if p.kritikal else Color.WHITE,
			38 if p.kritikal else 34)
	if monster_hp <= 0.0:
		_mati_timer = 0.0
		_sembur(_pos_monster(), Color(1.0, 0.86, 0.30), 34, 230.0)
		_tambah_efek("tebasan", _pos_monster(), 1.45)


func _selesaikan_kematian() -> void:
	var dasar := 10.0 * pow(1.14, stage - 1)
	if gelombang >= 10:
		dasar *= 18.0
	var dapat := int(round(dasar * randf_range(0.85, 1.25) * pengali_gold))
	_tambah_angka(_pos_monster() + Vector2(-22, -96),
			"+" + MistvaleEkonomi.fmt(float(dapat)) + " Gold",
			Color(1.0, 0.84, 0.24), 27)
	hadiah.emit(dapat)
	gelombang += 1
	if gelombang > 10:
		gelombang = 1
		if not mode_farm:
			stage += 1
	_stage_terlihat = stage
	_gelombang_terlihat = gelombang
	monster_hp_maks = 40.0 * pow(1.15, stage - 1) * (12.0 if gelombang >= 10 else 1.0)
	monster_hp = monster_hp_maks
	_hp_tampil = monster_hp
	_mulai_monster(true)
	gelombang_berubah.emit()


func _tambah_efek(jenis: String, pos: Vector2, skala: float) -> void:
	_efek_kena.append({
		"jenis": jenis, "pos": pos, "umur": 0.0, "maks": 0.38,
		"skala": skala, "putar": randf_range(-0.22, 0.22),
	})
	if _efek_kena.size() > 8:
		_efek_kena.pop_front()


func _perbarui_efek(delta: float) -> void:
	for e in _efek_kena:
		e.umur += delta
	_efek_kena = _efek_kena.filter(func(e): return e.umur < e.maks)


func _sembur(pos: Vector2, warna: Color, jumlah: int, kecepatan: float) -> void:
	if hemat_daya:
		jumlah = mini(jumlah, 6)
	for i in jumlah:
		var sudut := randf_range(-PI, PI)
		var laju := randf_range(kecepatan * 0.25, kecepatan)
		_tambah_partikel(pos, Vector2(cos(sudut), sin(sudut)) * laju,
				randf_range(0.32, 0.68), warna, randf_range(2.0, 4.6), 260.0)


func _tambah_cincin(pos: Vector2, warna: Color) -> void:
	_partikel.append({
		"pos": pos, "vel": Vector2.ZERO, "umur": 0.0, "maks": 0.34,
		"warna": warna, "ukuran": 8.0, "gravitasi": 0.0, "cincin": true,
	})


func _tambah_partikel(pos: Vector2, vel: Vector2, maks: float, warna: Color,
		ukuran: float, gravitasi: float, bintang: bool = false) -> void:
	if _partikel.size() >= (42 if hemat_daya else 150):
		_partikel.pop_front()
	_partikel.append({
		"pos": pos, "vel": vel, "umur": 0.0, "maks": maks,
		"warna": warna, "ukuran": ukuran, "gravitasi": gravitasi,
		"cincin": false, "bintang": bintang,
		"putar": randf_range(0.0, TAU),
	})


func _perbarui_partikel(delta: float) -> void:
	for p in _partikel:
		p.umur += delta
		p.vel.y += p.gravitasi * delta
		p.vel *= pow(0.12, delta) # redaman halus, bukan berhenti mendadak
		p.pos += p.vel * delta
	_partikel = _partikel.filter(func(p): return p.umur < p.maks)


func _tambah_angka(pos: Vector2, teks: String, warna: Color, ukuran: int) -> void:
	_angka.append({"pos": pos, "teks": teks, "warna": warna,
			"ukuran": ukuran, "umur": 0.0, "maks": 0.95})
	if _angka.size() > 10:
		_angka.pop_front()


func _perbarui_angka(delta: float) -> void:
	for a in _angka:
		a.umur += delta
		a.pos.y -= (54.0 - a.umur * 28.0) * delta
		a.pos.x += sin(a.umur * 7.0) * 9.0 * delta
	_angka = _angka.filter(func(a): return a.umur < a.maks)


func _perbarui_ambient(delta: float) -> void:
	if hemat_daya or size.x < 10.0:
		return
	_ambient_timer -= delta
	if _ambient_timer > 0.0:
		return
	_ambient_timer = 0.42
	var dari_kiri := randf() < 0.5
	var pos := Vector2(-8 if dari_kiri else size.x + 8, randf_range(28, size.y * 0.62))
	var vel := Vector2(randf_range(18, 38) * (1 if dari_kiri else -1), randf_range(-5, 9))
	_tambah_partikel(pos, vel, randf_range(2.4, 4.0),
			Color(1, 1, 0.78, 0.75), randf_range(1.6, 3.0), -4.0)


func _draw() -> void:
	if size.x < 10.0 or size.y < 10.0:
		return
	var geser := Vector2.ZERO
	if _guncang > 0.05:
		geser = Vector2(randf_range(-_guncang, _guncang),
				randf_range(-_guncang, _guncang) * 0.55)
	draw_set_transform(geser, 0.0, Vector2.ONE)
	_gambar_latar()
	_gambar_tanah()
	_gambar_teman()
	_gambar_player()
	_gambar_monster()
	_gambar_proyektil()
	_gambar_efek()
	_gambar_partikel()
	_gambar_angka()
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)



## Latar kartun neo brutalism persis contoh, tapi digambar kaya:
## gradasi langit, matahari bersinar + glow, awan putih shading lembut
## outline rapi, bukit berlapis shading + speckle, rumput lime bertekstur,
## pohon berkanopi detail, pagar kayu, bunga. Warna bergeser per stage.
func _gambar_latar() -> void:
	var tema := (stage - 1) % 4
	var langit_atas: Color = [Color(0.0, 0.52, 1.0), Color(0.10, 0.65, 1.0),
			Color(0.30, 0.45, 1.0), Color(0.0, 0.40, 0.88)][tema]
	var langit_bawah: Color = [Color(0.10, 0.68, 1.0), Color(0.30, 0.80, 1.0),
			Color(0.50, 0.62, 1.0), Color(0.10, 0.55, 0.92)][tema]
	var bukit: Color = [Color(0.12, 0.78, 0.24), Color(0.10, 0.70, 0.35),
			Color(0.28, 0.75, 0.20), Color(0.05, 0.60, 0.30)][tema]
	var rumput_atas: Color = [Color(0.44, 0.96, 0.05), Color(0.52, 0.92, 0.12),
			Color(0.32, 0.90, 0.16), Color(0.26, 0.85, 0.12)][tema]
	var rumput_bawah: Color = [Color(0.32, 0.90, 0.03), Color(0.40, 0.86, 0.08),
			Color(0.22, 0.82, 0.12), Color(0.18, 0.78, 0.08)][tema]
	var hitam := Color(0.05, 0.05, 0.05)
	var rumput_y := size.y * 0.75
	# Langit gradasi halus (pita tipis, tetap flat kartun).
	for i in 28:
		var t0 := float(i) / 28.0
		draw_rect(Rect2(-10, -10 + (rumput_y + 20.0) * t0, size.x + 20,
				(rumput_y + 20.0) / 28.0 + 1.5),
				langit_atas.lerp(langit_bawah, t0))
	# Matahari kuning outline hitam + glow + sinar pendek persis contoh.
	var matahari := Vector2(size.x * 0.135, size.y * 0.20)
	for i in 8:
		var a := i * TAU / 8.0 + 0.22
		var panjang := 66.0 if i % 2 == 0 else 60.0
		draw_line(matahari + Vector2(cos(a), sin(a)) * 53.0,
				matahari + Vector2(cos(a), sin(a)) * panjang, hitam, 3.2, true)
	draw_circle(matahari, 44, Color(1.0, 0.94, 0.0))
	draw_circle(matahari + Vector2(-12, -13), 11, Color(1.0, 1.0, 0.55, 0.55))
	draw_arc(matahari, 44, 0, TAU, 48, hitam, 3.2, true)
	# Tepat 2 awan persis contoh: kecil tengah, besar kanan-atas.
	var bob := sin(_waktu * 0.7) * 3.0
	_gambar_awan(Vector2(size.x * 0.34, size.y * 0.26 + bob), 0.62)
	_gambar_awan(Vector2(size.x * 0.70, size.y * 0.205 - bob), 0.78)
	# Bukit hijau membulat berlapis: kiri paling tinggi persis contoh.
	_bukit(Vector2(size.x * 0.03, rumput_y + 36), 218.0, 196.0, bukit, 1)
	_bukit(Vector2(size.x * 0.47, rumput_y + 44), 252.0, 166.0,
			bukit.lightened(0.08), 2)
	_bukit(Vector2(size.x * 0.90, rumput_y + 38), 198.0, 156.0, bukit, 3)
	# Rumput lime depan: gradasi + tepi atas bergelombang outline hitam.
	for i in 16:
		var t0 := float(i) / 16.0
		draw_rect(Rect2(-10, rumput_y + (size.y - rumput_y + 10.0) * t0,
				size.x + 20, (size.y - rumput_y + 10.0) / 16.0 + 1.5),
				rumput_atas.lerp(rumput_bawah, t0))
	# Petak terang/gelap lembut biar rumput tidak polos.
	_elips(Vector2(size.x * 0.30, size.y * 0.90), 190.0, 34.0,
			Color(1, 1, 0.55, 0.13))
	_elips(Vector2(size.x * 0.78, size.y * 0.95), 170.0, 30.0,
			Color(0.05, 0.45, 0.05, 0.14))
	_elips(Vector2(size.x * 0.58, size.y * 0.82), 130.0, 22.0,
			Color(0.05, 0.45, 0.05, 0.10))
	var titik := PackedVector2Array()
	for i in 25:
		var x := -10.0 + (size.x + 20.0) * i / 24.0
		titik.append(Vector2(x, rumput_y + sin(i * 1.15) * 3.0))
	draw_polyline(titik, hitam, 4.0, true)
	_tekstur_rumput(rumput_y)
	_gambar_pagar(rumput_y)
	_gambar_pohon(rumput_y)
	_gambar_bunga_besar()
	# Bunga kecil tersebar + kilau bintang di rumput persis contoh.
	for j in 6:
		var frac: Vector2 = [Vector2(0.20, 0.93), Vector2(0.44, 0.96),
				Vector2(0.63, 0.91), Vector2(0.84, 0.96),
				Vector2(0.34, 0.86), Vector2(0.93, 0.88)][j]
		_bunga_kecil(Vector2(size.x * frac.x, size.y * frac.y),
				[Color.WHITE, Color(1.0, 0.55, 0.80),
				Color(1.0, 0.90, 0.25)][j % 3])
	for frac in [Vector2(0.30, 0.80), Vector2(0.56, 0.89),
			Vector2(0.68, 0.79), Vector2(0.16, 0.90), Vector2(0.88, 0.91)]:
		_bintang(Vector2(size.x * frac.x, size.y * frac.y), 9.0,
				Color(1, 1, 1, 0.9))


## Angka acak tetap 0..1 dari indeks (tekstur tidak berkedip antar-frame).
func _acak(i: int, garam: float) -> float:
	return fposmod(sin(float(i) * 12.9898 + garam * 78.233) * 43758.5453, 1.0)


func _elips(pusat: Vector2, rx: float, ry: float, warna: Color) -> void:
	draw_set_transform(pusat, 0.0, Vector2(1.0, ry / rx))
	draw_circle(Vector2.ZERO, rx, warna)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## Bukit: siluet hitam sedikit lebih besar di belakang = outline rapi
## mengikuti bentuk, lalu shading bawah + highlight atas + speckle.
func _bukit(pusat: Vector2, rx: float, ry: float, warna: Color,
		benih: int) -> void:
	_elips(pusat, rx + 4.5, ry + 4.5, Color(0.05, 0.05, 0.05))
	_elips(pusat, rx, ry, warna)
	_elips(pusat + Vector2(0, ry * 0.24), rx * 0.86, ry * 0.68,
			Color(warna.darkened(0.28), 0.38))
	_elips(pusat + Vector2(-rx * 0.20, -ry * 0.40), rx * 0.52, ry * 0.36,
			Color(1, 1, 0.75, 0.16))
	for i in 16:
		var px := pusat.x + (_acak(i, benih) - 0.5) * rx * 1.55
		var py := pusat.y - ry * (0.15 + _acak(i, benih + 10) * 0.62)
		var gelap := i % 3 != 0
		draw_circle(Vector2(px, py), 2.2 + _acak(i, benih + 20) * 2.4,
				Color(warna.darkened(0.35), 0.40) if gelap
				else Color(1, 1, 0.8, 0.35))
	# Semak kecil di lereng bukit.
	for sisi in [-0.62, 0.55]:
		var semak := pusat + Vector2(rx * sisi, ry * 0.40)
		for gumpal in [[Vector2(-10, 3), 10.0], [Vector2(0, -4), 13.0],
				[Vector2(11, 3), 9.0]]:
			draw_circle(semak + gumpal[0], gumpal[1] + 2.5,
					Color(0.05, 0.05, 0.05))
		for gumpal in [[Vector2(-10, 3), 10.0], [Vector2(0, -4), 13.0],
				[Vector2(11, 3), 9.0]]:
			draw_circle(semak + gumpal[0], gumpal[1], warna.darkened(0.18))
		draw_circle(semak + Vector2(-4, -8), 5.0,
				Color(1, 1, 0.8, 0.30))


## Tekstur rumput: garis/dash gelap, titik terang, rumpun rumput "m".
func _tekstur_rumput(rumput_y: float) -> void:
	var tinggi := size.y - rumput_y
	for i in 95:
		var x := _acak(i, 31) * size.x
		var y := rumput_y + 12.0 + _acak(i, 32) * (tinggi - 20.0)
		var panjang := 6.0 + _acak(i, 33) * 8.0
		draw_line(Vector2(x, y), Vector2(x + panjang, y - 1.5),
				Color(0.10, 0.55, 0.08, 0.32), 2.6, true)
	for i in 46:
		var x := _acak(i, 41) * size.x
		var y := rumput_y + 10.0 + _acak(i, 42) * (tinggi - 16.0)
		draw_circle(Vector2(x, y), 1.8 + _acak(i, 43) * 1.8,
				Color(0.85, 1.0, 0.45, 0.55))
	for i in 24:
		var x := 14.0 + _acak(i, 51) * (size.x - 28.0)
		var y := rumput_y + 20.0 + _acak(i, 52) * (tinggi - 26.0)
		var goyang := sin(_waktu * 2.0 + float(i) * 1.31) * 1.6
		for helai in [-6.0, 0.0, 6.0]:
			draw_line(Vector2(x + helai, y),
					Vector2(x + helai * 1.5 + goyang, y - 10.0 - absf(helai)),
					Color(0.08, 0.50, 0.10, 0.55), 2.6, true)


## Pagar kayu kanan di belakang monster: rel + tiang runcing bergurat.
func _gambar_pagar(rumput_y: float) -> void:
	var hitam := Color(0.05, 0.05, 0.05)
	var atas := rumput_y - 30.0
	# Rel mendatar dulu, tiang di depannya.
	for rel_y in [atas + 20.0, atas + 44.0]:
		var rel := Rect2(size.x - 176, rel_y, 184, 10)
		draw_rect(rel, Color(0.72, 0.45, 0.20))
		draw_rect(Rect2(rel.position, Vector2(rel.size.x, 4)),
				Color(0.85, 0.58, 0.30))
		draw_line(rel.position + Vector2(6, 8),
				rel.position + Vector2(rel.size.x - 8, 7),
				Color(0.45, 0.26, 0.10, 0.6), 2.0, true)
		draw_rect(rel, hitam, false, 3.0)
	for i in 4:
		var fx := size.x - 166.0 + i * 42.0
		var tiang := PackedVector2Array([
			Vector2(fx, atas + 10), Vector2(fx + 6.5, atas),
			Vector2(fx + 13, atas + 10), Vector2(fx + 13, atas + 66),
			Vector2(fx, atas + 66)])
		draw_colored_polygon(tiang, Color(0.66, 0.40, 0.18))
		draw_rect(Rect2(fx + 9, atas + 12, 4, 54), Color(0.50, 0.29, 0.12))
		draw_rect(Rect2(fx + 2, atas + 12, 3, 54), Color(0.82, 0.55, 0.28))
		draw_line(Vector2(fx + 6.5, atas + 16), Vector2(fx + 6, atas + 60),
				Color(0.45, 0.26, 0.10, 0.55), 2.0, true)
		draw_polyline(PackedVector2Array([tiang[0], tiang[1], tiang[2],
				tiang[3], tiang[4], tiang[0]]), hitam, 3.5, true)
		draw_circle(Vector2(fx + 6.5, atas + 26), 2.0, hitam)
		draw_circle(Vector2(fx + 6.5, atas + 50), 2.0, hitam)


## Pohon besar kanan: batang meruncing bergurat + kanopi berlapis shading.
func _gambar_pohon(rumput_y: float) -> void:
	var hitam := Color(0.05, 0.05, 0.05)
	var pangkal := Vector2(size.x - 56, rumput_y + 26)
	# Cabang kiri-atas (outline hitam di bawah garis cokelat).
	draw_line(pangkal + Vector2(-2, -82), pangkal + Vector2(-34, -116),
			hitam, 14.0, true)
	draw_line(pangkal + Vector2(-2, -82), pangkal + Vector2(-34, -116),
			Color(0.58, 0.35, 0.15), 8.5, true)
	draw_line(pangkal + Vector2(2, -92), pangkal + Vector2(26, -120),
			hitam, 13.0, true)
	draw_line(pangkal + Vector2(2, -92), pangkal + Vector2(26, -120),
			Color(0.58, 0.35, 0.15), 7.5, true)
	# Batang meruncing + akar + guratan kulit.
	var batang := PackedVector2Array([
		pangkal + Vector2(-8, -112), pangkal + Vector2(8, -112),
		pangkal + Vector2(12, 0), pangkal + Vector2(18, 5),
		pangkal + Vector2(-18, 5), pangkal + Vector2(-12, 0)])
	draw_colored_polygon(batang, Color(0.62, 0.38, 0.16))
	draw_colored_polygon(PackedVector2Array([
		pangkal + Vector2(3, -112), pangkal + Vector2(8, -112),
		pangkal + Vector2(12, 0), pangkal + Vector2(18, 5),
		pangkal + Vector2(4, 5)]), Color(0.48, 0.27, 0.11))
	draw_line(pangkal + Vector2(-6, -92), pangkal + Vector2(-8, -14),
			Color(0.42, 0.23, 0.09, 0.7), 2.6, true)
	draw_line(pangkal + Vector2(2, -70), pangkal + Vector2(0, -26),
			Color(0.42, 0.23, 0.09, 0.55), 2.2, true)
	draw_polyline(PackedVector2Array([batang[0], batang[1], batang[2],
			batang[3], batang[4], batang[5], batang[0]]), hitam, 4.0, true)
	# Kanopi: siluet hitam membesar = outline, shading bawah, highlight atas.
	var gumpalan := [[Vector2(2, -138), 40.0], [Vector2(-34, -108), 29.0],
			[Vector2(34, -105), 31.0], [Vector2(-16, -124), 31.0],
			[Vector2(20, -127), 33.0]]
	for gumpal in gumpalan:
		draw_circle(pangkal + gumpal[0], gumpal[1] + 3.5, hitam)
	for gumpal in gumpalan:
		draw_circle(pangkal + gumpal[0] + Vector2(0, 9), gumpal[1],
				Color(0.14, 0.66, 0.10))
	for gumpal in gumpalan:
		draw_circle(pangkal + gumpal[0] + Vector2(0, -3), gumpal[1],
				Color(0.30, 0.84, 0.14))
	for gumpal in gumpalan:
		draw_circle(pangkal + gumpal[0] + Vector2(-gumpal[1] * 0.28,
				-gumpal[1] * 0.42), gumpal[1] * 0.42,
				Color(0.55, 0.95, 0.30, 0.55))
	for i in 22:
		var px := pangkal.x + (_acak(i, 61) - 0.5) * 150.0
		var py := pangkal.y - 104.0 - _acak(i, 62) * 92.0
		draw_circle(Vector2(px, py), 2.4 + _acak(i, 63) * 2.6,
				Color(0.10, 0.55, 0.08, 0.45) if i % 3 != 0
				else Color(0.80, 1.0, 0.50, 0.6))


## Bunga putih KECIL kiri persis contoh: kelopak shading + daun detail.
func _gambar_bunga_besar() -> void:
	var hitam := Color(0.05, 0.05, 0.05)
	var bunga := Vector2(46, _y_tanah() - 56)
	draw_line(bunga + Vector2(0, 34), bunga + Vector2(-1, 7), hitam, 5.5, true)
	draw_line(bunga + Vector2(0, 34), bunga + Vector2(-1, 7),
			Color(0.08, 0.55, 0.14), 3.0, true)
	for daun in [[Vector2(-10, 27), -0.7], [Vector2(10, 30), 0.7]]:
		var c: Vector2 = bunga + daun[0]
		draw_set_transform(c, daun[1], Vector2(1.0, 0.45))
		draw_circle(Vector2.ZERO, 9.0, hitam)
		draw_circle(Vector2(0, -1.5), 7.5, Color(0.12, 0.68, 0.16))
		draw_circle(Vector2(-2.5, -3.5), 4.0, Color(0.35, 0.88, 0.30, 0.7))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	for i in 6:
		var a := -PI * 0.5 + i * TAU / 6.0
		var petal := bunga + Vector2(cos(a), sin(a)) * 9.0
		draw_circle(petal, 10.0, hitam)
	for i in 6:
		var a := -PI * 0.5 + i * TAU / 6.0
		var petal := bunga + Vector2(cos(a), sin(a)) * 9.0
		draw_circle(petal + Vector2(0, 2), 8.5, Color(0.85, 0.90, 0.98))
		draw_circle(petal + Vector2(0, -1.5), 8.5, Color.WHITE)
	draw_circle(bunga, 7.0, hitam)
	draw_circle(bunga, 5.5, Color(1.0, 0.85, 0.0))
	draw_circle(bunga + Vector2(-2, -2), 2.0, Color(1.0, 0.97, 0.55))


func _bunga_kecil(pusat: Vector2, warna: Color) -> void:
	for i in 5:
		var a := -PI * 0.5 + i * TAU / 5.0
		draw_circle(pusat + Vector2(cos(a), sin(a)) * 6.0, 5.0,
				Color(0.05, 0.05, 0.05, 0.85))
	for i in 5:
		var a := -PI * 0.5 + i * TAU / 5.0
		draw_circle(pusat + Vector2(cos(a), sin(a)) * 6.0, 4.0, warna)
	draw_circle(pusat, 3.2, Color(1.0, 0.85, 0.0))


func _bintang(pusat: Vector2, r: float, warna: Color,
		putar: float = 0.0) -> void:
	var titik := PackedVector2Array()
	for i in 8:
		var a := -PI * 0.5 + putar + i * PI * 0.25
		var rad := r if i % 2 == 0 else r * 0.34
		titik.append(pusat + Vector2(cos(a), sin(a)) * rad)
	draw_colored_polygon(titik, warna)


## Ledakan bintang kuning bergerigi ala contoh (di belakang damage/kena).
func _burst(pusat: Vector2, rx: float, ry: float, alfa: float,
		putar: float = 0.0) -> void:
	var titik := PackedVector2Array()
	for i in 24:
		var a := putar + i * TAU / 24.0
		var f := 1.0 if i % 2 == 0 else 0.60
		titik.append(pusat + Vector2(cos(a) * rx * f, sin(a) * ry * f))
	draw_colored_polygon(titik, Color(1.0, 0.82, 0.04, alfa))
	var garis := titik.duplicate()
	garis.append(titik[0])
	draw_polyline(garis, Color(0.05, 0.05, 0.05, alfa), 3.0, true)
	var dalam := PackedVector2Array()
	for i in 24:
		var a := putar + 0.13 + i * TAU / 24.0
		var f := 0.62 if i % 2 == 0 else 0.38
		dalam.append(pusat + Vector2(cos(a) * rx * f, sin(a) * ry * f))
	draw_colored_polygon(dalam, Color(1.0, 0.95, 0.45, alfa * 0.9))


## Awan: siluet hitam membesar di belakang = outline rapi mengikuti
## gabungan gumpalan, shading biru-abu lembut di bawah, putih di atas.
func _gambar_awan(pusat: Vector2, skala: float) -> void:
	var gumpalan := [[Vector2(-50, 10), 25.0], [Vector2(-13, -9), 36.0],
			[Vector2(36, 4), 29.0]]
	var dasar := Rect2(pusat + Vector2(-76, 2) * skala,
			Vector2(152, 24) * skala)
	# Outline: bentuk sama, sedikit lebih besar, warna hitam.
	for gumpal in gumpalan:
		draw_circle(pusat + gumpal[0] * skala, gumpal[1] * skala + 3.0,
				Color(0.05, 0.05, 0.05))
	_kotak_bulat(dasar.grow(3.0), 12.0 * skala, Color(0.05, 0.05, 0.05))
	# Shading bawah lembut.
	for gumpal in gumpalan:
		draw_circle(pusat + (gumpal[0] + Vector2(0, 8)) * skala,
				gumpal[1] * skala, Color(0.80, 0.89, 0.98))
	_kotak_bulat(Rect2(dasar.position + Vector2(0, 8) * skala, dasar.size),
			13.0 * skala, Color(0.80, 0.89, 0.98))
	# Putih utama di atasnya.
	for gumpal in gumpalan:
		draw_circle(pusat + (gumpal[0] + Vector2(0, -3)) * skala,
				gumpal[1] * skala, Color.WHITE)
	_kotak_bulat(Rect2(dasar.position + Vector2(0, -3) * skala,
			Vector2(dasar.size.x, dasar.size.y - 6.0 * skala)),
			13.0 * skala, Color.WHITE)
	# Highlight kecil di gumpalan tengah.
	draw_circle(pusat + Vector2(-24, -27) * skala, 10.0 * skala,
			Color(1, 1, 1, 0.9))


## Kotak sudut membulat (isi penuh) buat bar HP model contoh.
func _kotak_bulat(rect: Rect2, r: float, warna: Color) -> void:
	var rr := minf(r, minf(rect.size.x, rect.size.y) * 0.5)
	draw_rect(Rect2(rect.position + Vector2(rr, 0),
			Vector2(rect.size.x - rr * 2.0, rect.size.y)), warna)
	draw_rect(Rect2(rect.position + Vector2(0, rr),
			Vector2(rect.size.x, rect.size.y - rr * 2.0)), warna)
	for sudut in [Vector2(rr, rr), Vector2(rect.size.x - rr, rr),
			Vector2(rr, rect.size.y - rr),
			Vector2(rect.size.x - rr, rect.size.y - rr)]:
		draw_circle(rect.position + sudut, rr, warna)


## Bar HP persis contoh:
## - dua-duanya: border hitam luar + ring putih + isi di dalam.
## - hero: isi HITAM (bukan hijau), tag pink trapesium gede di kiri,
##   pedang chunky miring nongol dari ujung kiri, angka putih.
##   HP yang hilang jadi abu gelap kemerahan di kanan biar rasio
##   tetap kebaca; HP penuh = hitam semua persis contoh.
## - monster: sisa bar PUTIH, isi hijau separuh bar (rasio x 58%),
##   angka hitam kanan.
func _gambar_bar_hp(rect: Rect2, rasio: float, teks: String,
		aksen: Color, monster: bool = false) -> void:
	var hitam := Color(0.05, 0.05, 0.05)
	# Sheet bar 1 line: bayangan solid tipis + satu garis hitam
	# 3px saja (ring putih dobel lama dihilangkan), isi flat.
	_kotak_bulat(Rect2(rect.position + Vector2(3, 3), rect.size), 9.0, hitam)
	_kotak_bulat(rect, 9.0, hitam)
	var dalam := rect.grow(-3.0)
	var r := clampf(rasio, 0.0, 1.0)
	if monster:
		_kotak_bulat(dalam, 5.0, Color.WHITE)
		# Isi hijau flat solid selebar rasio HP persis sheet bar.
		var lebar_isi := dalam.size.x * r
		if lebar_isi > 6.0:
			var warna_isi := Color(0.42, 0.90, 0.05) if r >= 0.30 \
					else Color(1.0, 0.18, 0.576)
			var isi := PackedVector2Array([
				dalam.position + Vector2(1, 1),
				dalam.position + Vector2(lebar_isi - 8, 1),
				dalam.position + Vector2(lebar_isi, dalam.size.y - 1),
				dalam.position + Vector2(1, dalam.size.y - 1)])
			draw_colored_polygon(isi, warna_isi)
	else:
		# Track putih; sisa HP pink flat solid dari kiri (sheet bar).
		_kotak_bulat(dalam, 6.0, Color.WHITE)
		if r > 0.01:
			_kotak_bulat(Rect2(dalam.position,
					Vector2(dalam.size.x * r, dalam.size.y)), 6.0,
					Color(1.0, 0.18, 0.576))
		# Tag pink trapesium gede di kiri persis contoh.
		var tag := PackedVector2Array([
			dalam.position + Vector2(0, 0),
			dalam.position + Vector2(36, 0),
			dalam.position + Vector2(24, dalam.size.y),
			dalam.position + Vector2(0, dalam.size.y)])
		draw_colored_polygon(tag, aksen)
		draw_polyline(PackedVector2Array([tag[1], tag[2]]), hitam, 3.0, true)
		# Pedang chunky miring: bilah putih gede ke kanan-atas,
		# guard emas, gagang cokelat ke kiri-bawah, nongol dari tag.
		var ujung := rect.position + Vector2(21, -17)
		var pangkal := rect.position + Vector2(3, 8)
		var arah := (pangkal - ujung).normalized()
		var tegak := Vector2(-arah.y, arah.x)
		var bilah := PackedVector2Array([
			ujung, pangkal + tegak * 8.5, pangkal - tegak * 8.5])
		draw_colored_polygon(bilah, Color(0.94, 0.97, 1.0))
		draw_polyline(PackedVector2Array([bilah[0], bilah[1], bilah[2],
				bilah[0]]), hitam, 3.5, true)
		draw_line(ujung - arah * 4.0, pangkal,
				Color(0.62, 0.72, 0.85), 3.0, true)
		draw_line(pangkal - tegak * 13.0, pangkal + tegak * 13.0,
				hitam, 10.0, true)
		draw_line(pangkal - tegak * 13.0, pangkal + tegak * 13.0,
				Color(1.0, 0.80, 0.10), 6.0, true)
		draw_line(pangkal, pangkal + arah * 15.0, hitam, 10.0, true)
		draw_line(pangkal, pangkal + arah * 15.0,
				Color(0.45, 0.26, 0.10), 6.0, true)
		draw_circle(pangkal + arah * 17.0, 4.5, hitam)
		draw_circle(pangkal + arah * 17.0, 3.0, Color(1.0, 0.80, 0.10))
	var ukuran_font := 25
	var lebar_teks := FONT_BOLD.get_string_size(teks,
			HORIZONTAL_ALIGNMENT_LEFT, -1, ukuran_font).x
	var titik := Vector2(rect.position.x + 48,
			rect.position.y + rect.size.y * 0.5 + 9) if not monster \
			else Vector2(rect.end.x - lebar_teks - 13,
			rect.position.y + rect.size.y * 0.5 + 9)
	if monster:
		# Angka monster hitam di atas sisa putih persis contoh.
		draw_string_outline(FONT_BOLD, titik, teks,
				HORIZONTAL_ALIGNMENT_LEFT, -1, ukuran_font, 3, Color.WHITE)
		draw_string(FONT_BOLD, titik, teks, HORIZONTAL_ALIGNMENT_LEFT, -1,
				ukuran_font, hitam)
	else:
		draw_string_outline(FONT_BOLD, titik, teks,
				HORIZONTAL_ALIGNMENT_LEFT, -1, ukuran_font, 3, Color.WHITE)
		draw_string(FONT_BOLD, titik, teks, HORIZONTAL_ALIGNMENT_LEFT, -1,
				ukuran_font, hitam)

func _fmt_angka(n: float) -> String:
	var v := int(round(n))
	var teks := str(absi(v))
	var hasil := ""
	while teks.length() > 3:
		hasil = "," + teks.right(3) + hasil
		teks = teks.left(teks.length() - 3)
	return ("-" if v < 0 else "") + teks + hasil

func _gambar_tanah() -> void:
	# Helai rumput depan bergoyang halus di atas tekstur latar.
	for i in 30:
		var x := fposmod(i * 53.0, size.x)
		var y := size.y * 0.79 + fposmod(i * 37.0, size.y * 0.19)
		var goyang := sin(_waktu * 2.2 + i * 1.37) * 2.4
		draw_line(Vector2(x, y), Vector2(x + goyang, y - 11 - (i % 4) * 3),
				Color(0.10, 0.52, 0.12, 0.5), 2.8, true)
		draw_line(Vector2(x + 7, y), Vector2(x + 10 + goyang, y - 8 - (i % 3) * 3),
				Color(0.10, 0.52, 0.12, 0.4), 2.4, true)


func _bayangan(pos: Vector2, lebar: float, alfa: float) -> void:
	draw_set_transform(pos, 0.0, Vector2(1.0, 0.28))
	draw_circle(Vector2.ZERO, lebar, Color(0.03, 0.12, 0.05, alfa))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _gambar_teman() -> void:
	# Companion kecil melayang di belakang cape hero, jauh dari bunga kiri
	# biar tidak ganggu komposisi persis contoh.
	var siklus := _waktu * 3.4
	var pos := Vector2(_x_player() - 98 + sin(_waktu * 1.9) * 3.0,
			_y_tanah() - 74 - absf(sin(siklus)) * 6.0)
	_bayangan(Vector2(pos.x, _y_tanah() + 10),
			12 - absf(sin(siklus)) * 3.0, 0.13)
	var squash := sin(siklus * 2.0) * 0.07
	draw_set_transform(pos, sin(_waktu * 2.2) * 0.05,
			Vector2(1.0 + squash, 1.0 - squash))
	draw_texture_rect(TEMAN, Rect2(Vector2(-16, -16), Vector2(32, 32)),
			false, Color(1, 1, 1, 0.92))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _gambar_player() -> void:
	var p := _pos_player()
	_bayangan(Vector2(p.x, _y_tanah() + 16), 64, 0.26)
	var set_sprite: Dictionary = SPRITE_PLAYER.get(job, SPRITE_PLAYER["busur"])
	# Napas + condong badan terus bergerak, tidak diam kaku.
	var napas := sin(_waktu * 2.4)
	var condong := sin(_waktu * 1.7) * 0.022
	var skala := Vector2(1.0 - napas * 0.014, 1.0 + napas * 0.015)
	var ukuran := 282.0
	var pusat := p + Vector2(0, -118)
	if _fase_serang >= 0.0:
		# Serang: bingkai di-crossfade tajam (bukan lompat kasar) + badan
		# mundur antisipasi lalu menerjang, squash mengikuti ayunan.
		# Pemetaan fase tidak linear: pose thrust pedang horizontal +
		# slash arc putih (bingkai 6-7) ditahan di tengah serangan
		# persis contoh, bukan pedang ke bawah.
		var f := clampf(_fase_serang, 0.0, 1.0)
		var ayun := sin(f * PI)
		condong += -0.07 * sin(minf(f * 2.2, 1.0) * PI) + 0.10 * ayun
		skala *= Vector2(1.0 + ayun * 0.05, 1.0 - ayun * 0.04)
		pusat.x += ayun * 8.0
		# Slash arc putih TIPIS di depan hero mengikuti ayunan.
		var pusat_arc := p + Vector2(72, -72)
		var mulai := -1.5 + f * 0.5
		draw_arc(pusat_arc, 78.0, mulai, mulai + 1.7, 36,
				Color(0.65, 0.88, 1.0, 0.45 * ayun), 5.0, true)
		draw_arc(pusat_arc, 72.0, mulai + 0.06, mulai + 1.6, 36,
				Color(1, 1, 1, 0.95 * ayun), 3.0, true)
		_gambar_bingkai_halus(set_sprite["serang"], _bingkai_serang(f),
				pusat, ukuran, condong, skala, true)
	elif monster_x > _x_target_monster() + 2.0 and _mati_timer < 0.0:
		# Jalan di tempat menunggu monster: langkah crossfade + bob kaki.
		var fase_jalan := _waktu * 9.0
		pusat.y -= absf(sin(fase_jalan * PI * 0.5)) * 5.0
		condong += sin(fase_jalan * PI * 0.5) * 0.03
		skala *= Vector2(1.0, 1.0 + sin(fase_jalan * PI) * 0.015)
		_gambar_bingkai_halus(set_sprite["jalan"], fase_jalan, pusat,
				ukuran, condong, skala)
	else:
		# Diam: sprite diam dengan napas/condong/bob halus.
		pusat.y += napas * 2.0
		draw_set_transform(pusat, condong, skala)
		draw_texture_rect(set_sprite["diam"],
				Rect2(Vector2(-ukuran, -ukuran) * 0.5, Vector2(ukuran, ukuran)),
				false, Color.WHITE)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	# Bar HP hero hitam + tag pink + pedang di atas kepala persis contoh.
	_gambar_bar_hp(Rect2(p.x - 104, p.y - 224, 196, 35),
			hp_pemain / maxf(hp_pemain_maks, 1.0),
			"%s / %s" % [_fmt_angka(hp_pemain), _fmt_angka(hp_pemain_maks)],
			Color(1.0, 0.18, 0.576))


## Fase serang 0..1 -> nomor bingkai 0..7 tidak linear: angkat senjata
## cepat, ayun, lalu pose thrust horizontal + slash arc (bingkai 6)
## ditahan lama di tengah persis contoh, baru pulih.
func _bingkai_serang(f: float) -> float:
	var titik := [[0.0, 0.0], [0.16, 1.7], [0.32, 3.1], [0.46, 5.0],
			[0.60, 6.0], [0.85, 6.0], [1.0, 7.0]]
	for i in titik.size() - 1:
		var a: Array = titik[i]
		var b: Array = titik[i + 1]
		if f <= float(b[0]):
			var t := (f - float(a[0])) / maxf(float(b[0]) - float(a[0]), 0.001)
			return lerpf(float(a[1]), float(b[1]), t)
	return 7.0


## Gambar rangkaian bingkai dengan crossfade antar-bingkai agar
## gerakan 8 bingkai terasa mengalir, bukan patah-patah.
## Mode tajam: crossfade dipersempit biar pose serang tidak ghosting.
func _gambar_bingkai_halus(bingkai: Array, fase: float, pusat: Vector2,
		ukuran: float, putar: float, skala: Vector2,
		tajam: bool = false) -> void:
	var n := bingkai.size()
	var dasar := int(floor(fase))
	var frac := fase - float(dasar)
	if tajam:
		frac = smoothstep(0.32, 0.68, frac)
	var halus := frac * frac * (3.0 - 2.0 * frac)
	draw_set_transform(pusat, putar, skala)
	var rect := Rect2(Vector2(-ukuran, -ukuran) * 0.5, Vector2(ukuran, ukuran))
	draw_texture_rect(bingkai[dasar % n], rect, false, Color(1, 1, 1, 1.0 - halus * 0.85))
	if halus > 0.02:
		draw_texture_rect(bingkai[(dasar + 1) % n], rect, false,
				Color(1, 1, 1, halus))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _gambar_monster() -> void:
	var boss := gelombang == 10
	var indeks := ((stage - 1) * 3 + gelombang - 1) % MONSTER.size()
	var pos := _pos_monster()
	var skala := 1.18 if boss else 1.0
	var alfa := 1.0
	var putar := sin(_waktu * 3.0) * 0.035
	if _mati_timer >= 0.0:
		var t := clampf(_mati_timer / 0.48, 0.0, 1.0)
		alfa = 1.0 - t
		skala *= 1.0 + sin(t * PI) * 0.22 - t * 0.45
		putar += t * 0.55
		pos.y -= sin(t * PI) * 18.0
	elif _kena_timer > 0.0:
		var t := _kena_timer / 0.22
		skala *= 1.0 + sin(t * PI) * 0.10
		putar -= sin(t * PI) * 0.10
	# Squash-stretch jalan: lebar/tinggi berlawanan fase.
	var jalan := monster_x > _x_target_monster() + 3.0
	var siklus_m := _waktu * (6.4 if jalan else 2.6)
	# Squash saat mendarat, stretch saat melompat (fase berlawanan bob).
	var squash := cos(siklus_m * 2.0) * (0.075 if jalan else 0.035)
	putar += sin(siklus_m) * (0.06 if jalan else 0.03)
	var tinggi_lompat := absf(sin(siklus_m))
	_bayangan(Vector2(pos.x, _y_tanah() + 16),
			60 * skala * (1.0 - tinggi_lompat * 0.22),
			0.24 * alfa * (1.0 - tinggi_lompat * 0.35))
	if boss:
		draw_circle(pos, 92 + sin(_waktu * 4.0) * 5.0, Color(0.95, 0.28, 0.20, 0.16 * alfa))
	var warna := Color(1, 1, 1, alfa)
	if _kena_timer > 0.10:
		warna = Color(2.2, 2.2, 2.2, alfa) # flash putih saat kena
	# Monster lebih kecil dari hero persis contoh (dulu kegedean).
	draw_set_transform(pos, putar,
			Vector2(skala * (1.02 + squash), skala * (1.04 - squash)))
	draw_texture_rect(MONSTER[indeks],
			Rect2(Vector2(-114, -114), Vector2(228, 228)), false, warna)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if _mati_timer >= 0.0:
		return
	var nama: String = NAMA_MONSTER[indeks]
	if nama.begins_with("Slime"):
		nama = "Slime"
	if boss:
		nama = "BOSS " + nama
	# Bar HP hijau separuh + nama kecil di atas kiri bar persis contoh.
	# Clamp ke dalam arena: monster masuk dari kanan, bar/nama/angka
	# tidak boleh kepotong tepi frame (temuan audit presisi).
	var lebar := 210.0 * skala
	var rect_x := clampf(pos.x - lebar * 0.5, 8.0,
			maxf(8.0, size.x - lebar - 8.0))
	var rect := Rect2(rect_x, pos.y - 108 * skala, lebar, 34)
	var lebar_nama := FONT_BOLD.get_string_size(nama,
			HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x
	var nama_x := clampf(rect.position.x + 2, 8.0,
			maxf(8.0, size.x - lebar_nama - 8.0))
	_teks_kiri(Vector2(nama_x, rect.position.y - 10), nama, 24,
			Color(1.0, 0.18, 0.576) if boss else Color.WHITE)
	# Garis nama 1 line saja: satu garis hitam tipis 3px
	# (dobel hitam 8px + putih 4,5px model lama dihilangkan).
	draw_line(Vector2(nama_x, rect.position.y - 5),
			Vector2(minf(nama_x + lebar_nama + 26, size.x - 8.0),
					rect.position.y - 5),
			Color(0.05, 0.05, 0.05), 3.0, true)
	_gambar_bar_hp(rect, _hp_tampil / maxf(monster_hp_maks, 1.0),
			"%s / %s" % [_fmt_angka(_hp_tampil), _fmt_angka(monster_hp_maks)],
			Color(0.45, 0.90, 0.05), true)


func _gambar_proyektil() -> void:
	for p in _proyektil:
		var t := clampf(p.umur / p.durasi, 0.0, 1.0)
		var pos := _pos_proyektil(p, t)
		if p.umur < 0.0:
			continue
		var berikut := _pos_proyektil(p, minf(t + 0.04, 1.0))
		var arah := (berikut - pos).angle()
		var warna: Color = WARNA_ELEMEN[p.jenis]
		# Jejak cahaya berlapis.
		for i in 4:
			var tt := maxf(t - i * 0.045, 0.0)
			var jejak := _pos_proyektil(p, tt)
			draw_circle(jejak, (7.0 - i * 1.3) * (1.35 if p.skill else 1.0),
					Color(warna, 0.30 - i * 0.06))
		if p.skill:
			var bingkai: Array = EFEK[p.jenis]
			var tex: Texture2D = bingkai[mini(int(t * 3.0), 2)]
			_gambar_tekstur_tengah(tex, pos, Vector2(62, 62), arah, Color(1, 1, 1, 0.92))
		elif job == "pedang":
			# Tebasan pedang: streak putih tipis mengikuti arah thrust.
			var ujung_s := pos + Vector2(cos(arah), sin(arah)) * 20.0
			var ekor_s := pos - Vector2(cos(arah), sin(arah)) * 20.0
			draw_line(ekor_s, ujung_s, Color(0.65, 0.88, 1.0, 0.45), 5.0, true)
			draw_line(ekor_s, ujung_s, Color(1, 1, 1, 0.9), 2.4, true)
		else:
			# Anak panah/tebasan kecil mengikuti arah lengkung.
			var ujung := pos + Vector2(cos(arah), sin(arah)) * 17.0
			var ekor := pos - Vector2(cos(arah), sin(arah)) * 17.0
			draw_line(ekor, ujung, Color(0.45, 0.28, 0.12), 4.0, true)
			draw_circle(ujung, 5.0, Color(0.90, 0.96, 1.0))
			draw_line(ekor, ekor + Vector2(cos(arah + 2.65), sin(arah + 2.65)) * 11.0,
					Color(0.35, 0.80, 0.45), 4.0, true)
			draw_line(ekor, ekor + Vector2(cos(arah - 2.65), sin(arah - 2.65)) * 11.0,
					Color(0.35, 0.80, 0.45), 4.0, true)


func _gambar_efek() -> void:
	for e in _efek_kena:
		var t := clampf(e.umur / e.maks, 0.0, 1.0)
		var bingkai: Array = EFEK[e.jenis]
		var tex: Texture2D = bingkai[mini(int(t * 3.0), 2)]
		var ease := 1.0 - pow(1.0 - t, 3.0)
		var ukuran: float = (72.0 + ease * 50.0) * float(e.skala)
		var alfa := sin(minf(t * 1.15, 1.0) * PI)
		if e.jenis == "tebasan":
			# Burst bintang kuning bergerigi besar persis contoh.
			_burst(e.pos, 34.0 + ease * 22.0, 26.0 + ease * 17.0,
					alfa * 0.95, e.putar + ease * 0.5)
		_gambar_tekstur_tengah(tex, e.pos, Vector2(ukuran, ukuran),
				e.putar + ease * 0.35, Color(1, 1, 1, alfa * 0.96))
		draw_circle(e.pos, 10.0 + ease * 22.0,
				Color(WARNA_ELEMEN[e.jenis], (1.0 - t) * 0.28))


func _gambar_partikel() -> void:
	for p in _partikel:
		var t := clampf(p.umur / p.maks, 0.0, 1.0)
		var warna: Color = p.warna
		warna.a *= 1.0 - t
		if p.cincin:
			draw_arc(p.pos, p.ukuran + t * 44.0, 0, TAU, 40, warna, 3.0, true)
		elif p.get("bintang", false):
			_bintang(p.pos, p.ukuran * (1.0 - t * 0.4), warna,
					float(p.get("putar", 0.0)) + t * 2.4)
		else:
			draw_circle(p.pos, p.ukuran * (1.0 - t * 0.55), warna)


func _gambar_angka() -> void:
	for a in _angka:
		var t := clampf(a.umur / a.maks, 0.0, 1.0)
		var pop := 1.0 + sin(minf(t * 3.0, 1.0) * PI) * 0.22
		var warna: Color = a.warna
		warna.a = 1.0 - smoothstep(0.62, 1.0, t)
		# Damage tampil di atas burst bintang kuning persis contoh.
		if a.teks.begins_with("-") or a.teks.begins_with("KRIT"):
			_burst(a.pos + Vector2(0, -12), 56.0 * pop, 39.0 * pop,
					warna.a * 0.95, t * 0.6)
			_bintang(a.pos + Vector2(-44, -26) * pop, 8.0 * pop,
					Color(1, 1, 1, warna.a))
			_bintang(a.pos + Vector2(42, 0) * pop, 6.5 * pop,
					Color(1, 1, 1, warna.a))
		_teks_tengah(a.pos, a.teks, int(a.ukuran * pop), warna)


func _gambar_tekstur_tengah(tex: Texture2D, pos: Vector2, ukuran: Vector2,
		putar: float, warna: Color) -> void:
	draw_set_transform(pos, putar, Vector2.ONE)
	draw_texture_rect(tex, Rect2(-ukuran * 0.5, ukuran), false, warna)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _teks_tengah(pos: Vector2, teks: String, ukuran: int, warna: Color) -> void:
	var lebar := FONT_BOLD.get_string_size(teks, HORIZONTAL_ALIGNMENT_LEFT,
			-1, ukuran).x
	var titik := pos - Vector2(lebar * 0.5, 0)
	draw_string_outline(FONT_BOLD, titik, teks, HORIZONTAL_ALIGNMENT_LEFT,
			-1, ukuran, 6, Color(0.05, 0.05, 0.05, warna.a))
	draw_string(FONT_BOLD, titik, teks, HORIZONTAL_ALIGNMENT_LEFT, -1, ukuran,
			warna)


func _teks_kiri(pos: Vector2, teks: String, ukuran: int, warna: Color) -> void:
	draw_string_outline(FONT_BOLD, pos, teks, HORIZONTAL_ALIGNMENT_LEFT,
			-1, ukuran, 4, Color(0.05, 0.05, 0.05, warna.a))
	draw_string(FONT_BOLD, pos, teks, HORIZONTAL_ALIGNMENT_LEFT, -1, ukuran,
			warna)
