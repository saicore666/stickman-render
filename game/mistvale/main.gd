extends Control
## Mistvale Legends — UI idle Godot (kotak atas, panel tab bawah).
## Aturan Sai: tanpa open world, tanpa PvP, kotak arena + karakter/monster
## kecil, karakter agak ke kiri, monster datang dari kanan dan baru
## diserang sesudah agak dekat, menu/panel tidak menjeda auto-attack,
## pojok kiri atas hanya info karakter, MENU isi idle (bukan UI lama).

## Palet NEO BRUTALISM persis contoh Sai (contoh-neo-brutalism.webp):
## latar krem, border hitam tebal, bayangan keras offset, warna nabrak
## pink/kuning asam/biru elektrik/hijau lime, teks hitam outline putih.
const KREM := Color(1.0, 0.953, 0.827)
const PINK := Color(1.0, 0.180, 0.576)
const KUNING := Color(0.906, 0.953, 0.0)  # #E7F300, disampling dari tombol Gold contoh
const BIRU := Color(0.0, 0.569, 1.0)
const HIJAU_LIME := Color(0.345, 0.800, 0.008)
const PUTIH := Color(1.0, 0.992, 0.961)
const HITAM := Color(0.05, 0.05, 0.05)
const HIJAU_TUA := HITAM
const HIJAU_PANEL := KREM
const HIJAU_TERANG := HIJAU_LIME
const EMAS := HITAM
const TEKS := HITAM
const TEKS_REDUP := Color(0.25, 0.25, 0.25)
## Warna tiap tab persis mockup: kuning/biru/pink/hijau/krem bergantian.
const WARNA_TAB := {
	"Upgrade": KUNING, "Equip": BIRU, "Skill": PINK, "Job": HIJAU_LIME,
	"Teman": PUTIH, "Gacha": PINK, "Dungeon": BIRU, "Tambang": HIJAU_LIME,
	"Quest": KUNING, "Shop": PUTIH,
}

## Font chunky rounded persis mockup: Baloo 2 ExtraBold (OFL) + outline tebal.
const FONT_CHUNKY := preload("res://assets/font/Baloo2-ExtraBold.ttf")
## Font CARD persis contoh neo: Titan One (OFL) — bentuk huruf banner
## UPGRADE/ATK/Crit/Gold/AUTO/x2/Wave/Power di contoh itu Titan One,
## bukan Baloo (Baloo tetap untuk teks panjang/popup biar terbaca).
const FONT_CARD := preload("res://assets/font/TitanOne-Regular.ttf")

const TAB_NAMA := ["Upgrade", "Equip", "Skill", "Job", "Teman",
		"Gacha", "Dungeon", "Tambang", "Quest", "Shop"]
## Ikon aset untuk tiap tab (menu jangan polos teks saja).
const IKON_TAB := {
	"Upgrade": "res://assets/ikon/menu/menu-upgrade.png",
	"Equip": "res://assets/ikon/menu/menu-equip.png",
	"Skill": "res://assets/ikon/menu/menu-skill.png",
	"Job": "res://assets/ikon/menu/menu-job.png",
	"Teman": "res://assets/ikon/menu/menu-teman.png",
	"Gacha": "res://assets/ikon/menu/menu-gacha.png",
	"Dungeon": "res://assets/ikon/menu/menu-dungeon.png",
	"Tambang": "res://assets/ikon/menu/menu-tambang.png",
	"Quest": "res://assets/ikon/menu/menu-quest.png",
	"Shop": "res://assets/ikon/menu/menu-shop.png",
}

## Rarity menu Equip persis sheet Equip serasi Upgrade: pita
## COMMON/UNCOMMON/RARE/EPIC/LEGENDARY/MYTHIC/EXOTIC (urutan
## tingkat grade), kotak ikon warna muda senada, pil Lv hijau,
## pil stat putih (di kartu) / hitam (di card detail).
const RARITY_LABEL := ["COMMON", "UNCOMMON", "RARE", "EPIC",
		"LEGENDARY", "MYTHIC", "EXOTIC"]
const RARITY_WARNA := [Color(0.96, 0.96, 0.96), Color(0.25, 0.85, 0.15),
		Color(0.0, 0.50, 1.0), Color(0.62, 0.15, 0.90),
		Color(1.0, 0.48, 0.0), Color(0.92, 0.08, 0.12),
		Color(1.0, 0.78, 0.0)]
const RARITY_LATAR := [Color(0.92, 0.92, 0.92), Color(0.85, 0.97, 0.78),
		Color(0.82, 0.92, 1.0), Color(0.93, 0.86, 1.0),
		Color(1.0, 0.89, 0.76), Color(1.0, 0.83, 0.83),
		Color(1.0, 0.95, 0.69)]
## Chip filter Equip persis sheet: 7 chip 2 baris (4+3), yang aktif
## biru teks putih, sisanya putih teks hitam + ikon kecil.
const FILTER_EQUIP := [
	["Semua", BIRU, "res://assets/ikon/menu/menu-equip.png"],
	["Senjata", PUTIH, "res://assets/ikon/senjata/senjata-07-pedang-gunung.png"],
	["Armor", PUTIH, "res://assets/ikon/armor/armor-06-zirah-api.png"],
	["Cincin", PUTIH, "res://assets/ikon/cincin/cincin-01-cincin-rubi.png"],
	["Kalung", PUTIH, "res://assets/ikon/kalung/kalung-02-liontin-ametis.png"],
	["Anting", PUTIH, "res://assets/ikon/anting/anting-05-anting-bintang.png"],
	["Mainan", PUTIH, "res://assets/ikon/mainan/mainan-06-boneka-kucing.png"],
]
## Slot Equip persis sheet grup 4: header warna nabrak per slot,
## latar pastel senada. [kode, nama tampil, warna header, pastel]
const SLOT_EQUIP_SHEET := [
	["senjata", "Senjata", PINK, Color(1.0, 0.89, 0.94)],
	["armor", "Armor", BIRU, Color(0.85, 0.93, 1.0)],
	["aksesori", "Cincin", KUNING, Color(1.0, 0.97, 0.80)],
	["kalung", "Kalung", HIJAU_LIME, Color(0.87, 0.98, 0.82)],
	["anting", "Anting", PUTIH, Color(0.94, 0.88, 1.0)],
	["mainan", "Mainan", PINK, Color(1.0, 0.89, 0.94)],
]
## Ikon set persis sheet grup 6 (Fajar matahari, Danau ombak,
## Kabut pusaran, Naga, Bintang) dari ikon-hd yang sudah ada.
const IKON_SET := {"fajar": "skill-api", "danau": "skill-air",
		"kabut": "sifat", "naga": "mahkota", "bintang": "bintang"}
## Ikon item per kategori (aset generate yang sudah ada).
const IKON_ITEM := {
	"Senjata": ["senjata-01-pedang-fajar", "senjata-01-pedang-kabut",
		"senjata-02-busur-angin", "senjata-02-busur-danau",
		"senjata-03-tongkat-danau", "senjata-03-tongkat-kabut",
		"senjata-04-kapak-bara", "senjata-04-kapak-rimba",
		"senjata-05-tombak-naga", "senjata-05-tombak-petir",
		"senjata-06-belati-giok", "senjata-06-palu-bulan",
		"senjata-07-pedang-gunung", "senjata-08-busur-samudra",
		"senjata-09-tongkat-bayangan", "senjata-10-kapak-kristal",
		"senjata-11-tombak-bintang", "senjata-12-palu-naga"],
	"Armor": ["armor-01-zirah-bintang", "armor-01-zirah-kabut",
		"armor-02-zirah-angin", "armor-02-zirah-surya",
		"armor-03-zirah-daun", "armor-03-zirah-samudra",
		"armor-04-zirah-bara", "armor-04-zirah-danau",
		"armor-05-zirah-bulan", "armor-05-zirah-petir",
		"armor-06-zirah-api", "armor-06-zirah-bulan",
		"armor-07-zirah-gunung", "armor-08-zirah-kristal",
		"armor-09-zirah-bayangan", "armor-10-zirah-pelangi",
		"armor-11-zirah-rimba", "armor-12-zirah-naga"],
	"Cincin": ["cincin-01-cincin-rubi", "cincin-01-cincin-topas",
		"cincin-02-cincin-ametis", "cincin-02-cincin-safir",
		"cincin-03-cincin-opal", "cincin-03-cincin-zamrud",
		"cincin-04-cincin-berlian", "cincin-04-cincin-hati",
		"cincin-05-cincin-bintang", "cincin-05-cincin-onyx",
		"cincin-06-cincin-raja", "cincin-06-cincin-turkuois",
		"cincin-07-cincin-koral", "cincin-08-cincin-amber",
		"cincin-09-cincin-kuarsa", "cincin-10-cincin-obsidian",
		"cincin-11-cincin-bulan-perak", "cincin-12-cincin-naga-emas"],
	"Kalung": ["kalung-01-liontin-tetes", "kalung-01-liontin-topas",
		"kalung-02-liontin-ametis", "kalung-02-liontin-bulan",
		"kalung-03-liontin-daun", "kalung-03-liontin-opal",
		"kalung-04-liontin-berlian", "kalung-04-liontin-hati",
		"kalung-05-liontin-bintang", "kalung-05-liontin-onyx",
		"kalung-06-liontin-giok", "kalung-06-liontin-turkuois",
		"kalung-07-liontin-koral", "kalung-08-liontin-amber",
		"kalung-09-liontin-kuarsa", "kalung-10-liontin-obsidian",
		"kalung-11-liontin-bulan-perak", "kalung-12-liontin-naga-emas"],
	"Anting": ["anting-01-anting-rubi", "anting-01-anting-topas",
		"anting-02-anting-ametis", "anting-02-anting-mutiara",
		"anting-03-anting-daun", "anting-03-anting-opal",
		"anting-04-anting-berlian", "anting-04-anting-hati",
		"anting-05-anting-bintang", "anting-05-anting-onyx",
		"anting-06-anting-giok", "anting-06-anting-turkuois",
		"anting-07-anting-koral", "anting-08-anting-amber",
		"anting-09-anting-kuarsa", "anting-10-anting-obsidian",
		"anting-11-anting-bulan-perak", "anting-12-anting-naga-emas"],
	"Mainan": ["mainan-01-bola-kristal", "mainan-01-bola-pelangi",
		"mainan-02-gasing-bintang", "mainan-02-gasing-ungu",
		"mainan-03-bebek-karet", "mainan-03-bebek-pelangi",
		"mainan-04-layangan-naga", "mainan-04-layangan",
		"mainan-05-drum-kecil", "mainan-05-drum-petir",
		"mainan-06-boneka-beruang", "mainan-06-boneka-kucing",
		"mainan-07-bola-gunung", "mainan-08-gasing-kristal",
		"mainan-09-bebek-bayangan", "mainan-10-layangan-pelangi",
		"mainan-11-drum-rimba", "mainan-12-boneka-naga"],
}

const Save := preload("res://scripts/save_game.gd")
const Arena := preload("res://scripts/arena.gd")
const TBB := preload("res://sistem/trait_berkah_boss.gd")
const Event := preload("res://sistem/event_musiman.gd")
const Tower := preload("res://sistem/tower.gd")
const QuestSys := preload("res://sistem/quest.gd")
const DungeonSys := preload("res://sistem/dungeon.gd")
const TambangSys := preload("res://sistem/tambang.gd")
const Ekonomi := preload("res://sistem/ekonomi.gd")
const EquipSys := preload("res://sistem/equip.gd")
const GachaSys := preload("res://sistem/gacha.gd")
const ShopSys := preload("res://sistem/shop.gd")

## Peta kode stat ekonomi -> field save idle (ARUNIKA1/WebView).
## Katalog skill/teman (id sama dengan save WebView v11.1).
const KATALOG_SKILL := [
	["daun", "Tebasan Daun"], ["petir", "Petir Kabut"], ["kabut", "Perisai Kabut"],
	["danau", "Hujan Danau"], ["tungku", "Bola Tungku"], ["angin", "Pusaran Angin"],
	["batu", "Hantaman Batu"], ["kunang", "Cahaya Kunang"], ["sungai", "Arus Sungai"],
	["pinus", "Jarum Pinus"], ["cermin", "Pantulan Cermin"], ["lumut", "Jerat Lumut"],
	["fajar", "Tebasan Fajar"], ["badai", "Badai Lembah"],
]
const KATALOG_TEMAN := [
	["slimeDaun", "Slime Daun"], ["kucingJingga", "Kucing Jingga"],
	["hantuUngu", "Hantu Ungu"], ["rubahApi", "Rubah Api"],
	["kuraDanau", "Kura Danau"], ["kelelawarMalam", "Kelelawar Malam"],
	["kucingAwan", "Kucing Awan"], ["rubahSalju", "Rubah Salju"],
	["burungHantu", "Burung Hantu"], ["kelinciBulan", "Kelinci Bulan"],
	["katakDanau", "Katak Danau"], ["nagaKecil", "Naga Kecil"],
	["lebahMadu", "Lebah Madu"], ["pandaBambu", "Panda Bambu"],
	["anjingEmber", "Anjing Ember"], ["penguinEs", "Penguin Es"],
	["kupuKabut", "Kupu Kabut"], ["tupaiBiji", "Tupai Biji"],
]

## Tampilan kartu menu Skill persis contoh neo: nama pendek, ikon
## elemen besar, kotak warna nabrak (Api oren, Petir biru, Air cyan,
## Daun hijau, Es ungu-biru). Rarity dari tingkat koleksi, Lv dari
## salinan+1 (dapat salinan lagi = Lv naik).
const SKILL_TAMPIL := {
	"daun": ["Daun", "res://assets/ikon/skill/skill-04-daun-penyembuh.png", HIJAU_LIME],
	"petir": ["Petir", "res://assets/ikon/skill/skill-03-petir-kabut.png", BIRU],
	"kabut": ["Kabut", "res://assets/ikon/skill/skill-08-hujan-kabut.png", Color(0.0, 0.75, 0.95)],
	"danau": ["Air", "res://assets/ikon/skill/skill-02-gelombang-air.png", Color(0.0, 0.85, 1.0)],
	"tungku": ["Api", "res://assets/ikon/skill/skill-01-bola-api.png", Color(1.0, 0.42, 0.0)],
	"angin": ["Angin", "res://assets/ikon/skill/skill-01-pusaran-angin.png", Color(0.45, 0.90, 0.35)],
	"batu": ["Batu", "res://assets/ikon/skill/skill-02-hujan-meteor.png", Color(1.0, 0.62, 0.0)],
	"kunang": ["Kunang", "res://assets/ikon/skill/skill-06-bulan-bintang.png", Color(0.62, 0.15, 0.90)],
	"sungai": ["Sungai", "res://assets/ikon/skill/skill-06-pusaran-air.png", BIRU],
	"pinus": ["Pinus", "res://assets/ikon/skill/skill-11-awan-rimba.png", Color(0.15, 0.70, 0.25)],
	"cermin": ["Cermin", "res://assets/ikon/skill/skill-04-perisai-cahaya.png", PINK],
	"lumut": ["Lumut", "res://assets/ikon/skill/skill-03-akar-duri.png", Color(0.25, 0.80, 0.20)],
	"fajar": ["Fajar", "res://assets/ikon/skill/skill-05-ledakan-bara.png", Color(1.0, 0.35, 0.15)],
	"badai": ["Badai", "res://assets/ikon/skill/skill-05-badai-es.png", Color(0.45, 0.35, 0.95)],
}
## Kartu menu Job persis contoh: Pedang biru Grade A bintang 3,
## Busur hijau Grade S bintang 4, Tongkat pink Grade SS bintang 5.
const JOB_TAMPIL := [
	["pedang", "Pedang", BIRU, "A", 3, "player-pedang-diam"],
	["busur", "Busur", HIJAU_LIME, "S", 4, "player-busur-diam"],
	["tongkat", "Tongkat", PINK, "SS", 5, "player-tongkat-diam"],
]
## Kartu menu Teman persis contoh neo: [elemen, warna kartu,
## ikon companion, stat tampil]. Bonus asli tetap ATK koleksi +
## bonus set elemen terpasang (lihat _bonus_koleksi_persen).
const TEMAN_TAMPIL := {
	"slimeDaun": ["Alam", HIJAU_LIME, "res://assets/ikon/companion/companion-01-slime-daun.png", "ATK"],
	"kucingJingga": ["Api", Color(1.0, 0.50, 0.05), "res://assets/ikon/companion/companion-02-kucing-jingga.png", "ATK"],
	"hantuUngu": ["Kabut", Color(0.62, 0.15, 0.90), "res://assets/ikon/companion/companion-03-hantu-ungu.png", "DEF"],
	"rubahApi": ["Api", Color(1.0, 0.42, 0.0), "res://assets/ikon/companion/companion-04-rubah-api.png", "ATK"],
	"kuraDanau": ["Air", Color(0.0, 0.65, 0.95), "res://assets/ikon/companion/companion-05-kura-danau.png", "HP"],
	"kelelawarMalam": ["Kabut", Color(0.45, 0.30, 0.85), "res://assets/ikon/companion/companion-06-kelelawar-malam.png", "SPD"],
	"kucingAwan": ["Angin", Color(0.45, 0.85, 1.0), "res://assets/companion/companion-kucing-awan.png", "HP"],
	"rubahSalju": ["Es", Color(0.55, 0.85, 1.0), "res://assets/companion/companion-rubah-salju.png", "SPD"],
	"burungHantu": ["Angin", Color(0.35, 0.75, 0.95), "res://assets/companion/companion-burung-hantu.png", "SPD"],
	"kelinciBulan": ["Cahaya", Color(1.0, 0.80, 0.25), "res://assets/companion/companion-kelinci-bulan.png", "HP"],
	"katakDanau": ["Air", Color(0.20, 0.80, 0.45), "res://assets/companion/companion-katak-danau.png", "HP"],
	"nagaKecil": ["Api", Color(0.95, 0.30, 0.20), "res://assets/companion/companion-naga-kecil.png", "ATK"],
	"lebahMadu": ["Alam", Color(1.0, 0.75, 0.10), "res://assets/companion/companion-lebah-madu.png", "SPD"],
	"pandaBambu": ["Alam", Color(0.45, 0.85, 0.35), "res://assets/companion/companion-panda-bambu.png", "HP"],
	"anjingEmber": ["Api", Color(1.0, 0.55, 0.15), "res://assets/companion/companion-anjing-ember.png", "ATK"],
	"penguinEs": ["Es", Color(0.40, 0.80, 1.0), "res://assets/companion/companion-penguin-es.png", "HP"],
	"kupuKabut": ["Kabut", Color(0.85, 0.45, 0.95), "res://assets/companion/companion-kupu-kabut.png", "DEF"],
	"tupaiBiji": ["Alam", Color(0.95, 0.65, 0.25), "res://assets/companion/companion-tupai-biji.png", "SPD"],
}
const FIELD_STAT := {"atk": "atkLv", "hp": "hpLv", "regen": "regenLv",
		"spd": "spdLv", "krit": "kritLv", "krit_dmg": "kritDmgLv",
		"double": "doubleLv", "normal": "normalLv",
		"greater": "greaterLv", "triple": "tripleLv"}

var state: Dictionary = {}
var gold := 50
var gem := 0
var simpan_timer := 0.0
var bahan := 0
var tab_aktif := "Upgrade"
# False saat tab yang sama cuma di-refresh (mis. habis beli
# upgrade): baris tampil langsung tanpa fade-in, biar tidak kedip.
var _animasi_baris := true
# Menu Equip neo: filter chip + item terpilih di panel detail.
# "" terpilih = otomatis item pertama grid.
var equip_filter := "Semua"
var equip_terpilih_id := ""
# Menu Teman neo: kartu terpilih buat tombol Gabung/Pasang.
# Menu Gacha neo: chip aktif Equip/Skill/Teman (contoh: Teman).
var teman_terpilih_id := ""
# Menu Skill sheet neo: skill terpilih buat card detail di footer.
var skill_terpilih_id := ""
var gacha_jenis := "teman"
var hemat_daya := false
var _offline_pending := {}
var tombol_karakter: Button
var tombol_avatar: Button
var avatar_gambar: TextureRect
var tombol_push: Button
var tombol_farm: Button
var tombol_hemat: Button
# Overlay ala LOS di kotak arena (docs/referensi-ui-los.md).
var auto_skill := true
var kecepatan_x2 := false
var kecepatan_level := 1  # siklus x1 -> x2 -> x3 -> x1
var tombol_auto: Button
var tombol_x2: Button
var tombol_lacak_quest: Button
var bar_skill: HBoxContainer
var bar_timer_boss: ProgressBar
var _skill_cooldown := {}
var _skill_tanda := ""
var _tombol_skill := []
var run_dungeon: Dictionary = {}
var run_timer := 0.0
var alat_tambang := "beliung"
var peti_timer := 180.0
var peti_tombol: Button
var peti_umur := 0.0
var rng_ui := RandomNumberGenerator.new()
var _ikon_cache := {}

var eko: MistvaleEkonomi
var equip_sys: MistvaleEquip
var gacha_sys: MistvaleGacha
var shop_sys: MistvaleShop

var label_gold: Label
var label_gem: Label
var label_stage: Label
var label_lv: Label
var label_nama: Label
var bar_exp: Panel
var isi_exp: Panel
var label_exp: Label
var label_power: Label
var label_judul_panel: Label
var kotak_judul_panel: Control
# Banner header panel: warna ikut tab (Skill pink, Job hijau lime,
# lainnya kuning persis contoh masing-masing); pil Power cuma
# tampil di tab yang contohnya ada Power (Upgrade/Equip/dll).
var banner_panel: PanelContainer
var pita_banner: Polygon2D
var pil_power_panel: PanelContainer
# Pil kanan banner berubah ikut menu: Power hitam+petir (Upgrade/
# Equip), Kunci Kabut putih (Dungeon), Kedalaman putih (Tambang)
# persis contoh masing-masing.
var petir_pil_panel: Control
var ikon_pil_panel: TextureRect
var tombol_jeda: Button
var jeda_game := false
var bar_wave: ProgressBar
var label_wave: Label
var arena: Arena
var panel_arena: Control
var panel_bawah: Control
var jarak_banner: Control
var layar_karakter: ScrollContainer
var isi_karakter: VBoxContainer
var karakter_terbuka := false
var gulir_isi: ScrollContainer
var kotak_isi: VBoxContainer
# Footer panel di LUAR scroll (nempel bawah panel, di atas tab):
# card Pakai/Fuse Equip selalu di bawah walau grid di-scroll.
var kaki_panel: VBoxContainer
var tombol_tab := {}
var popup: Control
var popup_isi: VBoxContainer
var toast_aktif: Control
var naik_level_aktif: Control
var gulir_popup: ScrollContainer
var _scroll_target: ScrollContainer
var _scroll_mulai := Vector2.ZERO
var _scroll_geser := false
var _scroll_kecepatan := 0.0
var _scroll_sisa: ScrollContainer
var _gold_terlihat := -1
var _gem_terlihat := -1
var _ui_cache := {}



func _ready() -> void:
	# Tekstur tajam HD: linear + mipmap + anisotropik (aset sumber 256/512).
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	# Paksa portrait HP (screenshot Sai sempat landscape).
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_PORTRAIT)
	rng_ui.randomize()
	peti_timer = rng_ui.randf_range(180.0, 360.0)
	_muat_save()
	_offline_pending = _hitung_offline()
	if int(state["idle"].get("petiT", 0)) <= 0:
		state["idle"]["petiT"] = int(Time.get_unix_time_from_system() * 1000.0)
	# Reset harian + kunci, beliung/riset tambang menyusul waktu offline.
	QuestSys.reset_harian(state, _tanggal())
	TambangSys.segarkan_beliung(state, _unix())
	TambangSys.segarkan_riset(state, _unix())
	_dari_state()
	_buat_sistem()
	set_anchors_preset(Control.PRESET_FULL_RECT)
	var latar := TextureRect.new()
	# Krem bertitik halus persis contoh (ubin 36px, titik cokelat muda).
	var img_latar := Image.create(32, 32, false, Image.FORMAT_RGBA8)
	img_latar.fill(KREM)
	for dy in range(-2, 3):
		for dx in range(-2, 3):
			if dx * dx + dy * dy <= 4:
				img_latar.set_pixel(16 + dx, 16 + dy,
					Color(0.94, 0.86, 0.68))
	latar.texture = ImageTexture.create_from_image(img_latar)
	latar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	latar.stretch_mode = TextureRect.STRETCH_TILE
	latar.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(latar)

	var kolom := VBoxContainer.new()
	kolom.set_anchors_preset(Control.PRESET_FULL_RECT)
	kolom.add_theme_constant_override("separation", 16)
	kolom.offset_left = 16
	kolom.offset_right = -16
	kolom.offset_top = 16
	kolom.offset_bottom = -16
	add_child(kolom)

	kolom.add_child(_buat_bar_atas())

	# Kotak pertarungan di atas, kecil (bukan separuh layar).
	arena = Arena.new()
	arena.custom_minimum_size = Vector2(0, 652)
	arena.clip_contents = true
	arena.stage = int(state["idle"]["stage"])
	arena.monster_hp_maks = 40.0 * pow(1.15, arena.stage - 1)
	arena.monster_hp = arena.monster_hp_maks
	arena.mode_farm = bool(state["idle"].get("modeFarm", false))
	arena.hadiah.connect(func(dapat: int):
		var boss := arena.gelombang >= 10
		var stage_kalah := arena.stage
		gold += dapat
		state["idle"]["totalBunuh"] = int(state["idle"].get("totalBunuh", 0)) + 1
		state["totalKill"] = int(state.get("totalKill", 0)) + 1
		Event.catat_bunuh(state, 1, Time.get_datetime_dict_from_system())
		QuestSys.catat(state, "bunuh", 1)
		var exp_dapat := int(round(6.0 * pow(1.13, stage_kalah - 1)))
		if boss:
			QuestSys.catat(state, "boss", 1)
			QuestSys.catat(state, "coba_boss", 1)
			state["idle"]["totalBoss"] = int(state["idle"].get("totalBoss", 0)) + 1
			exp_dapat *= 12 if stage_kalah % 10 == 0 else 8
			# Boss stage baru memberi Permata (bug #6, angka v11.1).
			var pertama := stage_kalah >= int(state["idle"].get("tertinggi", 1)) \
					and not bool(state["idle"].get("modeFarm", false))
			if pertama:
				gem += 10 if stage_kalah % 10 == 0 else 3
				if stage_kalah % 10 == 0:
					state["idle"]["embun"] = int(state["idle"].get("embun", 0)) + 1
			state["idle"]["shard"] = int(state["idle"].get("shard", 0)) \
					+ int(round((6.0 + stage_kalah / 5.0) \
					* (3.0 if stage_kalah % 10 == 0 else 1.0) \
					* (2.0 if pertama else 1.0)))
			if rng_ui.randf() < 0.35:
				state["batuTempa"] = int(state.get("batuTempa", 0)) + 1
		_beri_exp(exp_dapat)
		_drop_equip(boss, stage_kalah)
		if not run_dungeon.is_empty():
			_dungeon_target_kalah()
		_segarkan_bar())
	arena.boss_gagal.connect(func():
		QuestSys.catat(state, "coba_boss", 1)
		_popup_sederhana("Boss Terlalu Kuat",
				"Waktu boss habis. Upgrade ATK/HP, atau ketuk FARM untuk berburu aman dulu.")
		_segarkan_bar())
	arena.pemain_kalah.connect(func():
		_toast("HP habis! Balik Wave 1, HP pulih.", "peringatan")
		_segarkan_bar())
	arena.gelombang_berubah.connect(func():
		_segarkan_bar()
		_simpan_save())
	# Arena dibungkus clip membulat: clip_contents biasa cuma motong
	# persegi, jadi pojok gambar latar tembus keluar border membulat.
	# Radius 10 = radius panel 16 - border/margin 6.
	panel_arena = _panel_dengan(
			_bungkus_clip_bulat(arena, 10, Color(0.0, 0.62, 1.0)),
			false, "arena")
	kolom.add_child(panel_arena)
	_buat_overlay_arena()

	# Panel bawah ala LOS: isi panel, bar tab menu di paling bawah.
	gulir_isi = ScrollContainer.new()
	var gulir := gulir_isi
	gulir.size_flags_vertical = Control.SIZE_EXPAND_FILL
	gulir.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	gulir.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	# Sentuh-geser di atas tombol harus menggeser isi, bukan menekan tombol.
	gulir.set("scroll_deadzone", 14)
	kotak_isi = VBoxContainer.new()
	kotak_isi.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kotak_isi.add_theme_constant_override("separation", 14)
	gulir.add_child(kotak_isi)
	# Jarak ekstra arena->card: banner nama menu keluar 36px ke atas
	# card menimpa tepi atasnya persis contoh (bukan di dalam card),
	# jadi jaraknya harus lebih dari itu biar banner tidak menyatu
	# dengan yang di atasnya (arena / bar atas): total celah =
	# separation 14 + jarak ini + separation 14.
	jarak_banner = Control.new()
	jarak_banner.custom_minimum_size = Vector2(0, 24)
	jarak_banner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kolom.add_child(jarak_banner)
	# Panel card putih persis contoh: banner judul kuning + Power
	# hitam menimpa tepi atas card, daftar baris di bawahnya
	# (header tidak ikut scroll).
	var isi_panel := VBoxContainer.new()
	isi_panel.add_theme_constant_override("separation", 14)
	var ruang_header := Control.new()
	ruang_header.custom_minimum_size = Vector2(0, 48)
	ruang_header.mouse_filter = Control.MOUSE_FILTER_IGNORE
	isi_panel.add_child(ruang_header)
	isi_panel.add_child(gulir)
	# Footer nempel bawah panel (tidak ikut scroll): cuma Equip yang
	# mengisinya (card Pakai/Fuse + Pakai Terbaik), tab lain sembunyi.
	kaki_panel = VBoxContainer.new()
	kaki_panel.add_theme_constant_override("separation", 14)
	kaki_panel.visible = false
	isi_panel.add_child(kaki_panel)
	var bungkus_panel := Control.new()
	bungkus_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	isi_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	bungkus_panel.add_child(isi_panel)
	var header_panel := _buat_header_panel()
	header_panel.set_anchors_preset(Control.PRESET_TOP_WIDE)
	header_panel.offset_left = 0
	header_panel.offset_right = -6
	header_panel.offset_top = -36
	header_panel.offset_bottom = 44
	bungkus_panel.add_child(header_panel)
	panel_bawah = _panel_dengan(bungkus_panel, true, "card")
	kolom.add_child(panel_bawah)
	# Layar KARAKTER persis contoh: menggantikan arena+panel di tengah,
	# bar atas + tab bawah tetap kelihatan. Sembunyi sampai avatar diketuk.
	layar_karakter = ScrollContainer.new()
	layar_karakter.size_flags_vertical = Control.SIZE_EXPAND_FILL
	layar_karakter.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	layar_karakter.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	layar_karakter.set("scroll_deadzone", 14)
	layar_karakter.visible = false
	isi_karakter = VBoxContainer.new()
	isi_karakter.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	isi_karakter.add_theme_constant_override("separation", 16)
	layar_karakter.add_child(isi_karakter)
	kolom.add_child(layar_karakter)
	kolom.add_child(_buat_tab())

	_buat_popup()
	_terapkan_pengali()
	_terapkan_stat_arena()
	_segarkan_bar()
	_tampilkan_tab(tab_aktif)
	if not _offline_pending.is_empty():
		_popup_offline()



## Header panel persis contoh: kotak pink panah NEMPEL banner kuning
## pita "UPGRADE" (Titan One putih outline hitam tebal), pil hitam
## "Power 1,240" + petir kuning di kanan, sejajar tengah banner.
func _buat_header_panel() -> Control:
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 0)
	baris.custom_minimum_size = Vector2(0, 80)
	kotak_judul_panel = _kotak_ikon(str(IKON_TAB["Upgrade"]), 72, PINK, true)
	baris.add_child(kotak_judul_panel)
	# Banner kuning bentuk pita: ujung kanan runcing (Polygon2D +
	# garis outline hitam + bayangan keras), persis mockup.
	var banner := PanelContainer.new()
	banner_panel = banner
	banner.custom_minimum_size = Vector2(0, 80)
	banner.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	var sb_banner := _gaya_neo(KUNING, 3, 10, 4)
	sb_banner.content_margin_left = 8
	sb_banner.content_margin_right = 8
	sb_banner.content_margin_top = 2
	sb_banner.content_margin_bottom = 2
	banner.add_theme_stylebox_override("panel", sb_banner)
	label_judul_panel = _label("UPGRADE", 54, PUTIH)
	_font_card(label_judul_panel, 54, 16)
	label_judul_panel.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label_judul_panel.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	label_judul_panel.autowrap_mode = TextServer.AUTOWRAP_OFF
	_judul_miring(label_judul_panel)
	banner.add_child(label_judul_panel)
	var bayang_pita := Polygon2D.new()
	bayang_pita.color = HITAM
	bayang_pita.z_index = -1
	banner.add_child(bayang_pita)
	var pita := Polygon2D.new()
	pita_banner = pita
	pita.color = KUNING
	banner.add_child(pita)
	var garis_pita := Line2D.new()
	garis_pita.width = 3.0
	garis_pita.default_color = HITAM
	garis_pita.closed = true
	banner.add_child(garis_pita)
	var gambar_pita := func() -> void:
		var w := banner.size.x
		var h := banner.size.y
		if w <= 0.0 or h <= 0.0:
			return
		var titik := PackedVector2Array([
			Vector2(w - 6, 5), Vector2(w + 30, 5),
			Vector2(w + 13, h * 0.5), Vector2(w + 30, h - 5),
			Vector2(w - 6, h - 5)])
		pita.polygon = titik
		garis_pita.points = titik
		var titik_bayang := PackedVector2Array()
		for t in titik:
			titik_bayang.append(t + Vector2(3, 3))
		bayang_pita.polygon = titik_bayang
	banner.resized.connect(gambar_pita)
	baris.add_child(banner)
	# Jarak sesudah ekor pita, lalu pil Power hitam persis contoh:
	# sudut kecil, teks Titan putih TANPA outline, petir kuning kanan.
	var jarak := Control.new()
	jarak.custom_minimum_size = Vector2(34, 1)
	jarak.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	baris.add_child(jarak)
	var pil := PanelContainer.new()
	pil_power_panel = pil
	var sb_pil := _gaya_neo(HITAM, 4, 10, 5)
	sb_pil.content_margin_left = 12
	sb_pil.content_margin_right = 8
	sb_pil.content_margin_top = 5
	sb_pil.content_margin_bottom = 5
	pil.add_theme_stylebox_override("panel", sb_pil)
	pil.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var isi_pil := HBoxContainer.new()
	isi_pil.add_theme_constant_override("separation", 5)
	ikon_pil_panel = TextureRect.new()
	ikon_pil_panel.custom_minimum_size = Vector2(28, 28)
	ikon_pil_panel.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ikon_pil_panel.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	ikon_pil_panel.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	ikon_pil_panel.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ikon_pil_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ikon_pil_panel.visible = false
	isi_pil.add_child(ikon_pil_panel)
	label_power = _label("Power 0", 24, PUTIH)
	_font_card(label_power, 24, 0)
	label_power.autowrap_mode = TextServer.AUTOWRAP_OFF
	label_power.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	isi_pil.add_child(label_power)
	var petir := Control.new()
	petir_pil_panel = petir
	petir.custom_minimum_size = Vector2(26, 34)
	petir.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	petir.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var petir_outline := Polygon2D.new()
	petir_outline.color = HITAM
	petir_outline.polygon = PackedVector2Array([Vector2(16, 0),
			Vector2(3, 19), Vector2(10, 19), Vector2(6, 34),
			Vector2(23, 13), Vector2(15, 13), Vector2(22, 0)])
	petir_outline.scale = Vector2(1.18, 1.1)
	petir_outline.position = Vector2(-2, -2)
	petir.add_child(petir_outline)
	var petir_isi := Polygon2D.new()
	petir_isi.color = Color(1.0, 0.85, 0.0)
	petir_isi.polygon = petir_outline.polygon
	petir.add_child(petir_isi)
	isi_pil.add_child(petir)
	pil.add_child(isi_pil)
	baris.add_child(pil)
	return baris

func _tombol_overlay(teks: String, ikon: String) -> Button:
	var t := _tombol(teks, 14)
	# Warna overlay persis mockup: x2 kuning, AUTO hitam, sisanya putih.
	if teks == "x2":
		t.set_meta("warna_neo", KUNING)
	elif teks == "AUTO":
		t.set_meta("warna_neo", HITAM)
	else:
		t.set_meta("warna_neo", PUTIH)
	_gaya_tombol(t, false)
	# Semua tombol aktivitas/skill kotak sama persis, ikon sama besar.
	# 84px: kolom kiri tidak lagi menutupi hero/label namanya.
	t.custom_minimum_size = Vector2(84, 84)
	t.alignment = HORIZONTAL_ALIGNMENT_CENTER
	_pasang_ikon_tombol(t, ikon, 36)
	_atur_margin_ikon(t, 6)
	t.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
	t.modulate.a = 0.94
	return t



func _buat_overlay_arena() -> void:
	auto_skill = bool(state["idle"].get("autoSkill", true))
	kecepatan_level = clampi(int(state["idle"].get("kecepatanGame",
			2 if bool(state["idle"].get("kecepatanX2", false))
			or int(state["idle"].get("kecepatan", 1)) == 2 else 1)), 1, 3)
	kecepatan_x2 = kecepatan_level >= 2
	arena.kecepatan_game = float(kecepatan_level)
	# Timer boss tipis di tepi atas arena, tampil gelombang 10.
	bar_timer_boss = ProgressBar.new()
	bar_timer_boss.min_value = 0.0
	bar_timer_boss.max_value = 30.0
	bar_timer_boss.value = 30.0
	bar_timer_boss.show_percentage = false
	bar_timer_boss.set_anchors_preset(Control.PRESET_TOP_WIDE)
	bar_timer_boss.offset_left = 12
	bar_timer_boss.offset_right = -12
	bar_timer_boss.offset_top = 6
	bar_timer_boss.offset_bottom = 20
	bar_timer_boss.visible = false
	bar_timer_boss.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sb_timer_bg := _gaya_neo(PUTIH, 3, 8, 0)
	sb_timer_bg.content_margin_left = 3
	sb_timer_bg.content_margin_right = 3
	sb_timer_bg.content_margin_top = 3
	sb_timer_bg.content_margin_bottom = 3
	bar_timer_boss.add_theme_stylebox_override("background", sb_timer_bg)
	var sb_timer_isi := _gaya_neo(PINK, 0, 6, 0)
	sb_timer_isi.content_margin_left = 0
	sb_timer_isi.content_margin_right = 0
	sb_timer_isi.content_margin_top = 0
	sb_timer_isi.content_margin_bottom = 0
	bar_timer_boss.add_theme_stylebox_override("fill", sb_timer_isi)
	arena.add_child(bar_timer_boss)
	# Label Stage kuning kiri atas persis contoh; ketuk = pilihan mode.
	label_stage = _label("Stage 1-1", 28, PUTIH)
	_font_card(label_stage, 28, 11)
	label_stage.autowrap_mode = TextServer.AUTOWRAP_OFF
	label_stage.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var tombol_stage := _tombol("", 30)
	tombol_stage.set_meta("warna_neo", KUNING)
	tombol_stage.set_meta("tebal_neo", 4)
	tombol_stage.set_meta("radius_neo", 12)
	tombol_stage.set_meta("bayang_neo", 5)
	_gaya_tombol(tombol_stage, false)
	tombol_stage.custom_minimum_size = Vector2(208, 54)
	tombol_stage.set_anchors_preset(Control.PRESET_TOP_LEFT)
	tombol_stage.offset_left = 12
	tombol_stage.offset_top = 14
	tombol_stage.offset_right = 220
	tombol_stage.offset_bottom = 68
	_pasang_ikon_tombol(tombol_stage, _hd("atk"), 40)
	_atur_margin_ikon(tombol_stage, 8)
	tombol_stage.alignment = HORIZONTAL_ALIGNMENT_LEFT
	# Teks stage label terpisah di atas tombol biar bisa di-refresh.
	label_stage.set_anchors_preset(Control.PRESET_FULL_RECT)
	label_stage.offset_left = 54
	label_stage.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tombol_stage.add_child(label_stage)
	tombol_stage.pressed.connect(_popup_mode)
	arena.add_child(tombol_stage)
	# Kanan atas persis contoh: pause putih kotak kecil bar hitam TEBAL,
	# di bawahnya x2 kuning. Ukuran dari proporsi contoh (66px).
	tombol_jeda = _tombol("", 30)
	tombol_jeda.set_meta("warna_neo", PUTIH)
	tombol_jeda.set_meta("tebal_neo", 4)
	tombol_jeda.set_meta("radius_neo", 12)
	tombol_jeda.set_meta("bayang_neo", 5)
	tombol_jeda.set_meta("tanpa_outline", true)
	_gaya_tombol(tombol_jeda, false)
	tombol_jeda.custom_minimum_size = Vector2(66, 66)
	tombol_jeda.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	tombol_jeda.offset_left = -78
	tombol_jeda.offset_right = -12
	tombol_jeda.offset_top = 14
	tombol_jeda.offset_bottom = 80
	# Dua bar pause digambar sendiri (font "II" terlalu tipis vs contoh).
	var bar_jeda := HBoxContainer.new()
	bar_jeda.name = "BarJeda"
	bar_jeda.add_theme_constant_override("separation", 9)
	bar_jeda.set_anchors_preset(Control.PRESET_CENTER)
	bar_jeda.offset_left = -15
	bar_jeda.offset_right = 15
	bar_jeda.offset_top = -17
	bar_jeda.offset_bottom = 17
	bar_jeda.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for i in 2:
		var batang := Panel.new()
		var sb_batang := StyleBoxFlat.new()
		sb_batang.bg_color = HITAM
		sb_batang.set_corner_radius_all(4)
		batang.add_theme_stylebox_override("panel", sb_batang)
		batang.custom_minimum_size = Vector2(11, 34)
		batang.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bar_jeda.add_child(batang)
	tombol_jeda.add_child(bar_jeda)
	var segitiga := Polygon2D.new()
	segitiga.name = "SegitigaPlay"
	segitiga.color = HITAM
	segitiga.polygon = PackedVector2Array([Vector2(24, 17),
			Vector2(24, 49), Vector2(47, 33)])
	segitiga.visible = false
	tombol_jeda.add_child(segitiga)
	tombol_jeda.pressed.connect(func():
		jeda_game = not jeda_game
		arena.set_process(not jeda_game)
		bar_jeda.visible = not jeda_game
		segitiga.visible = jeda_game)
	arena.add_child(tombol_jeda)
	tombol_x2 = _tombol("x%d" % kecepatan_level, 31)
	tombol_x2.set_meta("warna_neo", KUNING)
	tombol_x2.set_meta("tebal_neo", 4)
	tombol_x2.set_meta("radius_neo", 12)
	tombol_x2.set_meta("bayang_neo", 5)
	tombol_x2.set_meta("tanpa_outline", true)
	tombol_x2.set_meta("margin_ikon_kecil", 2)
	_gaya_tombol(tombol_x2, false)
	_font_card(tombol_x2, 31, 0)
	tombol_x2.autowrap_mode = TextServer.AUTOWRAP_OFF
	tombol_x2.clip_text = false
	tombol_x2.custom_minimum_size = Vector2(66, 58)
	tombol_x2.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	tombol_x2.offset_left = -78
	tombol_x2.offset_right = -12
	tombol_x2.offset_top = 92
	tombol_x2.offset_bottom = 150
	tombol_x2.pressed.connect(func():
		kecepatan_level = kecepatan_level % 3 + 1
		kecepatan_x2 = kecepatan_level >= 2
		arena.kecepatan_game = float(kecepatan_level)
		tombol_x2.text = "x%d" % kecepatan_level
		state["idle"]["kecepatanGame"] = kecepatan_level
		state["idle"]["kecepatanX2"] = kecepatan_level == 2
		_simpan_save()
		_segarkan_bar())
	arena.add_child(tombol_x2)
	# Kiri bawah: AUTO pill hitam kecil persis contoh.
	bar_skill = HBoxContainer.new()
	bar_skill.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	bar_skill.offset_left = 12
	bar_skill.offset_top = -52
	bar_skill.offset_right = 130
	bar_skill.offset_bottom = -12
	arena.add_child(bar_skill)
	# Kanan bawah persis contoh: bar Wave track KREM, isi lime
	# beroutline hitam, teks Titan hitam "Wave 1/10", bintang emas
	# besar menimpa ujung kanan bar.
	bar_wave = ProgressBar.new()
	bar_wave.min_value = 0.0
	bar_wave.max_value = 10.0
	bar_wave.value = 4.0
	bar_wave.show_percentage = false
	bar_wave.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	bar_wave.offset_left = -292
	bar_wave.offset_right = -34
	bar_wave.offset_top = -38
	bar_wave.offset_bottom = -14
	bar_wave.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sb_wave := _gaya_neo(PUTIH, 4, 12, 4)
	sb_wave.content_margin_left = 3
	sb_wave.content_margin_right = 3
	sb_wave.content_margin_top = 3
	sb_wave.content_margin_bottom = 3
	bar_wave.add_theme_stylebox_override("background", sb_wave)
	var sb_wave_isi := _gaya_neo(HIJAU_LIME, 0, 9, 0)
	sb_wave_isi.shadow_size = 0
	sb_wave_isi.content_margin_left = 0
	sb_wave_isi.content_margin_right = 0
	sb_wave_isi.content_margin_top = 0
	sb_wave_isi.content_margin_bottom = 0
	bar_wave.add_theme_stylebox_override("fill", sb_wave_isi)
	arena.add_child(bar_wave)
	label_wave = _label("Wave 1/10", 20, HITAM)
	_font_card(label_wave, 20, 5, Color(1, 1, 1, 0.85))
	label_wave.autowrap_mode = TextServer.AUTOWRAP_OFF
	label_wave.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	label_wave.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label_wave.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	label_wave.offset_left = -292
	label_wave.offset_right = -60
	label_wave.offset_top = -42
	label_wave.offset_bottom = -12
	label_wave.mouse_filter = Control.MOUSE_FILTER_IGNORE
	arena.add_child(label_wave)
	var bintang_wave := TextureRect.new()
	bintang_wave.texture = _ikon(_hd("bintang"))
	bintang_wave.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bintang_wave.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	bintang_wave.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	bintang_wave.offset_left = -52
	bintang_wave.offset_right = -8
	bintang_wave.offset_top = -50
	bintang_wave.offset_bottom = -6
	bintang_wave.mouse_filter = Control.MOUSE_FILTER_IGNORE
	arena.add_child(bintang_wave)
	_segarkan_bar_skill(true)


## Pilihan mode dari label Stage: PUSH/FARM/Peti AFK/Hemat Daya.
func _popup_mode() -> void:
	# Sheet border grup 10: kartu PUSH kuning / FARM biru berdampingan
	# + frame Hemat Daya hitam border hijau. Isi/fungsi mode lama tetap.
	_buka_popup("Mode")
	var farm_aktif := bool(state["idle"].get("modeFarm", false))
	var baris_mode := HBoxContainer.new()
	baris_mode.add_theme_constant_override("separation", 14)
	tombol_push = _kartu_mode_sheet("PUSH", "Maju Cepat\nStage " \
			+ Ekonomi.nama_stage(int(state["idle"].get("tertinggi", 1))),
			KUNING, not farm_aktif, func():
			popup.visible = false
			_ganti_mode(false))
	baris_mode.add_child(tombol_push)
	tombol_farm = _kartu_mode_sheet("FARM", "Ulang Stage\nStage " \
			+ Ekonomi.nama_stage(maxi(1,
			int(state["idle"].get("stageFarm",
			int(state["idle"].get("tertinggi", 1)) - 1)))),
			BIRU, farm_aktif, func():
			popup.visible = false
			_ganti_mode(true))
	baris_mode.add_child(tombol_farm)
	popup_isi.add_child(baris_mode)
	popup_isi.add_child(_frame_hemat_daya_sheet())
	_tombol_popup("Peti AFK", _popup_peti_afk)
	_tombol_popup("Koleksi Monster", _popup_koleksi)
	_tombol_popup("Koleksi Equip", func():
		popup.visible = false
		_tampilkan_tab("Equip"))
	_tutup_popup_tombol()


## Kartu PUSH/FARM sheet border: warna nabrak, subjudul kecil,
## badge centang putih di pojok kalau mode itu yang aktif.
func _kartu_mode_sheet(judul: String, sub: String, warna: Color,
		aktif: bool, aksi: Callable) -> Button:
	var t := _tombol_neo("", warna, aksi, 132, 40, "", warna == BIRU)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var judul_l := _label_neo(judul, 40, PUTIH if warna == BIRU else HITAM,
			10 if warna == BIRU else 0, HORIZONTAL_ALIGNMENT_CENTER)
	judul_l.set_anchors_preset(Control.PRESET_TOP_WIDE)
	judul_l.offset_top = 8
	judul_l.offset_bottom = 58
	t.add_child(judul_l)
	var l := _label_neo(sub, 21, PUTIH if warna == BIRU else HITAM,
			6 if warna == BIRU else 0, HORIZONTAL_ALIGNMENT_CENTER)
	l.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	l.offset_top = -62
	l.offset_bottom = -8
	t.add_child(l)
	if aktif:
		var badge := PanelContainer.new()
		var sb := _gaya_neo(PUTIH, 4, 22, 3)
		sb.content_margin_left = 0
		sb.content_margin_right = 0
		sb.content_margin_top = 0
		sb.content_margin_bottom = 0
		badge.add_theme_stylebox_override("panel", sb)
		badge.custom_minimum_size = Vector2(44, 44)
		badge.set_anchors_preset(Control.PRESET_TOP_RIGHT)
		badge.offset_left = -52
		badge.offset_right = -8
		badge.offset_top = -14
		badge.offset_bottom = 30
		badge.z_index = 6
		badge.mouse_filter = MOUSE_FILTER_IGNORE
		var centang := _label_neo("✓", 30, HIJAU_LIME, 0,
				HORIZONTAL_ALIGNMENT_CENTER)
		badge.add_child(centang)
		t.add_child(badge)
	return t


## Frame Hemat Daya sheet border: hitam, border hijau lime, toggle
## OFF/ON kanan, garis status hijau. Fungsi sama tombol MENU lama.
func _frame_hemat_daya_sheet() -> Control:
	var panel := PanelContainer.new()
	var sb := _gaya_neo(Color(0.08, 0.10, 0.08), 5, 18, 6)
	sb.border_color = HIJAU_LIME
	panel.add_theme_stylebox_override("panel", sb)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 8)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 10)
	baris.add_child(_gambar_neo(_hd("skill-petir"), Vector2(40, 40)))
	var judul := _label_neo("Hemat Daya", 30, PUTIH, 8)
	judul.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	baris.add_child(judul)
	var toggle := _tombol_neo("ON" if hemat_daya else "OFF",
			HIJAU_LIME if hemat_daya else Color(0.45, 0.45, 0.45),
			func():
				hemat_daya = not hemat_daya
				if arena:
					arena.atur_hemat_daya(hemat_daya)
				Engine.max_fps = 30 if hemat_daya else 60
				_segarkan_bar()
				_popup_mode(), 52, 26, "", true)
	toggle.custom_minimum_size = Vector2(118, 52)
	toggle.set_meta("radius_neo", 26)
	_gaya_tombol(toggle, false)
	baris.add_child(toggle)
	kolom.add_child(baris)
	for lebar in [1.0, 0.72, 0.45]:
		var garis := PanelContainer.new()
		var sb_g := _gaya_neo(HIJAU_LIME, 0, 4, 0)
		sb_g.shadow_size = 0
		sb_g.content_margin_left = 0
		sb_g.content_margin_right = 0
		sb_g.content_margin_top = 0
		sb_g.content_margin_bottom = 0
		garis.add_theme_stylebox_override("panel", sb_g)
		garis.custom_minimum_size = Vector2(0, 7)
		garis.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		garis.modulate.a = lebar
		garis.mouse_filter = MOUSE_FILTER_IGNORE
		kolom.add_child(garis)
	var ket := _label_neo("Mode Hemat Aktif di Arena" if hemat_daya \
			else "FPS 30 + efek dikurangi saat aktif", 20,
			HIJAU_LIME, 0, HORIZONTAL_ALIGNMENT_RIGHT)
	kolom.add_child(ket)
	panel.add_child(kolom)
	return panel


func _tombol_popup_baru(teks: String, aksi: Callable) -> Button:
	var t := _tombol(teks, 23)
	t.custom_minimum_size = Vector2(0, 68)
	_pasang_ikon_tombol(t, _ikon_untuk_teks(teks), 40)
	t.alignment = HORIZONTAL_ALIGNMENT_LEFT
	t.pressed.connect(aksi)
	popup_isi.add_child(t)
	return t

func _elemen_skill(id_skill: String) -> String:
	if id_skill in ["petir", "badai", "angin"]:
		return "petir"
	if id_skill in ["danau", "sungai", "cermin", "kabut"]:
		return "air"
	if id_skill in ["tungku", "fajar"]:
		return "api"
	return "tebasan"


func _ikon_skill(id_skill: String) -> String:
	match _elemen_skill(id_skill):
		"petir":
			return _hd("skill-petir")
		"air":
			return _hd("skill-air")
		"api":
			return _hd("skill-api")
	return _hd("skill-sembuh")


func _nama_skill(id_skill: String) -> String:
	for pasangan in KATALOG_SKILL:
		if str(pasangan[0]) == id_skill:
			return str(pasangan[1])
	return id_skill



func _segarkan_bar_skill(paksa := false) -> void:
	if bar_skill == null:
		return
	var tanda := str(auto_skill)
	if not paksa and tanda == _skill_tanda:
		return
	_skill_tanda = tanda
	for anak in bar_skill.get_children():
		bar_skill.remove_child(anak)
		anak.queue_free()
	_tombol_skill = []
	# AUTO pill hitam KECIL kiri bawah persis contoh: teks Titan lime
	# "AUTO ..." titik kecil, garis putih tipis di dalam, bayangan
	# keras. Skill jalan sendiri saat AUTO nyala (slot di tab Skill).
	tombol_auto = _tombol("AUTO ...", 23)
	tombol_auto.set_meta("warna_neo", HITAM)
	tombol_auto.set_meta("tebal_neo", 3)
	tombol_auto.set_meta("radius_neo", 12)
	tombol_auto.set_meta("bayang_neo", 4)
	tombol_auto.set_meta("tanpa_outline", true)
	_gaya_tombol(tombol_auto, false)
	_font_card(tombol_auto, 23, 0)
	for keadaan in ["normal", "hover", "pressed", "focus", "disabled"]:
		var sb_auto: StyleBoxFlat = tombol_auto.get_theme_stylebox(keadaan)
		if sb_auto:
			sb_auto.border_color = PUTIH
			sb_auto.content_margin_left = 6
			sb_auto.content_margin_right = 6
			sb_auto.content_margin_top = 2
			sb_auto.content_margin_bottom = 2
	var warna_auto := HIJAU_LIME if auto_skill else Color(0.55, 0.55, 0.55)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		tombol_auto.add_theme_color_override(keadaan, warna_auto)
	tombol_auto.custom_minimum_size = Vector2(118, 40)
	tombol_auto.autowrap_mode = TextServer.AUTOWRAP_OFF
	tombol_auto.clip_text = false
	tombol_auto.pressed.connect(func():
		auto_skill = not auto_skill
		state["idle"]["autoSkill"] = auto_skill
		_simpan_save()
		_segarkan_bar_skill(true))
	bar_skill.add_child(tombol_auto)

func _pakai_skill_slot(id_skill: String) -> bool:
	if float(_skill_cooldown.get(id_skill, 0.0)) > 0.0:
		return false
	if not arena.serang_skill_manual(_elemen_skill(id_skill),
			_nama_skill(id_skill)):
		return false
	_skill_cooldown[id_skill] = 8.0 * arena.pengali_jeda_serang
	return true


func _ganti_mode(farm: bool) -> void:
	if not run_dungeon.is_empty():
		_popup_sederhana("Mode", "Keluar dungeon dulu untuk ganti mode.")
		return
	var tertinggi := int(state["idle"].get("tertinggi", 1))
	if farm and tertinggi <= 1:
		_popup_sederhana("FARM", "Lolos Stage 1-1 dulu untuk mode Farm.")
		return
	state["idle"]["modeFarm"] = farm
	if farm:
		var sf := clampi(int(state["idle"].get("stageFarm", tertinggi - 1)),
				1, maxi(1, tertinggi - 1))
		state["idle"]["stageFarm"] = sf
		arena.stage = sf
	else:
		arena.stage = tertinggi
	arena.gelombang = 1
	arena.mode_farm = farm
	arena.monster_hp_maks = 40.0 * pow(1.15, arena.stage - 1)
	arena.monster_hp = arena.monster_hp_maks
	# Loadout ikut mode (push/farm) bila presetnya ada.
	_sinkron_ke_eko()
	var h: Dictionary = equip_sys.terapkan_loadout("farm" if farm else "push")
	if not h.is_empty():
		state["idle"]["skillPasang"] = h.get("skill", [])
		state["idle"]["temanPasang"] = h.get("teman", [])
		_sinkron_dari_eko()
	_simpan_save()
	_segarkan_bar()
	_popup_sederhana("FARM" if farm else "PUSH",
			("FARM Stage " + Ekonomi.nama_stage(arena.stage)
			+ " · berburu aman, stage tidak naik.") if farm else
			("PUSH Stage " + Ekonomi.nama_stage(arena.stage)
			+ " · kejar boss berikutnya!"))


func _beri_exp(n: int) -> void:
	if int(state.get("lv", 1)) >= 100:
		return
	var xp := int(state.get("xp", state.get("exp", 0))) + maxi(1, n)
	var lv_awal := int(state.get("lv", 1))
	var lv := lv_awal
	while lv < 100 and xp >= int(round(90.0 * pow(1.25, lv - 1))):
		xp -= int(round(90.0 * pow(1.25, lv - 1)))
		lv += 1
	state["lv"] = lv
	if lv > lv_awal:
		var job_aktif := str(state.get("class", "pedang")).to_lower()
		var job_lv: Dictionary = state.get("jobLv", {})
		job_lv[job_aktif] = mini(100, maxi(int(job_lv.get(job_aktif, 1)), lv))
		state["jobLv"] = job_lv
	state["xp"] = xp
	state["exp"] = xp
	if arena:
		arena.level_pemain = lv
	if lv > lv_awal:
		_tampilkan_naik_level(lv)


func _drop_equip(boss: bool, stage_kalah: int) -> void:
	if eko == null:
		return
	var peluang := 1.0 if boss else 0.03
	if rng_ui.randf() >= peluang:
		return
	_sinkron_ke_eko()
	var b := equip_sys.buat_barang(
			EquipSys.tingkat_barang(stage_kalah, eko.rng),
			{"sulit": boss, "min_langka": boss and stage_kalah % 10 == 0})
	if not equip_sys.masuk_tas(b):
		var antrean: Array = state["idle"].get("antrean", [])
		antrean.append(b)
		state["idle"]["antrean"] = antrean
	_sinkron_dari_eko()


func _hitung_offline() -> Dictionary:
	var terakhir := int(state["idle"].get("terakhir", 0))
	if terakhir <= 0:
		return {}
	var menit := int((Time.get_unix_time_from_system() * 1000.0 - terakhir) / 60000.0)
	if menit < 5:
		return {}
	menit = mini(menit, 480)
	var s := maxi(1, int(state["idle"].get("tertinggi", 1)) - 1)
	return {"menit": menit, "stage": s,
		"gold": int(round(10.0 * pow(1.14, s - 1) * 9.0 * menit * 0.5)),
		"exp": int(round(6.0 * pow(1.13, s - 1) * 6.0 * menit * 0.5)),
		"batu": mini(16, menit / 30), "equip": mini(4, menit / 120)}


func _popup_offline() -> void:
	var o := _offline_pending
	_buka_popup("Hadiahmu!")
	popup_isi.add_child(_baris_kotak_hadiah([
		[_hd("gold"), "+" + Ekonomi.fmt(float(o["gold"]))],
		[_hd("bintang"), "+" + Ekonomi.fmt(float(o["exp"])) + " EXP"],
		[_hd("kristal"), "x%d" % int(o["batu"])],
		[_hd("armor"), "x%d" % int(o["equip"])]]))
	popup_isi.add_child(_label(
			"Karaktermu tetap berburu di Stage %s selama %d menit (maks 8 jam)." % [
			Ekonomi.nama_stage(int(o["stage"])), int(o["menit"])], 24, TEKS))
	var klaim := _tombol_neo("Klaim", HIJAU_LIME, func():
		gold += int(o["gold"])
		state["batuTempa"] = int(state.get("batuTempa", 0)) + int(o["batu"])
		_beri_exp(int(o["exp"]))
		for i in int(o["equip"]):
			_drop_equip(true, int(o["stage"]))
		_offline_pending = {}
		state["idle"]["petiT"] = int(Time.get_unix_time_from_system() * 1000.0)
		_simpan_save()
		_segarkan_bar()
		popup.visible = false
		_toast("Hadiah offline diklaim!", "berhasil"), 72, 34, "", true)
	popup_isi.add_child(klaim)
	_tutup_popup_tombol()


func _popup_peti_afk() -> void:
	var peti_t := int(state["idle"].get("petiT", 0))
	var menit := 0
	if peti_t > 0:
		menit = clampi(int((Time.get_unix_time_from_system() * 1000.0 - peti_t)
				/ 60000.0), 0, 480)
	_buka_popup("Hadiahmu!")
	popup_isi.add_child(_baris_kotak_hadiah([
		[_hd("gold"), "Gold"], [_hd("bintang"), "EXP"],
		[_hd("kristal"), "Batu"], [_hd("peti"), "Equip"]]))
	popup_isi.add_child(_label(
			"Peti AFK terisi %d/480 menit. Klaim sesudah 30 menit: gold, EXP, Batu Tempa, equip tiap 2 jam." % menit,
			24, TEKS))
	_tombol_popup("Klaim Peti AFK", func():
		if menit < 30:
			_popup_sederhana("Peti AFK", "Peti belum siap — tunggu sampai 30 menit.")
			return
		var s := maxi(1, int(state["idle"].get("tertinggi", 1)) - 1)
		gold += int(round(10.0 * pow(1.14, s - 1) * 9.0 * menit * 0.5))
		_beri_exp(int(round(6.0 * pow(1.13, s - 1) * 6.0 * menit * 0.5)))
		state["batuTempa"] = int(state.get("batuTempa", 0)) + mini(16, menit / 30)
		for i in mini(4, menit / 120):
			_drop_equip(true, s)
		state["idle"]["petiT"] = int(Time.get_unix_time_from_system() * 1000.0)
		_simpan_save()
		_segarkan_bar()
		_popup_sederhana("Peti AFK", "Peti AFK diklaim. Peti mulai terisi lagi."))
	_tombol_popup("Hadiah Cepat 2 Jam", _hadiah_cepat)
	_tutup_popup_tombol()


func _hadiah_cepat() -> void:
	_ke_state()
	QuestSys.reset_harian(state, _tanggal())
	var a: Dictionary = state["idle"]
	if str(a.get("cepatHari", "")) != _tanggal():
		a["cepatHari"] = _tanggal()
		a["cepatPakai"] = 0
		a["cepatBonus"] = 0
	if int(a.get("tertinggi", 1)) <= 15:
		_popup_sederhana("Hadiah Cepat",
				"Hadiah Cepat terbuka sesudah lolos Stage 2-5.")
		return
	var harian: Dictionary = a.get("harian", {})
	var jatah := 1 + (1 if int(harian.get("poin", 0)) >= 60 else 0) \
			+ (1 if int((harian.get("progres", {}) as Dictionary).get("dungeon", 0)) >= 1 else 0)
	if int(a.get("cepatPakai", 0)) >= jatah:
		_popup_sederhana("Hadiah Cepat",
				"Jatah hari ini habis (%d). +1 dari quest 60 poin, +1 dari dungeon. Reset tengah malam." % jatah)
		return
	a["cepatPakai"] = int(a.get("cepatPakai", 0)) + 1
	var s := maxi(1, int(a.get("tertinggi", 1)) - 1)
	var g := int(round(10.0 * pow(1.14, s - 1) * 9.0 * 120.0))
	gold += g
	state["batuTempa"] = int(state.get("batuTempa", 0)) + 4
	_beri_exp(int(round(6.0 * pow(1.13, s - 1) * 6.0 * 120.0)))
	_drop_equip(true, s)
	_simpan_save()
	_segarkan_bar()
	_popup_sederhana("Hadiah Cepat",
			"Hadiah Cepat 2 jam: +%s gold, EXP, +4 Batu Tempa, 1 equip. Sisa %d." % [
			Ekonomi.fmt(float(g)), jatah - int(a["cepatPakai"])])


func _input(event: InputEvent) -> void:
	# Scroll sentuh isi menu: geser jari di atas tombol tetap menggeser
	# panel (bawaan ScrollContainer kalah oleh tombol), dan lepas jari
	# sesudah geser tidak ikut menekan tombol di bawahnya.
	if event is InputEventScreenTouch:
		if event.pressed:
			_scroll_target = null
			_scroll_geser = false
			_scroll_mulai = event.position
			if popup and popup.visible and gulir_popup \
					and gulir_popup.get_global_rect().has_point(event.position):
				_scroll_target = gulir_popup
			elif layar_karakter and layar_karakter.visible \
					and layar_karakter.get_global_rect().has_point(event.position):
				_scroll_target = layar_karakter
			elif gulir_isi and gulir_isi.get_global_rect().has_point(event.position):
				_scroll_target = gulir_isi
		else:
			if _scroll_geser:
				get_viewport().set_input_as_handled()
				_scroll_sisa = _scroll_target
			_scroll_target = null
			_scroll_geser = false
	elif event is InputEventScreenDrag and _scroll_target:
		if not _scroll_geser and absf(event.position.y - _scroll_mulai.y) > 14.0:
			_scroll_geser = true
		if _scroll_geser:
			_scroll_target.scroll_vertical -= int(event.relative.y * 0.45)
			_scroll_kecepatan = clampf(-event.relative.y * 18.0, -700.0, 700.0)
			get_viewport().set_input_as_handled()



## Avatar bust close-up persis contoh: crop kepala+badan hero HD,
## bukan full-body kecil / lengan kepotong tepi kotak.
func _tekstur_avatar(job: String) -> Texture2D:
	var atlas := AtlasTexture.new()
	# Crop bust kepala-bahu dari sprite diam, persis avatar contoh
	# (bukan profil samping kepotong tepi).
	atlas.atlas = load("res://assets/player/player-%s-diam.png" % job)
	atlas.region = Rect2(90, 0, 330, 330)
	return atlas


## Lebar isi EXP: inset 3px = persis tebal border track,
## jadi isi nempel ke sisi dalam border tanpa space putih
## dan tanpa menimpa border. Ujung kanan 3 + (lebar - 6) * p.
func _atur_isi_exp(persen: int) -> void:
	if not isi_exp:
		return
	var p := clampf(float(persen) / 100.0, 0.0, 1.0)
	isi_exp.visible = p > 0.0
	isi_exp.anchor_left = 0.0
	isi_exp.anchor_top = 0.0
	isi_exp.anchor_bottom = 1.0
	isi_exp.anchor_right = p
	isi_exp.offset_left = 3
	isi_exp.offset_top = 3
	isi_exp.offset_bottom = -3
	isi_exp.offset_right = 3.0 - 6.0 * p


## Bar atas persis contoh: avatar biru | kotak pink Lv+nama+EXP |
## gold/gem putih tombol + | MENU pink hamburger.
func _buat_bar_atas() -> Control:
	var bar := HBoxContainer.new()
	bar.add_theme_constant_override("separation", 14)
	bar.custom_minimum_size = Vector2(0, 120)
	var nama := str(state.get("namaPemain", ""))
	if nama == "":
		nama = "Foza"
	var job := str(state.get("class", "pedang")).to_lower()
	if job not in ["pedang", "busur", "tongkat"]:
		job = "pedang"
	# Avatar kotak biru: hero HD BESAR memenuhi kotak (covered),
	# ketuk = info karakter. Persis mockup, bukan sprite kecil.
	var avatar := _tombol("", 20)
	avatar.set_meta("warna_neo", BIRU)
	_gaya_tombol(avatar, false)
	avatar.custom_minimum_size = Vector2(116, 120)
	avatar.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	avatar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	avatar.clip_contents = true
	avatar_gambar = TextureRect.new()
	avatar_gambar.texture = _tekstur_avatar(job)
	avatar_gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	avatar_gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	avatar_gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	avatar_gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	# JANGAN pakai clip_children di avatar: di HP Sai gambarnya hilang
	# total (clip alpha gagal di GPU-nya). Langsung full-rect di dalam
	# border, clip_contents tombol yang motong kelebihannya.
	avatar_gambar.custom_minimum_size = Vector2(106, 110)
	avatar_gambar.set_anchors_preset(Control.PRESET_FULL_RECT)
	avatar_gambar.offset_left = 5
	avatar_gambar.offset_right = -5
	avatar_gambar.offset_top = 5
	avatar_gambar.offset_bottom = -5
	avatar.add_child(avatar_gambar)
	tombol_avatar = avatar
	avatar.pressed.connect(_popup_info_karakter)
	bar.add_child(avatar)
	# Kotak pink nama: badge Lv kuning nempel atas, nama BESAR putih
	# outline hitam tebal, bar EXP hijau + teks EXP di dalam bar.
	var karakter := _tombol("", 20)
	karakter.set_meta("warna_neo", PINK)
	_gaya_tombol(karakter, false)
	karakter.custom_minimum_size = Vector2(206, 120)
	karakter.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	karakter.size_flags_vertical = Control.SIZE_SHRINK_CENTER
# clip mati: badge Lv nempel melewati tepi atas persis mockup.
	karakter.clip_contents = false
	karakter.pressed.connect(_popup_info_karakter)
	tombol_karakter = karakter
	var badge := PanelContainer.new()
	var sb_badge := _gaya_neo(KUNING, 3, 8, 3)
	sb_badge.content_margin_left = 8
	sb_badge.content_margin_right = 8
	sb_badge.content_margin_top = 2
	sb_badge.content_margin_bottom = 2
	badge.add_theme_stylebox_override("panel", sb_badge)
	badge.position = Vector2(10, -13)
	badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	label_lv = _label("Lv.1", 21, HITAM)
	_font_card(label_lv, 21, 0)
	label_lv.autowrap_mode = TextServer.AUTOWRAP_OFF
	badge.add_child(label_lv)
	karakter.add_child(badge)
	label_nama = _label(nama, 50, PUTIH)
	_font_card(label_nama, 50, 15)
	label_nama.autowrap_mode = TextServer.AUTOWRAP_OFF
	label_nama.set_anchors_preset(Control.PRESET_TOP_WIDE)
	label_nama.offset_left = 12
	label_nama.offset_right = -6
	label_nama.offset_top = 20
	label_nama.offset_bottom = 78
	label_nama.mouse_filter = Control.MOUSE_FILTER_IGNORE
	karakter.add_child(label_nama)
	# Bar EXP manual (track Panel + isi Panel), BUKAN ProgressBar:
	# isi ProgressBar digambar menimpa border track di sisi yang
	# terisi, jadi kelihatan "di luar border" (keluhan Sai dua
	# kali). Isi di sini di-inset 4px dari semua sisi track,
	# border hitam 3px selalu utuh mengelilingi bar.
	bar_exp = Panel.new()
	bar_exp.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	bar_exp.offset_left = 10
	bar_exp.offset_right = -10
	bar_exp.offset_top = -34
	bar_exp.offset_bottom = -10
	bar_exp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sb_exp := _gaya_neo(PUTIH, 3, 10, 0)
	sb_exp.content_margin_left = 0
	sb_exp.content_margin_right = 0
	sb_exp.content_margin_top = 0
	sb_exp.content_margin_bottom = 0
	sb_exp.shadow_size = 0
	sb_exp.shadow_offset = Vector2.ZERO
	bar_exp.add_theme_stylebox_override("panel", sb_exp)
	karakter.add_child(bar_exp)
	isi_exp = Panel.new()
	isi_exp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sb_exp_isi := _gaya_neo(HIJAU_LIME, 0, 7, 0)
	sb_exp_isi.content_margin_left = 0
	sb_exp_isi.content_margin_right = 0
	sb_exp_isi.content_margin_top = 0
	sb_exp_isi.content_margin_bottom = 0
	sb_exp_isi.shadow_size = 0
	sb_exp_isi.shadow_offset = Vector2.ZERO
	isi_exp.add_theme_stylebox_override("panel", sb_exp_isi)
	bar_exp.add_child(isi_exp)
	_atur_isi_exp(0)
	label_exp = _label("EXP 0%", 17, HITAM)
	_font_card(label_exp, 17, 4, Color(1, 1, 1, 0.95))
	label_exp.autowrap_mode = TextServer.AUTOWRAP_OFF
	# Tulisan EXP persis di tengah bar: rect label sama persis
	# dengan rect bar_exp, rata tengah mendatar + tegak.
	label_exp.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	label_exp.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label_exp.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	label_exp.offset_left = 10
	label_exp.offset_right = -10
	label_exp.offset_top = -34
	label_exp.offset_bottom = -10
	label_exp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	karakter.add_child(label_exp)
	bar.add_child(karakter)
	# Gold/gem: dua pil putih BESAR, ikon besar kiri, angka chunky
	# kanan, tombol + warna besar. Persis mockup.
	var mata_uang := VBoxContainer.new()
	mata_uang.add_theme_constant_override("separation", 8)
	mata_uang.custom_minimum_size = Vector2(206, 120)
	mata_uang.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	mata_uang.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	label_gold = _label("", 29, HITAM)
	label_gem = _label("", 29, HITAM)
	for pasangan in [[label_gold, "res://assets/ikon-hd/gold.png", HIJAU_LIME],
			[label_gem, "res://assets/ikon-hd/gem.png", PINK]]:
		var pil := PanelContainer.new()
		pil.custom_minimum_size = Vector2(206, 56)
		var sb_pil := _gaya_neo(PUTIH, 4, 12, 5)
		sb_pil.content_margin_left = 5
		# Margin kanan 6: tombol + kanan sedikit saja dari
		# posisi margin 8, tetap tidak mepet border kanan pil.
		sb_pil.content_margin_right = 6
		sb_pil.content_margin_top = 2
		sb_pil.content_margin_bottom = 2
		pil.add_theme_stylebox_override("panel", sb_pil)
		var baris_uang := HBoxContainer.new()
		baris_uang.add_theme_constant_override("separation", 3)
		var ikon_uang := TextureRect.new()
		ikon_uang.texture = load(str(pasangan[1]))
		ikon_uang.custom_minimum_size = Vector2(44, 44)
		ikon_uang.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ikon_uang.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		ikon_uang.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
		ikon_uang.mouse_filter = Control.MOUSE_FILTER_IGNORE
		baris_uang.add_child(ikon_uang)
		var l: Label = pasangan[0]
		_font_card(l, 29, 0)
		l.autowrap_mode = TextServer.AUTOWRAP_OFF
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		baris_uang.add_child(l)
		var tambah := _tombol("+", 36)
		tambah.set_meta("warna_neo", pasangan[2])
		tambah.set_meta("tebal_neo", 4)
		tambah.set_meta("radius_neo", 10)
		tambah.set_meta("bayang_neo", 4)
		tambah.set_meta("tanpa_outline", true)
		_gaya_tombol(tambah, false)
		_font_card(tambah, 36, 0)
		tambah.custom_minimum_size = Vector2(46, 46)
		tambah.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		for keadaan in ["normal", "hover", "pressed", "focus", "disabled"]:
			var sb_tambah := tambah.get_theme_stylebox(keadaan)
			if sb_tambah:
				sb_tambah.content_margin_left = 0
				sb_tambah.content_margin_right = 0
				sb_tambah.content_margin_top = 0
				sb_tambah.content_margin_bottom = 0
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			tambah.add_theme_color_override(keadaan, HITAM)
		tambah.pressed.connect(func(): _tampilkan_tab("Shop"))
		baris_uang.add_child(tambah)
		pil.add_child(baris_uang)
		mata_uang.add_child(pil)
	bar.add_child(mata_uang)
	# MENU pink BESAR: hamburger 3 bar putih outline hitam + teks
	# MENU chunky putih outline tebal. Teks tombol tetap "MENU"
	# (transparan, yang tampil label anak) biar tes lama jalan.
	var menu := _tombol("MENU", 20)
	menu.set_meta("warna_neo", PINK)
	menu.set_meta("teks_transparan", true)
	_gaya_tombol(menu, false)
	menu.custom_minimum_size = Vector2(118, 120)
	menu.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	menu.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_atur_margin_ikon(menu, 4)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		menu.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
	menu.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	var isi_menu := VBoxContainer.new()
	isi_menu.set_anchors_preset(Control.PRESET_FULL_RECT)
	isi_menu.offset_top = 13
	isi_menu.offset_bottom = -8
	isi_menu.add_theme_constant_override("separation", 7)
	isi_menu.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for i in 3:
		var baris_burger := HBoxContainer.new()
		baris_burger.alignment = BoxContainer.ALIGNMENT_CENTER
		baris_burger.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var garis := Panel.new()
		var sb_garis := StyleBoxFlat.new()
		sb_garis.bg_color = PUTIH
		sb_garis.border_color = HITAM
		sb_garis.set_border_width_all(3)
		sb_garis.set_corner_radius_all(6)
		garis.add_theme_stylebox_override("panel", sb_garis)
		garis.custom_minimum_size = Vector2(64, 14)
		garis.mouse_filter = Control.MOUSE_FILTER_IGNORE
		baris_burger.add_child(garis)
		isi_menu.add_child(baris_burger)
	var label_menu := _label("MENU", 32, PUTIH)
	_font_card(label_menu, 32, 13)
	label_menu.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	label_menu.autowrap_mode = TextServer.AUTOWRAP_OFF
	label_menu.mouse_filter = Control.MOUSE_FILTER_IGNORE
	isi_menu.add_child(label_menu)
	menu.add_child(isi_menu)
	menu.pressed.connect(_popup_menu)
	bar.add_child(menu)
	return bar

func _buat_tab() -> Control:
	var grid := GridContainer.new()
	grid.columns = 5
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	for nama in TAB_NAMA:
		var t := _tombol(nama, 18)
		t.set_meta("warna_neo", WARNA_TAB[nama])
		t.set_meta("teks_transparan", true)
		t.set_meta("tebal_neo", 5)
		t.set_meta("radius_neo", 14)
		t.set_meta("bayang_neo", 6)
		_gaya_tombol(t, false)
		t.custom_minimum_size = Vector2(0, 126)
		t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		_atur_margin_ikon(t, 4)
		# Teks tombol transparan (tes lama baca .text), yang tampil
		# ikon BESAR memenuhi tombol + label chunky di bawahnya.
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
		t.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
		var ikon_tab := TextureRect.new()
		ikon_tab.texture = _ikon_potong(str(IKON_TAB[nama]))
		ikon_tab.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ikon_tab.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		ikon_tab.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
		ikon_tab.set_anchors_preset(Control.PRESET_TOP_WIDE)
		ikon_tab.offset_left = 20
		ikon_tab.offset_right = -20
		ikon_tab.offset_top = 14
		ikon_tab.offset_bottom = 80
		ikon_tab.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(ikon_tab)
		var ukuran_label := 22 if nama.length() > 6 else 24
		# Semua label tab sama persis, termasuk Teman/Shop yang
		# kartunya putih: teks putih Titan One outline hitam tebal.
		var label_tab := _label(nama, ukuran_label, PUTIH)
		_font_card(label_tab, ukuran_label, 13, HITAM)
		label_tab.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		label_tab.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		label_tab.autowrap_mode = TextServer.AUTOWRAP_OFF
		label_tab.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
		label_tab.offset_left = 0
		label_tab.offset_right = 0
		label_tab.offset_top = -40
		label_tab.offset_bottom = -8
		label_tab.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(label_tab)
		if nama == "Gacha":
			_badge_new(t)
		t.pressed.connect(_tampilkan_tab.bind(nama))
		tombol_tab[nama] = t
		grid.add_child(t)
	return grid


## Tag "NEW!" kuning miring di tepi atas tab Gacha, persis mockup.
func _badge_new(t: Button) -> void:
	var tag := PanelContainer.new()
	var sb := _gaya_neo(KUNING, 3, 6, 3)
	sb.content_margin_left = 7
	sb.content_margin_right = 7
	sb.content_margin_top = 0
	sb.content_margin_bottom = 0
	tag.add_theme_stylebox_override("panel", sb)
	var l := _label("NEW!", 18, HITAM)
	_font_card(l, 18, 0)
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	tag.add_child(l)
	tag.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	tag.offset_left = -68
	tag.offset_right = 2
	tag.offset_top = -12
	tag.offset_bottom = 20
	tag.pivot_offset = Vector2(36, 16)
	tag.rotation_degrees = -4.0
	tag.z_index = 6
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.add_child(tag)


func _tampilkan_tab(nama: String) -> void:
	var tab_sebelum := tab_aktif
	# Refresh tab yang sama (beli upgrade, pakai equip, beli shop,
	# dll) BUKAN pindah tab: tanpa fade panel, tanpa bounce tab,
	# tanpa fade-in baris berurutan. Dulu semua animasi masuk itu
	# jalan lagi tiap refresh, jadinya tampilan kedip-kedip.
	var segarkan_saja := nama == tab_sebelum and not karakter_terbuka \
			and kotak_isi != null and kotak_isi.get_child_count() > 0
	var gulir_sebelum := gulir_isi.scroll_vertical if gulir_isi else 0
	# Ketuk tab apa pun = keluar dari layar KARAKTER balik ke arena.
	if karakter_terbuka:
		karakter_terbuka = false
		if layar_karakter:
			layar_karakter.visible = false
		if panel_arena:
			panel_arena.visible = true
		if panel_bawah:
			panel_bawah.visible = true
		if jarak_banner:
			jarak_banner.visible = true
	# Menu Equip/Skill/Job persis contoh panelnya penuh menggantikan
	# arena. Arena cuma disembunyikan, _process/auto-battle jalan
	# terus di belakang (sama kayak layar KARAKTER); tab lain normal.
	var panel_penuh := nama in ["Equip", "Skill", "Job", "Teman", "Gacha",
			"Dungeon", "Tambang", "Quest", "Shop"]
	if panel_arena:
		panel_arena.visible = not panel_penuh
	if jarak_banner:
		# Banner selalu dikasih space dari atas: panel penuh bannernya
		# langsung di bawah bar atas (dulu jarak ini disembunyikan,
		# banner jadi menyatu/nabrak bar atas), tab biasa di bawah
		# arena. Celah total 14 + jarak + 14, banner menonjol 36.
		jarak_banner.visible = true
		jarak_banner.custom_minimum_size.y = 36.0 if panel_penuh else 24.0
	if panel_bawah:
		panel_bawah.visible = true
	if kotak_isi:
		kotak_isi.add_theme_constant_override("separation",
				12 if panel_penuh else 12)
	if panel_penuh and tab_sebelum != nama and gulir_isi:
		gulir_isi.scroll_vertical = 0
	tab_aktif = nama
	if label_judul_panel:
		label_judul_panel.text = nama.to_upper()
	# Banner judul persis contoh tiap menu: SKILL/GACHA pink, JOB
	# hijau lime, TEMAN/EQUIP biru (sheet Equip: pita biru ekor
	# runcing), menu lain kuning. Kotak ikon nempel banner warnanya
	# sama dengan banner di Skill/Job, putih di Teman/Gacha/Equip
	# (sheet: kotak ikon pedang putih), Upgrade kotak pink.
	var warna_banner: Color = {"Skill": PINK, "Job": HIJAU_LIME,
			"Teman": BIRU, "Gacha": PINK, "Dungeon": BIRU,
			"Equip": BIRU,
			"Tambang": HIJAU_LIME}.get(nama, KUNING)
	if banner_panel:
		var sb_banner: StyleBoxFlat = banner_panel.get_theme_stylebox("panel")
		if sb_banner:
			sb_banner.bg_color = warna_banner
	if pita_banner:
		pita_banner.color = warna_banner
	if pil_power_panel:
		# Contoh Skill/Job/Teman/Gacha/Quest tidak ada pil Power di
		# kanan banner. Dungeon pilnya putih "Kunci Kabut xN", Tambang
		# putih "Kedalaman Nm", Shop kuning "Reset HH:MM:SS" persis
		# contohnya, menu lain Power hitam + petir.
		pil_power_panel.visible = nama not in ["Skill", "Job", "Teman",
				"Gacha", "Quest"]
		var sb_pil: StyleBoxFlat = pil_power_panel.get_theme_stylebox("panel")
		if sb_pil:
			sb_pil.bg_color = PUTIH if nama in ["Dungeon", "Tambang"] \
					else (KUNING if nama == "Shop" else HITAM)
		if petir_pil_panel:
			petir_pil_panel.visible = nama not in ["Dungeon", "Tambang", "Shop"]
		if ikon_pil_panel:
			ikon_pil_panel.visible = nama in ["Dungeon", "Tambang", "Shop"]
			if nama == "Dungeon":
				ikon_pil_panel.texture = _ikon(_hd("kunci"))
			elif nama == "Tambang":
				ikon_pil_panel.texture = _ikon(_hd("beliung"))
			elif nama == "Shop":
				ikon_pil_panel.texture = _ikon(_hd("jam-reset"))
		if label_power:
			label_power.add_theme_color_override("font_color",
					HITAM if nama in ["Dungeon", "Tambang", "Shop"] else PUTIH)
			_font_card(label_power, 20 if nama in ["Shop", "Dungeon", "Tambang"] else 24, 0)
			# Teks pil langsung diganti di sini, jangan nunggu
			# _segarkan_bar berikutnya (label ketinggalan satu tab).
			if nama == "Dungeon":
				label_power.text = "Kunci Kabut x%d" % int(
						QuestSys.idle(state).get("kunci", 0))
			elif nama == "Tambang":
				label_power.text = "Kedalaman %dm" % int(
						TambangSys.tambang(state).get("dalam", 0))
			elif nama == "Shop":
				label_power.text = _teks_reset_shop()
			else:
				label_power.text = "Power " + _power_angka(_kekuatan())
	if kotak_judul_panel and not segarkan_saja:
		var induk := kotak_judul_panel.get_parent()
		var warna_kotak: Color = PUTIH  # sheet: kotak ikon judul putih semua menu
		var baru := _kotak_ikon(str(IKON_TAB[nama]), 72, warna_kotak, true)
		induk.remove_child(kotak_judul_panel)
		kotak_judul_panel.queue_free()
		induk.add_child(baru)
		induk.move_child(baru, 0)
		kotak_judul_panel = baru
		if banner_panel:
			var sb_b: StyleBoxFlat = banner_panel.get_theme_stylebox("panel")
			if sb_b:
				# 1 line saja: garis seam dari border kanan kotak
				# ikon (3px); banner tidak menambah garis sendiri.
				sb_b.border_width_left = 0
		if nama in ["Skill", "Dungeon", "Tambang"]:
			var sb_k: StyleBoxFlat = baru.get_theme_stylebox("panel")
			if sb_k:
				sb_k.border_width_right = 0
	_segarkan_bar_skill()
	if kotak_isi:
		if segarkan_saja:
			kotak_isi.modulate.a = 1.0
		else:
			kotak_isi.modulate.a = 0.25
			create_tween().tween_property(kotak_isi, "modulate:a", 1.0, 0.22) \
				.set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	for kunci in tombol_tab:
		# Tab Equip/Shop aktif kuning persis contohnya (tab lain tetap
		# warna dasarnya, tidak ikut berubah).
		if kunci == "Equip":
			tombol_tab[kunci].set_meta("warna_neo",
					KUNING if nama == "Equip" else BIRU)
		elif kunci == "Shop":
			tombol_tab[kunci].set_meta("warna_neo",
					KUNING if nama == "Shop" else PUTIH)
		_gaya_tombol(tombol_tab[kunci], kunci == nama)
	if tombol_tab.has(nama) and not segarkan_saja:
		var t_aktif: Button = tombol_tab[nama]
		t_aktif.pivot_offset = t_aktif.size * 0.5
		t_aktif.scale = Vector2(0.92, 0.92)
		create_tween().tween_property(t_aktif, "scale", Vector2.ONE, 0.30) \
			.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	for anak in kotak_isi.get_children():
		kotak_isi.remove_child(anak)
		anak.queue_free()
	if kaki_panel:
		for anak in kaki_panel.get_children():
			kaki_panel.remove_child(anak)
			anak.queue_free()
		kaki_panel.visible = false
	_animasi_baris = not segarkan_saja
	match nama:
		"Upgrade":
			_sinkron_ke_eko()
			# Urutan persis sheet Upgrade: ATK, HP, Crit, Pemulihan HP,
			# Kecepatan Serang, Damage Crit, Double Shot, Triple Shot,
			# Greater ATK, Damage Musuh Biasa.
			var urutan_stat := ["atk", "hp", "krit", "regen", "spd",
				"krit_dmg", "double", "triple", "greater", "normal"]
			for kode_utama in urutan_stat:
				for st in Ekonomi.STATS:
					if str(st["kode"]) == kode_utama:
						_baris_upgrade(st)
		"Equip":
			_tab_equip()
		"Skill":
			_tab_skill()
		"Job":
			_tab_job()
		"Teman":
			_tab_teman()
		"Gacha":
			_tab_gacha()
		"Dungeon":
			_tab_dungeon()
		"Tambang":
			_tab_tambang()
		"Quest":
			_tab_quest()
		"Shop":
			_tab_shop()
	_animasi_baris = true
	if segarkan_saja and gulir_isi:
		# Posisi scroll jangan lompat ke atas habis refresh.
		gulir_isi.set_deferred("scroll_vertical", gulir_sebelum)


## --- Menu Equip neo brutalism persis sheet Equip serasi Upgrade ---
## Banner EQUIP biru + kotak ikon putih + Power hitam dari header
## panel; isinya chip filter putih (aktif biru) 2 baris, baris
## Slot Equip 6 slot, grid 4 kolom kartu item pita rarity
## COMMON-EXOTIC, card detail item terpilih (Pakai kuning +
## Fuse pink n/5 + Pakai Terbaik hijau).
## Sistem equip lama tetap: slot terpasang + tas + slot ekstra
## kalung/anting/mainan tampil satu grid. Card Pakai/Fuse nempel
## selalu di bawah panel (footer kaki_panel, di luar scroll) +
## tombol Pakai Terbaik di card yang sama (permintaan Sai);
## loadout/antrean/set tetap di MENU -> Equip Lainnya.

func _daftar_equip() -> Array:
	var daftar := []
	for slot in ["senjata", "armor", "aksesori"]:
		var b: Dictionary = eko.s.pakai.get(slot, {})
		if not b.is_empty():
			daftar.append(_item_tampil_barang(b, true))
	for b in eko.s.tas:
		if b is Dictionary and not b.is_empty():
			daftar.append(_item_tampil_barang(b, false))
	for slot in EquipSys.SLOT_EKSTRA:
		var m: Dictionary = eko.s.slot_ekstra.get(slot["kode"], {})
		if m.is_empty():
			continue
		var tingkat := clampi(int(m.get("tingkat", 0)), 0, 6)
		var bonus := int(round(equip_sys.bonus_slot_ekstra(str(slot["kode"]))))
		var stat := "SKILL+%d%%" % bonus
		if slot["kode"] == "anting":
			stat = "CRIT+%d%%" % bonus
		elif slot["kode"] == "mainan":
			stat = "BOSS+%d%%" % bonus
		daftar.append({
			"id": "ekstra_" + str(slot["kode"]),
			"nama": str(slot["varian"][clampi(int(m.get("varian", 0)), 0, 7)]),
			"kategori": str(slot["nama"]), "tingkat": tingkat,
			"stat": stat, "stat2": "Salinan %d/5" % int(m.get("salinan", 0)),
			"terpakai": false, "ekstra": true, "job": "semua",
			"salinan": int(m.get("salinan", 0)),
			"set": str(m.get("set", "")),
		})
	var urut := {"Senjata": 0, "Armor": 1, "Cincin": 2, "Kalung": 3,
			"Anting": 4, "Mainan": 5}
	daftar.sort_custom(func(a, b):
		if int(urut[a["kategori"]]) != int(urut[b["kategori"]]):
			return int(urut[a["kategori"]]) < int(urut[b["kategori"]])
		if int(a["tingkat"]) != int(b["tingkat"]):
			return int(a["tingkat"]) < int(b["tingkat"])
		return str(a["nama"]) < str(b["nama"]))
	return daftar


func _item_tampil_barang(b: Dictionary, terpakai: bool) -> Dictionary:
	var grade: Dictionary = EquipSys.GRADE.get(
			str(b.get("langka", "biasa")), EquipSys.GRADE["biasa"])
	var kategori := "Senjata"
	if b.get("jenis", "") == "armor":
		kategori = "Armor"
	elif b.get("jenis", "") == "aksesori":
		kategori = "Cincin"
	# Stat utama badge = kontribusi terbesar; stat kedua buat detail
	# (mis. Pedang Void ATK +72, Crit +5% persis contoh).
	var calon := [
		[int(b.get("atk", 0)) * 12, "ATK +%d" % int(b.get("atk", 0))],
		[int(b.get("def", 0)) * 10, "DEF +%d" % int(b.get("def", 0))],
		[int(b.get("hp", 0)), "HP +%d" % int(b.get("hp", 0))],
		[int(b.get("krit", 0)) * 15, "CRIT +%d%%" % int(b.get("krit", 0))],
	]
	calon.sort_custom(func(x, y): return int(x[0]) > int(y[0]))
	var stat2 := ""
	if int(calon[1][0]) > 0:
		stat2 = str(calon[1][1]).replace("CRIT", "Crit")
	return {
		"id": str(b.get("id", "")), "nama": str(b.get("nama", "-")),
		"kategori": kategori, "tingkat": int(grade["tingkat"]),
		"stat": str(calon[0][1]) if int(calon[0][0]) > 0 else "ATK +0",
		"stat2": stat2, "terpakai": terpakai, "ekstra": false,
		"job": str(b.get("job", "semua")), "set": str(b.get("set", "")),
		"jenis": str(b.get("jenis", "")), "tier": int(b.get("tier", 0)),
		"langka": str(b.get("langka", "biasa")),
	}


func _ikon_item(item: Dictionary) -> String:
	var kategori := str(item["kategori"])
	var daftar: Array = IKON_ITEM.get(kategori, IKON_ITEM["Senjata"])
	# Senjata ikut job itemnya (busur/tongkat jangan tampil pedang).
	if kategori == "Senjata" and str(item.get("job", "")) in ["pedang", "busur", "tongkat"]:
		var job := str(item["job"])
		daftar = daftar.filter(func(n): return str(n).contains(job))
	# Kata nama yang cocok nama file diprioritaskan (Boneka -> boneka,
	# Naga -> naga, Pedang -> pedang), sisanya hash nama biar bervariasi.
	var cocok: Array = []
	for kata in str(item["nama"]).to_lower().split(" "):
		if kata.length() < 4 or kata == kategori.to_lower():
			continue
		var saring: Array = daftar.filter(
				func(n): return str(n).contains(kata))
		if not saring.is_empty() and (cocok.is_empty()
				or saring.size() < cocok.size()):
			cocok = saring
	if not cocok.is_empty():
		daftar = cocok
	var h := 0
	for c in str(item["id"]).to_utf8_buffer():
		h = (h * 31 + c) % 100000
	var idx: int = (h + int(item["tingkat"]) * 2) % daftar.size()
	var folder := kategori.to_lower()
	return "res://assets/ikon/%s/%s.png" % [folder, str(daftar[idx])]


func _tab_equip() -> void:
	_sinkron_ke_eko()
	var daftar := _daftar_equip()
	kotak_isi.add_child(_chip_filter_equip(daftar))
	kotak_isi.add_child(_baris_slot_equip(daftar))
	var tampil := daftar.filter(func(it):
		return equip_filter == "Semua" or it["kategori"] == equip_filter)
	if tampil.is_empty():
		var kosong := _label(
				"Belum ada item %s. Drop boss dan gacha equip masuk ke sini."
				% equip_filter.to_lower(), 22, TEKS_REDUP)
		kosong.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		kotak_isi.add_child(_panel_dengan(kosong, false, "baris"))
	else:
		var grid := GridContainer.new()
		grid.columns = 4
		grid.add_theme_constant_override("h_separation", 14)
		grid.add_theme_constant_override("v_separation", 14)
		var terpilih_id := _id_terpilih_equip(daftar, tampil)
		for item in tampil:
			grid.add_child(_kartu_equip(item, str(item["id"]) == terpilih_id))
		kotak_isi.add_child(grid)
	# Card Pakai/Fuse selalu di bawah: footer panel di luar scroll,
	# jadi grid boleh di-scroll tapi card-nya tetap nempel di bawah
	# (di atas tab), tidak ikut kegeser / tidak melayang di tengah
	# panel kalau itemnya sedikit.
	if kaki_panel:
		kaki_panel.visible = true
		kaki_panel.add_child(
				_detail_equip(_item_terpilih_equip(daftar, tampil)))
	else:
		kotak_isi.add_child(
				_detail_equip(_item_terpilih_equip(daftar, tampil)))
	# Baris tulisan di bawah card Pakai/Fuse (Tas/Kalung/Anting/
	# Mainan/Set/Loadout) dihilangkan dari layar Equip atas
	# permintaan Sai; aksesnya dipindah ke MENU -> Equip Lainnya
	# (_popup_equip_lainnya) biar fiturnya tidak ikut hilang.



## Popup MENU -> Equip Lainnya: baris yang dulu di bawah card
## Pakai/Fuse (Tas/Pakai Terbaik, antrean, slot terkunci, set,
## loadout). Layar Equip bersih, fitur tetap bisa diakses.
func _popup_equip_lainnya() -> void:
	_sinkron_ke_eko()
	_buka_popup("Equip Lainnya")
	# _baris_equip_kecil menulis ke kotak_isi; arahkan sementara
	# ke isi popup, lalu kembalikan.
	var kotak_lama := kotak_isi
	kotak_isi = popup_isi
	var bonus: Dictionary = equip_sys.bonus_milik()
	_baris_equip_kecil("Tas %d/%d · Owned +%s ATK · +%s HP" % [
			eko.s.tas.size(), EquipSys.TAS_MAKS,
			Ekonomi.fmt(float(bonus["atk"])),
			Ekonomi.fmt(float(bonus["hp"]))],
			"Pakai Terbaik", func():
				popup.visible = false
				_pakai_terbaik_equip())
	var antrean: Array = state["idle"].get("antrean", [])
	if not antrean.is_empty():
		_baris_equip_kecil("Antrean hadiah: %d equip" % antrean.size(),
				"Klaim", func(): _klaim_antrean())
	for slot in EquipSys.SLOT_EKSTRA:
		if not (eko.s.slot_ekstra.get(slot["kode"], {}) as Dictionary).is_empty():
			continue
		var kode_slot := str(slot["kode"])
		var nama_slot := str(slot["nama"])
		var buka := int(slot["buka"])
		_baris_equip_kecil("%s: %s" % [nama_slot,
				"terbuka di Stage " + Ekonomi.nama_stage(buka)
				if int(eko.s.tertinggi) < buka else
				"belum punya, dari gacha/dungeon"],
				"Info", func(): _popup_sederhana("Equip",
						"Slot %s terbuka di Stage %s, didapat dari gacha equip dan dungeon. Salinan 5 naik tingkat lewat Fuse."
						% [nama_slot, Ekonomi.nama_stage(buka)]))
	var hitung: Dictionary = equip_sys.hitung_set()
	var set_teks := []
	for kode_set in hitung:
		if int(hitung[kode_set]) > 0:
			set_teks.append("%s x%d" % [kode_set.capitalize(),
					int(hitung[kode_set])])
	var set_ringkas := "-"
	if not set_teks.is_empty():
		set_ringkas = " · ".join(set_teks.slice(0, 3))
		if set_teks.size() > 3:
			set_ringkas += " +%d set lain" % (set_teks.size() - 3)
	_baris_equip_kecil("Set terpasang: %s" % set_ringkas,
			"Info", func(): _popup_sederhana("Equip",
					"Set Fajar/Danau/Kabut/Naga/Bintang memberi bonus di 2/4/6 bagian terpasang (senjata, armor, cincin, kalung, anting, mainan)."))
	for lo in equip_sys.daftar_loadout():
		var kode_lo := str(lo["kode"])
		_baris_equip_kecil("Loadout %s · %s%s" % [str(lo["nama"]),
				str(lo["ket"]),
				" (aktif)" if str(eko.s.loadout_aktif) == kode_lo else ""],
				"Pakai", func(): _pakai_loadout(kode_lo),
				"Simpan", func(): _simpan_loadout(kode_lo))

	kotak_isi = kotak_lama
	_tutup_popup_tombol()

func _id_terpilih_equip(daftar: Array, tampil: Array) -> String:
	for item in daftar:
		if str(item["id"]) == equip_terpilih_id and equip_terpilih_id != "":
			return equip_terpilih_id
	if not tampil.is_empty():
		return str(tampil[0]["id"])
	if not daftar.is_empty():
		return str(daftar[0]["id"])
	return ""


func _item_terpilih_equip(daftar: Array, tampil: Array) -> Dictionary:
	var id := _id_terpilih_equip(daftar, tampil)
	for item in daftar:
		if str(item["id"]) == id:
			return item
	return {}


func _chip_filter_equip(daftar: Array) -> Control:
	# Persis sheet grup 2: grid 4 kolom (baris 4 + 3), chip aktif
	# biru teks putih, sisanya putih teks hitam, ikon kecil kiri.
	var grid := GridContainer.new()
	grid.columns = 4
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	for f in FILTER_EQUIP:
		var nama_filter := str(f[0])
		var aktif := equip_filter == nama_filter
		var t := _tombol(nama_filter, 19)
		t.set_meta("warna_neo", BIRU if aktif else PUTIH)
		t.set_meta("tebal_neo", 4)
		t.set_meta("radius_neo", 12)
		t.set_meta("bayang_neo", 4)
		t.set_meta("equip_filter", nama_filter)
		_gaya_tombol(t, aktif)
		# Min lebar dikunci kecil: kalau ikut teks+ikon, kolom grid
		# melebar melewati panel dan sisi kanan kepotong.
		t.custom_minimum_size = Vector2(10, 54)
		t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		t.autowrap_mode = TextServer.AUTOWRAP_OFF
		t.clip_text = true
		_pasang_ikon_tombol(t, str(f[2]), 30)
		_atur_margin_ikon(t, 4)
		_font_card(t, 19, 5 if aktif else 0)
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t.add_theme_color_override(keadaan,
					PUTIH if aktif else HITAM)
		t.pressed.connect(func():
			equip_filter = nama_filter
			# Detail ikut item pertama kategori itu biar tidak
			# menampilkan item dari filter lain.
			equip_terpilih_id = ""
			for item in daftar:
				if nama_filter == "Semua" or item["kategori"] == nama_filter:
					equip_terpilih_id = str(item["id"])
					break
			_tampilkan_tab("Equip"))
		grid.add_child(t)
	return grid


## Baris Slot Equip persis sheet grup 4: 6 kartu slot header warna
## nabrak + ikon item terpasang di latar pastel + pil Lv hijau;
## slot kosong abu-abu "Kosong", terkunci gelap + gembok + Stage.
## Ketuk slot terisi = pilih itemnya di detail, kosong/terkunci =
## filter grid ke kategori slot itu.
func _baris_slot_equip(daftar: Array) -> Control:
	var grid := GridContainer.new()
	grid.columns = 6
	grid.add_theme_constant_override("h_separation", 10)
	grid.add_theme_constant_override("v_separation", 10)
	for slot in SLOT_EQUIP_SHEET:
		grid.add_child(_kartu_slot_equip(slot, daftar))
	return grid


func _kartu_slot_equip(slot: Array, daftar: Array) -> Button:
	var kode := str(slot[0])
	var nama_slot := str(slot[1])
	var warna_header: Color = slot[2]
	var pastel: Color = slot[3]
	# Item terpasang slot ini + tingkatnya, dari data asli.
	var item: Dictionary = {}
	var terkunci := false
	var buka := 0
	if kode in ["senjata", "armor", "aksesori"]:
		var b: Dictionary = eko.s.pakai.get(kode, {})
		if not b.is_empty():
			item = _item_tampil_barang(b, true)
	else:
		for s in EquipSys.SLOT_EKSTRA:
			if str(s["kode"]) == kode:
				buka = int(s["buka"])
		var m: Dictionary = eko.s.slot_ekstra.get(kode, {})
		if not m.is_empty():
			for it in daftar:
				if str(it["id"]) == "ekstra_" + kode:
					item = it
		elif int(eko.s.tertinggi) < buka:
			terkunci = true
	# Teks tombol dikosongkan (nama tampil dari header): teks ikut
	# ngitung min-width, 6 slot jadi melebar melewati panel.
	var t := _tombol("", 16)
	t.set_meta("warna_neo", Color(0.45, 0.45, 0.45) if terkunci
			else (Color(0.88, 0.88, 0.88) if item.is_empty() else pastel))
	t.set_meta("teks_transparan", true)
	t.set_meta("tebal_neo", 4)
	t.set_meta("radius_neo", 12)
	t.set_meta("bayang_neo", 4)
	t.set_meta("equip_slot", kode)
	_gaya_tombol(t, false)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
	t.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	for keadaan in ["normal", "hover", "pressed", "focus", "disabled"]:
		var sb_k: StyleBoxFlat = t.get_theme_stylebox(keadaan)
		if sb_k:
			sb_k.content_margin_left = 3
			sb_k.content_margin_right = 3
			sb_k.content_margin_top = 3
			sb_k.content_margin_bottom = 3
	t.custom_minimum_size = Vector2(10, 118)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	# Header warna slot persis sheet (Senjata pink, Armor biru, ...).
	var header := PanelContainer.new()
	var sb_h := _gaya_neo(Color(0.20, 0.20, 0.20) if terkunci
			else warna_header, 3, 8, 0)
	sb_h.shadow_size = 0
	sb_h.content_margin_left = 2
	sb_h.content_margin_right = 2
	sb_h.content_margin_top = 1
	sb_h.content_margin_bottom = 1
	header.add_theme_stylebox_override("panel", sb_h)
	var l_h := _label("Terkunci" if terkunci else nama_slot, 15,
			PUTIH if terkunci or warna_header in [PINK, BIRU] else HITAM)
	_font_card(l_h, 15, 4 if l_h.get_theme_color("font_color") == PUTIH else 0)
	l_h.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_h.clip_text = true
	l_h.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l_h.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	header.add_child(l_h)
	header.set_anchors_preset(Control.PRESET_TOP_WIDE)
	header.offset_left = 4
	header.offset_right = -4
	header.offset_top = 4
	header.offset_bottom = 34
	header.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.add_child(header)
	if not item.is_empty():
		var gambar := TextureRect.new()
		gambar.texture = _ikon(_ikon_item(item))
		gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
		gambar.set_anchors_preset(Control.PRESET_FULL_RECT)
		gambar.offset_left = 10
		gambar.offset_right = -10
		gambar.offset_top = 38
		gambar.offset_bottom = -8
		gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(gambar)
		var badge_lv := _badge_equip(
				"Lv.%d" % (int(item["tingkat"]) + 1), HIJAU_LIME, HITAM, 14)
		badge_lv.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
		badge_lv.offset_left = -58
		badge_lv.offset_right = -4
		badge_lv.offset_top = -34
		badge_lv.offset_bottom = -4
		badge_lv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(badge_lv)
	elif terkunci:
		var gembok := TextureRect.new()
		gembok.texture = _ikon(_hd("kunci"))
		gembok.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		gembok.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		gembok.set_anchors_preset(Control.PRESET_CENTER)
		gembok.offset_left = -24
		gembok.offset_right = 24
		gembok.offset_top = -6
		gembok.offset_bottom = 42
		gembok.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(gembok)
		var l_stage := _badge_equip(
				"Stage " + Ekonomi.nama_stage(buka), HITAM, PUTIH, 13)
		l_stage.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
		l_stage.offset_left = 4
		l_stage.offset_right = -4
		l_stage.offset_top = -32
		l_stage.offset_bottom = -4
		l_stage.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(l_stage)
	else:
		var l_kosong := _label("Kosong", 17, TEKS_REDUP)
		_font_card(l_kosong, 17, 0)
		l_kosong.autowrap_mode = TextServer.AUTOWRAP_OFF
		l_kosong.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l_kosong.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		l_kosong.set_anchors_preset(Control.PRESET_FULL_RECT)
		l_kosong.offset_top = 36
		l_kosong.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(l_kosong)
	var id_item := str(item.get("id", ""))
	t.pressed.connect(func():
		if id_item != "":
			equip_filter = "Semua"
			equip_terpilih_id = id_item
		else:
			equip_filter = nama_slot
			equip_terpilih_id = ""
		_tampilkan_tab("Equip"))
	return t

func _badge_equip(teks: String, warna: Color, warna_teks: Color,
		ukuran := 16) -> PanelContainer:
	var badge := PanelContainer.new()
	var sb := _gaya_neo(warna, 3, 8, 3)
	sb.content_margin_left = 3
	sb.content_margin_right = 3
	sb.content_margin_top = 1
	sb.content_margin_bottom = 1
	badge.add_theme_stylebox_override("panel", sb)
	var l := _label(teks, ukuran, warna_teks)
	_font_card(l, ukuran, 4 if warna_teks == PUTIH else 0)
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	l.clip_text = false
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	badge.add_child(l)
	return badge


func _pita_rarity(tingkat: int, ukuran := 17) -> PanelContainer:
	var pita := PanelContainer.new()
	var sb := _gaya_neo(RARITY_WARNA[tingkat], 3, 8, 3)
	sb.content_margin_left = 4
	sb.content_margin_right = 4
	sb.content_margin_top = 1
	sb.content_margin_bottom = 1
	pita.add_theme_stylebox_override("panel", sb)
	var gelap := tingkat in [0, 6]
	var l := _label(RARITY_LABEL[tingkat], ukuran,
			HITAM if gelap else PUTIH)
	_font_card(l, ukuran, 0 if gelap else 5)
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	l.clip_text = false
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	pita.add_child(l)
	pita.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return pita


func _kotak_ikon_item(item: Dictionary, pad := 12) -> Control:
	var kotak := PanelContainer.new()
	var sb := _gaya_neo(RARITY_LATAR[int(item["tingkat"])], 3, 10, 0)
	sb.shadow_size = 0
	sb.content_margin_left = pad
	sb.content_margin_right = pad
	sb.content_margin_top = pad
	sb.content_margin_bottom = pad
	kotak.add_theme_stylebox_override("panel", sb)
	kotak.clip_contents = true
	kotak.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gambar := TextureRect.new()
	# Ikon dikasih napas padding, tidak memenuhi kotak (aturan Sai
	# dari perbaikan Upgrade); _ikon sendiri sudah ada napasnya.
	gambar.texture = _ikon(_ikon_item(item))
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kotak.add_child(gambar)
	return kotak


func _kartu_equip(item: Dictionary, terpilih: bool) -> Button:
	var tingkat := int(item["tingkat"])
	var t := _tombol(str(item["nama"]), 16)
	t.set_meta("warna_neo", PUTIH)
	t.set_meta("teks_transparan", true)
	t.set_meta("tebal_neo", 4)
	t.set_meta("radius_neo", 14)
	t.set_meta("bayang_neo", 5)
	t.set_meta("equip_pilih", str(item["id"]))
	_gaya_tombol(t, false)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
	t.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	if terpilih:
		# Item terpilih border pink tebal biar kelihatan di grid.
		for keadaan in ["normal", "hover", "pressed", "focus"]:
			var sb: StyleBoxFlat = t.get_theme_stylebox(keadaan)
			if sb:
				sb.border_color = PINK
				sb.set_border_width_all(3)
	for keadaan in ["normal", "hover", "pressed", "focus", "disabled"]:
		var sb_kartu: StyleBoxFlat = t.get_theme_stylebox(keadaan)
		if sb_kartu:
			sb_kartu.content_margin_left = 4
			sb_kartu.content_margin_right = 4
			sb_kartu.content_margin_top = 4
			sb_kartu.content_margin_bottom = 4
	t.custom_minimum_size = Vector2(0, 224)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	# Pita rarity di atas kartu persis contoh.
	var pita := _pita_rarity(tingkat)
	pita.set_anchors_preset(Control.PRESET_TOP_WIDE)
	pita.offset_left = 6
	pita.offset_right = -6
	pita.offset_top = 5
	pita.offset_bottom = 37
	t.add_child(pita)
	var kotak := _kotak_ikon_item(item)
	kotak.set_anchors_preset(Control.PRESET_TOP_WIDE)
	kotak.offset_left = 8
	kotak.offset_right = -8
	kotak.offset_top = 42
	kotak.offset_bottom = 154
	t.add_child(kotak)
	# Nama item seragam semua kartu, kepanjangan jadi elipsis
	# (nama penuh tampil di panel detail).
	var nama := _label(str(item["nama"]), 20, HITAM)
	nama.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	nama.add_theme_constant_override("outline_size", 0)
	nama.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	nama.autowrap_mode = TextServer.AUTOWRAP_OFF
	nama.clip_text = true
	nama.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	nama.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nama.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	nama.set_anchors_preset(Control.PRESET_TOP_WIDE)
	nama.offset_left = 4
	nama.offset_right = -4
	nama.offset_top = 156
	nama.offset_bottom = 186
	nama.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.add_child(nama)
	var baris_badge := HBoxContainer.new()
	baris_badge.add_theme_constant_override("separation", 6)
	baris_badge.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	baris_badge.offset_left = 7
	baris_badge.offset_right = -7
	baris_badge.offset_top = -36
	baris_badge.offset_bottom = -7
	baris_badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	# Persis sheet grup 3: pil Lv hijau di kiri, pil stat putih
	# teks hitam di kanan.
	var badge_lv := _badge_equip("Lv.%d" % (tingkat + 1),
			HIJAU_LIME, HITAM, 14)
	badge_lv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	badge_lv.size_flags_stretch_ratio = 0.85
	baris_badge.add_child(badge_lv)
	var badge_stat := _badge_equip(str(item["stat"]), PUTIH, HITAM, 14)
	badge_stat.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	badge_stat.size_flags_stretch_ratio = 1.6
	baris_badge.add_child(badge_stat)
	t.add_child(baris_badge)
	if bool(item["terpakai"]):
		# Centang pink lingkaran item terpakai persis contoh.
		var centang := PanelContainer.new()
		var sb_c := StyleBoxFlat.new()
		sb_c.bg_color = PINK
		sb_c.border_color = HITAM
		sb_c.set_border_width_all(3)
		sb_c.set_corner_radius_all(20)
		sb_c.shadow_color = HITAM
		sb_c.shadow_size = 0
		sb_c.shadow_offset = Vector2(2, 2)
		sb_c.content_margin_left = 0
		sb_c.content_margin_right = 0
		sb_c.content_margin_top = 0
		sb_c.content_margin_bottom = 0
		centang.add_theme_stylebox_override("panel", sb_c)
		var l_c := _label("✓", 20, PUTIH)
		_font_card(l_c, 20, 5)
		l_c.autowrap_mode = TextServer.AUTOWRAP_OFF
		l_c.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l_c.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		centang.add_child(l_c)
		centang.set_anchors_preset(Control.PRESET_TOP_RIGHT)
		centang.offset_left = -42
		centang.offset_right = -6
		centang.offset_top = -10
		centang.offset_bottom = 26
		centang.z_index = 5
		centang.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(centang)
	var id_item := str(item["id"])
	t.pressed.connect(func():
		equip_terpilih_id = id_item
		_tampilkan_tab("Equip"))
	return t


func _detail_equip(item: Dictionary) -> Control:
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.content_margin_top = 16
	sb.content_margin_bottom = 16
	panel.add_theme_stylebox_override("panel", sb)
	# Card footer Equip: baris detail (ikon+nama+Pakai/Fuse) di atas,
	# tombol Pakai Terbaik selebar card di bawahnya, satu card.
	var kolom_card := VBoxContainer.new()
	kolom_card.add_theme_constant_override("separation", 14)
	panel.add_child(kolom_card)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.custom_minimum_size = Vector2(0, 116)
	kolom_card.add_child(baris)
	if item.is_empty():
		var kosong := _label("Belum ada equip.\nDrop boss atau gacha dulu.",
				22, TEKS_REDUP)
		kosong.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		kosong.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		baris.add_child(kosong)
	else:
		var tingkat := int(item["tingkat"])
		var bungkus := Control.new()
		bungkus.custom_minimum_size = Vector2(100, 100)
		bungkus.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		bungkus.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var kotak := _kotak_ikon_item(item, 12)
		kotak.set_anchors_preset(Control.PRESET_FULL_RECT)
		bungkus.add_child(kotak)
		var pita := _pita_rarity(tingkat, 14)
		pita.set_anchors_preset(Control.PRESET_TOP_WIDE)
		pita.offset_left = -4
		pita.offset_right = 4
		pita.offset_top = -8
		pita.offset_bottom = 18
		bungkus.add_child(pita)
		var badge_lv := _badge_equip("Lv.%d" % (tingkat + 1), HIJAU_LIME,
				HITAM, 15)
		badge_lv.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
		badge_lv.offset_left = -4
		badge_lv.offset_top = -32
		badge_lv.offset_right = 50
		badge_lv.offset_bottom = -4
		badge_lv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bungkus.add_child(badge_lv)
		baris.add_child(bungkus)
		var kolom := VBoxContainer.new()
		kolom.add_theme_constant_override("separation", 4)
		kolom.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		kolom.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		var nama := _label(str(item["nama"]), 29, HITAM)
		nama.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
		nama.add_theme_constant_override("outline_size", 0)
		nama.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
		nama.autowrap_mode = TextServer.AUTOWRAP_OFF
		nama.clip_text = true
		nama.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		nama.custom_minimum_size = Vector2(0, 40)
		kolom.add_child(nama)
		# Persis sheet grup 5: pil rarity warna tingkat + pil stat
		# hitam di bawah nama, lalu baris Set + ikon set.
		var baris_stat := HBoxContainer.new()
		baris_stat.add_theme_constant_override("separation", 8)
		var pil_rarity := _badge_equip(RARITY_LABEL[tingkat],
				RARITY_WARNA[tingkat],
				HITAM if tingkat in [0, 6] else PUTIH, 15)
		baris_stat.add_child(pil_rarity)
		var badge_stat := _badge_equip(str(item["stat"]), HITAM, PUTIH, 16)
		baris_stat.add_child(badge_stat)
		kolom.add_child(baris_stat)
		var baris_set := HBoxContainer.new()
		baris_set.add_theme_constant_override("separation", 6)
		var kode_set := str(item.get("set", ""))
		if kode_set != "" and IKON_SET.has(kode_set):
			var ikon_set := TextureRect.new()
			ikon_set.texture = _ikon(_hd(str(IKON_SET[kode_set])))
			ikon_set.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			ikon_set.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			ikon_set.custom_minimum_size = Vector2(26, 26)
			ikon_set.size_flags_vertical = Control.SIZE_SHRINK_CENTER
			ikon_set.mouse_filter = Control.MOUSE_FILTER_IGNORE
			baris_set.add_child(ikon_set)
			var jumlah_set := int(equip_sys.hitung_set().get(kode_set, 0))
			var teks_set := "Set %s %d/4" % [
					kode_set.capitalize(), jumlah_set]
			if str(item["stat2"]) != "" \
					and not bool(item.get("ekstra", false)):
				teks_set += " · " + str(item["stat2"])
			var l_set := _label(teks_set, 16, HITAM)
			_font_card(l_set, 16, 0)
			l_set.autowrap_mode = TextServer.AUTOWRAP_OFF
			l_set.clip_text = true
			l_set.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			baris_set.add_child(l_set)
		else:
			var l_kat := _label(str(item["kategori"]), 18, TEKS_REDUP)
			_font_card(l_kat, 18, 0)
			l_kat.autowrap_mode = TextServer.AUTOWRAP_OFF
			l_kat.clip_text = false
			baris_set.add_child(l_kat)
		if kode_set == "" and str(item["stat2"]) != "" \
				and not bool(item.get("ekstra", false)):
			var stat2 := _label(str(item["stat2"]), 17, TEKS_REDUP)
			_font_card(stat2, 17, 0)
			stat2.autowrap_mode = TextServer.AUTOWRAP_OFF
			stat2.clip_text = true
			stat2.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			baris_set.add_child(stat2)
		kolom.add_child(baris_set)
		baris.add_child(kolom)
	# Tombol Pakai kuning + Fuse pink besar persis contoh.
	var teks_pakai := "Pakai"
	if not item.is_empty() and bool(item["ekstra"]):
		teks_pakai = "Terpasang"
	elif not item.is_empty() and bool(item["terpakai"]):
		teks_pakai = "Terpakai"
	var t_pakai := _tombol(teks_pakai, 25 if teks_pakai == "Pakai" else 19)
	t_pakai.set_meta("warna_neo", KUNING)
	_gaya_tombol(t_pakai, false)
	_font_card(t_pakai, 25 if teks_pakai == "Pakai" else 19, 0)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t_pakai.add_theme_color_override(keadaan, HITAM)
	t_pakai.custom_minimum_size = Vector2(118, 92)
	t_pakai.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	t_pakai.autowrap_mode = TextServer.AUTOWRAP_OFF
	t_pakai.clip_text = false
	_pasang_ikon_tombol(t_pakai,
			"res://assets/ikon/senjata/senjata-01-pedang-fajar.png", 34)
	_atur_margin_ikon(t_pakai, 8)
	t_pakai.disabled = item.is_empty() or bool(item.get("terpakai", false)) \
			or bool(item.get("ekstra", false))
	if not item.is_empty():
		var id_pakai := str(item["id"])
		t_pakai.pressed.connect(func(): _pakai_equip_id(id_pakai))
	baris.add_child(t_pakai)
	# Fuse n/5 persis sheet: n = salinan sejenis+tier+grade di tas
	# (aturan fuse asli), slot ekstra dari salinannya.
	var salinan_fuse := 0
	if not item.is_empty():
		if bool(item.get("ekstra", false)):
			salinan_fuse = int(item.get("salinan", 0))
		else:
			for b in eko.s.tas:
				if b is Dictionary \
						and str(b.get("jenis", "")) == str(item.get("jenis", "")) \
						and int(b.get("tier", 0)) == int(item.get("tier", 0)) \
						and str(b.get("langka", "")) == str(item.get("langka", "")):
					salinan_fuse += 1
	var t_fuse := _tombol("Fuse %d/5" % mini(salinan_fuse, 5), 23)
	t_fuse.set_meta("warna_neo", PINK)
	_gaya_tombol(t_fuse, false)
	_font_card(t_fuse, 23, 6)
	t_fuse.custom_minimum_size = Vector2(118, 92)
	t_fuse.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	t_fuse.autowrap_mode = TextServer.AUTOWRAP_OFF
	t_fuse.clip_text = false
	_pasang_ikon_tombol(t_fuse, _hd("kristal"), 34)
	_atur_margin_ikon(t_fuse, 8)
	# Fuse menjalankan fuse_semua: nyala hanya kalau memang ada
	# kelompok 5 salinan (tas / slot ekstra), bukan selalu aktif
	# menyesatkan saat salinan item terpilih < 5.
	t_fuse.disabled = not _ada_yang_bisa_fuse()
	t_fuse.pressed.connect(_fuse_equip)
	baris.add_child(t_fuse)
	# Tombol Pakai Terbaik selebar card di bawah Pakai/Fuse:
	# langsung memasang equip terkuat tiap slot dari tas.
	var t_terbaik := _tombol("Pakai Terbaik", 24)
	t_terbaik.set_meta("warna_neo", HIJAU_LIME)
	_gaya_tombol(t_terbaik, false)
	# Persis sheet: teks hitam tanpa outline di hijau lime.
	_font_card(t_terbaik, 24, 0)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t_terbaik.add_theme_color_override(keadaan, HITAM)
	t_terbaik.custom_minimum_size = Vector2(0, 58)
	t_terbaik.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	t_terbaik.autowrap_mode = TextServer.AUTOWRAP_OFF
	t_terbaik.clip_text = false
	_pasang_ikon_tombol(t_terbaik, _hd("bintang"), 34)
	_atur_margin_ikon(t_terbaik, 10)
	t_terbaik.pressed.connect(_pakai_terbaik_equip)
	kolom_card.add_child(t_terbaik)
	return panel


func _pakai_equip_id(id_item: String) -> void:
	_sinkron_ke_eko()
	for b in eko.s.tas:
		if b is Dictionary and str(b.get("id", "")) == id_item:
			equip_sys.pakai(b)
			break
	_sinkron_dari_eko()
	_tampilkan_tab("Equip")


## Pakai Terbaik: pasang equip terkuat tiap slot dari tas
## (tombol di card footer Equip + baris di popup Equip Lainnya).
func _pakai_terbaik_equip() -> void:
	_sinkron_ke_eko()
	equip_sys.pakai_terbaik()
	_sinkron_dari_eko()
	_tampilkan_tab("Equip")


func _ada_yang_bisa_fuse() -> bool:
	if eko == null:
		return false
	var hitung := {}
	for b in eko.s.tas:
		if b is Dictionary and not bool(b.get("kunci", false)) \
				and str(b.get("langka", "")) != "eksotik":
			var kunci := "%s|%d|%s" % [str(b.get("jenis", "")),
					int(b.get("tier", 0)), str(b.get("langka", ""))]
			hitung[kunci] = int(hitung.get(kunci, 0)) + 1
			if int(hitung[kunci]) >= 5:
				return true
	var ekstra: Variant = eko.s.get("slot_ekstra", {})
	if ekstra is Dictionary:
		for slot in ekstra:
			var m: Variant = ekstra[slot]
			if m is Dictionary and int(m.get("salinan", 0)) >= 5 \
					and int(m.get("tingkat", 0)) < 6:
				return true
	return false


func _fuse_equip() -> void:
	_sinkron_ke_eko()
	var h: Dictionary = equip_sys.fuse_semua()
	if int(h.get("total", 0)) > 0:
		QuestSys.catat(state, "fuse", int(h["total"]))
	_sinkron_dari_eko()
	_popup_sederhana("Equip", "Fuse selesai: %d gabungan." % int(h["total"]))
	_tampilkan_tab("Equip")


## Baris kecil bawah detail Equip buat fitur lama (loadout dll).
func _baris_equip_kecil(judul: String, tombol_teks: String, aksi: Callable,
		tombol2_teks := "", aksi2 := Callable()) -> void:
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 4, 14, 5)
	sb.content_margin_left = 14
	sb.content_margin_right = 12
	sb.content_margin_top = 8
	sb.content_margin_bottom = 8
	panel.add_theme_stylebox_override("panel", sb)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 10)
	var teks := _label(judul, 20, TEKS)
	teks.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	teks.add_theme_constant_override("outline_size", 0)
	teks.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	teks.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	teks.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	baris.add_child(teks)
	var t := _tombol(tombol_teks, 20)
	t.set_meta("warna_neo", KUNING)
	_gaya_tombol(t, false)
	_font_card(t, 20, 0)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t.add_theme_color_override(keadaan, HITAM)
	t.custom_minimum_size = Vector2(150 if tombol_teks.length() > 6 else 118, 52)
	t.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.clip_text = false
	t.pressed.connect(aksi)
	baris.add_child(t)
	if tombol2_teks != "":
		var t2 := _tombol(tombol2_teks, 20)
		t2.set_meta("warna_neo", BIRU)
		_gaya_tombol(t2, false)
		_font_card(t2, 20, 6)
		t2.custom_minimum_size = Vector2(118, 52)
		t2.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		t2.autowrap_mode = TextServer.AUTOWRAP_OFF
		t2.clip_text = false
		t2.pressed.connect(aksi2)
		baris.add_child(t2)
	panel.add_child(baris)
	kotak_isi.add_child(panel)


## Card stat Upgrade persis sheet (asset sheet menu Upgrade):
## card putih border hitam + bayangan keras, ikon kotak warna kiri,
## nama putih outline hitam + "+x per level" di bawah nama, badge
## Lv hijau pojok kanan atas card, tombol harga kuning koin +
## panah hijau di bawah badge. Keadaan tombol persis sheet:
## kuning normal, abu-abu gold tidak cukup, abu-abu gembok
## "Buka Stage x-x" stat terkunci.
func _baris_upgrade(st: Dictionary) -> void:
	var kode := str(st["kode"])
	var lv := int(eko.s[st["field"]])
	var terkunci := int(eko.s.tertinggi) < int(st["buka"])
	var biaya := eko.biaya_stat(kode)
	var cukup := float(gold) >= biaya
	# Nama + warna kotak ikon + ikon persis sheet semua stat (10).
	var tampil: String = {"atk": "ATK", "hp": "HP", "krit": "Crit",
			"regen": "Pemulihan HP", "spd": "Kecepatan Serang",
			"krit_dmg": "Damage Crit", "double": "Double Shot",
			"triple": "Triple Shot", "greater": "Greater ATK",
			"normal": "Damage Musuh Biasa"}.get(kode, str(st["nama"]))
	var warna_kotak: Color = {"atk": PINK, "hp": BIRU,
			"krit": HIJAU_LIME, "regen": Color(0.0, 0.72, 0.78),
			"spd": KUNING, "krit_dmg": Color(1.0, 0.32, 0.05),
			"double": BIRU, "triple": Color(0.55, 0.10, 0.85),
			"greater": PINK, "normal": HIJAU_LIME}.get(kode, PINK)
	var ikon_baris: String = {"atk": _hd("atk"), "hp": _hd("hp"),
			"krit": _hd("peluang-kritikal"), "regen": _hd("pemulihan"),
			"spd": _hd("kecepatan-serang"),
			"krit_dmg": _hd("damage-kritikal"),
			"double": _hd("double-shot"), "triple": _hd("triple-shot"),
			"greater": _hd("greater-atk"),
			"normal": _hd("damage-monster")}.get(kode,
			_ikon_untuk_teks(str(st["nama"])))
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.custom_minimum_size = Vector2(0, 88)
	baris.add_child(_kotak_ikon(ikon_baris, 80, warna_kotak, true))
	var kolom_nama := VBoxContainer.new()
	kolom_nama.add_theme_constant_override("separation", 2)
	kolom_nama.custom_minimum_size = Vector2(170, 0)
	kolom_nama.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kolom_nama.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	# Nama stat jangan kegedean: outline kepotong di card pendek.
	# Baloo ExtraBold (bukan Titan One) biar outline utuh.
	var ukuran_nama := 36 if tampil.length() <= 6 else 23
	var l_nama := _label(tampil, ukuran_nama, PUTIH)
	l_nama.add_theme_color_override("font_outline_color", HITAM)
	l_nama.add_theme_constant_override("outline_size",
			7 if tampil.length() <= 6 else 6)
	l_nama.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	l_nama.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_nama.clip_text = false
	l_nama.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l_nama.custom_minimum_size = Vector2(170, 46 if tampil.length() <= 6 else 32)
	kolom_nama.add_child(l_nama)
	# "+x per level" di bawah nama stat, persis sheet.
	var per_level := _label(("%s per level" % str(st["naik"])), 20,
			Color(0.35, 0.35, 0.35))
	_font_card(per_level, 20, 0)
	per_level.add_theme_constant_override("outline_size", 0)
	per_level.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	per_level.autowrap_mode = TextServer.AUTOWRAP_OFF
	per_level.clip_text = false
	per_level.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	per_level.custom_minimum_size = Vector2(170, 24)
	kolom_nama.add_child(per_level)
	baris.add_child(kolom_nama)
	# Kolom kanan card: badge Lv hijau pojok kanan atas, tombol
	# harga kuning di bawahnya, persis model card sheet.
	var kolom_kanan := VBoxContainer.new()
	kolom_kanan.add_theme_constant_override("separation", 6)
	kolom_kanan.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var baris_badge := HBoxContainer.new()
	var pengisi := Control.new()
	pengisi.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	baris_badge.add_child(pengisi)
	var badge := PanelContainer.new()
	var sb_badge := _gaya_neo(HIJAU_LIME, 3, 8, 3)
	sb_badge.content_margin_left = 9
	sb_badge.content_margin_right = 9
	sb_badge.content_margin_top = 1
	sb_badge.content_margin_bottom = 1
	badge.add_theme_stylebox_override("panel", sb_badge)
	var l_lv := _label("Lv.%d" % lv, 18, HITAM)
	_font_card(l_lv, 18, 0)
	l_lv.autowrap_mode = TextServer.AUTOWRAP_OFF
	badge.add_child(l_lv)
	baris_badge.add_child(badge)
	kolom_kanan.add_child(baris_badge)
	# Tombol harga persis sheet: kuning #E7F300 koin kiri, teks
	# Titan HITAM "Gold 20"/"Gold 2.7K" tanpa outline, panah
	# naik hijau di kanan. Gold tidak cukup = abu-abu (tetap bisa
	# diketuk, popup alasan), terkunci = abu-abu gembok
	# "Buka Stage x-x" mati.
	var teks_tombol := ("Buka Stage " + Ekonomi.nama_stage(int(st["buka"]))) \
			if terkunci else "Gold " + Ekonomi.fmt(biaya)
	var t := _tombol(teks_tombol, 21 if terkunci else 27)
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.custom_minimum_size = Vector2(232, 54)
	if terkunci or not cukup:
		# Abu-abu persis sheet keadaan gold tidak cukup/terkunci.
		t.set_meta("warna_neo", Color(0.72, 0.72, 0.72))
		_gaya_tombol(t, false)
	t.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	if terkunci:
		_pasang_ikon_tombol(t, _hd("kunci"), 26)
	else:
		_pasang_ikon_tombol(t, "res://assets/ikon-hd/gold.png", 34)
	_atur_margin_ikon(t, 10)
	if not terkunci:
		for keadaan_sb in ["normal", "hover", "pressed", "focus", "disabled"]:
			var sb_t := t.get_theme_stylebox(keadaan_sb)
			if sb_t:
				sb_t.content_margin_right = 40
	_font_card(t, 21 if terkunci else 27, 0)
	t.add_theme_constant_override("outline_size", 0)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t.add_theme_color_override(keadaan, HITAM)
	t.add_theme_color_override("font_disabled_color", Color(0.30, 0.30, 0.30))
	if not terkunci:
		var panah := _label("↑", 22, HIJAU_LIME if cukup else Color(0.55, 0.55, 0.55))
		panah.add_theme_color_override("font_outline_color", HITAM)
		panah.add_theme_constant_override("outline_size", 4)
		panah.autowrap_mode = TextServer.AUTOWRAP_OFF
		panah.set_anchors_preset(Control.PRESET_CENTER_RIGHT)
		panah.offset_left = -34
		panah.offset_right = -8
		panah.offset_top = -16
		panah.offset_bottom = 16
		panah.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(panah)
	t.disabled = terkunci
	t.pressed.connect(func(): _beli_upgrade(kode))
	kolom_kanan.add_child(t)
	baris.add_child(kolom_kanan)
	# Card putih border hitam tebal + bayangan keras, jarak lega
	# antar card (separation kotak_isi), tidak menyatu.
	var card := PanelContainer.new()
	var sb_card := _gaya_neo(PUTIH, 4, 16, 5)
	sb_card.content_margin_left = 14
	sb_card.content_margin_right = 14
	sb_card.content_margin_top = 10
	sb_card.content_margin_bottom = 10
	card.add_theme_stylebox_override("panel", sb_card)
	card.add_child(baris)
	kotak_isi.add_child(card)
	if _animasi_baris:
		var urutan := kotak_isi.get_child_count()
		card.modulate.a = 0.0
		var tw := create_tween()
		tw.tween_property(card, "modulate:a", 1.0, 0.28) \
			.set_delay(minf(urutan * 0.035, 0.35)).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)

func _baris(judul: String, tombol_teks: String, aksi: Callable,
		ikon := "") -> void:
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 10)
	baris.add_child(_kotak_ikon(ikon if ikon != "" else _ikon_untuk_teks(judul), 76))
	var teks := _label(judul, 25, TEKS)
	_font_card(teks, 25, 0)
	teks.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	teks.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	teks.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	baris.add_child(teks)
	# Harga campuran "Gold 2.2K + 3 Gem" dua baris biar tidak wrap
	# sempit mepet ikon; teks tombol selalu di tengah.
	var teks_harga := tombol_teks.replace(" + ", "\n+ ")
	var t := _tombol(teks_harga, 21 if teks_harga.contains("\n") else 23)
	_font_card(t, 21 if teks_harga.contains("\n") else 23, 0)
	t.alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.custom_minimum_size = Vector2(188, 76 if teks_harga.contains("\n") else 72)
	if tombol_teks.begins_with("Gold"):
		_pasang_ikon_tombol(t, "res://assets/ikon-hd/gold.png", 26)
	elif tombol_teks.contains("Gem"):
		_pasang_ikon_tombol(t, "res://assets/ikon-hd/gem.png", 26)
	if tombol_teks in ["Terkunci", "Sudah klaim", "Belum", "Aktif"] \
			or judul.contains("(stok 0)"):
		t.disabled = true
	t.pressed.connect(aksi)
	baris.add_child(t)
	var panel_baris := _panel_dengan(baris, false, "baris")
	kotak_isi.add_child(panel_baris)
	# Masuk berurutan halus (fade + membesar sedikit), tidak kaku.
	# Refresh tab sama: tampil langsung, jangan kedip.
	if _animasi_baris:
		var urutan := kotak_isi.get_child_count()
		panel_baris.modulate.a = 0.0
		panel_baris.scale = Vector2(0.97, 0.97)
		var tw := create_tween().set_parallel(true)
		tw.tween_property(panel_baris, "modulate:a", 1.0, 0.28) \
			.set_delay(minf(urutan * 0.035, 0.35)).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
		tw.tween_property(panel_baris, "scale", Vector2.ONE, 0.32) \
			.set_delay(minf(urutan * 0.035, 0.35)).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)



## Panel petunjuk di tab yang isinya masih sedikit (Skill/Teman/Job/
## Tambang terkunci) biar panel tidak kosong melompong kelihatan
## belum jadi. Ikon besar di tengah + teks petunjuk langkah berikut.
func _panel_petunjuk(ikon: String, teks: String) -> void:
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 10)
	var tengah := CenterContainer.new()
	tengah.add_child(_kotak_ikon(ikon, 96))
	kolom.add_child(tengah)
	var l := _label(teks, 23, TEKS_REDUP)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	kolom.add_child(l)
	kotak_isi.add_child(_panel_dengan(kolom, false, "baris"))


func _beli_upgrade(kode: String) -> void:
	_sinkron_ke_eko()
	var alasan := eko.beli_stat(kode)
	if alasan != "":
		_popup_sederhana("Upgrade", alasan)
		return
	QuestSys.catat(state, "upgrade", 1)
	_sinkron_dari_eko()
	_tampilkan_tab("Upgrade")


func _gacha(n: int) -> void:
	_sinkron_ke_eko()
	var h: Dictionary = gacha_sys.tarik_equip(n)
	if not h.get("ok"):
		_popup_sederhana("Gacha", str(h.get("alasan", "Gagal")))
		return
	QuestSys.catat(state, "gacha", n)
	_sinkron_dari_eko()
	var baris := []
	for b in h["hasil"]:
		baris.append("%s %s" % [EquipSys.GRADE[b["langka"]]["nama"], b["nama"]])
	_popup_hasil_gacha(baris, n, func(): _gacha(n))


func _nama_katalog(jenis: String, id: String) -> String:
	for pasangan in (KATALOG_SKILL if jenis == "skill" else KATALOG_TEMAN):
		if str(pasangan[0]) == id:
			return str(pasangan[1])
	return id


func _tarik_koleksi(jenis: String, langka: String) -> String:
	var katalog: Array = KATALOG_SKILL if jenis == "skill" else KATALOG_TEMAN
	var pasangan: Array = katalog[rng_ui.randi_range(0, katalog.size() - 1)]
	var id := str(pasangan[0])
	var koleksi: Dictionary = state["idle"].get(jenis, {})
	var m: Dictionary = koleksi.get(id, {"tingkat": 0, "salinan": 0})
	var tingkat_baru: int = EquipSys.GRADE[langka]["tingkat"]
	if koleksi.has(id):
		if tingkat_baru > int(m.get("tingkat", 0)):
			m["tingkat"] = tingkat_baru
		m["salinan"] = int(m.get("salinan", 0)) + 1
	else:
		m = {"tingkat": tingkat_baru, "salinan": 0}
	koleksi[id] = m
	state["idle"][jenis] = koleksi
	return "%s %s" % [EquipSys.GRADE[langka]["nama"], str(pasangan[1])]


## --- Menu Skill + Job neo brutalism persis contoh Sai ---
## SKILL (sheet Skill serasi Upgrade/Equip): banner pink (header,
## tanpa pil Power), bar pil hitam AUTO + toggle ON/OFF hijau,
## 4 slot terpasang kotak warna elemen + pil Lv (kosong = abu
## "Kosong"), "Terpasang 4/4" di tengah, grid 3 kolom kartu
## rarity (pita rarity di atas, kotak ikon warna elemen, nama,
## pil Lv hijau, Pasang kuning / Lepas pink + centang pink),
## card detail skill terpilih nempel di footer: ikon + pita
## rarity + Lv, nama, pil Damage 220% / Cooldown 8d / Bonus
## Koleksi, Gacha Skill pink badge x1 8 Gem, Pasang/Lepas, bar
## hijau nama + level. Panel penuh ganti arena, auto-battle
## jalan terus di belakang.
## JOB: banner hijau lime (header), 3 kartu hero warna nabrak
## (pil Grade hitam, hero chibi besar, nama, bintang emas, pil ATK
## putih, tombol AKTIF pink / Pilih kuning), panel Mastery putih
## bar hijau. Sistem lama tetap: pasang/lepas skill maks 4, AUTO,
## gacha skill 8 Gem, ganti job kapan saja.

func _lv_skill(id: String) -> int:
	var koleksi: Variant = state["idle"].get("skill", {})
	var m: Variant = (koleksi as Dictionary).get(id, {}) \
			if koleksi is Dictionary else {}
	return (int(m.get("salinan", 0)) if m is Dictionary else 0) + 1


func _tingkat_skill(id: String) -> int:
	var koleksi: Variant = state["idle"].get("skill", {})
	var m: Variant = (koleksi as Dictionary).get(id, {}) \
			if koleksi is Dictionary else {}
	return clampi(int(m.get("tingkat", 0)) if m is Dictionary else 0, 0, 6)


func _centang_pink(induk: Control) -> void:
	# Centang pink lingkaran terpasang, sama kayak kartu Equip.
	var centang := PanelContainer.new()
	var sb_c := StyleBoxFlat.new()
	sb_c.bg_color = PINK
	sb_c.border_color = HITAM
	sb_c.set_border_width_all(3)
	sb_c.set_corner_radius_all(20)
	sb_c.shadow_color = HITAM
	sb_c.shadow_size = 0
	sb_c.shadow_offset = Vector2(2, 2)
	sb_c.content_margin_left = 0
	sb_c.content_margin_right = 0
	sb_c.content_margin_top = 0
	sb_c.content_margin_bottom = 0
	centang.add_theme_stylebox_override("panel", sb_c)
	var l_c := _label("✓", 20, PUTIH)
	_font_card(l_c, 20, 5)
	l_c.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_c.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l_c.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	centang.add_child(l_c)
	centang.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	centang.offset_left = -42
	centang.offset_right = -6
	centang.offset_top = -10
	centang.offset_bottom = 26
	centang.z_index = 5
	centang.mouse_filter = Control.MOUSE_FILTER_IGNORE
	induk.add_child(centang)


func _tab_skill() -> void:
	var koleksi: Dictionary = state["idle"].get("skill", {}) \
			if state["idle"].get("skill") is Dictionary else {}
	var pasang: Array = state["idle"].get("skillPasang", []) \
			if state["idle"].get("skillPasang") is Array else []
	kotak_isi.add_child(_bar_auto_skill(pasang))
	if koleksi.is_empty():
		_panel_petunjuk(_hd("skill-petir"),
				"Belum punya skill. Tarik Gacha Skill di bawah atau beli di Shop,\nskill yang kamu dapat tampil di sini. Pasang sampai 4.")
		kotak_isi.add_child(_tombol_gacha_skill())
		return
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 14)
	grid.add_theme_constant_override("v_separation", 14)
	# Urut rarity rendah ke tinggi persis sheet (Common dulu),
	# seri ikut urutan katalog.
	var ids := []
	for pasangan in KATALOG_SKILL:
		if koleksi.has(str(pasangan[0])):
			ids.append(str(pasangan[0]))
	ids.sort_custom(func(a, b):
		return _tingkat_skill(a) < _tingkat_skill(b))
	if ids.is_empty():
		# Save lama: koleksi cuma berisi id tak dikenal katalog.
		_panel_petunjuk(_hd("skill-petir"),
				"Skill lama tidak dikenal katalog. Tarik Gacha Skill di bawah.")
		kotak_isi.add_child(_tombol_gacha_skill())
		return
	# Skill terpilih buat card detail: pilihan terakhir kalau masih
	# punya, kalau tidak skill terpasang pertama / kartu pertama.
	if not koleksi.has(skill_terpilih_id):
		skill_terpilih_id = str(pasang[0]) if not pasang.is_empty() \
				and koleksi.has(str(pasang[0])) else str(ids[0])
	for id in ids:
		grid.add_child(_kartu_skill(id, pasang.has(id)))
	kotak_isi.add_child(grid)
	# Card detail skill terpilih nempel selalu di bawah panel
	# (footer kaki_panel, di luar scroll) persis sheet kelompok 5.
	if kaki_panel:
		kaki_panel.visible = true
		kaki_panel.add_child(_card_detail_skill(
				skill_terpilih_id, pasang.has(skill_terpilih_id)))


## Bar pil hitam AUTO + toggle ON/OFF, slot terpasang di
## bawahnya, "Terpasang n/4" di tengah — persis sheet Skill
## kelompok 2. Ketuk pil AUTO = nyala/mati skill otomatis,
## ketuk slot terpasang = lepas skill itu.
func _bar_auto_skill(pasang: Array) -> Control:
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 12)
	# Pil hitam membulat penuh: AUTO lime besar + toggle hijau.
	var t_auto := _tombol("AUTO", 34)
	t_auto.set_meta("warna_neo", HITAM)
	t_auto.set_meta("tebal_neo", 5)
	t_auto.set_meta("radius_neo", 34)
	t_auto.set_meta("bayang_neo", 5)
	t_auto.set_meta("teks_transparan", true)
	_gaya_tombol(t_auto, false)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t_auto.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
	t_auto.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	t_auto.custom_minimum_size = Vector2(0, 60)
	t_auto.autowrap_mode = TextServer.AUTOWRAP_OFF
	t_auto.clip_text = false
	var l_auto := _label("AUTO", 36,
			HIJAU_LIME if auto_skill else Color(0.55, 0.55, 0.55))
	_font_card(l_auto, 36, 0)
	l_auto.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_auto.clip_text = false
	l_auto.set_anchors_preset(Control.PRESET_CENTER_LEFT)
	l_auto.offset_left = 120
	l_auto.offset_right = 320
	l_auto.offset_top = -26
	l_auto.offset_bottom = 26
	l_auto.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l_auto.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t_auto.add_child(l_auto)
	# Toggle ON hijau / OFF abu + knob lingkaran putih persis sheet.
	var toggle := Panel.new()
	var sb_t := _gaya_neo(Color(0.15, 0.85, 0.10) if auto_skill
			else Color(0.45, 0.45, 0.45), 4, 26, 0)
	sb_t.shadow_size = 0
	sb_t.content_margin_left = 0
	sb_t.content_margin_right = 0
	sb_t.content_margin_top = 0
	sb_t.content_margin_bottom = 0
	toggle.add_theme_stylebox_override("panel", sb_t)
	toggle.set_anchors_preset(Control.PRESET_CENTER_RIGHT)
	toggle.offset_left = -168
	toggle.offset_right = -18
	toggle.offset_top = -23
	toggle.offset_bottom = 23
	toggle.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l_toggle := _label("ON" if auto_skill else "OFF", 26, PUTIH)
	_font_card(l_toggle, 26, 5)
	l_toggle.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_toggle.clip_text = false
	l_toggle.set_anchors_preset(Control.PRESET_FULL_RECT)
	l_toggle.offset_left = 14 if auto_skill else 52
	l_toggle.offset_right = -52 if auto_skill else -14
	l_toggle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l_toggle.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l_toggle.mouse_filter = Control.MOUSE_FILTER_IGNORE
	toggle.add_child(l_toggle)
	var knob := Panel.new()
	var sb_knob := _gaya_neo(PUTIH, 4, 20, 0)
	sb_knob.shadow_size = 0
	sb_knob.content_margin_left = 0
	sb_knob.content_margin_right = 0
	sb_knob.content_margin_top = 0
	sb_knob.content_margin_bottom = 0
	knob.add_theme_stylebox_override("panel", sb_knob)
	knob.set_anchors_preset(Control.PRESET_CENTER_RIGHT if auto_skill
			else Control.PRESET_CENTER_LEFT)
	knob.offset_left = -46 if auto_skill else 6
	knob.offset_right = -6 if auto_skill else 46
	knob.offset_top = -20
	knob.offset_bottom = 20
	knob.mouse_filter = Control.MOUSE_FILTER_IGNORE
	toggle.add_child(knob)
	t_auto.add_child(toggle)
	t_auto.pressed.connect(func():
		auto_skill = not auto_skill
		state["idle"]["autoSkill"] = auto_skill
		_simpan_save()
		_segarkan_bar_skill(true)
		_tampilkan_tab("Skill"))
	kolom.add_child(t_auto)
	# 4 slot terpasang kotak warna elemen, di tengah.
	var baris_slot := HBoxContainer.new()
	baris_slot.alignment = BoxContainer.ALIGNMENT_CENTER
	baris_slot.add_theme_constant_override("separation", 14)
	for i in 4:
		baris_slot.add_child(_slot_skill_pasang(
				str(pasang[i]) if i < pasang.size() else ""))
	kolom.add_child(baris_slot)
	var l_terpasang := _label("Terpasang %d/4" % pasang.size(), 24, HITAM)
	_font_card(l_terpasang, 24, 0)
	l_terpasang.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_terpasang.clip_text = false
	l_terpasang.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	kolom.add_child(l_terpasang)
	return kolom


func _slot_skill_pasang(id: String) -> Control:
	var bungkus := Control.new()
	bungkus.custom_minimum_size = Vector2(100, 112)
	bungkus.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	if id == "" or not SKILL_TAMPIL.has(id):
		# Slot kosong abu persis sheet: kotak terang + "Kosong".
		var kosong := PanelContainer.new()
		var sb_k := _gaya_neo(Color(0.90, 0.89, 0.85), 4, 14, 0)
		sb_k.shadow_size = 0
		sb_k.border_color = Color(0.55, 0.53, 0.48)
		sb_k.content_margin_left = 0
		sb_k.content_margin_right = 0
		sb_k.content_margin_top = 0
		sb_k.content_margin_bottom = 0
		kosong.add_theme_stylebox_override("panel", sb_k)
		kosong.set_anchors_preset(Control.PRESET_TOP_WIDE)
		kosong.offset_bottom = 100
		kosong.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var l_kosong := _label("Kosong", 20, Color(0.45, 0.43, 0.38))
		_font_card(l_kosong, 20, 0)
		l_kosong.autowrap_mode = TextServer.AUTOWRAP_OFF
		l_kosong.clip_text = false
		l_kosong.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l_kosong.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		kosong.add_child(l_kosong)
		bungkus.add_child(kosong)
		return bungkus
	var tampil: Array = SKILL_TAMPIL[id]
	var t := _tombol(str(tampil[0]), 14)
	t.set_meta("warna_neo", tampil[2])
	t.set_meta("teks_transparan", true)
	t.set_meta("tebal_neo", 5)
	t.set_meta("radius_neo", 14)
	t.set_meta("bayang_neo", 5)
	_gaya_tombol(t, false)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
	t.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	t.set_anchors_preset(Control.PRESET_TOP_WIDE)
	t.offset_bottom = 100
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	# Ikon elemen besar di tengah slot, ketuk slot = lepas skill.
	var gambar := TextureRect.new()
	gambar.texture = _ikon(str(tampil[1]))
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.set_anchors_preset(Control.PRESET_FULL_RECT)
	gambar.offset_left = 10
	gambar.offset_right = -10
	gambar.offset_top = 8
	gambar.offset_bottom = -8
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.add_child(gambar)
	t.pressed.connect(func(): _toggle_koleksi("skill", id))
	bungkus.add_child(t)
	var badge_lv := _badge_equip("Lv.%d" % _lv_skill(id), HIJAU_LIME, HITAM, 17)
	badge_lv.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	badge_lv.offset_left = -34
	badge_lv.offset_right = 34
	badge_lv.offset_top = -34
	badge_lv.offset_bottom = -2
	badge_lv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus.add_child(badge_lv)
	return bungkus


## Kartu skill persis sheet kelompok 3: pita rarity di atas
## kartu, kotak ikon warna elemen, nama, pil Lv hijau, tombol
## Pasang kuning / Lepas pink; terpasang = border pink +
## centang pink. Ketuk ikon = pilih buat card detail footer.
func _kartu_skill(id: String, terpasang: bool) -> Control:
	var tampil: Array = SKILL_TAMPIL.get(id,
			[_nama_skill(id), _ikon_skill(id), PINK])
	var tingkat := _tingkat_skill(id)
	var dipilih := id == skill_terpilih_id
	var kartu := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 6 if terpasang or dipilih else 5, 16, 6)
	if terpasang:
		sb.border_color = PINK
	elif dipilih:
		sb.border_color = BIRU
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 16
	sb.content_margin_bottom = 8
	kartu.add_theme_stylebox_override("panel", sb)
	kartu.custom_minimum_size = Vector2(0, 242)
	kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 6)
	kartu.add_child(kolom)
	# Kotak ikon warna elemen; ketuk = pilih skill ini.
	var t_ikon := _tombol(str(tampil[0]), 14)
	t_ikon.set_meta("warna_neo", tampil[2])
	t_ikon.set_meta("teks_transparan", true)
	t_ikon.set_meta("tebal_neo", 4)
	t_ikon.set_meta("radius_neo", 12)
	t_ikon.set_meta("bayang_neo", 0)
	_gaya_tombol(t_ikon, false)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t_ikon.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
	t_ikon.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	t_ikon.custom_minimum_size = Vector2(0, 94)
	t_ikon.autowrap_mode = TextServer.AUTOWRAP_OFF
	t_ikon.clip_text = false
	var gambar := TextureRect.new()
	gambar.texture = _ikon(str(tampil[1]))
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.set_anchors_preset(Control.PRESET_FULL_RECT)
	gambar.offset_left = 10
	gambar.offset_right = -10
	gambar.offset_top = 8
	gambar.offset_bottom = -8
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t_ikon.add_child(gambar)
	t_ikon.pressed.connect(func():
		skill_terpilih_id = id
		_tampilkan_tab("Skill"))
	kolom.add_child(t_ikon)
	var nama := _label(str(tampil[0]), 27, HITAM)
	_font_card(nama, 27, 0)
	nama.autowrap_mode = TextServer.AUTOWRAP_OFF
	nama.clip_text = true
	nama.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	nama.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nama.custom_minimum_size = Vector2(0, 34)
	kolom.add_child(nama)
	var tengah := CenterContainer.new()
	var badge_lv_kartu := _badge_equip("Lv.%d" % _lv_skill(id),
			HIJAU_LIME, HITAM, 17)
	badge_lv_kartu.custom_minimum_size = Vector2(74, 32)
	tengah.add_child(badge_lv_kartu)
	kolom.add_child(tengah)
	var t := _tombol("Lepas" if terpasang else "Pasang", 24)
	t.set_meta("warna_neo", PINK if terpasang else KUNING)
	_gaya_tombol(t, false)
	_font_card(t, 24, 6 if terpasang else 0)
	if not terpasang:
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t.add_theme_color_override(keadaan, HITAM)
	t.custom_minimum_size = Vector2(0, 48)
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.clip_text = false
	t.pressed.connect(func(): _toggle_koleksi("skill", id))
	kolom.add_child(t)
	# Bungkus: pita rarity nempel di atas kartu + centang pink.
	var bungkus_kartu := Control.new()
	bungkus_kartu.custom_minimum_size = Vector2(0, 242)
	bungkus_kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kartu.set_anchors_preset(Control.PRESET_FULL_RECT)
	bungkus_kartu.add_child(kartu)
	var pita := _pita_rarity(tingkat, 15)
	pita.set_anchors_preset(Control.PRESET_CENTER_TOP)
	pita.offset_left = -62
	pita.offset_right = 62
	pita.offset_top = -8
	pita.offset_bottom = 24
	bungkus_kartu.add_child(pita)
	if terpasang:
		_centang_pink(bungkus_kartu)
	return bungkus_kartu


## Card detail skill terpilih persis sheet kelompok 5, nempel
## di footer: ikon kotak warna + pita rarity + pil Lv, nama
## penuh + pil rarity, pil hitam Damage/Cooldown/Bonus Koleksi
## (angka asli sistem: skill 220% ATK, cooldown 8 detik),
## tombol Gacha Skill pink badge x1 8 Gem + Pasang/Lepas,
## bar hijau bintang nama + level di bawah.
func _card_detail_skill(id: String, terpasang: bool) -> Control:
	var tampil: Array = SKILL_TAMPIL.get(id,
			[_nama_skill(id), _ikon_skill(id), PINK])
	var tingkat := _tingkat_skill(id)
	var lv := _lv_skill(id)
	var kartu := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 14
	sb.content_margin_right = 14
	sb.content_margin_top = 14
	sb.content_margin_bottom = 12
	kartu.add_theme_stylebox_override("panel", sb)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 10)
	kartu.add_child(kolom)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 14)
	kolom.add_child(baris)
	# Kiri: kotak ikon warna elemen + pita rarity + pil Lv.
	var bungkus_ikon := Control.new()
	bungkus_ikon.custom_minimum_size = Vector2(108, 120)
	bungkus_ikon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var kotak := PanelContainer.new()
	var sb_kotak := _gaya_neo(tampil[2], 5, 14, 4)
	sb_kotak.content_margin_left = 8
	sb_kotak.content_margin_right = 8
	sb_kotak.content_margin_top = 14
	sb_kotak.content_margin_bottom = 8
	kotak.add_theme_stylebox_override("panel", sb_kotak)
	kotak.set_anchors_preset(Control.PRESET_FULL_RECT)
	kotak.offset_top = 10
	kotak.clip_contents = true
	kotak.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gambar := TextureRect.new()
	gambar.texture = _ikon(str(tampil[1]))
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kotak.add_child(gambar)
	bungkus_ikon.add_child(kotak)
	var pita := _pita_rarity(tingkat, 14)
	pita.set_anchors_preset(Control.PRESET_CENTER_TOP)
	pita.offset_left = -52
	pita.offset_right = 52
	pita.offset_top = 0
	pita.offset_bottom = 28
	bungkus_ikon.add_child(pita)
	var badge_lv := _badge_equip("Lv.%d" % lv, HIJAU_LIME, HITAM, 16)
	badge_lv.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	badge_lv.offset_left = 4
	badge_lv.offset_right = 72
	badge_lv.offset_top = -34
	badge_lv.offset_bottom = -2
	badge_lv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus_ikon.add_child(badge_lv)
	baris.add_child(bungkus_ikon)
	# Tengah: nama penuh + pil rarity + pil stat hitam.
	var tengah := VBoxContainer.new()
	tengah.add_theme_constant_override("separation", 6)
	tengah.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tengah.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var nama := _label(_nama_skill(id), 28, HITAM)
	_font_card(nama, 28, 0)
	nama.autowrap_mode = TextServer.AUTOWRAP_OFF
	nama.clip_text = true
	nama.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	tengah.add_child(nama)
	var baris_pil := HBoxContainer.new()
	baris_pil.add_theme_constant_override("separation", 8)
	baris_pil.add_child(_badge_equip(RARITY_LABEL[tingkat],
			RARITY_WARNA[tingkat],
			HITAM if tingkat in [0, 6] else PUTIH, 14))
	tengah.add_child(baris_pil)
	for teks_stat in ["Damage 220%", "Cooldown 8d",
			"Bonus Koleksi ATK +%d%%" % int(_bonus_koleksi_persen())]:
		var pil := _badge_equip(teks_stat, HITAM, PUTIH, 15)
		pil.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		tengah.add_child(pil)
	baris.add_child(tengah)
	# Kanan: Gacha Skill + Pasang/Lepas.
	var kanan := VBoxContainer.new()
	kanan.add_theme_constant_override("separation", 10)
	kanan.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var bungkus_gacha := Control.new()
	bungkus_gacha.custom_minimum_size = Vector2(196, 62)
	var t_gacha := _tombol("Gacha Skill", 22)
	t_gacha.set_meta("warna_neo", PINK)
	_gaya_tombol(t_gacha, false)
	_font_card(t_gacha, 22, 6)
	t_gacha.set_anchors_preset(Control.PRESET_FULL_RECT)
	t_gacha.offset_top = 8
	t_gacha.autowrap_mode = TextServer.AUTOWRAP_OFF
	t_gacha.clip_text = false
	t_gacha.pressed.connect(func(): _gacha_koleksi("skill", 1))
	bungkus_gacha.add_child(t_gacha)
	var badge_x := _badge_equip("x1 · 8 Gem", HITAM, PUTIH, 14)
	badge_x.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	badge_x.offset_left = -104
	badge_x.offset_right = -6
	badge_x.offset_top = -4
	badge_x.offset_bottom = 24
	badge_x.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus_gacha.add_child(badge_x)
	kanan.add_child(bungkus_gacha)
	var t_pasang := _tombol("Lepas" if terpasang else "Pasang", 24)
	t_pasang.set_meta("warna_neo", PINK if terpasang else KUNING)
	_gaya_tombol(t_pasang, false)
	_font_card(t_pasang, 24, 6 if terpasang else 0)
	if not terpasang:
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t_pasang.add_theme_color_override(keadaan, HITAM)
	t_pasang.custom_minimum_size = Vector2(196, 52)
	t_pasang.autowrap_mode = TextServer.AUTOWRAP_OFF
	t_pasang.clip_text = false
	t_pasang.pressed.connect(func(): _toggle_koleksi("skill", id))
	kanan.add_child(t_pasang)
	baris.add_child(kanan)
	# Bar hijau bintang nama + level persis sheet.
	var bar_hijau := PanelContainer.new()
	var sb_hijau := _gaya_neo(HIJAU_LIME, 5, 14, 5)
	sb_hijau.content_margin_left = 10
	sb_hijau.content_margin_right = 10
	sb_hijau.content_margin_top = 4
	sb_hijau.content_margin_bottom = 4
	bar_hijau.add_theme_stylebox_override("panel", sb_hijau)
	var l_bar := _label("★ %s LEVEL %d" % [
			_nama_skill(id).to_upper(), lv], 24, PUTIH)
	_font_card(l_bar, 24, 6)
	l_bar.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_bar.clip_text = true
	l_bar.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	l_bar.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l_bar.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	bar_hijau.add_child(l_bar)
	kolom.add_child(bar_hijau)
	return kartu


## Tombol besar pink Gacha Skill badge x1 persis contoh (8 Gem).
func _tombol_gacha_skill() -> Control:
	var bungkus := Control.new()
	bungkus.custom_minimum_size = Vector2(0, 104)
	var t := _tombol("Gacha Skill", 36)
	t.set_meta("warna_neo", PINK)
	_gaya_tombol(t, false)
	_font_card(t, 36, 8)
	t.set_anchors_preset(Control.PRESET_FULL_RECT)
	t.offset_left = 36
	t.offset_right = -36
	t.offset_top = 10
	t.offset_bottom = -2
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.clip_text = false
	_pasang_ikon_tombol(t, _hd("gacha"), 54)
	_atur_margin_ikon(t, 14)
	t.pressed.connect(func(): _gacha_koleksi("skill", 1))
	bungkus.add_child(t)
	var badge_x := _badge_equip("x1", PUTIH, HITAM, 20)
	badge_x.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	badge_x.offset_left = -104
	badge_x.offset_right = -44
	badge_x.offset_top = -4
	badge_x.offset_bottom = 32
	badge_x.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus.add_child(badge_x)
	return bungkus


func _tab_job() -> void:
	_sinkron_ke_eko()
	_terapkan_stat_arena()
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	for tampil in JOB_TAMPIL:
		baris.add_child(_kartu_job(tampil))
	kotak_isi.add_child(baris)
	kotak_isi.add_child(_panel_mastery_job())
	kotak_isi.add_child(_panel_skill_unik_job())
	kotak_isi.add_child(_panel_bonus_koleksi_job())
	var info := _label("Pedang jarak dekat · Busur jarak jauh · Tongkat sihir",
			20, TEKS_REDUP)
	info.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	info.add_theme_constant_override("outline_size", 0)
	info.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	info.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	info.autowrap_mode = TextServer.AUTOWRAP_OFF
	info.clip_text = false
	kotak_isi.add_child(info)


func _kartu_job(tampil: Array) -> Control:
	var kode := str(tampil[0])
	var aktif := str(state.get("class", "pedang")).to_lower() == kode
	var kartu := PanelContainer.new()
	var sb := _gaya_neo(tampil[2], 6 if aktif else 5, 16, 6)
	if aktif:
		sb.border_color = HITAM
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 12
	sb.content_margin_bottom = 12
	kartu.add_theme_stylebox_override("panel", sb)
	kartu.custom_minimum_size = Vector2(0, 596)
	kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 8)
	kartu.add_child(kolom)
	# Pil Grade hitam di atas tengah, huruf grade kuning.
	var tengah_grade := CenterContainer.new()
	var pil_grade := PanelContainer.new()
	var sb_grade := _gaya_neo(HITAM, 3, 10, 3)
	sb_grade.content_margin_left = 14
	sb_grade.content_margin_right = 14
	sb_grade.content_margin_top = 3
	sb_grade.content_margin_bottom = 3
	pil_grade.add_theme_stylebox_override("panel", sb_grade)
	var isi_grade := HBoxContainer.new()
	isi_grade.add_theme_constant_override("separation", 6)
	var l_grade := _label("Grade", 24, PUTIH)
	_font_card(l_grade, 24, 0)
	l_grade.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_grade.clip_text = false
	isi_grade.add_child(l_grade)
	var l_huruf := _label(str(tampil[3]), 24, Color(1.0, 0.85, 0.0))
	_font_card(l_huruf, 24, 0)
	l_huruf.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_huruf.clip_text = false
	isi_grade.add_child(l_huruf)
	pil_grade.add_child(isi_grade)
	tengah_grade.add_child(pil_grade)
	kolom.add_child(tengah_grade)
	# Hero chibi besar pose khas job (aset player, ikut APK).
	var panggung := Control.new()
	panggung.custom_minimum_size = Vector2(0, 262)
	panggung.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for posisi in [Vector2(6, 22), Vector2(150, 6), Vector2(164, 108)]:
		var kilau := TextureRect.new()
		kilau.texture = _ikon(_hd("bintang"))
		kilau.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		kilau.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		kilau.custom_minimum_size = Vector2(30, 30)
		kilau.size = Vector2(30, 30)
		kilau.position = posisi
		kilau.modulate.a = 0.9
		kilau.mouse_filter = Control.MOUSE_FILTER_IGNORE
		panggung.add_child(kilau)
	var hero := TextureRect.new()
	hero.texture = load("res://assets/player/%s.png" % str(tampil[5]))
	hero.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	hero.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	hero.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	hero.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	hero.offset_left = -6
	hero.offset_right = 6
	hero.offset_top = -258
	hero.offset_bottom = 0
	hero.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panggung.add_child(hero)
	kolom.add_child(panggung)
	var nama := _label(str(tampil[1]), 36, PUTIH)
	_font_card(nama, 36, 10)
	nama.autowrap_mode = TextServer.AUTOWRAP_OFF
	nama.clip_text = false
	nama.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nama.custom_minimum_size = Vector2(0, 48)
	kolom.add_child(nama)
	# Bintang emas sesuai grade contoh (3/4/5).
	var baris_bintang := HBoxContainer.new()
	baris_bintang.alignment = BoxContainer.ALIGNMENT_CENTER
	baris_bintang.add_theme_constant_override("separation", 2)
	for i in int(tampil[4]):
		var bintang := TextureRect.new()
		bintang.texture = _ikon(_hd("bintang"))
		bintang.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		bintang.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		bintang.custom_minimum_size = Vector2(36, 36)
		bintang.mouse_filter = Control.MOUSE_FILTER_IGNORE
		baris_bintang.add_child(bintang)
	kolom.add_child(baris_bintang)
	# Pil ATK putih: nilai ATK asli arena (sama semua job, job
	# mengubah gaya serangan, bukan angka ATK dasar).
	var tengah_atk := CenterContainer.new()
	var pil_atk := PanelContainer.new()
	var sb_atk := _gaya_neo(PUTIH, 4, 12, 4)
	sb_atk.content_margin_left = 12
	sb_atk.content_margin_right = 14
	sb_atk.content_margin_top = 4
	sb_atk.content_margin_bottom = 4
	pil_atk.add_theme_stylebox_override("panel", sb_atk)
	var isi_atk := HBoxContainer.new()
	isi_atk.add_theme_constant_override("separation", 7)
	var ikon_atk := TextureRect.new()
	ikon_atk.texture = _ikon(_ikon_job(kode))
	ikon_atk.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ikon_atk.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	ikon_atk.custom_minimum_size = Vector2(34, 34)
	ikon_atk.mouse_filter = Control.MOUSE_FILTER_IGNORE
	isi_atk.add_child(ikon_atk)
	var l_atk := _label("ATK %s" % _angka(int(round(
			arena.atk_pemain if arena else 0.0))), 26, HITAM)
	_font_card(l_atk, 26, 0)
	l_atk.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_atk.clip_text = false
	l_atk.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	isi_atk.add_child(l_atk)
	pil_atk.add_child(isi_atk)
	tengah_atk.add_child(pil_atk)
	kolom.add_child(tengah_atk)
	var t := _tombol("AKTIF" if aktif else "Pilih", 30)
	t.set_meta("warna_neo", PINK if aktif else KUNING)
	_gaya_tombol(t, false)
	_font_card(t, 30, 8 if aktif else 0)
	if not aktif:
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t.add_theme_color_override(keadaan, HITAM)
		_pasang_ikon_tombol(t, str(IKON_TAB["Upgrade"]), 30)
		_atur_margin_ikon(t, 10)
	t.custom_minimum_size = Vector2(0, 66)
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.clip_text = false
	t.disabled = aktif
	if aktif:
		var sb_aktif := _gaya_neo(PINK, 5, 14, 6)
		t.add_theme_stylebox_override("disabled", sb_aktif)
		t.add_theme_color_override("font_disabled_color", PUTIH)
	t.pressed.connect(func(): _pilih_job(kode))
	kolom.add_child(t)
	return kartu


## Panel Mastery putih persis contoh Job: judul + bintang, pil
## Lv hitam kanan, bar hijau angka di dalam, keterangan bawah.
## Lv = jobLv job aktif, bar = EXP karakter ke level berikut
## (angka asli sistem, bukan angka mockup).
func _panel_mastery_job() -> Control:
	var job_aktif := str(state.get("class", "pedang")).to_lower()
	var job_lv: Dictionary = state["idle"].get("jobLv", {}) \
			if state["idle"].get("jobLv") is Dictionary else {}
	var lv := int(state.get("lv", 1))
	var perlu := int(round(90.0 * pow(1.25, lv - 1)))
	var xp := clampi(int(state.get("xp", 0)), 0, perlu)
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.content_margin_top = 14
	sb.content_margin_bottom = 14
	panel.add_theme_stylebox_override("panel", sb)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 10)
	panel.add_child(kolom)
	var baris_judul := HBoxContainer.new()
	baris_judul.add_theme_constant_override("separation", 10)
	var judul := _label("Mastery", 36, HITAM)
	_font_card(judul, 36, 0)
	judul.autowrap_mode = TextServer.AUTOWRAP_OFF
	judul.clip_text = false
	judul.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	baris_judul.add_child(judul)
	var bintang := TextureRect.new()
	bintang.texture = _ikon(_hd("bintang"))
	bintang.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bintang.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	bintang.custom_minimum_size = Vector2(42, 42)
	bintang.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	bintang.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_judul.add_child(bintang)
	var jarak := Control.new()
	jarak.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	baris_judul.add_child(jarak)
	var pil_lv := _badge_equip("Lv.%d" % int(job_lv.get(job_aktif, 1)),
			HITAM, PUTIH, 24)
	pil_lv.custom_minimum_size = Vector2(88, 46)
	pil_lv.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris_judul.add_child(pil_lv)
	kolom.add_child(baris_judul)
	var bungkus_bar := Control.new()
	bungkus_bar.custom_minimum_size = Vector2(0, 52)
	bungkus_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bar := ProgressBar.new()
	bar.min_value = 0
	bar.max_value = perlu
	bar.value = xp
	bar.show_percentage = false
	bar.set_anchors_preset(Control.PRESET_FULL_RECT)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sb_latar := _gaya_neo(PUTIH, 3, 14, 3)
	sb_latar.content_margin_left = 3
	sb_latar.content_margin_right = 3
	sb_latar.content_margin_top = 3
	sb_latar.content_margin_bottom = 3
	bar.add_theme_stylebox_override("background", sb_latar)
	var sb_isi := StyleBoxFlat.new()
	sb_isi.bg_color = HIJAU_LIME
	sb_isi.set_corner_radius_all(9)
	sb_isi.content_margin_left = 0
	sb_isi.content_margin_right = 0
	sb_isi.content_margin_top = 0
	sb_isi.content_margin_bottom = 0
	bar.add_theme_stylebox_override("fill", sb_isi)
	bungkus_bar.add_child(bar)
	var l_bar := _label("%s / %s" % [Ekonomi.fmt(xp), Ekonomi.fmt(perlu)], 26, HITAM)
	_font_card(l_bar, 26, 5, Color(1, 1, 1, 0.9))
	l_bar.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_bar.clip_text = false
	l_bar.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l_bar.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l_bar.set_anchors_preset(Control.PRESET_FULL_RECT)
	l_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus_bar.add_child(l_bar)
	kolom.add_child(bungkus_bar)
	var ket := _label("Mastery naik untuk ATK +5 · EXP ke Lv.%d"
			% (lv + 1), 21, TEKS_REDUP)
	ket.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	ket.add_theme_constant_override("outline_size", 0)
	ket.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	ket.autowrap_mode = TextServer.AUTOWRAP_OFF
	ket.clip_text = false
	kolom.add_child(ket)
	return panel



## Panel Skill Unik Job persis sheet Job grup 4: 3 kartu putih,
## header warna nabrak (oren/biru/ungu), kotak ikon putih, nama
## 2 baris, pil hijau Lv.35. Status buka dari jobLv asli tiap
## job (desain: skill unik terbuka Lv35); belum buka = pil abu
## "Buka Lv.35" + kartu agak redup. Efek skill uniknya sendiri
## belum masuk sistem arena (baru tampilan + status).
func _panel_skill_unik_job() -> Control:
	var job_lv: Dictionary = state["idle"].get("jobLv", {}) \
			if state["idle"].get("jobLv") is Dictionary else {}
	var aktif := str(state.get("class", "pedang")).to_lower()
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.content_margin_top = 14
	sb.content_margin_bottom = 16
	panel.add_theme_stylebox_override("panel", sb)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 12)
	panel.add_child(kolom)
	var judul := _label("Skill Unik Job", 32, HITAM)
	_font_card(judul, 32, 0)
	judul.autowrap_mode = TextServer.AUTOWRAP_OFF
	judul.clip_text = false
	kolom.add_child(judul)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	kolom.add_child(baris)
	var data := [
		["pedang", "Tebasan\nFajar", Color(1.0, 0.55, 0.0),
			"res://assets/ikon/skill/skill-05-ledakan-bara.png"],
		["busur", "Hujan\nDanau", BIRU,
			"res://assets/ikon/senjata/senjata-02-busur-danau.png"],
		["tongkat", "Perisai\nKabut", Color(0.62, 0.15, 0.90),
			"res://assets/ikon/skill/skill-04-perisai-cahaya.png"],
	]
	for d in data:
		var terbuka := int(job_lv.get(str(d[0]), 1)) >= 35
		var kartu := PanelContainer.new()
		var sb_k := _gaya_neo(PUTIH, 5 if str(d[0]) == aktif else 4, 16, 5)
		if str(d[0]) == aktif:
			sb_k.border_color = PINK
		sb_k.content_margin_left = 10
		sb_k.content_margin_right = 10
		sb_k.content_margin_top = 0
		sb_k.content_margin_bottom = 12
		kartu.add_theme_stylebox_override("panel", sb_k)
		kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if not terbuka:
			kartu.modulate = Color(0.82, 0.82, 0.82)
		var isi := VBoxContainer.new()
		isi.add_theme_constant_override("separation", 8)
		kartu.add_child(isi)
		# Header warna nabrak nempel tepi atas kartu persis sheet.
		var kepala := PanelContainer.new()
		var sb_h := _gaya_neo(d[2], 0, 12, 0)
		sb_h.shadow_size = 0
		sb_h.corner_radius_bottom_left = 0
		sb_h.corner_radius_bottom_right = 0
		sb_h.content_margin_left = 14
		sb_h.content_margin_right = 14
		sb_h.content_margin_top = 12
		sb_h.content_margin_bottom = 12
		kepala.add_theme_stylebox_override("panel", sb_h)
		kepala.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var tengah := CenterContainer.new()
		tengah.add_child(_kotak_ikon(str(d[3]), 96, PUTIH))
		kepala.add_child(tengah)
		isi.add_child(kepala)
		var nama := _label(str(d[1]), 27, HITAM)
		_font_card(nama, 27, 0)
		nama.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		nama.autowrap_mode = TextServer.AUTOWRAP_OFF
		nama.clip_text = false
		isi.add_child(nama)
		var pil := _badge_equip("Lv.35" if terbuka else "Buka Lv.35",
				HIJAU_LIME if terbuka else Color(0.72, 0.72, 0.72),
				PUTIH, 22)
		pil.custom_minimum_size = Vector2(0, 42)
		isi.add_child(pil)
		baris.add_child(kartu)
	return panel


## Panel Bonus Koleksi persis sheet Job grup 5: 5 kartu kecil
## ikon + pil Lv hijau + bonus. Milestone Owned Effect job
## Lv10/25/50/75/100 dari jobLv job aktif asli; belum sampai =
## kartu redup. Angka bonus ikut sheet; penerapannya ke stat
## arena belum masuk sistem (baru tampilan + status milestone).
func _panel_bonus_koleksi_job() -> Control:
	var aktif := str(state.get("class", "pedang")).to_lower()
	var job_lv: Dictionary = state["idle"].get("jobLv", {}) \
			if state["idle"].get("jobLv") is Dictionary else {}
	var lv_aktif := int(job_lv.get(aktif, 1))
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.content_margin_top = 14
	sb.content_margin_bottom = 16
	panel.add_theme_stylebox_override("panel", sb)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 12)
	panel.add_child(kolom)
	var judul := _label("Bonus Koleksi", 32, HITAM)
	_font_card(judul, 32, 0)
	judul.autowrap_mode = TextServer.AUTOWRAP_OFF
	judul.clip_text = false
	kolom.add_child(judul)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 10)
	kolom.add_child(baris)
	var data := [
		[10, "bintang", "ATK +5", KUNING],
		[25, "hati", "HP +50", PINK],
		[50, "peluang-kritikal", "Crit +2%", HIJAU_LIME],
		[75, "skill-petir", "ATK +15", KUNING],
		[100, "sifat", "Power +100", Color(0.62, 0.15, 0.90)],
	]
	for d in data:
		var terbuka := lv_aktif >= int(d[0])
		var kartu := PanelContainer.new()
		var sb_k := _gaya_neo(PUTIH, 4, 16, 5)
		sb_k.border_color = d[3] if terbuka else HITAM
		sb_k.content_margin_left = 6
		sb_k.content_margin_right = 6
		sb_k.content_margin_top = 12
		sb_k.content_margin_bottom = 10
		kartu.add_theme_stylebox_override("panel", sb_k)
		kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if not terbuka:
			kartu.modulate = Color(0.80, 0.80, 0.80)
		var isi := VBoxContainer.new()
		isi.add_theme_constant_override("separation", 7)
		kartu.add_child(isi)
		var tengah := CenterContainer.new()
		var ikon := TextureRect.new()
		ikon.texture = _ikon(_hd(str(d[1])))
		ikon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ikon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		ikon.custom_minimum_size = Vector2(62, 62)
		ikon.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tengah.add_child(ikon)
		isi.add_child(tengah)
		var pil := _badge_equip("Lv.%d" % int(d[0]),
				HIJAU_LIME if terbuka else Color(0.72, 0.72, 0.72),
				PUTIH, 20)
		pil.custom_minimum_size = Vector2(0, 38)
		isi.add_child(pil)
		var bonus := _label(str(d[2]), 19, HITAM)
		_font_card(bonus, 19, 0)
		bonus.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		bonus.autowrap_mode = TextServer.AUTOWRAP_OFF
		bonus.clip_text = false
		isi.add_child(bonus)
		baris.add_child(kartu)
	return panel


## --- Menu Teman + Gacha neo brutalism persis contoh Sai ---
## TEMAN: banner biru (header), baris 5 teman terpasang warna
## nabrak, grid 3 kolom kartu rarity (pita EPIC/RARE/UNCOMMON,
## gambar companion besar, pil Lv, nama, stat), tombol Gabung
## kuning + Pasang hijau kanan bawah, panel Bonus Set elemen.
## GACHA: banner pink (header), chip Equip/Skill/Teman, mesin
## kapsul besar + kartu item samping, Tarik 1x biru / 10x pink,
## bar Jaminan Epic (pity asli 50), panel Odds peluang asli.
## Sistem lama tetap: pasang maks 5, gabung salinan, gacha 8/72 Gem.

func _lv_teman(id: String) -> int:
	var koleksi: Variant = state["idle"].get("teman", {})
	var m: Variant = (koleksi as Dictionary).get(id, {}) \
			if koleksi is Dictionary else {}
	return (int(m.get("salinan", 0)) if m is Dictionary else 0) + 1


func _tingkat_teman(id: String) -> int:
	var koleksi: Variant = state["idle"].get("teman", {})
	var m: Variant = (koleksi as Dictionary).get(id, {}) \
			if koleksi is Dictionary else {}
	return clampi(int(m.get("tingkat", 0)) if m is Dictionary else 0, 0, 6)


func _stat_teman(id: String) -> String:
	# Stat tampil dari bonus asli teman itu: (tingkat+1) x 2% ATK,
	# diskala ke angka kartu contoh (ATK/HP/DEF/SPD per elemen).
	var tampil: Array = TEMAN_TAMPIL.get(id, ["", PUTIH, "", "ATK"])
	var dasar := (int(_tingkat_teman(id)) + 1) * 6 + _lv_teman(id) * 2
	match str(tampil[3]):
		"HP":
			return "HP +%d" % (dasar * 6)
		"DEF":
			return "DEF +%d" % dasar
		"SPD":
			return "SPD +%d" % maxi(4, dasar / 2)
	return "ATK +%d" % dasar


func _tab_teman() -> void:
	var koleksi: Dictionary = state["idle"].get("teman", {}) \
			if state["idle"].get("teman") is Dictionary else {}
	var pasang: Array = state["idle"].get("temanPasang", []) \
			if state["idle"].get("temanPasang") is Array else []
	kotak_isi.add_child(_baris_teman_pasang(pasang))
	if koleksi.is_empty():
		_panel_petunjuk(_hd("teman"),
				"Belum punya teman. Tarik di tab Gacha atau beli di Shop,\nteman yang kamu dapat tampil di sini. Pasang sampai 5.")
		kotak_isi.add_child(_panel_bonus_set(pasang))
		return
	# Terpilih default: teman terpasang pertama / koleksi pertama.
	if not koleksi.has(teman_terpilih_id):
		teman_terpilih_id = ""
		for pasangan in KATALOG_TEMAN:
			if koleksi.has(str(pasangan[0])) \
					and not pasang.has(str(pasangan[0])):
				teman_terpilih_id = str(pasangan[0])
				break
		if teman_terpilih_id == "" and not pasang.is_empty():
			teman_terpilih_id = str(pasang[0])
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 16)
	grid.add_theme_constant_override("v_separation", 14)
	# Grid = teman belum terpasang persis contoh (yang terpasang
	# tampil di baris atas, ketuk baris atas buat milih/lepas).
	var ids := []
	for pasangan in KATALOG_TEMAN:
		if koleksi.has(str(pasangan[0])) \
				and not pasang.has(str(pasangan[0])):
			ids.append(str(pasangan[0]))
	# Rarity tinggi dulu persis contoh (Epic di baris atas).
	ids.sort_custom(func(a, b):
		return _tingkat_teman(a) > _tingkat_teman(b))
	for id in ids:
		grid.add_child(_kartu_teman(id, false,
				id == teman_terpilih_id))
	if ids.is_empty():
		var habis := _label(
				"Semua temanmu terpasang. Tarik Gacha Teman buat nambah koleksi.",
				21, TEKS_REDUP)
		habis.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		habis.autowrap_mode = TextServer.AUTOWRAP_OFF
		habis.clip_text = false
		kotak_isi.add_child(habis)
	else:
		kotak_isi.add_child(grid)
	# Bawah persis contoh: Bonus Set kiri, Gabung + Pasang kanan.
	var bawah := HBoxContainer.new()
	bawah.add_theme_constant_override("separation", 12)
	var bonus := _panel_bonus_set(pasang)
	bonus.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bonus.size_flags_stretch_ratio = 1.55
	bawah.add_child(bonus)
	var kolom_tombol := VBoxContainer.new()
	kolom_tombol.add_theme_constant_override("separation", 10)
	kolom_tombol.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kolom_tombol.add_child(_tombol_teman_aksi("Gabung", KUNING,
			_hd("teman"), _gabung_teman))
	var terpasang := pasang.has(teman_terpilih_id)
	kolom_tombol.add_child(_tombol_teman_aksi(
			"Lepas" if terpasang else "Pasang",
			PINK if terpasang else HIJAU_LIME, _hd("hati"),
			func(): _toggle_koleksi("teman", teman_terpilih_id)))
	bawah.add_child(kolom_tombol)
	kotak_isi.add_child(bawah)


## Baris 5 slot terpasang warna nabrak persis contoh Teman.
func _baris_teman_pasang(pasang: Array) -> Control:
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 10
	sb.content_margin_bottom = 10
	panel.add_theme_stylebox_override("panel", sb)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 8)
	panel.add_child(baris)
	for i in 5:
		var id := str(pasang[i]) if i < pasang.size() else ""
		baris.add_child(_slot_teman_pasang(id))
	return panel


func _slot_teman_pasang(id: String) -> Control:
	var tampil: Array = TEMAN_TAMPIL.get(id, [])
	if id != "":
		# Ketuk slot terpasang = pilih (buat Lepas/Gabung).
		var tombol := _tombol(_nama_katalog("teman", id), 14)
		tombol.set_meta("warna_neo", tampil[1])
		tombol.set_meta("teks_transparan", true)
		tombol.set_meta("tebal_neo", 6 if id == teman_terpilih_id else 4)
		tombol.set_meta("radius_neo", 12)
		tombol.set_meta("bayang_neo", 4)
		tombol.set_meta("teman_pilih", id)
		_gaya_tombol(tombol, false)
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			tombol.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
		tombol.add_theme_color_override("font_outline_color",
				Color(0, 0, 0, 0))
		if id == teman_terpilih_id:
			for keadaan in ["normal", "hover", "pressed", "focus"]:
				var sb_pilih: StyleBoxFlat = tombol.get_theme_stylebox(keadaan)
				if sb_pilih:
					sb_pilih.border_color = PINK
		tombol.custom_minimum_size = Vector2(0, 176)
		tombol.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tombol.autowrap_mode = TextServer.AUTOWRAP_OFF
		var isi_slot := _isi_slot_teman(id, tampil)
		isi_slot.set_anchors_preset(Control.PRESET_FULL_RECT)
		isi_slot.offset_left = 4
		isi_slot.offset_right = -4
		isi_slot.offset_top = 6
		isi_slot.offset_bottom = -6
		tombol.add_child(isi_slot)
		tombol.pressed.connect(func():
			teman_terpilih_id = id
			_tampilkan_tab("Teman"))
		return tombol
	var kartu := PanelContainer.new()
	var warna: Color = tampil[1] if tampil.size() > 1 \
			else Color(0.88, 0.86, 0.80)
	var sb := _gaya_neo(warna, 4, 12, 4)
	sb.content_margin_left = 4
	sb.content_margin_right = 4
	sb.content_margin_top = 6
	sb.content_margin_bottom = 6
	kartu.add_theme_stylebox_override("panel", sb)
	kartu.custom_minimum_size = Vector2(0, 176)
	kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kartu.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kartu.add_child(_isi_slot_teman(id, tampil))
	return kartu


func _isi_slot_teman(id: String, tampil: Array) -> Control:
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 2)
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gambar := TextureRect.new()
	if tampil.size() > 2:
		gambar.texture = _ikon(str(tampil[2]))
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.custom_minimum_size = Vector2(0, 104)
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kolom.add_child(gambar)
	var nama := _label(_nama_katalog("teman", id) if id != "" else "Kosong",
			15, PUTIH if id != "" else TEKS_REDUP)
	_font_card(nama, 15, 5 if id != "" else 0)
	nama.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	nama.clip_text = true
	nama.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	nama.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nama.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	nama.custom_minimum_size = Vector2(0, 24)
	nama.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kolom.add_child(nama)
	var lv := _label("Lv.%d" % _lv_teman(id) if id != "" else "-",
			16, PUTIH if id != "" else TEKS_REDUP)
	_font_card(lv, 16, 6 if id != "" else 0)
	lv.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	lv.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	lv.custom_minimum_size = Vector2(0, 24)
	lv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kolom.add_child(lv)
	return kolom


func _kartu_teman(id: String, terpasang: bool, terpilih: bool) -> Control:
	var tampil: Array = TEMAN_TAMPIL.get(id,
			["", PINK, _hd("teman"), "ATK"])
	var tingkat := _tingkat_teman(id)
	var t := _tombol(_nama_katalog("teman", id), 16)
	t.set_meta("warna_neo", PUTIH)
	t.set_meta("teks_transparan", true)
	t.set_meta("tebal_neo", 6 if terpilih else 5)
	t.set_meta("radius_neo", 16)
	t.set_meta("bayang_neo", 6)
	t.set_meta("teman_pilih", id)
	_gaya_tombol(t, false)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
	t.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
	if terpilih:
		for keadaan in ["normal", "hover", "pressed", "focus"]:
			var sb_pilih: StyleBoxFlat = t.get_theme_stylebox(keadaan)
			if sb_pilih:
				sb_pilih.border_color = PINK
	for keadaan in ["normal", "hover", "pressed", "focus", "disabled"]:
		var sb_kartu: StyleBoxFlat = t.get_theme_stylebox(keadaan)
		if sb_kartu:
			sb_kartu.content_margin_left = 6
			sb_kartu.content_margin_right = 6
			sb_kartu.content_margin_top = 6
			sb_kartu.content_margin_bottom = 6
	t.custom_minimum_size = Vector2(0, 292)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	# Pita rarity Inggris nempel atas kartu persis contoh.
	var nama_rarity: String = EquipSys.GRADE[EquipSys.URUT[tingkat]]["nama"]
	var pita := _badge_equip(nama_rarity.to_upper(),
			RARITY_WARNA[tingkat],
			HITAM if tingkat in [0, 6] else PUTIH, 18)
	pita.set_anchors_preset(Control.PRESET_TOP_WIDE)
	pita.offset_left = 6
	pita.offset_right = -6
	pita.offset_top = 6
	pita.offset_bottom = 40
	pita.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.add_child(pita)
	# Kotak gambar warna elemen + companion besar.
	var kotak := PanelContainer.new()
	var sb_kotak := _gaya_neo(tampil[1], 4, 12, 0)
	sb_kotak.shadow_size = 0
	sb_kotak.content_margin_left = 8
	sb_kotak.content_margin_right = 8
	sb_kotak.content_margin_top = 6
	sb_kotak.content_margin_bottom = 6
	kotak.add_theme_stylebox_override("panel", sb_kotak)
	kotak.set_anchors_preset(Control.PRESET_TOP_WIDE)
	kotak.offset_left = 8
	kotak.offset_right = -8
	kotak.offset_top = 44
	kotak.offset_bottom = 190
	kotak.clip_contents = true
	kotak.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gambar := TextureRect.new()
	gambar.texture = _ikon(str(tampil[2]))
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kotak.add_child(gambar)
	t.add_child(kotak)
	# Pil Lv nempel bawah kotak gambar persis contoh.
	var badge_lv := _badge_equip("Lv.%d" % _lv_teman(id),
			HIJAU_LIME, HITAM, 16)
	badge_lv.set_anchors_preset(Control.PRESET_CENTER_TOP)
	badge_lv.offset_left = -36
	badge_lv.offset_right = 36
	badge_lv.offset_top = 172
	badge_lv.offset_bottom = 204
	badge_lv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.add_child(badge_lv)
	var nama := _label(_nama_katalog("teman", id), 23, HITAM)
	_font_card(nama, 23, 0)
	nama.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	nama.clip_text = true
	nama.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	nama.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nama.set_anchors_preset(Control.PRESET_TOP_WIDE)
	nama.offset_left = 4
	nama.offset_right = -4
	nama.offset_top = 206
	nama.offset_bottom = 238
	nama.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.add_child(nama)
	var stat := _label(_stat_teman(id), 21, TEKS_REDUP)
	_font_card(stat, 21, 0)
	stat.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	stat.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	stat.set_anchors_preset(Control.PRESET_TOP_WIDE)
	stat.offset_left = 4
	stat.offset_right = -4
	stat.offset_top = 240
	stat.offset_bottom = 272
	stat.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.add_child(stat)
	t.pressed.connect(func():
		teman_terpilih_id = id
		_tampilkan_tab("Teman"))
	if not terpasang:
		return t
	var bungkus := Control.new()
	bungkus.custom_minimum_size = Vector2(0, 292)
	bungkus.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	t.set_anchors_preset(Control.PRESET_FULL_RECT)
	bungkus.add_child(t)
	_centang_pink(bungkus)
	return bungkus


func _tombol_teman_aksi(teks: String, warna: Color, ikon: String,
		aksi: Callable) -> Button:
	var t := _tombol(teks, 28)
	t.set_meta("warna_neo", warna)
	_gaya_tombol(t, false)
	_font_card(t, 28, 7 if warna == PINK else 0)
	if warna != PINK:
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t.add_theme_color_override(keadaan, HITAM)
	t.custom_minimum_size = Vector2(0, 68)
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.clip_text = false
	_pasang_ikon_tombol(t, ikon, 36)
	_atur_margin_ikon(t, 10)
	t.pressed.connect(aksi)
	return t


## Gabung salinan teman terpilih: 4 salinan -> tingkat naik 1
## (pola fuse 5/5 koleksi), salinan berkurang 4.
func _gabung_teman() -> void:
	var koleksi: Dictionary = state["idle"].get("teman", {})
	var m: Dictionary = koleksi.get(teman_terpilih_id, {})
	if m.is_empty():
		_popup_sederhana("Gabung", "Pilih teman dulu dari grid.")
		return
	if int(m.get("tingkat", 0)) >= 6:
		_popup_sederhana("Gabung", "%s sudah tingkat tertinggi (Exotic)."
				% _nama_katalog("teman", teman_terpilih_id))
		return
	if int(m.get("salinan", 0)) < 4:
		_popup_sederhana("Gabung",
				"Butuh 4 salinan %s buat naik tingkat (punya %d). Dapat lagi dari Gacha Teman."
				% [_nama_katalog("teman", teman_terpilih_id),
				int(m.get("salinan", 0))])
		return
	m["salinan"] = int(m.get("salinan", 0)) - 4
	m["tingkat"] = int(m.get("tingkat", 0)) + 1
	koleksi[teman_terpilih_id] = m
	state["idle"]["teman"] = koleksi
	_terapkan_stat_arena()
	_simpan_save()
	_tampilkan_tab("Teman")
	_popup_sederhana("Gabung", "%s naik ke %s!"
			% [_nama_katalog("teman", teman_terpilih_id),
			EquipSys.GRADE[EquipSys.URUT[int(m["tingkat"])]]["nama"]])


## Panel Bonus Set persis contoh: ikon api, elemen terbanyak
## terpasang, persen asli, kotak hitungan elemen.
func _panel_bonus_set(pasang: Array) -> Control:
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 14
	sb.content_margin_right = 14
	sb.content_margin_top = 12
	sb.content_margin_bottom = 12
	panel.add_theme_stylebox_override("panel", sb)
	panel.custom_minimum_size = Vector2(0, 146)
	var hitung := {}
	for id in pasang:
		var elemen := str(TEMAN_TAMPIL.get(str(id), [""])[0])
		if elemen != "":
			hitung[elemen] = int(hitung.get(elemen, 0)) + 1
	var elemen_terbaik := ""
	var jumlah_terbaik := 0
	for elemen in hitung:
		if int(hitung[elemen]) > jumlah_terbaik:
			jumlah_terbaik = int(hitung[elemen])
			elemen_terbaik = str(elemen)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	panel.add_child(baris)
	var ikon := TextureRect.new()
	ikon.texture = _ikon(_hd("skill-api"))
	ikon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ikon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	ikon.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	ikon.custom_minimum_size = Vector2(72, 72)
	ikon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ikon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris.add_child(ikon)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 2)
	kolom.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kolom.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(kolom)
	var judul := _label("Bonus Set", 20, TEKS_REDUP)
	_font_card(judul, 20, 0)
	judul.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	kolom.add_child(judul)
	var persen := jumlah_terbaik * 5 if jumlah_terbaik >= 3 else 0
	var isi := _label(
			"%s x%d" % [elemen_terbaik, jumlah_terbaik]
			if elemen_terbaik != "" else "Belum ada set", 30, HITAM)
	_font_card(isi, 30, 0)
	isi.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	isi.clip_text = false
	kolom.add_child(isi)
	var ket := _label(
			"+%d%% ATK Tim" % persen if persen > 0
			else "Pasang 3 elemen sama: +15% ATK Tim", 20, TEKS_REDUP)
	_font_card(ket, 20, 0)
	ket.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ket.clip_text = false
	kolom.add_child(ket)
	# Kotak hitungan 5 slot: terisi oren sesuai jumlah elemen.
	var baris_kotak := HBoxContainer.new()
	baris_kotak.add_theme_constant_override("separation", 4)
	baris_kotak.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for i in 5:
		var kotak := Panel.new()
		var sb_k := StyleBoxFlat.new()
		sb_k.bg_color = Color(1.0, 0.55, 0.10) if i < jumlah_terbaik \
				else PUTIH
		sb_k.border_color = HITAM
		sb_k.set_border_width_all(3)
		sb_k.set_corner_radius_all(6)
		kotak.add_theme_stylebox_override("panel", sb_k)
		kotak.custom_minimum_size = Vector2(30, 22)
		kotak.mouse_filter = Control.MOUSE_FILTER_IGNORE
		baris_kotak.add_child(kotak)
	kolom.add_child(baris_kotak)
	var bintang := TextureRect.new()
	bintang.texture = _ikon(_hd("bintang"))
	bintang.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bintang.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	bintang.custom_minimum_size = Vector2(44, 44)
	bintang.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	bintang.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris.add_child(bintang)
	return panel


func _tab_gacha() -> void:
	kotak_isi.add_child(_chip_gacha())
	kotak_isi.add_child(_panggung_gacha())
	var baris_tarik := VBoxContainer.new()
	baris_tarik.add_theme_constant_override("separation", 12)
	baris_tarik.add_child(_tombol_tarik_gacha(1, BIRU))
	baris_tarik.add_child(_tombol_tarik_gacha(10, PINK))
	kotak_isi.add_child(baris_tarik)
	kotak_isi.add_child(_panel_jaminan_epic())
	kotak_isi.add_child(_panel_odds_gacha())


## Chip Equip/Skill/Teman persis contoh: aktif biru, lain putih.
func _chip_gacha() -> Control:
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.custom_minimum_size = Vector2(0, 68)
	for pasangan in [["equip", "Equip",
				"res://assets/ikon/senjata/senjata-07-pedang-gunung.png"],
			["skill", "Skill",
				"res://assets/ikon/skill/skill-01-pusaran-angin.png"],
			["teman", "Teman",
				"res://assets/ikon/companion/companion-02-kucing-jingga.png"]]:
		var kode := str(pasangan[0])
		var aktif := gacha_jenis == kode
		var t := _tombol(str(pasangan[1]), 26)
		t.set_meta("warna_neo", BIRU if aktif else PUTIH)
		t.set_meta("tebal_neo", 5)
		t.set_meta("radius_neo", 14)
		t.set_meta("bayang_neo", 5)
		t.set_meta("gacha_jenis", kode)
		_gaya_tombol(t, false)
		_font_card(t, 26, 7 if aktif else 0)
		if not aktif:
			for keadaan in ["font_color", "font_hover_color",
					"font_pressed_color", "font_focus_color"]:
				t.add_theme_color_override(keadaan, HITAM)
		t.custom_minimum_size = Vector2(0, 68)
		t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		t.autowrap_mode = TextServer.AUTOWRAP_OFF
		t.clip_text = false
		_pasang_ikon_tombol(t, str(pasangan[2]), 44)
		_atur_margin_ikon(t, 8)
		t.pressed.connect(func():
			gacha_jenis = kode
			_tampilkan_tab("Gacha"))
		baris.add_child(t)
	return baris


## Panggung mesin kapsul + kartu item samping persis contoh.
func _panggung_gacha() -> Control:
	var panel := PanelContainer.new()
	var sb := _gaya_neo(Color(1.0, 0.97, 0.86), 5, 16, 6)
	sb.content_margin_left = 8
	sb.content_margin_right = 8
	sb.content_margin_top = 8
	sb.content_margin_bottom = 8
	panel.add_theme_stylebox_override("panel", sb)
	panel.custom_minimum_size = Vector2(0, 412)
	var bungkus := Control.new()
	bungkus.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(bungkus)
	# Mesin kapsul aset gambar generate neo brutalism (bukan
	# prosedural lagi): kubah penuh bola, teks MISTVALE LEGENDS.
	var mesin := TextureRect.new()
	mesin.texture = _ikon("res://assets/gacha/mesin-gacha.png")
	mesin.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	mesin.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	mesin.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	mesin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mesin.set_anchors_preset(Control.PRESET_FULL_RECT)
	mesin.offset_left = 6
	mesin.offset_right = -148
	mesin.offset_top = 2
	mesin.offset_bottom = -2
	bungkus.add_child(mesin)
	# Kilau bintang di sekitar mesin persis contoh.
	for bintang_pos in [[Vector2(36, 34), 42], [Vector2(-176, 30), 52],
			[Vector2(-196, 196), 34], [Vector2(28, 330), 30]]:
		var kilau := TextureRect.new()
		kilau.texture = _ikon(_hd("bintang"))
		kilau.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		kilau.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		kilau.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var ukuran := int(bintang_pos[1])
		if (bintang_pos[0] as Vector2).x < 0.0:
			kilau.set_anchors_preset(Control.PRESET_TOP_RIGHT)
		kilau.offset_left = (bintang_pos[0] as Vector2).x
		kilau.offset_right = kilau.offset_left + ukuran
		kilau.offset_top = (bintang_pos[0] as Vector2).y
		kilau.offset_bottom = kilau.offset_top + ukuran
		bungkus.add_child(kilau)
	# Dua kartu potret melayang di kanan mesin persis sheet:
	# ungu pedang di atas, biru kucing di bawah.
	var kartu_kanan := [
		[Vector2(-136, 48), Color(0.62, 0.25, 0.95),
			"res://assets/ikon/senjata/senjata-07-pedang-gunung.png", 5.0],
		[Vector2(-128, 226), BIRU,
			"res://assets/ikon/companion/companion-02-kucing-jingga.png", -4.0],
	]
	for k in kartu_kanan:
		bungkus.add_child(_kartu_samping_gacha(k[0], k[1], str(k[2]),
				float(k[3]), true, Vector2(120, 150)))
	return panel

func _kartu_samping_gacha(posisi: Vector2, warna: Color, ikon: String,
		miring: float, kanan: bool,
		ukuran := Vector2(112, 112)) -> Control:
	var kartu := PanelContainer.new()
	var sb := _gaya_neo(warna, 5, 14, 5)
	sb.content_margin_left = 8
	sb.content_margin_right = 8
	sb.content_margin_top = 8
	sb.content_margin_bottom = 8
	kartu.add_theme_stylebox_override("panel", sb)
	kartu.custom_minimum_size = ukuran
	kartu.size = ukuran
	if kanan:
		kartu.set_anchors_preset(Control.PRESET_TOP_RIGHT)
		kartu.offset_left = posisi.x
		kartu.offset_right = posisi.x + ukuran.x
	else:
		kartu.position = posisi
	kartu.offset_top = posisi.y
	kartu.offset_bottom = posisi.y + ukuran.y
	kartu.pivot_offset = ukuran * 0.5
	kartu.rotation_degrees = miring
	kartu.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gambar := TextureRect.new()
	gambar.texture = _ikon(ikon)
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kartu.add_child(gambar)
	return kartu


## Tombol Tarik 1x biru / 10x pink + pil harga Gem persis contoh.
func _tombol_tarik_gacha(n: int, warna: Color) -> Control:
	var bungkus := Control.new()
	bungkus.custom_minimum_size = Vector2(0, 88)
	bungkus.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var t := _tombol("Tarik %dx" % n, 40)
	t.set_meta("warna_neo", warna)
	_gaya_tombol(t, false)
	_font_card(t, 40, 10)
	t.alignment = HORIZONTAL_ALIGNMENT_LEFT
	t.set_anchors_preset(Control.PRESET_FULL_RECT)
	t.offset_top = 6
	t.offset_bottom = -6
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.clip_text = false
	_pasang_ikon_tombol(t, _hd("gem"), 54)
	_atur_margin_ikon(t, 18)
	# Ruang kanan buat pil harga di dalam tombol persis sheet.
	for keadaan in ["normal", "hover", "pressed", "focus", "disabled"]:
		var sb_t := t.get_theme_stylebox(keadaan)
		if sb_t:
			sb_t.content_margin_right = 182
	t.pressed.connect(func(): _tarik_gacha_jenis(n))
	bungkus.add_child(t)
	var pil_harga := _badge_equip("◆ %d Gem" % (72 if n == 10 else 8),
			PUTIH, HITAM, 24)
	var sb_harga: StyleBoxFlat = pil_harga.get_theme_stylebox("panel")
	if sb_harga:
		sb_harga.set_corner_radius_all(16)
	pil_harga.set_anchors_preset(Control.PRESET_CENTER_RIGHT)
	pil_harga.offset_left = -168
	pil_harga.offset_right = -18
	pil_harga.offset_top = -27
	pil_harga.offset_bottom = 27
	pil_harga.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus.add_child(pil_harga)
	if n == 10:
		var bintang := TextureRect.new()
		bintang.texture = _ikon(_hd("bintang"))
		bintang.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		bintang.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		bintang.set_anchors_preset(Control.PRESET_TOP_RIGHT)
		bintang.offset_left = -52
		bintang.offset_right = -4
		bintang.offset_top = -14
		bintang.offset_bottom = 34
		bintang.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bungkus.add_child(bintang)
	return bungkus


func _tarik_gacha_jenis(n: int) -> void:
	match gacha_jenis:
		"equip":
			_gacha(n)
		"skill":
			_gacha_koleksi("skill", n)
		_:
			_gacha_koleksi("teman", n)


## Bar Jaminan Epic: pity asli, Epic+ dijamin dalam 50 tarikan.
func _panel_jaminan_epic() -> Control:
	_sinkron_ke_eko()
	var sejak := clampi(int(eko.s.get("gacha_sejak_epik", 0)), 0, 50)
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 16
	sb.content_margin_right = 16
	sb.content_margin_top = 12
	sb.content_margin_bottom = 12
	panel.add_theme_stylebox_override("panel", sb)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 8)
	panel.add_child(kolom)
	var baris_judul := HBoxContainer.new()
	baris_judul.add_theme_constant_override("separation", 10)
	var pil_judul := _badge_equip("Jaminan Epic", HITAM, PUTIH, 24)
	var sb_judul: StyleBoxFlat = pil_judul.get_theme_stylebox("panel")
	if sb_judul:
		sb_judul.set_corner_radius_all(14)
		sb_judul.content_margin_left = 16
		sb_judul.content_margin_right = 16
	pil_judul.custom_minimum_size = Vector2(0, 42)
	baris_judul.add_child(pil_judul)
	var renggang := Control.new()
	renggang.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	renggang.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_judul.add_child(renggang)
	var label_skor := _label("%d/50" % sejak, 28, HITAM)
	_font_card(label_skor, 28, 0)
	label_skor.autowrap_mode = TextServer.AUTOWRAP_OFF
	label_skor.clip_text = false
	label_skor.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label_skor.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	label_skor.size_flags_horizontal = Control.SIZE_SHRINK_END
	baris_judul.add_child(label_skor)
	kolom.add_child(baris_judul)
	var baris_bar := HBoxContainer.new()
	baris_bar.add_theme_constant_override("separation", 12)
	# Bar sheet: pill membulat penuh, track krem, isi hijau lime
	# flat solid tanpa gradien/gloss, knob lingkaran bintang di
	# ujung isi, beranimasi mengisi pelan saat menu dibuka.
	var bungkus_bar := Control.new()
	bungkus_bar.custom_minimum_size = Vector2(0, 38)
	bungkus_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bungkus_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	bungkus_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bar := ProgressBar.new()
	bar.min_value = 0
	bar.max_value = 50
	bar.value = 0
	bar.show_percentage = false
	# Tinggi dikunci: di dalam clip wrapper PanelContainer, minimum
	# ProgressBar bisa menyusut jadi 1px dan isinya tidak kelihatan.
	bar.custom_minimum_size = Vector2(0, 38)
	bar.size_flags_vertical = Control.SIZE_EXPAND_FILL
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sb_latar := StyleBoxFlat.new()
	sb_latar.bg_color = Color(0, 0, 0, 0)
	sb_latar.content_margin_left = 0
	sb_latar.content_margin_right = 0
	sb_latar.content_margin_top = 0
	sb_latar.content_margin_bottom = 0
	bar.add_theme_stylebox_override("background", sb_latar)
	# Sheet tanpa gradien: isi bar hijau lime flat solid,
	# tanpa GradientTexture dan tanpa kilau gloss.
	var sb_isi := StyleBoxFlat.new()
	sb_isi.bg_color = HIJAU_LIME
	sb_isi.set_corner_radius_all(17)
	sb_isi.shadow_size = 0
	sb_isi.content_margin_left = 0
	sb_isi.content_margin_right = 0
	sb_isi.content_margin_top = 0
	sb_isi.content_margin_bottom = 0
	bar.add_theme_stylebox_override("fill", sb_isi)
	# Isi di-clip membulat mengikuti pill.
	var clip_bar := _bungkus_clip_bulat(bar, 17, Color(0.90, 0.86, 0.75))
	clip_bar.set_anchors_preset(Control.PRESET_FULL_RECT)
	bungkus_bar.add_child(clip_bar)
	# Border pill di paling atas biar tepinya tetap tegas neo.
	var tepi := Panel.new()
	var sb_tepi := StyleBoxFlat.new()
	sb_tepi.bg_color = Color(0, 0, 0, 0)
	sb_tepi.border_color = HITAM
	sb_tepi.set_border_width_all(3)
	sb_tepi.set_corner_radius_all(19)
	sb_tepi.shadow_size = 0
	tepi.add_theme_stylebox_override("panel", sb_tepi)
	tepi.set_anchors_preset(Control.PRESET_FULL_RECT)
	tepi.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus_bar.add_child(tepi)
	# Knob lingkaran putih + bintang di ujung isi.
	var rasio := clampf(float(sejak) / 50.0, 0.0, 1.0)
	var knob := Panel.new()
	var sb_knob := StyleBoxFlat.new()
	sb_knob.bg_color = PUTIH
	sb_knob.border_color = HITAM
	sb_knob.set_border_width_all(3)
	sb_knob.set_corner_radius_all(19)
	sb_knob.shadow_color = HITAM
	sb_knob.shadow_size = 0
	sb_knob.shadow_offset = Vector2(1, 1)
	sb_knob.content_margin_left = 6
	sb_knob.content_margin_right = 6
	sb_knob.content_margin_top = 6
	sb_knob.content_margin_bottom = 6
	knob.add_theme_stylebox_override("panel", sb_knob)
	var bintang_knob := TextureRect.new()
	bintang_knob.texture = _ikon(_hd("bintang"))
	bintang_knob.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bintang_knob.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	bintang_knob.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bintang_knob.set_anchors_preset(Control.PRESET_FULL_RECT)
	bintang_knob.offset_left = 5
	bintang_knob.offset_right = -5
	bintang_knob.offset_top = 5
	bintang_knob.offset_bottom = -5
	knob.add_child(bintang_knob)
	knob.anchor_left = clampf(rasio, 0.035, 0.965)
	knob.anchor_right = knob.anchor_left
	knob.anchor_top = 0.5
	knob.anchor_bottom = 0.5
	knob.offset_left = -19
	knob.offset_right = 19
	knob.offset_top = -19
	knob.offset_bottom = 19
	knob.mouse_filter = Control.MOUSE_FILTER_IGNORE
	knob.visible = sejak > 0
	bungkus_bar.add_child(knob)
	baris_bar.add_child(bungkus_bar)
	# Isi + knob jalan halus dari 0 ke nilai pity saat panel tampil.
	_animasi_bar_jaminan.call_deferred(bar, knob, sejak, rasio)
	kolom.add_child(baris_bar)
	var baris_sisa := HBoxContainer.new()
	var renggang2 := Control.new()
	renggang2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	renggang2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_sisa.add_child(renggang2)
	var sisa := 50 - sejak
	var pil_sisa := _badge_equip(
			"Epic berikutnya! ★" if sisa <= 0 else "%d tarikan lagi ★" % sisa,
			PINK if sisa <= 0 else PUTIH,
			PUTIH if sisa <= 0 else HITAM, 20)
	var sb_sisa: StyleBoxFlat = pil_sisa.get_theme_stylebox("panel")
	if sb_sisa:
		sb_sisa.set_corner_radius_all(14)
		sb_sisa.content_margin_left = 14
		sb_sisa.content_margin_right = 14
	pil_sisa.custom_minimum_size = Vector2(0, 40)
	baris_sisa.add_child(pil_sisa)
	kolom.add_child(baris_sisa)
	return panel


## Animasi isi bar Jaminan Epic: mengisi halus (cubic ease-out)
## bareng knob bintangnya, bukan langsung loncat ke nilai pity.
func _animasi_bar_jaminan(bar: ProgressBar, knob: Control,
		sejak: int, rasio: float) -> void:
	if not is_instance_valid(bar) or not bar.is_inside_tree():
		return
	if sejak <= 0:
		bar.value = 0
		return
	knob.anchor_left = 0.035
	knob.anchor_right = 0.035
	var tween := bar.create_tween()
	tween.set_parallel(true)
	tween.tween_property(bar, "value", float(sejak), 0.7) \
			.set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	var tujuan := clampf(rasio, 0.035, 0.965)
	tween.tween_property(knob, "anchor_left", tujuan, 0.7) \
			.set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tween.tween_property(knob, "anchor_right", tujuan, 0.7) \
			.set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)


## Panel Odds peluang asli sistem, model sheet: pil hitam "Odds"
## + daftar titik warna, nama kiri, persen kanan, garis pemisah.
func _panel_odds_gacha() -> Control:
	var panel := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 16
	sb.content_margin_right = 16
	sb.content_margin_top = 12
	sb.content_margin_bottom = 12
	panel.add_theme_stylebox_override("panel", sb)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 6)
	panel.add_child(kolom)
	var baris_judul := HBoxContainer.new()
	var pil_judul := _badge_equip("Odds", HITAM, PUTIH, 22)
	var sb_judul: StyleBoxFlat = pil_judul.get_theme_stylebox("panel")
	if sb_judul:
		sb_judul.set_corner_radius_all(14)
		sb_judul.content_margin_left = 22
		sb_judul.content_margin_right = 22
	pil_judul.custom_minimum_size = Vector2(0, 40)
	baris_judul.add_child(pil_judul)
	kolom.add_child(baris_judul)
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 28)
	grid.add_theme_constant_override("v_separation", 4)
	for pasangan in [["Epic+", "19%", Color(0.62, 0.25, 0.95)],
			["Rare", "19%", BIRU],
			["Uncommon", "28%", Color(0.35, 0.85, 0.20)],
			["Common", "34%", PUTIH]]:
		var baris := HBoxContainer.new()
		baris.add_theme_constant_override("separation", 10)
		baris.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var titik := Panel.new()
		var sb_titik := StyleBoxFlat.new()
		sb_titik.bg_color = pasangan[2]
		sb_titik.border_color = HITAM
		sb_titik.set_border_width_all(3)
		sb_titik.set_corner_radius_all(13)
		sb_titik.shadow_size = 0
		titik.add_theme_stylebox_override("panel", sb_titik)
		titik.custom_minimum_size = Vector2(26, 26)
		titik.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		titik.mouse_filter = Control.MOUSE_FILTER_IGNORE
		baris.add_child(titik)
		var nama := _label(str(pasangan[0]), 24, HITAM)
		_font_card(nama, 24, 0)
		nama.autowrap_mode = TextServer.AUTOWRAP_OFF
		nama.clip_text = false
		nama.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		baris.add_child(nama)
		var renggang := Control.new()
		renggang.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		renggang.mouse_filter = Control.MOUSE_FILTER_IGNORE
		baris.add_child(renggang)
		var persen := _label(str(pasangan[1]), 24, HITAM)
		_font_card(persen, 24, 0)
		persen.autowrap_mode = TextServer.AUTOWRAP_OFF
		persen.clip_text = false
		persen.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		baris.add_child(persen)
		grid.add_child(baris)
	kolom.add_child(grid)
	return panel

func _tab_koleksi(jenis: String) -> void:
	var koleksi: Dictionary = state["idle"].get(jenis, {})
	var pasang: Array = state["idle"].get(
			"skillPasang" if jenis == "skill" else "temanPasang", [])
	var maks := 4 if jenis == "skill" else 5
	_baris("%s terpasang %d/%d · bonus ATK koleksi +%d%%" % [
			"Skill" if jenis == "skill" else "Teman", pasang.size(), maks,
			int(_bonus_koleksi_persen())], "Info",
			func(): _popup_sederhana("Koleksi",
					"Pasang skill/teman untuk bonus ATK. Dapat lagi dari Gacha dan Shop."))
	if koleksi.is_empty():
		_baris("Belum punya %s. Tarik di tab Gacha atau Shop." % jenis,
				"Gacha", func(): _tampilkan_tab("Gacha"))
		_panel_petunjuk(_hd("skill-petir" if jenis == "skill" else "teman"),
				"%s yang kamu dapat akan tampil di sini.\nPasang sampai %d untuk bonus ATK koleksi."
				% ["Skill" if jenis == "skill" else "Teman", maks])
	for pasangan in (KATALOG_SKILL if jenis == "skill" else KATALOG_TEMAN):
		var id := str(pasangan[0])
		if not koleksi.has(id):
			continue
		var m: Dictionary = koleksi[id]
		var terpasang := pasang.has(id)
		_baris("%s · %s · salinan %d%s" % [str(pasangan[1]),
				EquipSys.GRADE[EquipSys.URUT[clampi(int(m.get("tingkat", 0)), 0, 6)]]["nama"],
				int(m.get("salinan", 0)), " (terpasang)" if terpasang else ""],
				"Lepas" if terpasang else "Pasang",
				func(): _toggle_koleksi(jenis, id))


func _toggle_koleksi(jenis: String, id: String) -> void:
	var kunci := "skillPasang" if jenis == "skill" else "temanPasang"
	var pasang: Array = state["idle"].get(kunci, [])
	if pasang.has(id):
		pasang.erase(id)
	elif pasang.size() >= (4 if jenis == "skill" else 5):
		_popup_sederhana("Koleksi", "Slot penuh — lepas satu dulu.")
		return
	else:
		pasang.append(id)
	state["idle"][kunci] = pasang
	if jenis == "teman" and not pasang.is_empty():
		state["idle"]["temanAktif"] = str(pasang[0])
	_terapkan_stat_arena()
	_simpan_save()
	_tampilkan_tab("Skill" if jenis == "skill" else "Teman")


func _bonus_koleksi_persen() -> float:
	var total := 0.0
	for jenis in ["skill", "teman"]:
		var koleksi: Dictionary = state["idle"].get(jenis, {})
		var pasang: Array = state["idle"].get(
				"skillPasang" if jenis == "skill" else "temanPasang", [])
		for id in pasang:
			var m: Dictionary = koleksi.get(str(id), {})
			total += float(int(m.get("tingkat", 0)) + 1) \
					* (3.0 if jenis == "skill" else 2.0)
	# Bonus Set elemen Teman persis contoh (Api x3 = +15% ATK Tim):
	# 3+ teman terpasang elemen sama memberi +5% per teman.
	var hitung_elemen := {}
	for id in state["idle"].get("temanPasang", []):
		var elemen := str(TEMAN_TAMPIL.get(str(id), [""])[0])
		if elemen != "":
			hitung_elemen[elemen] = int(hitung_elemen.get(elemen, 0)) + 1
	for elemen in hitung_elemen:
		if int(hitung_elemen[elemen]) >= 3:
			total += float(int(hitung_elemen[elemen])) * 5.0
	return total


func _gacha_koleksi(jenis: String, n: int) -> void:
	_sinkron_ke_eko()
	var biaya := 72 if n == 10 else 8
	if gem < biaya:
		_popup_sederhana("Gacha",
				"Permata Kabut kurang (%d/%d) — boss stage baru memberi permata" % [gem, biaya])
		return
	gem -= biaya
	eko.s["permata"] = gem
	var hasil: Array
	if n == 10:
		hasil = [gacha_sys.peti_tiga(func(k): return _tarik_koleksi(jenis, k))]
		for i in 7:
			hasil.append(_tarik_koleksi(jenis, gacha_sys.roll()))
	else:
		hasil = [_tarik_koleksi(jenis, gacha_sys.roll())]
	QuestSys.catat(state, "gacha", n)
	state["idle"]["gachaTarik"] = int(eko.s["gacha_tarik"])
	state["idle"]["gachaSejakEpik"] = int(eko.s.get("gacha_sejak_epik", 0))
	_terapkan_stat_arena()
	_simpan_save()
	_segarkan_bar()
	# Kartu Skill/Teman hasil gacha langsung tampil di tabnya.
	if tab_aktif in ["Skill", "Teman", "Gacha"]:
		_tampilkan_tab(tab_aktif)
	_popup_hasil_gacha(hasil, n, func(): _gacha_koleksi(jenis, n))


func _pilih_job(kode: String, dari_karakter := false) -> void:
	state["class"] = kode
	state["jobDipilih"] = true
	_sinkron_ke_eko()
	_terapkan_stat_arena()
	_simpan_save()
	_segarkan_bar()
	if dari_karakter:
		# Tetap di layar KARAKTER, hero/badge/tombol job ikut ganti.
		_popup_info_karakter()
		return
	# Kartu AKTIF/Pilih langsung berganti, tanpa popup mengganggu.
	_tampilkan_tab("Job")


func _simpan_loadout(kode: String) -> void:
	_sinkron_ke_eko()
	equip_sys.simpan_loadout(kode,
			state["idle"].get("skillPasang", []),
			state["idle"].get("temanPasang", []))
	_sinkron_dari_eko()
	_tampilkan_tab("Equip")
	_popup_sederhana("Loadout", "Loadout %s disimpan." % kode.to_upper())


func _pakai_loadout(kode: String) -> void:
	_sinkron_ke_eko()
	var h: Dictionary = equip_sys.terapkan_loadout(kode)
	if h.is_empty():
		_popup_sederhana("Loadout",
				"Loadout %s belum disimpan — ketuk Simpan dulu." % kode.to_upper())
		return
	state["idle"]["skillPasang"] = h.get("skill", [])
	state["idle"]["temanPasang"] = h.get("teman", [])
	_sinkron_dari_eko()
	_tampilkan_tab("Equip")
	_popup_sederhana("Loadout", "Loadout %s terpasang." % kode.to_upper())


func _klaim_antrean() -> void:
	_sinkron_ke_eko()
	var antrean: Array = state["idle"].get("antrean", [])
	var sisa := []
	var masuk := 0
	for item in antrean:
		var b: Dictionary = item
		if not b.has("nama"):
			# Format antrean dungeon/quest: {jenis:equip, slot, grade}.
			var slot := str(b.get("slot", "senjata"))
			if slot == "cincin":
				slot = "aksesori"
			b = equip_sys.buat_barang(
					EquipSys.tingkat_barang(arena.stage if arena else 1, eko.rng),
					{"jenis": slot, "langka": str(b.get("grade", "langka"))})
		if equip_sys.masuk_tas(b):
			masuk += 1
		else:
			sisa.append(item)
	state["idle"]["antrean"] = sisa
	_sinkron_dari_eko()
	_tampilkan_tab("Equip")
	_popup_sederhana("Antrean Hadiah",
			"%d equip masuk tas.%s" % [masuk,
			" %d masih antre (tas penuh)." % sisa.size() if not sisa.is_empty() else ""])


## --- Menu Quest + Shop neo brutalism persis contoh Sai ---
## QUEST: banner kuning kotak pink (header, tanpa pil Power),
## panel Poin Harian + peti ambang, kartu quest warna pastel
## (ikon kotak warna, progres hijau, pil hadiah, Klaim hijau /
## progres abu), Login 7 Hari + tombol pink Roda Kabut.
## SHOP: banner kuning kotak pink + pil kuning Reset (header),
## banner pink flat Tukar Gold jadi Gem, grid 2 kolom
## kartu pita warna (gambar besar, harga pil putih, Beli kuning).
## Panel penuh ganti arena, auto-battle jalan terus di belakang.
## Angka/harga/stok ikut sistem asli format K, bukan mockup.

func _teks_reset_shop() -> String:
	var t := Time.get_time_dict_from_system()
	var sisa := 86400 - (int(t["hour"]) * 3600 + int(t["minute"]) * 60
			+ int(t["second"]))
	return "Reset %02d:%02d:%02d" % [sisa / 3600, (sisa % 3600) / 60,
			sisa % 60]


func _panel_neo(warna: Color, margin := 18) -> PanelContainer:
	var panel := PanelContainer.new()
	var sb := _gaya_neo(warna, 3, 16, 4)
	sb.content_margin_left = margin
	sb.content_margin_right = margin
	sb.content_margin_top = margin - 2
	sb.content_margin_bottom = margin - 2
	panel.add_theme_stylebox_override("panel", sb)
	return panel


func _label_neo(teks: String, ukuran: int, warna := HITAM,
		outline := 0, rata := HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var l := _label(teks, ukuran, warna)
	_font_card(l, ukuran, outline)
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	l.clip_text = false
	l.horizontal_alignment = rata
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.custom_minimum_size = Vector2(0, ukuran + 10)
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL \
			if rata == HORIZONTAL_ALIGNMENT_CENTER \
			else Control.SIZE_SHRINK_BEGIN
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l


func _gambar_neo(path: String, ukuran: Vector2) -> TextureRect:
	var g := TextureRect.new()
	g.texture = _ikon(path)
	g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	g.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	g.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	g.custom_minimum_size = ukuran
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return g


## Pil putih ikon + teks persis pil hadiah/harga contoh.
func _pil_neo(ikon: String, teks: String, warna := PUTIH,
		ukuran_teks := 20) -> PanelContainer:
	var pil := PanelContainer.new()
	var sb := _gaya_neo(warna, 3, 10, 3)
	sb.content_margin_left = 8
	sb.content_margin_right = 10
	sb.content_margin_top = 3
	sb.content_margin_bottom = 3
	pil.add_theme_stylebox_override("panel", sb)
	pil.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 5)
	baris.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if ikon != "":
		baris.add_child(_gambar_neo(ikon,
				Vector2(ukuran_teks + 8, ukuran_teks + 8)))
	baris.add_child(_label_neo(teks, ukuran_teks))
	pil.add_child(baris)
	return pil


## Bar progres hijau neo + teks angka di kanan dalam bar.
func _bar_neo(nilai: float, maks: float, teks: String,
		tinggi := 30, warna_isi := HIJAU_LIME) -> Control:
	var bungkus := Control.new()
	bungkus.custom_minimum_size = Vector2(0, tinggi)
	bungkus.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bungkus.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bar := ProgressBar.new()
	bar.min_value = 0.0
	bar.max_value = maxf(1.0, maks)
	bar.value = clampf(nilai, 0.0, maxf(1.0, maks))
	bar.show_percentage = false
	bar.set_anchors_preset(Control.PRESET_FULL_RECT)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sb_latar := _gaya_neo(PUTIH, 3, 12, 3)
	sb_latar.content_margin_left = 3
	sb_latar.content_margin_right = 3
	sb_latar.content_margin_top = 3
	sb_latar.content_margin_bottom = 3
	bar.add_theme_stylebox_override("background", sb_latar)
	# Isi warna flat solid tanpa border sendiri: pinggiran bar
	# cuma 1 line dari track-nya.
	var sb_isi := _gaya_neo(warna_isi, 0, 9, 0)
	sb_isi.shadow_size = 0
	sb_isi.content_margin_left = 0
	sb_isi.content_margin_right = 0
	sb_isi.content_margin_top = 0
	sb_isi.content_margin_bottom = 0
	bar.add_theme_stylebox_override("fill", sb_isi)
	bungkus.add_child(bar)
	if teks != "":
		var l := _label_neo(teks, 20, HITAM, 5,
				HORIZONTAL_ALIGNMENT_RIGHT)
		l.set_anchors_preset(Control.PRESET_FULL_RECT)
		l.offset_right = -10
		bungkus.add_child(l)
	return bungkus


func _tombol_neo(teks: String, warna: Color, aksi: Callable,
		tinggi := 58, ukuran := 25, ikon := "",
		teks_putih := false) -> Button:
	var t := _tombol(teks, ukuran)
	t.set_meta("warna_neo", warna)
	_gaya_tombol(t, false)
	_font_card(t, ukuran, 7 if teks_putih or warna in [PINK, BIRU] else 0)
	if teks_putih:
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t.add_theme_color_override(keadaan, PUTIH)
	t.custom_minimum_size = Vector2(0, tinggi)
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.clip_text = false
	if ikon != "":
		_pasang_ikon_tombol(t, ikon, 34)
		_atur_margin_ikon(t, 10)
	t.pressed.connect(aksi)
	return t


## Judul seksi di bawah grid utama (Paket/Pencapaian/dll).
func _judul_seksi_neo(teks: String, warna: Color) -> Control:
	var panel := _panel_neo(warna, 12)
	var l := _label_neo(teks, 28,
			PUTIH if warna in [PINK, BIRU] else HITAM,
			8 if warna in [PINK, BIRU] else 0)
	_judul_miring(l)
	panel.add_child(l)
	return panel


## Tampilan kartu Shop: [nama pendek, deskripsi, ikon, warna pita].
const SHOP_TAMPIL := {
	"peti_equip_biasa": ["Peti Equip Biasa", "1 equip, dijamin Uncommon",
		"res://assets/ikon/shop/peti-01-peti-equip.png", PINK],
	"peti_equip_kabut": ["Peti Equip", "3 equip gacha, 1 dijamin Rare+",
		"res://assets/ikon/shop/peti-04-peti-kabut.png", PINK],
	"peti_skill_kabut": ["Peti Skill", "3 skill gacha, 1 dijamin Rare+",
		"res://assets/ikon-hd/skill-petir.png", Color(0.62, 0.15, 0.90)],
	"peti_pet_kabut": ["Peti Pet", "3 companion, 1 dijamin Rare+",
		"res://assets/ikon/shop/peti-02-peti-companion.png",
		Color(0.62, 0.15, 0.90)],
	"peti_bahan": ["Peti Bahan", "Batu Tempa 3-6, bonus shard",
		"res://assets/ikon/shop/peti-03-peti-emas.png", Color(1.0, 0.62, 0.0)],
	"batu_gem": ["Batu Tempa", "x10 · buat tempa equip +",
		"res://assets/ikon/shop/shard-04-batu-tempa.png", HIJAU_LIME],
	"shard_gem": ["Pecahan Kristal", "x10 · bahan level job",
		"res://assets/ikon/shop/shard-01-pecahan-kristal.png",
		Color(0.62, 0.15, 0.90)],
	"beliung": ["Beliung x5", "Buat Tambang Kabut",
		"res://assets/ikon-hd/beliung.png", HIJAU_LIME],
	"kunci_gold": ["Kunci Kabut", "Buka gerbang Dungeon Kabut",
		"res://assets/ikon/shop/kunci-01-kunci-kabut.png", BIRU],
	"kunci_gem": ["Kunci Kabut", "Buka gerbang Dungeon Kabut",
		"res://assets/ikon/shop/kunci-02-kunci-dungeon.png", BIRU],
	"tiket_gold": ["Tiket Putar", "1x putar Roda Kabut",
		"res://assets/ikon/shop/tiket-01-tiket-putar.png", Color(0.92, 0.08, 0.12)],
	"tiket_gem": ["Tiket Putar", "1x putar Roda Kabut",
		"res://assets/ikon/shop/tiket-02-tiket-putar-10.png", Color(0.92, 0.08, 0.12)],
	"loadout_tambahan": ["Slot Loadout", "Preset keempat, permanen",
		"res://assets/ikon-hd/peta.png", Color(0.0, 0.75, 0.95)],
	"paket_penjelajah": ["Paket Penjelajah", "Kunci + Tiket + Batu x5",
		"res://assets/ikon/shop/peti-03-peti-emas.png", Color(1.0, 0.62, 0.0)],
	"paket_penambang": ["Paket Penambang", "Beliung x10 + Shard x5",
		"res://assets/ikon-hd/beliung.png", HIJAU_LIME],
	"paket_teman": ["Paket Teman", "1 companion + Batu x5",
		"res://assets/ikon/shop/pet-01-pet-slime.png", PINK],
}
## Enam kartu utama persis urutan contoh Shop.
const SHOP_UTAMA := [["peti_equip_kabut", "BEST"], ["peti_pet_kabut", ""],
		["kunci_gold", ""], ["tiket_gold", "HOT"],
		["batu_gem", ""], ["shard_gem", ""]]


func _tab_shop() -> void:
	_sinkron_ke_eko()
	if not shop_sys.terbuka():
		_panel_petunjuk(_hd("shop"),
				"Shop terkunci. Lolos Stage 1-5 dulu,\nnanti toko gold + gem kebuka di sini.")
		return
	var sh := shop_sys.segarkan_hari()
	kotak_isi.add_child(_banner_tukar_shop())
	# Grid utama 2 kolom persis contoh.
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 16)
	grid.add_theme_constant_override("v_separation", 14)
	for pasangan in SHOP_UTAMA:
		for x in ShopSys.BARANG:
			if x["kode"] == pasangan[0]:
				grid.add_child(_kartu_shop(x, sh, 0, str(pasangan[1])))
	kotak_isi.add_child(grid)
	# Paket harian + penawaran diskon + barang lain tetap ada di
	# bawah (scroll), tidak hilang cuma gara-gara ganti tampilan.
	kotak_isi.add_child(_judul_seksi_neo("Paket & Penawaran Hari Ini", BIRU))
	var grid2 := GridContainer.new()
	grid2.columns = 2
	grid2.add_theme_constant_override("h_separation", 16)
	grid2.add_theme_constant_override("v_separation", 16)
	grid2.add_child(_kartu_shop(shop_sys.paket_hari_ini(), sh, 0, "HARIAN"))
	for kode in sh["penawaran"]:
		for x in ShopSys.BARANG:
			if x["kode"] == kode:
				grid2.add_child(_kartu_shop(x, sh,
						int(sh["diskon"].get(kode, 0)),
						"-%d%%" % int(sh["diskon"].get(kode, 0))))
	kotak_isi.add_child(grid2)
	kotak_isi.add_child(_judul_seksi_neo("Barang Lainnya", PINK))
	var grid3 := GridContainer.new()
	grid3.columns = 2
	grid3.add_theme_constant_override("h_separation", 16)
	grid3.add_theme_constant_override("v_separation", 16)
	var utama := []
	for pasangan in SHOP_UTAMA:
		utama.append(str(pasangan[0]))
	for x in ShopSys.BARANG:
		if str(x["kode"]) not in utama:
			grid3.add_child(_kartu_shop(x, sh))
	kotak_isi.add_child(grid3)
	# Kaki persis contoh: bonus/stok terbatas + refresh penawaran.
	var kaki := HBoxContainer.new()
	kaki.add_theme_constant_override("separation", 12)
	var info := _pil_neo(_hd("peti"),
			"— stok terbatas — · refresh %d/3" % int(sh["refresh_hari_ini"]),
			PUTIH, 19)
	info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kaki.add_child(info)
	var t_refresh := _tombol_neo("Refresh", PUTIH, func():
		_sinkron_ke_eko()
		var alasan := shop_sys.refresh_penawaran()
		_sinkron_dari_eko()
		if alasan != "":
			_popup_sederhana("Shop", alasan)
		_tampilkan_tab("Shop"), 52, 23, _hd("refresh"))
	t_refresh.custom_minimum_size = Vector2(180, 52)
	kaki.add_child(t_refresh)
	kotak_isi.add_child(kaki)


## Banner pink flat solid Tukar Gold jadi Gem persis sheet tanpa gradien
## grup 2: koin bintang besar kiri, judul putih, pil gelap
## "Gold X = 1 Gem · sisa N/hari", gem biru besar kanan; tombol
## TUKAR hijau + Tukar 8 putih di BAWAH banner tengah. Harga/sisa
## ikut sistem tukar asli (maks 8/hari, naik 10%).
func _banner_tukar_shop() -> Control:
	var luar := VBoxContainer.new()
	luar.add_theme_constant_override("separation", 10)
	luar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bungkus := PanelContainer.new()
	var sb := _gaya_neo(HITAM, 3, 16, 4)
	sb.content_margin_left = 3
	sb.content_margin_right = 3
	sb.content_margin_top = 3
	sb.content_margin_bottom = 3
	bungkus.add_theme_stylebox_override("panel", sb)
	var isi := Control.new()
	isi.custom_minimum_size = Vector2(0, 132)
	isi.clip_contents = true
	isi.mouse_filter = Control.MOUSE_FILTER_IGNORE
	# Sheet tanpa gradien: banner pink flat solid satu warna.
	var latar_flat := Panel.new()
	var sb_flat := StyleBoxFlat.new()
	sb_flat.bg_color = PINK
	sb_flat.set_corner_radius_all(13)
	sb_flat.shadow_size = 0
	latar_flat.add_theme_stylebox_override("panel", sb_flat)
	latar_flat.set_anchors_preset(Control.PRESET_FULL_RECT)
	latar_flat.mouse_filter = Control.MOUSE_FILTER_IGNORE
	isi.add_child(latar_flat)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 10)
	baris.set_anchors_preset(Control.PRESET_FULL_RECT)
	baris.offset_left = 16
	baris.offset_right = -16
	baris.offset_top = 10
	baris.offset_bottom = -10
	baris.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var koin := _gambar_neo(_hd("gold"), Vector2(96, 96))
	koin.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(koin)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 6)
	kolom.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kolom.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kolom.add_child(_label_neo("Tukar Gold jadi Gem", 33, PUTIH, 10,
			HORIZONTAL_ALIGNMENT_CENTER))
	var sisa := shop_sys.sisa_tukar()
	var tengah_pil := CenterContainer.new()
	tengah_pil.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var pil := PanelContainer.new()
	var sb_pil := _gaya_neo(Color(0.16, 0.05, 0.28), 3, 14, 3)
	sb_pil.content_margin_left = 14
	sb_pil.content_margin_right = 14
	sb_pil.content_margin_top = 4
	sb_pil.content_margin_bottom = 4
	pil.add_theme_stylebox_override("panel", sb_pil)
	pil.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pil.add_child(_label_neo(
			"Gold %s = 1 Gem · sisa %d/hari" % [
			Ekonomi.fmt(shop_sys.harga_tukar_total(1)), sisa],
			21, PUTIH, 6))
	tengah_pil.add_child(pil)
	kolom.add_child(tengah_pil)
	baris.add_child(kolom)
	var gem_besar := _gambar_neo(_hd("gem"), Vector2(88, 88))
	gem_besar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(gem_besar)
	isi.add_child(baris)
	bungkus.add_child(isi)
	luar.add_child(bungkus)
	# Tombol di bawah banner tengah persis sheet.
	var baris_tombol := HBoxContainer.new()
	baris_tombol.alignment = BoxContainer.ALIGNMENT_CENTER
	baris_tombol.add_theme_constant_override("separation", 16)
	var t_tukar := _tombol_neo("TUKAR", HIJAU_LIME,
			func(): _tukar_gold(1), 58, 28, "", true)
	t_tukar.custom_minimum_size = Vector2(230, 58)
	baris_tombol.add_child(t_tukar)
	var t_tukar8 := _tombol_neo("Tukar 8", PUTIH,
			func(): _tukar_gold(8), 58, 26, _hd("gem"))
	t_tukar8.custom_minimum_size = Vector2(200, 58)
	baris_tombol.add_child(t_tukar8)
	luar.add_child(baris_tombol)
	luar.add_child(_label_neo(
			"Tukar 8 = Gold %s" % Ekonomi.fmt(shop_sys.harga_tukar_total(8)),
			18, TEKS_REDUP, 0, HORIZONTAL_ALIGNMENT_CENTER))
	return luar


## Kartu barang Shop persis sheet grup 3-5: pita nama warna
## nabrak di tengah atas + badge BEST pink/HOT merah/diskon hijau
## nempel ujung pita, gambar besar, deskripsi, harga coret kalau
## diskon, pil harga putih, tombol Beli kuning sempit di tengah
## (Habis/Gold Kurang/Gem Kurang abu-abu), pil Sisa titik hijau.
func _kartu_shop(barang: Dictionary, sh: Dictionary,
		diskon := 0, badge := "") -> Control:
	var kode := str(barang["kode"])
	var tampil: Array = SHOP_TAMPIL.get(kode,
			[str(barang["nama"]), str(barang.get("ket", "")),
			_hd("peti"), PINK])
	var sisa := maxi(0, int(barang.get("stok", 1))
			- int(sh["stok"].get(kode, 0)))
	var kartu := _panel_neo(PUTIH, 10)
	kartu.custom_minimum_size = Vector2(0, 316)
	kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 5)
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kartu.add_child(kolom)
	# Pita nama tengah + badge nempel ujung kanan pita.
	var tengah_pita := CenterContainer.new()
	tengah_pita.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var baris_pita := HBoxContainer.new()
	baris_pita.add_theme_constant_override("separation", -12)
	baris_pita.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var pita := PanelContainer.new()
	var sb_pita := _gaya_neo(tampil[3], 4, 10, 4)
	sb_pita.content_margin_left = 18
	sb_pita.content_margin_right = 18
	sb_pita.content_margin_top = 3
	sb_pita.content_margin_bottom = 3
	pita.add_theme_stylebox_override("panel", sb_pita)
	pita.custom_minimum_size = Vector2(0, 44)
	pita.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pita.add_child(_label_neo(str(tampil[0]), 24, PUTIH, 8))
	baris_pita.add_child(pita)
	if badge != "":
		var warna_badge: Color = PINK if badge == "BEST" else \
				(Color(0.92, 0.08, 0.12) if badge == "HOT" else \
				(HIJAU_LIME if badge.begins_with("-") \
				else Color(1.0, 0.62, 0.0)))
		var b := _badge_equip(badge, warna_badge, PUTIH, 18)
		b.z_index = 2
		b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		baris_pita.add_child(b)
	tengah_pita.add_child(baris_pita)
	kolom.add_child(tengah_pita)
	var tengah := CenterContainer.new()
	tengah.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tengah.add_child(_gambar_neo(str(tampil[2]), Vector2(104, 104)))
	kolom.add_child(tengah)
	var ket := _label_neo(str(tampil[1]), 18, TEKS_REDUP, 0,
			HORIZONTAL_ALIGNMENT_CENTER)
	ket.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ket.custom_minimum_size = Vector2(0, 40)
	ket.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	kolom.add_child(ket)
	var h := shop_sys.harga(barang, diskon)
	if diskon > 0:
		# Harga lama dicoret persis sheet Paket & Penawaran.
		var coret := RichTextLabel.new()
		coret.bbcode_enabled = true
		coret.fit_content = true
		coret.scroll_active = false
		coret.mouse_filter = Control.MOUSE_FILTER_IGNORE
		coret.add_theme_stylebox_override("normal", StyleBoxEmpty.new())
		coret.add_theme_font_override("normal_font", FONT_CARD)
		coret.add_theme_font_size_override("normal_font_size", 19)
		coret.add_theme_color_override("default_color", TEKS_REDUP)
		coret.text = "[center][s]%s[/s][/center]" % _teks_harga(barang, 0)
		kolom.add_child(coret)
	var tengah_harga := CenterContainer.new()
	tengah_harga.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ikon_harga := _hd("gold") if float(h["gold"]) > 0 else _hd("gem")
	tengah_harga.add_child(_pil_neo(ikon_harga, _teks_harga(barang, diskon),
			PUTIH, 21))
	kolom.add_child(tengah_harga)
	# Keadaan tombol persis sheet grup 5.
	var teks_beli := "Beli"
	var warna_beli: Color = KUNING
	if sisa <= 0:
		teks_beli = "Habis"
		warna_beli = Color(0.55, 0.55, 0.55)
	elif float(gold) < float(h["gold"]):
		teks_beli = "Gold Kurang"
		warna_beli = Color(0.55, 0.55, 0.55)
	elif gem < int(h["gem"]):
		teks_beli = "Gem Kurang"
		warna_beli = Color(0.55, 0.55, 0.55)
	var tengah_beli := CenterContainer.new()
	tengah_beli.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var t_beli := _tombol_neo(teks_beli, warna_beli,
			func(): _beli_shop(barang, diskon), 52, 25,
			_hd("shop") if teks_beli == "Beli" else "",
			teks_beli != "Beli")
	t_beli.custom_minimum_size = Vector2(200, 52)
	t_beli.disabled = sisa <= 0
	tengah_beli.add_child(t_beli)
	kolom.add_child(tengah_beli)
	# Pil Sisa titik hijau persis sheet grup 5.
	var tengah_sisa := CenterContainer.new()
	tengah_sisa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var pil_sisa := PanelContainer.new()
	var sb_sisa := _gaya_neo(PUTIH, 3, 12, 3)
	sb_sisa.content_margin_left = 10
	sb_sisa.content_margin_right = 12
	sb_sisa.content_margin_top = 3
	sb_sisa.content_margin_bottom = 3
	pil_sisa.add_theme_stylebox_override("panel", sb_sisa)
	pil_sisa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var baris_sisa := HBoxContainer.new()
	baris_sisa.add_theme_constant_override("separation", 7)
	baris_sisa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var titik := PanelContainer.new()
	var sb_titik := _gaya_neo(HIJAU_LIME if sisa > 0 \
			else Color(0.92, 0.08, 0.12), 3, 10, 0)
	sb_titik.shadow_size = 0
	sb_titik.content_margin_left = 0
	sb_titik.content_margin_right = 0
	sb_titik.content_margin_top = 0
	sb_titik.content_margin_bottom = 0
	titik.add_theme_stylebox_override("panel", sb_titik)
	titik.custom_minimum_size = Vector2(18, 18)
	titik.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	titik.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	titik.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_sisa.add_child(titik)
	baris_sisa.add_child(_label_neo("Sisa %d" % sisa, 19))
	pil_sisa.add_child(baris_sisa)
	tengah_sisa.add_child(pil_sisa)
	kolom.add_child(tengah_sisa)
	return kartu


func _teks_harga(x: Dictionary, diskon: int = 0) -> String:
	var h := shop_sys.harga(x, diskon)
	var bagian := []
	if float(h["gold"]) > 0:
		bagian.append("Gold " + Ekonomi.fmt(float(h["gold"])))
	if int(h["gem"]) > 0:
		bagian.append(Ekonomi.fmt(float(h["gem"])) + " Gem")  # harga sistem K juga
	return " + ".join(bagian)


func _beli_shop(x: Dictionary, diskon: int = 0) -> void:
	_sinkron_ke_eko()
	var h: Dictionary = shop_sys.beli(x, diskon)
	_sinkron_dari_eko()
	if h.get("ok"):
		_popup_sederhana("Shop", str(h.get("hasil", "Pembelian berhasil.")))
	else:
		_popup_sederhana("Shop", str(h.get("alasan", "Gagal")))
	_tampilkan_tab("Shop")


func _tukar_gold(n: int = 1) -> void:
	_sinkron_ke_eko()
	var alasan := shop_sys.tukar_gold(n)
	_sinkron_dari_eko()
	if alasan != "":
		_popup_sederhana("Shop", alasan)
	_tampilkan_tab("Shop")


## --- Adapter save ARUNIKA1 <-> sistem ekonomi/equip/gacha/shop ---
## gold/gem var + state idle adalah sumber save; eko.s cermin kerja.

func _buat_sistem() -> void:
	eko = Ekonomi.new()
	equip_sys = EquipSys.new(eko)
	gacha_sys = GachaSys.new(eko, equip_sys)
	shop_sys = ShopSys.new(eko, equip_sys, gacha_sys)
	shop_sys.tarik_skill = func(k): return _tarik_koleksi("skill", k)
	shop_sys.tarik_teman = func(k): return _tarik_koleksi("teman", k)
	_sinkron_ke_eko()


func _sinkron_ke_eko() -> void:
	if eko == null:
		return
	_ke_state()
	var a: Dictionary = state["idle"]
	eko.s["gold"] = float(gold)
	eko.s["permata"] = gem
	eko.s["stage"] = int(a.get("stage", 1))
	eko.s["tertinggi"] = int(a.get("tertinggi", 1))
	eko.s["job"] = str(state.get("class", "pedang"))
	for kode in FIELD_STAT:
		eko.s[Ekonomi.STATS.filter(func(st): return st["kode"] == kode)[0]["field"]] = int(a.get(FIELD_STAT[kode], 0))
	var tas_mentah: Array = state.get("tas", []) if state.get("tas") is Array else []
	var tas_bersih := []
	for i in tas_mentah.size():
		if tas_mentah[i] is Dictionary:
			tas_bersih.append(_normalisasi_barang(tas_mentah[i], i))
	eko.s["tas"] = tas_bersih
	var pakai: Dictionary = state.get("pakai", {}) if state.get("pakai") is Dictionary else {}
	var indeks_pakai := 100
	for slot in ["senjata", "armor", "aksesori"]:
		var isi: Dictionary = pakai.get(slot, {}) if pakai.get(slot) is Dictionary else {}
		pakai[slot] = _normalisasi_barang(isi, indeks_pakai) if not isi.is_empty() else {}
		indeks_pakai += 1
	eko.s["pakai"] = pakai
	eko.s["antrean"] = a.get("antrean", []) if a.get("antrean") is Array else []
	eko.s["slot_ekstra"] = a.get("slotEkstra", {}) \
			if a.get("slotEkstra") is Dictionary else {}
	eko.s["gacha_tarik"] = int(a.get("gachaTarik", 0))
	eko.s["gacha_sejak_epik"] = int(a.get("gachaSejakEpik", 0))
	eko.s["batu_tempa"] = int(state.get("batuTempa", 0))
	eko.s["shard"] = int(a.get("shard", 0))
	eko.s["kunci"] = int(a.get("kunci", 3))
	eko.s["tiket"] = int(a.get("tiket", 0))
	var tambang: Dictionary = a.get("tambang", {})
	eko.s["beliung"] = int(tambang.get("beliung", 30))
	eko.s["loadout"] = a.get("loadout", {})
	eko.s["loadout_aktif"] = str(a.get("loadoutAktif", ""))
	eko.s["shop"] = _normalisasi_shop(a.get("shop", {}))


## int() dari Dictionary/Array save rusak = crash; angka aman saja.
func _int_aman(v: Variant, bawaan := 0) -> int:
	if v is int or v is float:
		return int(v) if is_finite(float(v)) else bawaan
	if v is String and (v as String).is_valid_float():
		return int(float(v))
	return bawaan


## Barang tas format WebView lama bisa tanpa langka/jenis/id (audit #1):
## lengkapi default supaya tab Equip/Shop/fuse tidak crash.
func _normalisasi_barang(b: Dictionary, indeks: int) -> Dictionary:
	var nama := str(b.get("nama", "Barang Lama"))
	var jenis := str(b.get("jenis", ""))
	if jenis not in ["senjata", "armor", "aksesori"]:
		var n := nama.to_lower()
		if n.contains("armor") or n.contains("baju") or n.contains("jubah"):
			jenis = "armor"
		elif n.contains("cincin") or n.contains("kalung") or n.contains("anting"):
			jenis = "aksesori"
		else:
			jenis = "senjata"
	var langka := str(b.get("langka", "biasa"))
	if not EquipSys.GRADE.has(langka):
		langka = "biasa"
	var hasil := {
		"id": str(b.get("id", "lama_%d" % indeks)), "jenis": jenis,
		"job": str(b.get("job", "semua")), "tier": clampi(_int_aman(b.get("tier", 1), 1), 1, 4),
		"langka": langka, "set": str(b.get("set", "fajar")),
		"kunci": bool(b.get("kunci", false)), "nama": nama,
		"harga": _int_aman(b.get("harga", 60), 60),
	}
	for stat in ["atk", "def", "hp", "mp", "krit", "spd_a", "spd_j", "exp_b"]:
		hasil[stat] = _int_aman(b.get(stat, 0))
	return hasil


## Shop format WebView: kunci camelCase -> format Godot (audit #1).
func _normalisasi_shop(mentah: Variant) -> Dictionary:
	if not (mentah is Dictionary):
		return {}
	var sh: Dictionary = (mentah as Dictionary).duplicate(true)
	var peta_stok := {"petiEquip": "peti_equip_biasa",
		"petiEquipBiasa": "peti_equip_biasa", "petiEquipKabut": "peti_equip_kabut",
		"petiSkillKabut": "peti_skill_kabut", "petiPetKabut": "peti_pet_kabut",
		"petiBahan": "peti_bahan", "batuGem": "batu_gem",
		"shardGem": "shard_gem", "kunciGold": "kunci_gold",
		"kunciGem": "kunci_gem", "tiketGold": "tiket_gold",
		"tiketGem": "tiket_gem", "loadoutTambahan": "loadout_tambahan",
		"paketPenjelajah": "paket_penjelajah",
		"paketPenambang": "paket_penambang", "paketTeman": "paket_teman"}
	if sh.get("stok") is Dictionary:
		var stok_baru := {}
		for k in sh["stok"]:
			stok_baru[peta_stok.get(str(k), str(k))] = _int_aman(sh["stok"][k])
		sh["stok"] = stok_baru
	for pasangan in [["kunciHariIni", "kunci_hari_ini"],
			["tiketHariIni", "tiket_hari_ini"],
			["refreshHariIni", "refresh_hari_ini"],
			["tukarHariIni", "tukar_hari_ini"],
			["loadoutTambahan", "loadout_tambahan"]]:
		if sh.has(pasangan[0]) and not sh.has(pasangan[1]):
			sh[pasangan[1]] = _int_aman(sh[pasangan[0]])
	if sh.get("penawaran") is Array:
		var penawaran_baru := []
		for k in sh["penawaran"]:
			var kode: String = str(peta_stok.get(str(k), str(k)))
			for x in ShopSys.BARANG:
				if x["kode"] == kode:
					penawaran_baru.append(kode)
		sh["penawaran"] = penawaran_baru
	return sh


func _sinkron_dari_eko() -> void:
	if eko == null:
		return
	var a: Dictionary = state["idle"]
	gold = int(float(eko.s["gold"]))
	gem = int(eko.s["permata"])
	for kode in FIELD_STAT:
		var field: String = Ekonomi.STATS.filter(func(st): return st["kode"] == kode)[0]["field"]
		a[FIELD_STAT[kode]] = int(eko.s[field])
	state["tas"] = eko.s["tas"]
	state["pakai"] = eko.s["pakai"]
	a["slotEkstra"] = eko.s["slot_ekstra"]
	a["gachaTarik"] = int(eko.s["gacha_tarik"])
	a["gachaSejakEpik"] = int(eko.s.get("gacha_sejak_epik", 0))
	state["batuTempa"] = int(eko.s["batu_tempa"])
	a["shard"] = int(eko.s["shard"])
	a["kunci"] = int(eko.s["kunci"])
	a["tiket"] = int(eko.s["tiket"])
	if a.get("tambang") is Dictionary:
		a["tambang"]["beliung"] = int(eko.s["beliung"])
	a["loadout"] = eko.s["loadout"]
	a["loadoutAktif"] = str(eko.s["loadout_aktif"])
	a["shop"] = eko.s["shop"]
	a["antrean"] = eko.s.get("antrean", [])
	_terapkan_stat_arena()
	_segarkan_bar()
	_simpan_save()


func _terapkan_stat_arena() -> void:
	if arena == null or eko == null:
		return
	var bonus: Dictionary = equip_sys.bonus_milik()
	var set_bonus: Dictionary = equip_sys.bonus_set()
	var atk_dasar := 12.0 + 3.0 * maxi(0, int(state.get("lv", 1)) - 1)
	if state.get("senjata") is int or state.get("senjata") is float:
		atk_dasar += float(state["senjata"])
	arena.atk_pemain = eko.atk_idle(atk_dasar, float(bonus["atk"]),
			float(set_bonus.get("atk", 0.0)) + _bonus_koleksi_persen())
	arena.krit_persen = eko.krit_persen(float(set_bonus.get("krit", 0.0)))
	arena.krit_dmg_persen = eko.krit_damage_persen(
			equip_sys.bonus_slot_ekstra("anting"),
			float(set_bonus.get("kritDmg", 0.0)))
	arena.spd_persen = eko.spd_persen(float(set_bonus.get("spd", 0.0)))
	arena.double_persen = eko.double_persen(float(set_bonus.get("double", 0.0)))
	arena.triple_persen = eko.triple_persen()
	arena.normal_persen = eko.normal_persen()
	arena.boss_persen = equip_sys.bonus_slot_ekstra("mainan")
	arena.hp_pemain_maks = eko.hp_idle_maks(
			340.0 + 50.0 * maxi(0, int(state.get("lv", 1)) - 1),
			float(bonus["hp"]))
	# HP tidak di-reset penuh tiap refresh stat: monster bisa melukai,
	# Pemulihan HP mengisi lagi pelan-pelan di arena.
	arena.hp_pemain = clampf(arena.hp_pemain, 1.0, arena.hp_pemain_maks)
	arena.regen_per_detik = eko.regen_idle(arena.hp_pemain_maks)
	arena.atur_job(str(state.get("class", "pedang")))
	var nama_arena := str(state.get("namaPemain", ""))
	arena.label_pemain = nama_arena if nama_arena != "" else "Foza"
	arena.level_pemain = int(state.get("lv", 1))


## Titik merah notifikasi di pojok kanan atas tombol (bukan teks "●"
## nempel nama tab yang tampil cokelat gelap).
func _titik_merah(t: Button, tampil: bool) -> void:
	var titik: PanelContainer = t.get_node_or_null("TitikMerah")
	if titik == null:
		titik = PanelContainer.new()
		titik.name = "TitikMerah"
		var sb := StyleBoxFlat.new()
		sb.bg_color = PINK
		sb.border_color = HITAM
		sb.set_border_width_all(3)
		sb.set_corner_radius_all(20)
		sb.shadow_color = HITAM
		sb.shadow_size = 0
		sb.shadow_offset = Vector2(2, 2)
		sb.content_margin_left = 0
		sb.content_margin_right = 0
		sb.content_margin_top = 0
		sb.content_margin_bottom = 0
		titik.add_theme_stylebox_override("panel", sb)
		# Quest = lingkaran pink "!" putih, tab lain titik pink
		# nempel pojok kanan atas, persis mockup.
		if t.text == "Quest":
			var l := _label("!", 24, PUTIH)
			_font_card(l, 24, 6)
			l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			l.autowrap_mode = TextServer.AUTOWRAP_OFF
			titik.add_child(l)
			titik.set_anchors_preset(Control.PRESET_TOP_RIGHT)
			titik.offset_left = -30
			titik.offset_right = 8
			titik.offset_top = -14
			titik.offset_bottom = 24
		else:
			titik.set_anchors_preset(Control.PRESET_TOP_RIGHT)
			titik.offset_left = -28
			titik.offset_right = 0
			titik.offset_top = -13
			titik.offset_bottom = 15
		titik.z_index = 6
		titik.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.add_child(titik)
	titik.visible = tampil


func _segarkan_bar() -> void:
	if label_gold == null:
		return
	label_gold.text = Ekonomi.fmt(float(gold))  # gold sistem K: 12480 -> "12.5K"
	label_gem.text = _angka(gem)
	for pasangan in [[label_gold, gold, _gold_terlihat], [label_gem, gem, _gem_terlihat]]:
		if int(pasangan[2]) >= 0 and int(pasangan[1]) != int(pasangan[2]):
			var l: Label = pasangan[0]
			l.pivot_offset = l.size * 0.5
			l.scale = Vector2(1.18, 1.18)
			create_tween().tween_property(l, "scale", Vector2.ONE, 0.28) \
				.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	_gold_terlihat = gold
	_gem_terlihat = gem
	if label_stage:
		label_stage.text = "Stage " + Ekonomi.nama_stage(arena.stage)
	if bar_wave:
		bar_wave.value = 3.6 + (arena.gelombang - 1) * 0.71  # isi lime ~36% di Wave 1 persis contoh, penuh di Wave 10
	if label_wave:
		label_wave.text = "Wave %d/10" % arena.gelombang
	if label_lv:
		label_lv.text = "Lv.%d" % int(state.get("lv", 1))
	if label_nama:
		var nama_k := str(state.get("namaPemain", ""))
		label_nama.text = nama_k if nama_k != "" else "Foza"
	if bar_exp:
		var perlu := int(round(90.0 * pow(1.25, int(state.get("lv", 1)) - 1)))
		var persen := 100 if int(state.get("lv", 1)) >= 100 else clampi(
				int(state.get("xp", 0)) * 100 / maxi(1, perlu), 0, 100)
		_atur_isi_exp(persen)
		label_exp.text = "EXP %d%%" % persen
	if label_power:
		# Pil kanan banner ikut menu persis contoh Dungeon/Tambang.
		if tab_aktif == "Dungeon":
			label_power.text = "Kunci Kabut x%d" % int(
					QuestSys.idle(state).get("kunci", 0))
		elif tab_aktif == "Tambang":
			label_power.text = "Kedalaman %dm" % int(
					TambangSys.tambang(state).get("dalam", 0))
		elif tab_aktif == "Shop":
			label_power.text = _teks_reset_shop()
		else:
			label_power.text = "Power " + _power_angka(_kekuatan())
	if avatar_gambar:
		# Avatar hero HD besar ikut job aktif.
		var job_avatar := str(state.get("class", "pedang")).to_lower()
		if job_avatar in ["pedang", "busur", "tongkat"]:
			avatar_gambar.texture = _tekstur_avatar(job_avatar)
	if tombol_tab.has("Quest"):
		_titik_merah(tombol_tab["Quest"], QuestSys.ada_siap_klaim(state))
	if tombol_tab.has("Upgrade"):
		_titik_merah(tombol_tab["Upgrade"], gold >= 20)
	if tombol_tab.has("Shop"):
		_titik_merah(tombol_tab["Shop"],
				int(state["idle"].get("tertinggi", 1)) >= 6)
	if tombol_tab.has("Equip"):
		# Titik pink tab Equip persis contoh = ada equip di tas yang
		# lebih kuat dari yang terpasang di slotnya.
		var ada_lebih_bagus := false
		var pakai_state: Dictionary = state.get("pakai", {}) \
				if state.get("pakai") is Dictionary else {}
		for b in (state.get("tas", []) if state.get("tas") is Array else []):
			if b is Dictionary and EquipSys.skor(b) > EquipSys.skor(
					pakai_state.get(str(b.get("jenis", "")), {})):
				ada_lebih_bagus = true
				break
		_titik_merah(tombol_tab["Equip"], ada_lebih_bagus)
	if tombol_x2:
		tombol_x2.text = "x%d" % kecepatan_level
		_gaya_tombol(tombol_x2, kecepatan_level > 1)
	_segarkan_bar_skill()


## --- Sheet border baru (grup 1-10): border yang BELUM dikerjakan ---
## Popup umum, hasil gacha, hadiah, naik level, toast, peti emas,
## koleksi, relic/sifat/berkah, tower/event, PUSH/FARM+hemat daya.
## Yang sudah sreg (menu/tab/button/arena/avatar/pil/chip/popup MENU)
## tidak diganti.

func _warna_judul_popup(judul: String) -> Color:
	var t := judul.to_lower()
	if t.contains("hadiah") or t.contains("klaim"):
		return Color(1.0, 0.78, 0.0)
	if t.contains("hasil") or t.contains("gacha"):
		return BIRU
	if t.contains("sifat"):
		return Color(0.58, 0.12, 0.92)
	if t.contains("boss"):
		return Color(0.96, 0.16, 0.08)
	if t.contains("menara") or t.contains("tower") or t.contains("peti"):
		return BIRU
	if t.contains("event"):
		return Color(0.58, 0.12, 0.92)
	if t.contains("mode") or t.contains("farm"):
		return HIJAU_LIME
	if t.contains("koleksi"):
		return HIJAU_LIME
	return PINK


## Kepala popup umum sheet border: banner pita di tengah atas +
## tombol X merah bulat terpisah jelas di kanan (tidak menyatu).
func _kepala_popup_sheet(judul: String) -> Control:
	var kepala := Control.new()
	kepala.custom_minimum_size = Vector2(0, 88)
	kepala.mouse_filter = MOUSE_FILTER_IGNORE
	var warna := _warna_judul_popup(judul)
	var lebar := clampf(150.0 + judul.length() * 19.0, 280.0, 400.0)
	var banner := PanelContainer.new()
	var sb := _gaya_neo(warna, 3, 14, 4)
	sb.content_margin_left = 30
	sb.content_margin_right = 30
	sb.content_margin_top = 2
	sb.content_margin_bottom = 2
	banner.add_theme_stylebox_override("panel", sb)
	banner.set_anchors_preset(Control.PRESET_CENTER)
	banner.offset_left = -lebar * 0.5
	banner.offset_right = lebar * 0.5
	banner.offset_top = -40
	banner.offset_bottom = 40
	banner.mouse_filter = MOUSE_FILTER_IGNORE
	for sisi in [-1.0, 1.0]:
		var ekor := Polygon2D.new()
		ekor.color = warna
		var x0 := 6.0 if sisi < 0.0 else lebar - 6.0
		ekor.polygon = PackedVector2Array([
			Vector2(x0, 8), Vector2(x0 + sisi * 34.0, 8),
			Vector2(x0 + sisi * 18.0, 40),
			Vector2(x0 + sisi * 34.0, 72), Vector2(x0, 72)])
		banner.add_child(ekor)
		var garis := Line2D.new()
		garis.width = 3.0
		garis.default_color = HITAM
		garis.closed = true
		garis.points = ekor.polygon
		banner.add_child(garis)
	var ukuran := 36 if judul.length() <= 12 else (30 if judul.length() <= 18 else 25)
	var teks_warna := HITAM if warna == Color(1.0, 0.78, 0.0) or warna == HIJAU_LIME else PUTIH
	var l := _label_neo(judul, ukuran, teks_warna,
			0 if teks_warna == HITAM else 12, HORIZONTAL_ALIGNMENT_CENTER)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_judul_miring(l)
	banner.add_child(l)
	kepala.add_child(banner)
	var tombol_x := _tombol_neo("X", Color(0.96, 0.10, 0.16), func():
		popup.visible = false, 64, 34, "", true)
	tombol_x.set_meta("radius_neo", 34)
	tombol_x.set_meta("tutup_popup_x", true)
	_gaya_tombol(tombol_x, false)
	_font_card(tombol_x, 34, 9)
	tombol_x.custom_minimum_size = Vector2(64, 64)
	tombol_x.set_anchors_preset(Control.PRESET_CENTER_RIGHT)
	tombol_x.offset_left = -72
	tombol_x.offset_right = -8
	tombol_x.offset_top = -32
	tombol_x.offset_bottom = 32
	kepala.add_child(tombol_x)
	return kepala


## Baris kotak hadiah sheet grup 3: kotak putih border hitam,
## ikon besar + label kecil di bawahnya.
func _baris_kotak_hadiah(daftar: Array) -> Control:
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.alignment = BoxContainer.ALIGNMENT_CENTER
	for pasangan in daftar:
		var kotak := PanelContainer.new()
		var sb := _gaya_neo(PUTIH, 3, 16, 4)
		sb.content_margin_left = 8
		sb.content_margin_right = 8
		sb.content_margin_top = 8
		sb.content_margin_bottom = 6
		kotak.add_theme_stylebox_override("panel", sb)
		kotak.custom_minimum_size = Vector2(118, 118)
		kotak.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var kolom := VBoxContainer.new()
		kolom.add_theme_constant_override("separation", 2)
		kolom.mouse_filter = MOUSE_FILTER_IGNORE
		var gambar := _gambar_neo(str(pasangan[0]), Vector2(72, 72))
		gambar.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		kolom.add_child(gambar)
		kolom.add_child(_label_neo(str(pasangan[1]), 20, HITAM, 0,
				HORIZONTAL_ALIGNMENT_CENTER))
		kotak.add_child(kolom)
		baris.add_child(kotak)
	return baris


## Hasil gacha sheet grup 2: banner HASIL biru (kepala popup),
## grid 5x2 kotak warna rarity + nama, Tarik Lagi pink + pil gem.
func _popup_hasil_gacha(hasil: Array, n: int, ulangi: Callable) -> void:
	var daftar: Array = []
	for h in hasil:
		for bagian in str(h).split(" · "):
			if bagian.strip_edges() != "":
				daftar.append(bagian.strip_edges())
	_buka_popup("HASIL")
	var grid := GridContainer.new()
	grid.columns = 5
	grid.add_theme_constant_override("h_separation", 14)
	grid.add_theme_constant_override("v_separation", 14)
	var warna_grade := {"Common": RARITY_WARNA[0], "Uncommon": RARITY_WARNA[1],
			"Rare": RARITY_WARNA[2], "Epic": RARITY_WARNA[3],
			"Legendary": RARITY_WARNA[4], "Mythic": RARITY_WARNA[5],
			"Exotic": RARITY_WARNA[6]}
	for teks in daftar:
		var kata := str(teks).split(" ", false, 1)
		var grade := str(kata[0]) if kata.size() > 0 else ""
		var nama := str(kata[1]) if kata.size() > 1 else str(teks)
		var kotak := PanelContainer.new()
		var sb := _gaya_neo(warna_grade.get(grade, PUTIH), 5, 16, 5)
		sb.content_margin_left = 6
		sb.content_margin_right = 6
		sb.content_margin_top = 8
		sb.content_margin_bottom = 6
		kotak.add_theme_stylebox_override("panel", sb)
		kotak.custom_minimum_size = Vector2(104, 128)
		kotak.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var kolom := VBoxContainer.new()
		kolom.add_theme_constant_override("separation", 2)
		kolom.mouse_filter = MOUSE_FILTER_IGNORE
		var gambar := _gambar_neo(_ikon_untuk_teks(nama), Vector2(64, 64))
		gambar.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		kolom.add_child(gambar)
		var l := _label_neo(nama, 17, HITAM, 0, HORIZONTAL_ALIGNMENT_CENTER)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size = Vector2(88, 44)
		kolom.add_child(l)
		kotak.add_child(kolom)
		grid.add_child(kotak)
	popup_isi.add_child(grid)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	var lagi := _tombol_neo("Tarik %dx Lagi" % n, PINK, ulangi, 72, 32, "", true)
	lagi.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	baris.add_child(lagi)
	baris.add_child(_pil_neo(_hd("gem"), "x%d" % (72 if n == 10 else 8), PUTIH, 26))
	popup_isi.add_child(baris)
	_tutup_popup_tombol()


## Toast sheet grup 5: pil hijau centang / pink seru / biru info,
## melayang di atas, hilang sendiri, tidak menjeda game.
func _toast(teks: String, jenis := "info") -> void:
	if toast_aktif and is_instance_valid(toast_aktif):
		toast_aktif.queue_free()
	var warna := HIJAU_LIME if jenis == "berhasil" else \
			(PINK if jenis == "peringatan" else BIRU)
	var tanda := "✓" if jenis == "berhasil" else ("!" if jenis == "peringatan" else "i")
	var panel := PanelContainer.new()
	var sb := _gaya_neo(warna, 5, 24, 6)
	sb.content_margin_left = 16
	sb.content_margin_right = 20
	sb.content_margin_top = 8
	sb.content_margin_bottom = 8
	panel.add_theme_stylebox_override("panel", sb)
	panel.z_index = 40
	panel.mouse_filter = MOUSE_FILTER_IGNORE
	panel.set_anchors_preset(Control.PRESET_CENTER_TOP)
	panel.offset_left = -300
	panel.offset_right = 300
	panel.offset_top = 132
	panel.offset_bottom = 204
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.mouse_filter = MOUSE_FILTER_IGNORE
	var lingkaran := PanelContainer.new()
	var sb_l := _gaya_neo(PUTIH, 4, 24, 0)
	sb_l.shadow_size = 0
	sb_l.content_margin_left = 0
	sb_l.content_margin_right = 0
	sb_l.content_margin_top = 0
	sb_l.content_margin_bottom = 0
	lingkaran.add_theme_stylebox_override("panel", sb_l)
	lingkaran.custom_minimum_size = Vector2(48, 48)
	lingkaran.mouse_filter = MOUSE_FILTER_IGNORE
	lingkaran.add_child(_label_neo(tanda, 32, warna, 0,
			HORIZONTAL_ALIGNMENT_CENTER))
	baris.add_child(lingkaran)
	var l := _label_neo(teks, 26, PUTIH, 8)
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	baris.add_child(l)
	panel.add_child(baris)
	add_child(panel)
	toast_aktif = panel
	panel.modulate.a = 0.0
	var tw := create_tween()
	tw.tween_property(panel, "modulate:a", 1.0, 0.18)
	tw.tween_interval(2.2)
	tw.tween_property(panel, "modulate:a", 0.0, 0.35)
	tw.tween_callback(panel.queue_free)


## Naik level sheet grup 4: burst kuning + lingkaran biru Lv +
## pita nama, melayang tengah arena, hilang sendiri.
func _tampilkan_naik_level(lv: int) -> void:
	if naik_level_aktif and is_instance_valid(naik_level_aktif):
		naik_level_aktif.queue_free()
	var bungkus := Control.new()
	bungkus.custom_minimum_size = Vector2(520, 340)
	bungkus.set_anchors_preset(Control.PRESET_CENTER_TOP)
	bungkus.offset_left = -260
	bungkus.offset_right = 260
	bungkus.offset_top = 196
	bungkus.offset_bottom = 536
	bungkus.z_index = 39
	bungkus.mouse_filter = MOUSE_FILTER_IGNORE
	var burst := Polygon2D.new()
	burst.color = Color(1.0, 0.82, 0.0)
	var titik := PackedVector2Array()
	for i in 24:
		var sudut := TAU * float(i) / 24.0
		var jari := 190.0 if i % 2 == 0 else 132.0
		titik.append(Vector2(260, 170) + Vector2(cos(sudut), sin(sudut) * 0.72) * jari)
	burst.polygon = titik
	bungkus.add_child(burst)
	var garis := Line2D.new()
	garis.width = 3.0
	garis.default_color = HITAM
	garis.closed = true
	garis.points = titik
	bungkus.add_child(garis)
	var lingkaran := PanelContainer.new()
	var sb := _gaya_neo(BIRU, 6, 90, 7)
	sb.content_margin_left = 0
	sb.content_margin_right = 0
	sb.content_margin_top = 0
	sb.content_margin_bottom = 0
	lingkaran.add_theme_stylebox_override("panel", sb)
	lingkaran.set_anchors_preset(Control.PRESET_CENTER)
	lingkaran.offset_left = -92
	lingkaran.offset_right = 92
	lingkaran.offset_top = -92
	lingkaran.offset_bottom = 92
	lingkaran.mouse_filter = MOUSE_FILTER_IGNORE
	lingkaran.add_child(_label_neo("Lv.%d" % lv, 54, PUTIH, 14,
			HORIZONTAL_ALIGNMENT_CENTER))
	bungkus.add_child(lingkaran)
	var mahkota := _gambar_neo(_hd("mahkota"), Vector2(84, 84))
	mahkota.set_anchors_preset(Control.PRESET_CENTER)
	mahkota.offset_left = -42
	mahkota.offset_right = 42
	mahkota.offset_top = -138
	mahkota.offset_bottom = -54
	bungkus.add_child(mahkota)
	var judul := _label_neo("NAIK LEVEL!", 44, PINK, 13,
			HORIZONTAL_ALIGNMENT_CENTER)
	judul.set_anchors_preset(Control.PRESET_CENTER_TOP)
	judul.offset_left = -220
	judul.offset_right = 220
	judul.offset_top = 6
	judul.offset_bottom = 66
	bungkus.add_child(judul)
	var nama := str(state.get("namaPemain", "Foza"))
	if nama == "":
		nama = "Foza"
	var bawah := _label_neo("%s makin kuat!" % nama, 32, HITAM, 0,
			HORIZONTAL_ALIGNMENT_CENTER)
	bawah.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	bawah.offset_left = -220
	bawah.offset_right = 220
	bawah.offset_top = -62
	bawah.offset_bottom = -6
	bungkus.add_child(bawah)
	add_child(bungkus)
	naik_level_aktif = bungkus
	bungkus.pivot_offset = Vector2(260, 170)
	bungkus.scale = Vector2(0.6, 0.6)
	bungkus.modulate.a = 0.0
	var tw := create_tween().set_parallel(true)
	tw.tween_property(bungkus, "scale", Vector2.ONE, 0.35) \
			.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(bungkus, "modulate:a", 1.0, 0.18)
	tw.chain().tween_interval(2.0)
	tw.chain().tween_property(bungkus, "modulate:a", 0.0, 0.4)
	tw.chain().tween_callback(bungkus.queue_free)


## Koleksi/Bestiary sheet grup 7: kartu terbuka hijau + siluet
## terkunci ??, bar progres di bawah kartu.
func _popup_koleksi() -> void:
	_buka_popup("Koleksi Monster")
	var tertinggi := int(state["idle"].get("tertinggi", 1))
	var total_bunuh := int(state["idle"].get("totalBunuh", 0))
	popup_isi.add_child(_label(
			"Monster terbuka ikut stage tertinggi. Total kalah: %s" \
			% _angka(total_bunuh), 23, TEKS))
	var daftar := [
		["Slime Daun", "monster-slime-daun"], ["Jamur Berjalan", "monster-jamur-berjalan"],
		["Goblin Rimba", "monster-goblin-rimba"], ["Kepiting Danau", "monster-kepiting-danau"],
		["Serigala Kabut", "monster-serigala-kabut"], ["Capung Kaca", "monster-capung-kaca"],
		["Kura Danau", "monster-kura-danau"], ["Slime Api", "monster-slime-api"],
		["Slime Es", "monster-slime-es"], ["Slime Kabut", "monster-slime-kabut"],
		["Roh Kunang", "monster-roh-kunang"], ["Golem Kristal", "monster-golem-kristal"]]
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 16)
	grid.add_theme_constant_override("v_separation", 14)
	for i in daftar.size():
		var terbuka := tertinggi > i
		var kartu := PanelContainer.new()
		var sb := _gaya_neo(HIJAU_LIME if terbuka else Color(0.16, 0.16, 0.18),
				5, 18, 6)
		sb.content_margin_left = 8
		sb.content_margin_right = 8
		sb.content_margin_top = 6
		sb.content_margin_bottom = 8
		kartu.add_theme_stylebox_override("panel", sb)
		kartu.custom_minimum_size = Vector2(176, 236)
		kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var kolom := VBoxContainer.new()
		kolom.add_theme_constant_override("separation", 4)
		kolom.mouse_filter = MOUSE_FILTER_IGNORE
		kolom.add_child(_label_neo("Terbuka" if terbuka else "Terkunci", 20,
				PUTIH, 7, HORIZONTAL_ALIGNMENT_CENTER))
		var gambar := _gambar_neo("res://assets/monster/%s.png" % daftar[i][1],
				Vector2(112, 112))
		gambar.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		if not terbuka:
			gambar.modulate = Color(0, 0, 0, 0.92)
		kolom.add_child(gambar)
		kolom.add_child(_label_neo(str(daftar[i][0]) if terbuka else "??", 21,
				PUTIH if terbuka else Color(0.75, 0.75, 0.75), 7,
				HORIZONTAL_ALIGNMENT_CENTER))
		var progres := _bar_neo(minf(tertinggi, i + 1), i + 1,
				"%d / %d" % [mini(tertinggi, i + 1), i + 1], 26)
		kolom.add_child(progres)
		kartu.add_child(kolom)
		grid.add_child(kartu)
	popup_isi.add_child(grid)
	_tutup_popup_tombol()


## Relic/Sifat sheet grup 8: slot relic kosong terkunci + chip
## grade sifat F/B/A/S/SSS warna nabrak.
func _baris_relic_sifat_sheet() -> Control:
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 10)
	var baris_relic := HBoxContainer.new()
	baris_relic.add_theme_constant_override("separation", 10)
	baris_relic.add_child(_label_neo("Relic", 24))
	for i in 4:
		var slot := PanelContainer.new()
		var sb := _gaya_neo(PUTIH, 4, 14, 4)
		sb.content_margin_left = 4
		sb.content_margin_right = 4
		sb.content_margin_top = 4
		sb.content_margin_bottom = 4
		slot.add_theme_stylebox_override("panel", sb)
		slot.custom_minimum_size = Vector2(76, 76)
		slot.mouse_filter = MOUSE_FILTER_IGNORE
		var gambar := _gambar_neo(_hd("kunci"), Vector2(48, 48))
		gambar.modulate.a = 0.35
		slot.add_child(gambar)
		baris_relic.add_child(slot)
	baris_relic.add_child(_label_neo("terkunci", 20, TEKS_REDUP))
	kolom.add_child(baris_relic)
	var baris_grade := HBoxContainer.new()
	baris_grade.add_theme_constant_override("separation", 10)
	baris_grade.add_child(_label_neo("Sifat", 24))
	for pasangan in [["F", Color(0.72, 0.72, 0.72)], ["B", HIJAU_LIME],
			["A", BIRU], ["S", Color(0.72, 0.20, 0.95)],
			["SSS", Color(1.0, 0.78, 0.0)]]:
		var chip := PanelContainer.new()
		var sb_c := _gaya_neo(pasangan[1], 4, 12, 4)
		sb_c.content_margin_left = 0
		sb_c.content_margin_right = 0
		sb_c.content_margin_top = 2
		sb_c.content_margin_bottom = 2
		chip.add_theme_stylebox_override("panel", sb_c)
		chip.custom_minimum_size = Vector2(72, 56)
		chip.mouse_filter = MOUSE_FILTER_IGNORE
		chip.add_child(_label_neo(str(pasangan[0]), 28,
				HITAM if pasangan[0] in ["F", "SSS"] else PUTIH,
				0 if pasangan[0] in ["F", "SSS"] else 8,
				HORIZONTAL_ALIGNMENT_CENTER))
		baris_grade.add_child(chip)
	kolom.add_child(baris_grade)
	return kolom


## Kartu Berkah sheet grup 8: biru, hati, bintang + Lv energi.
func _kartu_berkah_sheet(energi: int) -> Control:
	var panel := _panel_neo(BIRU, 14)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.mouse_filter = MOUSE_FILTER_IGNORE
	baris.add_child(_gambar_neo(_hd("hati"), Vector2(56, 56)))
	var judul := _label_neo("Berkah Kabut", 32, PUTIH, 10)
	judul.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	baris.add_child(judul)
	var bintang := ""
	for i in 5:
		bintang += "★" if i < clampi(energi, 0, 5) else "☆"
	var kanan := VBoxContainer.new()
	kanan.mouse_filter = MOUSE_FILTER_IGNORE
	kanan.add_child(_label_neo(bintang, 28, Color(1.0, 0.82, 0.0), 7,
			HORIZONTAL_ALIGNMENT_RIGHT))
	kanan.add_child(_label_neo("Lv.%d" % clampi(energi, 0, 99), 24, PUTIH, 7,
			HORIZONTAL_ALIGNMENT_RIGHT))
	baris.add_child(kanan)
	panel.add_child(baris)
	return panel


## Lantai Tower sheet grup 9: kartu terbuka biru + terkunci gelap.
func _baris_lantai_tower_sheet(lantai: int) -> Control:
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 14)
	for pasangan in [[lantai + 1, true], [lantai + 2, false]]:
		var terbuka: bool = pasangan[1]
		var kartu := PanelContainer.new()
		var sb := _gaya_neo(BIRU if terbuka else Color(0.20, 0.24, 0.34), 5, 18, 6)
		kartu.add_theme_stylebox_override("panel", sb)
		kartu.custom_minimum_size = Vector2(0, 190)
		kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var kolom := VBoxContainer.new()
		kolom.add_theme_constant_override("separation", 6)
		kolom.mouse_filter = MOUSE_FILTER_IGNORE
		kolom.add_child(_label_neo("Lantai %d" % int(pasangan[0]), 26,
				PUTIH, 9, HORIZONTAL_ALIGNMENT_CENTER))
		var gambar := _gambar_neo(str(IKON_TAB["Dungeon"]), Vector2(84, 84))
		gambar.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		if not terbuka:
			gambar.modulate = Color(0.35, 0.38, 0.45)
		kolom.add_child(gambar)
		var pil := _pil_neo("" if terbuka else _hd("kunci"),
				"Terbuka" if terbuka else "Terkunci",
				KUNING if terbuka else Color(0.72, 0.10, 0.12), 24)
		pil.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		kolom.add_child(pil)
		kartu.add_child(kolom)
		baris.add_child(kartu)
	return baris


## Tier Event Pass sheet grup 9: kotak tier centang / kunci.
func _baris_tier_pass_sheet(tingkat: int, maks: int) -> Control:
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 10)
	baris.alignment = BoxContainer.ALIGNMENT_CENTER
	var ikon_tier := [_hd("peti"), _hd("gem"), _hd("sifat"), _hd("kunci"), _hd("kunci")]
	for i in 5:
		var ambang := int(round(float(maks) * float(i + 1) / 5.0))
		var terbuka := tingkat >= ambang
		var kotak := PanelContainer.new()
		var sb := _gaya_neo(KUNING if i == 0 and terbuka else
				(BIRU if terbuka else Color(0.55, 0.55, 0.58)), 4, 14, 4)
		sb.content_margin_left = 6
		sb.content_margin_right = 6
		sb.content_margin_top = 6
		sb.content_margin_bottom = 4
		kotak.add_theme_stylebox_override("panel", sb)
		kotak.custom_minimum_size = Vector2(96, 96)
		kotak.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		kotak.mouse_filter = MOUSE_FILTER_IGNORE
		var kolom := VBoxContainer.new()
		kolom.mouse_filter = MOUSE_FILTER_IGNORE
		var gambar := _gambar_neo(ikon_tier[i], Vector2(56, 56))
		gambar.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		kolom.add_child(gambar)
		kolom.add_child(_label_neo("✓" if terbuka else "Tier %d" % (i + 1),
				20, HITAM if i == 0 and terbuka else PUTIH,
				0 if i == 0 and terbuka else 6, HORIZONTAL_ALIGNMENT_CENTER))
		kotak.add_child(kolom)
		baris.add_child(kotak)
	return baris


func _buat_popup() -> void:
	popup = Control.new()
	popup.set_anchors_preset(Control.PRESET_FULL_RECT)
	# Di atas badge tab (titik merah/NEW z_index 6) biar tidak
	# nembus tampil di atas panel popup.
	popup.z_index = 20
	popup.visible = false
	var gelap := ColorRect.new()
	gelap.color = Color(0, 0, 0, 0.55)
	gelap.set_anchors_preset(Control.PRESET_FULL_RECT)
	gelap.gui_input.connect(func(event: InputEvent):
		if (event is InputEventMouseButton or event is InputEventScreenTouch) \
				and event.pressed:
			popup.visible = false)
	popup.add_child(gelap)
	var tengah := CenterContainer.new()
	tengah.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tengah.set_anchors_preset(Control.PRESET_FULL_RECT)
	popup_isi = VBoxContainer.new()
	popup_isi.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	popup_isi.add_theme_constant_override("separation", 16)
	gulir_popup = ScrollContainer.new()
	gulir_popup.custom_minimum_size = Vector2(0, 0)
	gulir_popup.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	gulir_popup.set("scroll_deadzone", 14)
	gulir_popup.add_child(popup_isi)
	tengah.add_child(_panel_dengan(gulir_popup))
	popup.add_child(tengah)
	add_child(popup)


func _buka_popup(judul: String, tanpa_judul := false) -> void:
	for anak in popup_isi.get_children():
		popup_isi.remove_child(anak)
		anak.queue_free()
	popup_isi.add_theme_constant_override("separation", 16)
	if not tanpa_judul:
		popup_isi.add_child(_kepala_popup_sheet(judul))
	popup.visible = true
	call_deferred("_sesuaikan_popup")
	popup.modulate.a = 0.0
	popup.pivot_offset = get_viewport_rect().size * 0.5
	popup.scale = Vector2(0.94, 0.94)
	var tw := create_tween().set_parallel(true)
	tw.tween_property(popup, "modulate:a", 1.0, 0.20) \
		.set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	tw.tween_property(popup, "scale", Vector2.ONE, 0.30) \
		.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


func _sesuaikan_popup() -> void:
	# Lebar popup ikut layar (maks 620), tinggi mengikuti isi maks 84%
	# layar; sisanya di-scroll sentuh. Label/tombol panjang wrap di
	# dalam lebar ini, tidak melebar keluar tepi HP.
	if gulir_popup and popup_isi:
		var layar := get_viewport_rect().size
		var lebar := minf(layar.x - 36.0, 620.0) - 48.0
		popup_isi.custom_minimum_size.x = lebar
		gulir_popup.custom_minimum_size.x = lebar
		# Tunggu layout wrap label di lebar baru dulu, baru ukur tinggi;
		# ukur langsung bikin tinggi popup membengkak kosong.
		await get_tree().process_frame
		if not popup.visible:
			return
		gulir_popup.custom_minimum_size.y = minf(
				popup_isi.get_combined_minimum_size().y, layar.y * 0.84)
		gulir_popup.scroll_vertical = 0


func _tutup_popup_tombol() -> void:
	# Sama gaya dengan tombol popup lain: berikon, teks rata kiri.
	var tutup := _tombol("Tutup", 24)
	tutup.custom_minimum_size = Vector2(0, 62)
	_pasang_ikon_tombol(tutup, _hd("kunci"), 38)
	tutup.alignment = HORIZONTAL_ALIGNMENT_LEFT
	tutup.pressed.connect(func(): popup.visible = false)
	popup_isi.add_child(tutup)
	call_deferred("_sesuaikan_popup")


## Layar KARAKTER neo brutalism persis contoh Sai: banner kuning
## KARAKTER, hero chibi besar di podium tengah dikelilingi 6 slot
## equip (Senjata/Armor/Cincin kiri, Kalung/Anting/Mainan kanan),
## badge job + Power, baris ATK/HP/Crit, tombol ganti job.
## Dibuka dari avatar/nama bar atas; tab bawah tetap kelihatan,
## auto-attack jalan terus di belakang (arena cuma disembunyikan).
func _popup_info_karakter() -> void:
	if layar_karakter == null:
		return
	if popup:
		popup.visible = false
	_sinkron_ke_eko()
	_terapkan_stat_arena()
	karakter_terbuka = true
	panel_arena.visible = false
	panel_bawah.visible = false
	if jarak_banner:
		jarak_banner.visible = false
	layar_karakter.visible = true
	for anak in isi_karakter.get_children():
		isi_karakter.remove_child(anak)
		anak.queue_free()
	var job := str(state.get("class", "pedang")).to_lower()
	if job not in ["pedang", "busur", "tongkat"]:
		job = "pedang"
	isi_karakter.add_child(_banner_karakter(job))
	isi_karakter.add_child(_kartu_hero_karakter(job))
	# Baris stat persis contoh: ikon warna, nama besar, pil hitam nilai.
	isi_karakter.add_child(_baris_stat_karakter("atk", PINK, "ATK",
			_angka(int(round(arena.atk_pemain if arena else 0.0)))))
	isi_karakter.add_child(_baris_stat_karakter("hp", BIRU, "HP",
			_angka(int(round(arena.hp_pemain_maks if arena else 0.0)))))
	isi_karakter.add_child(_baris_stat_karakter("peluang-kritikal",
			HIJAU_LIME, "Crit",
			"%d%%" % int(round(arena.krit_persen if arena else 0.0))))
	isi_karakter.add_child(_tombol_job_karakter(job))
	# Info ringkas lain tetap ada di bawah (EXP/set/stage).
	var set_teks := []
	var hitung: Dictionary = equip_sys.hitung_set()
	for kode_set in hitung:
		if int(hitung[kode_set]) > 0:
			set_teks.append("%s x%d" % [kode_set.capitalize(),
					int(hitung[kode_set])])
	var info := _label("Set: %s · Stage tertinggi: %s" % [
			", ".join(set_teks) if not set_teks.is_empty() else "-",
			Ekonomi.nama_stage(int(state["idle"].get("tertinggi", 1)))],
			21, TEKS_REDUP)
	info.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	isi_karakter.add_child(info)
	layar_karakter.scroll_vertical = 0


func _banner_karakter(job: String) -> Control:
	var banner := PanelContainer.new()
	banner.custom_minimum_size = Vector2(0, 104)
	banner.add_theme_stylebox_override("panel", _gaya_neo(KUNING, 3, 14, 4))
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 14)
	# Aset player ikut APK; assets/hd ke-exclude ekspor (ikon banner hilang di HP).
	baris.add_child(_kotak_ikon(
			"res://assets/player/player-%s-diam.png" % job, 84, PINK))
	var judul := _label("KARAKTER", 56, PUTIH)
	judul.add_theme_color_override("font_outline_color", HITAM)
	judul.add_theme_constant_override("outline_size", 8)
	judul.autowrap_mode = TextServer.AUTOWRAP_OFF
	judul.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_font_card(judul, 56, 8)
	_judul_miring(judul)
	baris.add_child(judul)
	banner.add_child(baris)
	return banner


func _kartu_hero_karakter(job: String) -> Control:
	var kartu := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 8
	sb.content_margin_right = 8
	sb.content_margin_top = 8
	sb.content_margin_bottom = 8
	kartu.add_theme_stylebox_override("panel", sb)
	var panggung := Control.new()
	panggung.custom_minimum_size = Vector2(0, 548)
	panggung.clip_contents = true
	kartu.add_child(panggung)
	# Latar flat kartun (langit biru, bukit hijau) persis contoh.
	var latar := TextureRect.new()
	latar.texture = load("res://assets/latar/latar-hutan-pinus.png")
	latar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	latar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	latar.set_anchors_preset(Control.PRESET_FULL_RECT)
	latar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panggung.add_child(latar)
	# Podium putih oval-ish di bawah hero.
	var podium := Panel.new()
	var sb_podium := _gaya_neo(PUTIH, 6, 60, 6)
	podium.add_theme_stylebox_override("panel", sb_podium)
	podium.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	podium.offset_left = -190
	podium.offset_right = 190
	podium.offset_top = -94
	podium.offset_bottom = -34
	podium.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panggung.add_child(podium)
	# Hero chibi besar di tengah (aset showcase per job).
	var hero := TextureRect.new()
	# Langsung aset player yang ikut APK (assets/hd ke-exclude ekspor).
	hero.texture = load("res://assets/player/player-%s-diam.png" % job)
	hero.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	hero.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	hero.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	hero.custom_minimum_size = Vector2(370, 422)
	hero.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	hero.offset_left = -185
	hero.offset_right = 185
	hero.offset_top = -452
	hero.offset_bottom = -30
	hero.z_index = 2
	hero.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panggung.add_child(hero)
	# Badge job biru kiri atas + pil Power hitam kanan atas.
	var badge := PanelContainer.new()
	badge.add_theme_stylebox_override("panel", _gaya_neo(BIRU, 5, 12, 5))
	var baris_badge := HBoxContainer.new()
	baris_badge.add_theme_constant_override("separation", 6)
	var ikon_job := TextureRect.new()
	ikon_job.texture = _ikon(_ikon_job(job))
	ikon_job.custom_minimum_size = Vector2(40, 40)
	ikon_job.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ikon_job.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	ikon_job.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_badge.add_child(ikon_job)
	var l_job := _label(job.capitalize(), 30, PUTIH)
	l_job.add_theme_color_override("font_outline_color", HITAM)
	l_job.add_theme_constant_override("outline_size", 6)
	l_job.autowrap_mode = TextServer.AUTOWRAP_OFF
	baris_badge.add_child(l_job)
	badge.add_child(baris_badge)
	badge.position = Vector2(10, 10)
	panggung.add_child(badge)
	var pil := PanelContainer.new()
	pil.add_theme_stylebox_override("panel", _gaya_neo(HITAM, 4, 12, 5))
	var l_power := _label("Power %s ⚡" % _power_angka(_kekuatan()), 26, PUTIH)
	l_power.add_theme_color_override("font_outline_color", HITAM)
	l_power.autowrap_mode = TextServer.AUTOWRAP_OFF
	pil.add_child(l_power)
	pil.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	pil.offset_left = -248
	pil.offset_right = -10
	pil.offset_top = 10
	pil.offset_bottom = 66
	panggung.add_child(pil)
	# 6 slot equip mengelilingi hero, warna persis contoh.
	var kiri := [["senjata", "Senjata", PINK], ["armor", "Armor", BIRU],
			["aksesori", "Cincin", KUNING]]
	var kanan := [["kalung", "Kalung", HIJAU_LIME],
			["anting", "Anting", PUTIH], ["mainan", "Mainan", PINK]]
	for i in 3:
		var slot_kiri: Array = kiri[i]
		var t_kiri := _tombol_slot_karakter(str(slot_kiri[0]),
				str(slot_kiri[1]), slot_kiri[2])
		t_kiri.position = Vector2(12, 84 + i * 152)
		panggung.add_child(t_kiri)
		var slot_kanan: Array = kanan[i]
		var t_kanan := _tombol_slot_karakter(str(slot_kanan[0]),
				str(slot_kanan[1]), slot_kanan[2])
		t_kanan.set_anchors_preset(Control.PRESET_TOP_RIGHT)
		t_kanan.offset_left = -140
		t_kanan.offset_right = -12
		t_kanan.offset_top = 84 + i * 152
		t_kanan.offset_bottom = 84 + i * 152 + 140
		panggung.add_child(t_kanan)
	return kartu


func _ikon_job(job: String) -> String:
	match job:
		"busur":
			return "res://assets/ikon/senjata/senjata-02-busur-danau.png"
		"tongkat":
			return "res://assets/ikon/senjata/senjata-03-tongkat-danau.png"
	return "res://assets/ikon/senjata/senjata-01-pedang-fajar.png"


func _tombol_slot_karakter(kode: String, nama: String, warna: Color) -> Button:
	# Lv dari grade equip terpasang / varian slot ekstra; kosong atau
	# terkunci ditandai jelas, ketuk = buka tab Equip.
	var sub := "Kosong"
	if kode in ["senjata", "armor", "aksesori"]:
		var b: Dictionary = eko.s.pakai.get(kode, {})
		if not b.is_empty():
			var grade: Dictionary = EquipSys.GRADE.get(
					str(b.get("langka", "biasa")), EquipSys.GRADE["biasa"])
			sub = "Lv.%d" % (int(grade["tingkat"]) + 1)
	else:
		var m: Dictionary = eko.s.slot_ekstra.get(kode, {})
		if not m.is_empty():
			sub = "Lv.%d" % (int(m.get("tingkat", m.get("varian", 0))) + 1)
		else:
			for slot in EquipSys.SLOT_EKSTRA:
				if str(slot["kode"]) == kode:
					sub = "Stage " + Ekonomi.nama_stage(int(slot["buka"]))
	var ikon := _hd("cincin" if kode == "aksesori" else kode)
	if kode == "senjata":
		ikon = "res://assets/ikon/senjata/senjata-01-pedang-fajar.png"
	var t := _tombol("%s
%s" % [nama, sub], 22)
	t.set_meta("warna_neo", warna)
	_gaya_tombol(t, false)
	t.custom_minimum_size = Vector2(128, 140)
	t.size = Vector2(128, 140)
	t.alignment = HORIZONTAL_ALIGNMENT_CENTER
	_pasang_ikon_tombol(t, ikon, 62)
	_atur_margin_ikon(t, 4)
	t.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
	t.pressed.connect(func(): _tampilkan_tab("Equip"))
	return t


func _baris_stat_karakter(ikon: String, warna: Color, nama: String,
		nilai: String) -> Control:
	var panel := PanelContainer.new()
	panel.add_theme_stylebox_override("panel", _gaya_neo(PUTIH, 5, 14, 5))
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 14)
	baris.add_child(_kotak_ikon(_hd(ikon), 64, warna))
	var l_nama := _label(nama, 30, HITAM)
	l_nama.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_nama.clip_text = false
	l_nama.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l_nama.custom_minimum_size = Vector2(0, 42)
	baris.add_child(l_nama)
	var pil := PanelContainer.new()
	pil.add_theme_stylebox_override("panel", _gaya_neo(HITAM, 4, 12, 4))
	pil.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var l_nilai := _label(nilai, 30, PUTIH)
	l_nilai.add_theme_color_override("font_outline_color", HITAM)
	l_nilai.autowrap_mode = TextServer.AUTOWRAP_OFF
	l_nilai.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l_nilai.custom_minimum_size = Vector2(150, 0)
	pil.add_child(l_nilai)
	baris.add_child(pil)
	panel.add_child(baris)
	return panel


func _tombol_job_karakter(job_aktif: String) -> Control:
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 10)
	for pasangan in [["pedang", "Pedang"], ["busur", "Busur"],
			["tongkat", "Tongkat"]]:
		var kode := str(pasangan[0])
		var t := _tombol(str(pasangan[1]), 26)
		# Job aktif kuning asam, lainnya putih — persis contoh.
		t.set_meta("warna_neo", KUNING if kode == job_aktif else PUTIH)
		_gaya_tombol(t, kode == job_aktif)
		t.custom_minimum_size = Vector2(0, 104)
		t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		t.alignment = HORIZONTAL_ALIGNMENT_CENTER
		_pasang_ikon_tombol(t, _ikon_job(kode), 60)
		_atur_margin_ikon(t, 4)
		t.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		t.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
		t.pressed.connect(func(): _pilih_job(kode, true))
		baris.add_child(t)
	return baris

## --- Event musiman + Menara Kabut (sistem/event_musiman.gd, tower.gd) ---
## Panel tidak menjeda auto-attack; hadiah diterapkan ke gold/gem/state.

func _terapkan_hadiah(h: Dictionary) -> void:
	gold += int(h.get("gold", 0))
	gem += int(h.get("permata", 0))
	bahan += int(h.get("bahan", 0))
	state["batuTempa"] = int(state.get("batuTempa", 0)) + int(h.get("batuTempa", 0))
	state["idle"]["kunci"] = mini(9, int(state["idle"].get("kunci", 3)) + int(h.get("kunci", 0)))
	if h.has("gelar"):
		state["gelar"] = str(h["gelar"])
	_segarkan_bar()
	_simpan_save()


func _tombol_popup(teks: String, aksi: Callable) -> void:
	var t := _tombol(teks, 23)
	t.custom_minimum_size = Vector2(0, 68)
	_pasang_ikon_tombol(t, _ikon_untuk_teks(teks), 40)
	t.alignment = HORIZONTAL_ALIGNMENT_LEFT
	t.pressed.connect(aksi)
	popup_isi.add_child(t)


func _popup_event() -> void:
	var tgl := Time.get_datetime_dict_from_system()
	var tema := Event.tema_bulan(int(tgl["month"]))
	var ev := Event.pastikan(state, tgl)
	_buka_popup("Event " + str(tema["nama"]))
	popup_isi.add_child(_label("%s: %d · Poin pass: %d (tingkat %d/%d)" % [
			str(tema["token"]), int(ev["token"]), int(ev["poin"]),
			Event.tingkat_pass(ev), Event.PASS_MAKS], 24, TEKS))
	popup_isi.add_child(_label("Token dari bunuh monster + login harian. Pass gratis, tanpa iklan.", 22, TEKS_REDUP))
	popup_isi.add_child(_baris_tier_pass_sheet(Event.tingkat_pass(ev), Event.PASS_MAKS))
	_tombol_popup("Klaim Login Event", func():
		var h: Dictionary = Event.klaim_login(state, Time.get_datetime_dict_from_system())
		_simpan_save()
		_popup_sederhana("Event", str(h["pesan"])))
	_tombol_popup("Klaim Pass", func():
		var h: Dictionary = Event.klaim_pass(state, Time.get_datetime_dict_from_system())
		if h.get("ok"):
			_terapkan_hadiah(h["hadiah"])
		_popup_sederhana("Event", str(h["pesan"])))
	for item in Event.TOKO:
		var id := str(item["id"])
		_tombol_popup("%s — %d token" % [str(item["nama"]), int(item["harga"])], func():
			var h: Dictionary = Event.beli(state, id, Time.get_datetime_dict_from_system())
			if h.get("ok"):
				_terapkan_hadiah(h["hadiah"])
			_popup_sederhana("Toko Event", str(h["pesan"])))
	_tutup_popup_tombol()


func _kekuatan() -> float:
	# Rumus v11.1: atkIdle*12 + hpIdleMax*0,6.
	if eko == null or arena == null:
		return 100.0 + int(state.get("lv", 1)) * 20.0
	var bonus: Dictionary = equip_sys.bonus_milik()
	var hp := eko.hp_idle_maks(340.0 + 50.0 * maxi(0, int(state.get("lv", 1)) - 1),
			float(bonus["hp"]))
	# Dikalibrasi contoh: Lv.19 ATK 66 HP 1,240 -> Power 1,240.
	return arena.atk_pemain * 9.0 + hp * 0.521


func _popup_tower() -> void:
	var tgl := Time.get_datetime_dict_from_system()
	var tw := Tower.pastikan(state)
	_buka_popup("Menara Kabut")
	if not Tower.terbuka(state):
		popup_isi.add_child(_label("Terbuka sesudah Stage 1-%d lulus." % (Tower.STAGE_BUKA - 1), 24, TEKS))
	else:
		var lantai := int(tw["lantai"])
		popup_isi.add_child(_label("Lantai lulus: %d/%d · Berikutnya: %d%s" % [
				lantai, Tower.LANTAI_MAKS, mini(lantai + 1, Tower.LANTAI_MAKS),
				" (BOSS)" if (lantai + 1) % 10 == 0 else ""], 24, TEKS))
		popup_isi.add_child(_baris_lantai_tower_sheet(lantai))
		popup_isi.add_child(_label("Kekuatanmu ±%s · Perlu ±%s · Menara job hari ini: %s (+15%% bila cocok)" % [
				_power_angka(_kekuatan()), _power_angka(Tower.syarat_kekuatan(lantai + 1)),
				Tower.job_hari_ini(tgl).capitalize()], 22, TEKS_REDUP))
		_tombol_popup("Tantang Lantai %d" % (lantai + 1), func():
			var h: Dictionary = Tower.tantang(state, _kekuatan(),
					Time.get_datetime_dict_from_system(), randf())
			if h.get("ok"):
				_terapkan_hadiah(h["hadiah"])
			_popup_sederhana("Menara Kabut", str(h["pesan"])))
		_tombol_popup("Sweep Harian", func():
			var h: Dictionary = Tower.sweep(state, Time.get_datetime_dict_from_system())
			if h.get("ok"):
				_terapkan_hadiah(h["hadiah"])
			_popup_sederhana("Menara Kabut", str(h["pesan"])))
	_tutup_popup_tombol()


## --- Trait Sifat Kabut + Berkah Kabut + Boss Mingguan ---
## (sistem/trait_berkah_boss.gd) Panel tidak menjeda auto-attack.

func _sekarang_lokal() -> int:
	return int(Time.get_unix_time_from_system()) \
			+ int(Time.get_time_zone_from_system().get("bias", 0)) * 60


func _terapkan_pengali() -> void:
	if arena == null:
		return
	var p := TBB.pengali_total(state, int(Time.get_unix_time_from_system()))
	arena.pengali_damage = float(p["damage"])
	arena.pengali_gold = float(p["gold"])
	arena.pengali_jeda_serang = float(p["jeda_serang"])
	arena.pengali_kecepatan = float(p["kecepatan"])


func _popup_sifat() -> void:
	TBB.pastikan(state)
	_buka_popup("Sifat Kabut")
	popup_isi.add_child(_baris_relic_sifat_sheet())
	popup_isi.add_child(_label("Titik Sifat: %d · Ketuk baris untuk kunci/buka" \
			% int(state["idle"]["titikSifat"]), 23, TEKS))
	for b in TBB.daftar_baris(state):
		var i := int(b["indeks"])
		if not bool(b["terbuka"]):
			# Tombol mati berikon kunci, sama bentuknya dengan baris
			# terbuka (dulu cuma teks, kelihatan beda sendiri).
			var terkunci := _tombol("%d. Terkunci — terbuka di Stage %d-%d" \
					% [i + 1, int((int(b["buka_stage"]) - 1) / 10) + 1,
					int((int(b["buka_stage"]) - 1) % 10) + 1], 23)
			terkunci.custom_minimum_size = Vector2(0, 68)
			_pasang_ikon_tombol(terkunci, _hd("kunci"), 38)
			terkunci.alignment = HORIZONTAL_ALIGNMENT_LEFT
			terkunci.disabled = true
			popup_isi.add_child(terkunci)
		else:
			_tombol_popup("%d. [%s] %s +%s%% (%s)%s" % [i + 1, str(b["elemen"]),
					str(b["nama_stat"]),
					str(float(b["persen"])).replace(".", ","),
					str(b["grade"]),
					" · TERKUNCI" if bool(b["kunci"]) else ""], func():
				TBB.toggle_kunci(state, i)
				_simpan_save()
				_popup_sifat())
	var sinergi: Array = TBB.daftar_sinergi(state)
	if sinergi.is_empty():
		popup_isi.add_child(_label("Sinergi: kumpulkan 2+ baris elemen sama.",
				22, TEKS_REDUP))
	else:
		for s in sinergi:
			popup_isi.add_child(_label("Sinergi %s (%s x%d): %s +%s%%" \
					% [str(s["nama"]), str(s["elemen"]), int(s["jumlah"]),
					TBB.nama_stat(str(s["stat"])),
					str(float(s["persen"])).replace(".", ",")], 22, EMAS))
	_tombol_popup("Acak Ulang — %d Titik Sifat" % TBB.biaya_reroll(state), func():
		var rng := RandomNumberGenerator.new()
		rng.randomize()
		var h: Dictionary = TBB.reroll(state, rng)
		_terapkan_pengali()
		_simpan_save()
		if h.get("ok"):
			_popup_sifat()
		else:
			_popup_sederhana("Sifat Kabut", str(h["pesan"])))
	for slot in [1, 2]:
		_tombol_popup("Simpan Preset %d" % slot, func():
			TBB.simpan_preset(state, slot)
			_simpan_save()
			_popup_sederhana("Sifat Kabut", "Preset %d disimpan." % slot))
		_tombol_popup("Muat Preset %d — 1 Titik" % slot, func():
			var h: Dictionary = TBB.muat_preset(state, slot)
			_terapkan_pengali()
			_simpan_save()
			if h.get("ok"):
				_popup_sifat()
			else:
				_popup_sederhana("Sifat Kabut", str(h["pesan"])))
	_tutup_popup_tombol()


func _popup_berkah() -> void:
	TBB.pastikan(state)
	var sekarang := int(Time.get_unix_time_from_system())
	var efek := TBB.efek_berkah(state, sekarang)
	_buka_popup("Berkah Kabut")
	popup_isi.add_child(_kartu_berkah_sheet(int(efek["energi"])))
	popup_isi.add_child(_label("Energi Berkah: %d · dari klaim quest harian" \
			% int(efek["energi"]), 23, TEKS))
	popup_isi.add_child(_label("1 energi = 1 jam. Tanpa iklan, tanpa bayar.",
			22, TEKS_REDUP))
	for jenis in ["gold", "atk", "cooldown", "kecepatan"]:
		var sisa := int((efek["aktif"] as Dictionary).get(jenis, 0))
		var ket := ""
		if jenis == "kecepatan":
			ket = "kecepatan game 2x"
		elif jenis == "cooldown":
			ket = "cooldown skill -%s%%" % str(TBB.persen_berkah(state, jenis)).replace(".", ",")
		else:
			ket = "+%s%%" % str(TBB.persen_berkah(state, jenis)).replace(".", ",")
		_tombol_popup("%s (%s)%s — 1 Energi" % [
				str(TBB.BERKAH[jenis]["nama"]), ket,
				" · aktif %d mnt" % int(ceil(sisa / 60.0)) if sisa > 0 else ""],
				func():
			var h: Dictionary = TBB.aktifkan_berkah(state, jenis,
					int(Time.get_unix_time_from_system()))
			_terapkan_pengali()
			_simpan_save()
			if h.get("ok"):
				_popup_berkah()
			else:
				_popup_sederhana("Berkah Kabut", str(h["pesan"])))
	_tutup_popup_tombol()


func _popup_boss_mingguan() -> void:
	TBB.pastikan(state)
	var info := TBB.info_boss(state, _sekarang_lokal())
	_buka_popup("Boss Mingguan")
	popup_isi.add_child(_label("%s (%s) · reset Senin" \
			% [str(info["nama"]), str(info["elemen"])], 25, TEKS))
	popup_isi.add_child(_label("Rekor damage: %s · Target: %s · Sisa percobaan hari ini: %d" \
			% [_angka(int(info["rekor"])), _angka(int(info["target"])),
			int(info["sisa_percobaan"])], 22, TEKS_REDUP))
	_tombol_popup("Serang 30 Detik", func():
		var rng := RandomNumberGenerator.new()
		rng.randomize()
		var dps := _kekuatan() * 0.15 * arena.pengali_damage
		var h: Dictionary = TBB.serang_boss(state, dps, _sekarang_lokal(), rng)
		_simpan_save()
		if h.get("ok"):
			_popup_boss_mingguan()
		else:
			_popup_sederhana("Boss Mingguan", str(h["pesan"])))
	for t in info["tingkat"]:
		var i := int(t["indeks"])
		_tombol_popup("%s — %s%s" % [_angka(int(t["ambang"])), str(t["hadiah"]),
				" · SUDAH" if bool(t["sudah"]) else ""], func():
			var h: Dictionary = TBB.klaim_tingkat(state, i, _sekarang_lokal())
			if h.get("ok"):
				gold = int(state.get("gold", gold))
				gem = int(state["idle"].get("permata", gem))
				_segarkan_bar()
			_simpan_save()
			if h.get("ok"):
				_popup_boss_mingguan()
			else:
				_popup_sederhana("Boss Mingguan", str(h["pesan"])))
	_tutup_popup_tombol()


## Popup MENU neo brutalism persis contoh Sai: banner pita pink
## "MENU" + tombol X merah bulat kanan atas, 8 baris besar warna
## nabrak (Save kuning, Peti AFK biru badge ! kalau siap klaim,
## Mode hijau, Sifat ungu, Berkah pink, Boss merah, Equip biru
## muda, Hemat Daya putih + toggle OFF/ON), Tutup hitam besar.
## Banner di tengah atas, tombol X terpisah jelas di kanan.
## Isi/fungsi ikut mode game kita, auto-attack jalan terus di belakang.
func _baris_menu_neo(teks: String, warna: Color, ikon: String,
		aksi: Callable, teks_putih := true) -> Button:
	var t := _tombol_neo(teks, warna, aksi, 76, 30, ikon, teks_putih)
	_pasang_ikon_tombol(t, ikon, 56)
	t.add_theme_constant_override("h_separation", 14)
	t.alignment = HORIZONTAL_ALIGNMENT_LEFT
	popup_isi.add_child(t)
	return t


func _popup_menu() -> void:
	_buka_popup("MENU", true)
	popup_isi.add_theme_constant_override("separation", 16)
	# Banner pita pink MENU di tengah atas + X merah bulat terpisah di kanan.
	var kepala := Control.new()
	kepala.custom_minimum_size = Vector2(0, 92)
	kepala.mouse_filter = MOUSE_FILTER_IGNORE
	var banner := PanelContainer.new()
	var sb_banner := _gaya_neo(PINK, 3, 14, 4)
	sb_banner.content_margin_left = 34
	sb_banner.content_margin_right = 34
	sb_banner.content_margin_top = 2
	sb_banner.content_margin_bottom = 2
	banner.add_theme_stylebox_override("panel", sb_banner)
	# Banner tepat di tengah atas (lebar 320). Ekor pitanya pendek
	# supaya ujung kanan berhenti sebelum tombol X -- judul tetap
	# di tengah, X tetap terpisah di kanan dan tidak menyatu.
	banner.set_anchors_preset(Control.PRESET_CENTER)
	banner.offset_left = -160
	banner.offset_right = 160
	banner.offset_top = -42
	banner.offset_bottom = 42
	banner.mouse_filter = MOUSE_FILTER_IGNORE
	# Ekor pita runcing kiri-kanan di belakang banner.
	for sisi in [-1.0, 1.0]:
		var ekor := Polygon2D.new()
		ekor.color = PINK
		var x0 := 6.0 if sisi < 0.0 else 314.0
		ekor.polygon = PackedVector2Array([
			Vector2(x0, 8), Vector2(x0 + sisi * 36.0, 8),
			Vector2(x0 + sisi * 20.0, 42),
			Vector2(x0 + sisi * 36.0, 76), Vector2(x0, 76)])
		banner.add_child(ekor)
		var garis := Line2D.new()
		garis.width = 3.0
		garis.default_color = HITAM
		garis.closed = true
		garis.points = ekor.polygon
		banner.add_child(garis)
	var judul := _label("MENU", 58, PUTIH)
	_font_card(judul, 58, 17)
	judul.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	judul.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	judul.autowrap_mode = TextServer.AUTOWRAP_OFF
	judul.mouse_filter = MOUSE_FILTER_IGNORE
	banner.add_child(judul)
	kepala.add_child(banner)
	var tombol_x := _tombol_neo("X", Color(0.96, 0.10, 0.16), func():
		popup.visible = false, 76, 38, "", true)
	tombol_x.set_meta("radius_neo", 40)
	_gaya_tombol(tombol_x, false)
	_font_card(tombol_x, 38, 10)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		tombol_x.add_theme_color_override(keadaan, PUTIH)
	tombol_x.custom_minimum_size = Vector2(76, 76)
	tombol_x.set_anchors_preset(Control.PRESET_CENTER_RIGHT)
	tombol_x.offset_left = -84
	tombol_x.offset_right = -8
	tombol_x.offset_top = -38
	tombol_x.offset_bottom = 38
	kepala.add_child(tombol_x)
	popup_isi.add_child(kepala)
	_baris_menu_neo("Save / Kode ARUNIKA1", KUNING,
			"res://assets/ikon-hd/quest.png", _popup_save)
	var tombol_peti := _baris_menu_neo("Peti AFK", BIRU,
			_hd("peti"), _popup_peti_afk)
	# Badge ! merah cuma kalau peti beneran siap klaim (>=30 menit).
	var peti_t := int(state["idle"].get("petiT", 0))
	var menit_peti := 0
	if peti_t > 0:
		menit_peti = clampi(int(
				(Time.get_unix_time_from_system() * 1000.0 - peti_t)
				/ 60000.0), 0, 480)
	if menit_peti >= 30:
		var badge := PanelContainer.new()
		var sb_badge := _gaya_neo(Color(0.96, 0.10, 0.16), 4, 20, 3)
		sb_badge.content_margin_left = 0
		sb_badge.content_margin_right = 0
		sb_badge.content_margin_top = 0
		sb_badge.content_margin_bottom = 0
		badge.add_theme_stylebox_override("panel", sb_badge)
		badge.custom_minimum_size = Vector2(40, 40)
		badge.set_anchors_preset(Control.PRESET_TOP_LEFT)
		badge.offset_left = 54
		badge.offset_right = 94
		badge.offset_top = -14
		badge.offset_bottom = 26
		badge.z_index = 6
		badge.mouse_filter = MOUSE_FILTER_IGNORE
		var seru := _label("!", 28, PUTIH)
		_font_card(seru, 28, 8)
		seru.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		seru.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		seru.autowrap_mode = TextServer.AUTOWRAP_OFF
		seru.mouse_filter = MOUSE_FILTER_IGNORE
		badge.add_child(seru)
		tombol_peti.add_child(badge)
	_baris_menu_neo("Mode PUSH/FARM", HIJAU_LIME,
			str(IKON_TAB["Upgrade"]), _popup_mode)
	_baris_menu_neo("Sifat Kabut", Color(0.58, 0.12, 0.92),
			_hd("sifat"), _popup_sifat)
	_baris_menu_neo("Berkah Kabut", PINK, _hd("hati"), _popup_berkah)
	_baris_menu_neo("Boss Mingguan", Color(0.96, 0.16, 0.08),
			_hd("mahkota"), _popup_boss_mingguan)
	_baris_menu_neo("Equip: Loadout & Lainnya",
			Color(0.16, 0.66, 0.96), str(IKON_TAB["Equip"]),
			_popup_equip_lainnya)
	tombol_hemat = _baris_menu_neo("Hemat Daya", PUTIH,
			_hd("skill-petir"), func():
		hemat_daya = not hemat_daya
		if arena:
			arena.atur_hemat_daya(hemat_daya)
		Engine.max_fps = 30 if hemat_daya else 60
		_segarkan_bar()
		_popup_menu(), false)
	# Toggle OFF/ON nempel kanan baris Hemat Daya persis contoh.
	var toggle := PanelContainer.new()
	var sb_toggle := _gaya_neo(
			HIJAU_LIME if hemat_daya else Color(0.45, 0.45, 0.45),
			4, 24, 3)
	sb_toggle.content_margin_left = 14
	sb_toggle.content_margin_right = 8
	sb_toggle.content_margin_top = 2
	sb_toggle.content_margin_bottom = 2
	toggle.add_theme_stylebox_override("panel", sb_toggle)
	toggle.set_anchors_preset(Control.PRESET_CENTER_RIGHT)
	toggle.offset_left = -132
	toggle.offset_right = -16
	toggle.offset_top = -25
	toggle.offset_bottom = 25
	toggle.mouse_filter = MOUSE_FILTER_IGNORE
	var isi_toggle := HBoxContainer.new()
	isi_toggle.add_theme_constant_override("separation", 8)
	isi_toggle.mouse_filter = MOUSE_FILTER_IGNORE
	var teks_toggle := _label("ON" if hemat_daya else "OFF", 26, PUTIH)
	_font_card(teks_toggle, 26, 8)
	teks_toggle.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	teks_toggle.autowrap_mode = TextServer.AUTOWRAP_OFF
	teks_toggle.mouse_filter = MOUSE_FILTER_IGNORE
	isi_toggle.add_child(teks_toggle)
	var knob := Panel.new()
	var sb_knob := _gaya_neo(PUTIH, 4, 20, 0)
	sb_knob.shadow_size = 0
	sb_knob.content_margin_left = 0
	sb_knob.content_margin_right = 0
	sb_knob.content_margin_top = 0
	sb_knob.content_margin_bottom = 0
	knob.add_theme_stylebox_override("panel", sb_knob)
	knob.custom_minimum_size = Vector2(38, 38)
	knob.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	knob.mouse_filter = MOUSE_FILTER_IGNORE
	isi_toggle.add_child(knob)
	toggle.add_child(isi_toggle)
	tombol_hemat.add_child(toggle)
	var tutup := _tombol_neo("Tutup", HITAM, func():
		popup.visible = false, 74, 36, "", true)
	popup_isi.add_child(tutup)
	call_deferred("_sesuaikan_popup")


## --- Save lokal + impor kode ARUNIKA1 (scripts/save_game.gd) ---
## Panel tidak menjeda auto-attack; impor dua ketuk (lihat isi, lalu timpa),
## save lama disimpan sebagai cadangan sebelum ditimpa.

func _muat_save() -> void:
	state = Save.muat()
	if state.is_empty():
		state = Save.state_baru()
	gold = int(state.get("gold", 50))
	gem = int(state["idle"].get("permata", 0))


func _simpan_save() -> void:
	state["gold"] = gold
	state["idle"]["permata"] = gem
	state["idle"]["stage"] = arena.stage if arena else int(state["idle"]["stage"])
	state["idle"]["tertinggi"] = maxi(int(state["idle"]["tertinggi"]),
			int(state["idle"]["stage"]))
	state["idle"]["terakhir"] = int(Time.get_unix_time_from_system() * 1000.0)
	Save.simpan(state)


func _process(delta: float) -> void:
	# Overlay ala LOS: timer boss, cooldown slot skill, skill AUTO.
	if bar_timer_boss and arena:
		bar_timer_boss.visible = arena.gelombang >= 10
		if bar_timer_boss.visible:
			bar_timer_boss.value = clampf(arena.timer_boss, 0.0, 30.0)
	for id_skill in _skill_cooldown.keys():
		if jeda_game:
			break
		_skill_cooldown[id_skill] = maxf(0.0,
				float(_skill_cooldown[id_skill]) - delta)
	for pasangan in _tombol_skill:
		var t: Button = pasangan[0]
		var id_skill := str(pasangan[1])
		if id_skill == "":
			continue
		var sisa := float(_skill_cooldown.get(id_skill, 0.0))
		t.disabled = sisa > 0.0
		t.text = ("%s\n%d" % [_nama_skill(id_skill), int(ceil(sisa))]) \
				if sisa > 0.0 else _nama_skill(id_skill)
	if not jeda_game and auto_skill and arena and arena.monster_dekat():
		for id_skill in state["idle"].get("skillPasang", []):
			if _pakai_skill_slot(str(id_skill)):
				break
	# Scroll menu meluncur halus sesudah jari dilepas (inersia).
	if _scroll_sisa and absf(_scroll_kecepatan) > 40.0:
		_scroll_sisa.scroll_vertical += int(_scroll_kecepatan * delta)
		_scroll_kecepatan *= pow(0.002, delta)
	else:
		_scroll_sisa = null
		_scroll_kecepatan = 0.0
	simpan_timer += delta
	if simpan_timer >= 8.0:
		simpan_timer = 0.0
		_terapkan_pengali()  # berkah bisa habis di tengah jalan
		QuestSys.reset_harian(state, _tanggal())
		_simpan_save()
	# Timer run dungeon (arena tetap bertarung; panel tidak menjeda).
	if not jeda_game and not run_dungeon.is_empty() and run_timer > 0.0:
		run_timer -= delta
		if run_timer <= 0.0:
			_dungeon_timer_habis()
	# Peti terbang melintas di kotak arena tiap 3-6 menit aktif.
	if jeda_game:
		pass
	elif peti_tombol != null:
		peti_umur += delta
		peti_tombol.position.x -= delta * 55.0
		peti_tombol.position.y = 36.0 + sin(peti_umur * 3.2) * 9.0
		peti_tombol.rotation = sin(peti_umur * 2.4) * 0.06
		if peti_umur > 14.0 or peti_tombol.position.x < -130.0:
			peti_tombol.queue_free()
			peti_tombol = null
			peti_timer = rng_ui.randf_range(180.0, 360.0)
	else:
		peti_timer -= delta
		if peti_timer <= 0.0:
			_munculkan_peti_terbang()


func _notification(what: int) -> void:
	if what in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_WM_CLOSE_REQUEST,
			NOTIFICATION_EXIT_TREE] and not state.is_empty():
		_simpan_save()


func _popup_save() -> void:
	_simpan_save()
	_buka_popup("Save")
	var ket := _label("Progress tersimpan sendiri di HP ini.\n" + Save.ringkasan(state), 23, TEKS)
	ket.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	popup_isi.add_child(ket)
	var kotak := TextEdit.new()
	kotak.custom_minimum_size = Vector2(0, 150)
	kotak.placeholder_text = "Tempel kode ARUNIKA1 di sini…"
	kotak.wrap_mode = TextEdit.LINE_WRAPPING_BOUNDARY
	kotak.add_theme_font_size_override("font_size", 20)
	kotak.add_theme_font_override("font", FONT_CHUNKY)
	kotak.add_theme_color_override("font_color", HITAM)
	kotak.add_theme_color_override("font_placeholder_color", TEKS_REDUP)
	kotak.add_theme_stylebox_override("normal", _gaya_neo(PUTIH, 5, 16, 5))
	kotak.add_theme_stylebox_override("focus", _gaya_neo(PUTIH, 6, 16, 5))
	popup_isi.add_child(kotak)
	var info := _label("", 22, TEKS_REDUP)
	info.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	popup_isi.add_child(info)
	var salin := _tombol("Salin Kode Save", 24)
	salin.custom_minimum_size = Vector2(0, 62)
	_pasang_ikon_tombol(salin, _hd("quest"), 38)
	salin.alignment = HORIZONTAL_ALIGNMENT_LEFT
	salin.pressed.connect(func():
		_simpan_save()
		kotak.text = Save.buat_kode(state)
		DisplayServer.clipboard_set(kotak.text)
		info.text = "Kode tersalin. Tempel di versi WebView atau HP lain untuk pindah progress."
		_toast("Berhasil disalin!", "berhasil"))
	popup_isi.add_child(salin)
	var menunggu := {}
	var tempel := _tombol("Tempel Kode Save", 24)
	tempel.custom_minimum_size = Vector2(0, 62)
	_pasang_ikon_tombol(tempel, _hd("kunci"), 38)
	tempel.alignment = HORIZONTAL_ALIGNMENT_LEFT
	tempel.pressed.connect(func():
		if menunggu.has("state"):
			Save.cadangkan()
			state = menunggu["state"]
			gold = int(state.get("gold", 50))
			gem = int(state["idle"].get("permata", 0))
			arena.stage = int(state["idle"]["stage"])
			arena.gelombang = 1
			arena.monster_hp_maks = 40.0 * pow(1.15, arena.stage - 1)
			arena.monster_hp = arena.monster_hp_maks
			run_dungeon = {}
			arena.mode_farm = bool(state["idle"].get("modeFarm", false))
			arena.timer_boss_aktif = true
			_sinkron_ke_eko()
			_terapkan_stat_arena()
			_simpan_save()
			_segarkan_bar()
			_tampilkan_tab(tab_aktif)
			popup.visible = false
			_popup_sederhana("Save", "Progress masuk: " + Save.ringkasan(state)
					+ ". Save lama disimpan sebagai cadangan.")
			return
		var hasil: Dictionary = Save.baca_kode(kotak.text)
		if hasil.get("ok"):
			menunggu["state"] = hasil["state"]
			tempel.text = "Ya, Timpa Progress di Sini"
			info.text = "Kode berisi: " + Save.ringkasan(hasil["state"]) \
					+ ". Ketuk tombol itu sekali lagi untuk menimpa."
		else:
			info.text = str(hasil.get("error", "Kode save rusak")) \
					+ " — progress lamamu tidak disentuh.")
	popup_isi.add_child(tempel)
	_tutup_popup_tombol()


## --- Dungeon / Tambang / Quest (sistem/dungeon.gd, tambang.gd, quest.gd) ---
## Arena yang sama dipakai run dungeon: tiap monster kalah = satu target.
## Menu/panel tidak menjeda auto-attack.

func _tanggal() -> String:
	return Time.get_date_string_from_system()


func _unix() -> int:
	return int(Time.get_unix_time_from_system())


func _ke_state() -> void:
	state["gold"] = gold
	QuestSys.idle(state)["permata"] = gem
	if arena:
		state["idle"]["stage"] = arena.stage
		state["idle"]["tertinggi"] = maxi(int(state["idle"]["tertinggi"]), arena.stage)


func _dari_state() -> void:
	gold = int(state.get("gold", gold))
	gem = int(QuestSys.idle(state).get("permata", gem))


func _tampilkan_hasil(judul: String, hasil: Dictionary) -> void:
	_dari_state()
	_segarkan_bar()
	_simpan_save()
	var isi := str(hasil.get("pesan", ""))
	for baris in hasil.get("hadiah", []):
		isi += "\n" + str(baris)
	_popup_sederhana(judul, isi)
	if tab_aktif in ["Dungeon", "Tambang", "Quest"]:
		_tampilkan_tab(tab_aktif)


## Menu Dungeon model sheet Sai: banner biru DUNGEON + pil putih
## Kunci Kabut xN (header), grid 2 kolom kartu putih ilustrasi
## lebar di atas (aset baru potongan sheet di assets/dungeon/),
## nama di tengah, pil hadiah + badge Saran, Masuk hijau /
## Sapu kuning berdampingan, kartu terkunci abu-abu + gembok,
## Toko Lencana + baris ikon hadiah. Panel penuh ganti arena,
## auto-battle/run jalan terus di belakang.
const DUNGEON_GAMBAR := {
	"arena": "res://assets/dungeon/dungeon-arena.png",
	"kereta": "res://assets/dungeon/dungeon-kereta.png",
	"benteng": "res://assets/dungeon/dungeon-benteng.png",
	"raja": "res://assets/dungeon/dungeon-raja.png",
	"legiun": "res://assets/dungeon/dungeon-legiun.png",
	"roh": "res://assets/dungeon/dungeon-roh.png",
}


func _tab_dungeon() -> void:
	_ke_state()
	if not run_dungeon.is_empty():
		kotak_isi.add_child(_bar_run_dungeon())
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 14)
	grid.add_theme_constant_override("v_separation", 14)
	for def in DungeonSys.DAFTAR:
		grid.add_child(_kartu_dungeon(def))
	kotak_isi.add_child(grid)
	kotak_isi.add_child(_kartu_toko_lencana())


## Kartu Toko Lencana model sheet: ikon perisai bintang + nama +
## tombol Buka kuning, di bawahnya baris ikon hadiah dungeon.
func _kartu_toko_lencana() -> Control:
	var a := QuestSys.idle(state)
	var kartu := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 3, 16, 4)
	sb.content_margin_left = 16
	sb.content_margin_right = 16
	sb.content_margin_top = 12
	sb.content_margin_bottom = 12
	kartu.add_theme_stylebox_override("panel", sb)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 10)
	kartu.add_child(kolom)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	kolom.add_child(baris)
	var ikon := TextureRect.new()
	ikon.texture = _ikon(_hd("bintang"))
	ikon.custom_minimum_size = Vector2(52, 52)
	ikon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ikon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	ikon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris.add_child(ikon)
	var nama := _label("Toko Lencana\nLencana Desa x%d"
			% int(a["lencana"]), 25, HITAM)
	_font_card(nama, 25, 0)
	nama.autowrap_mode = TextServer.AUTOWRAP_OFF
	nama.clip_text = false
	nama.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	nama.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	baris.add_child(nama)
	var t_buka := _tombol("Buka", 25)
	t_buka.set_meta("warna_neo", KUNING)
	_gaya_tombol(t_buka, false)
	_font_card(t_buka, 25, 0)
	t_buka.custom_minimum_size = Vector2(128, 60)
	t_buka.autowrap_mode = TextServer.AUTOWRAP_OFF
	t_buka.clip_text = false
	t_buka.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	t_buka.pressed.connect(_popup_toko_lencana)
	baris.add_child(t_buka)
	var baris_ikon := HBoxContainer.new()
	baris_ikon.add_theme_constant_override("separation", 6)
	kolom.add_child(baris_ikon)
	for hadiah in [["gem", "Gem"], ["gold", "Gold"],
			["bintang", "Lencana"], ["kristal", "Pecahan Kristal"],
			["cincin", "Cincin"], ["anting", "Anting"],
			["kunci", "Kunci Kabut"]]:
		var sel := VBoxContainer.new()
		sel.add_theme_constant_override("separation", 2)
		sel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var gambar := TextureRect.new()
		gambar.texture = _ikon(_hd(str(hadiah[0])))
		gambar.custom_minimum_size = Vector2(46, 46)
		gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sel.add_child(gambar)
		var teks := _label(str(hadiah[1]), 15, HITAM)
		_font_card(teks, 15, 0)
		teks.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		teks.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		teks.clip_text = false
		sel.add_child(teks)
		baris_ikon.add_child(sel)
	return kartu


## Bar hitam run aktif model sheet: RUN + info + Keluar pink.
func _bar_run_dungeon() -> Control:
	var def := DungeonSys.dari(str(run_dungeon["kode"]))
	var panel := PanelContainer.new()
	var sb := _gaya_neo(HITAM, 5, 16, 6)
	sb.content_margin_left = 16
	sb.content_margin_right = 16
	sb.content_margin_top = 12
	sb.content_margin_bottom = 12
	panel.add_theme_stylebox_override("panel", sb)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	panel.add_child(baris)
	var info := _label("RUN %s · d%d · Langkah %d · Skor %d · %ds" % [
			def["nama"], int(run_dungeon["sulit"]),
			int(run_dungeon["langkah"]), int(run_dungeon["skor"]),
			int(ceil(run_timer))], 22, HIJAU_LIME)
	_font_card(info, 22, 0)
	info.autowrap_mode = TextServer.AUTOWRAP_OFF
	info.clip_text = false
	info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	info.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	baris.add_child(info)
	var t := _tombol("Keluar", 24)
	t.set_meta("warna_neo", PINK)
	_gaya_tombol(t, false)
	_font_card(t, 24, 6)
	t.custom_minimum_size = Vector2(132, 56)
	t.autowrap_mode = TextServer.AUTOWRAP_OFF
	t.clip_text = false
	t.pressed.connect(_keluar_dungeon)
	baris.add_child(t)
	return panel


func _kartu_dungeon(def: Dictionary) -> Control:
	var kode := str(def["kode"])
	var info := DungeonSys.info(state, kode, _kekuatan())
	var terbuka := bool(info["terbuka"])
	var kartu := PanelContainer.new()
	var sb := _gaya_neo(PUTIH if terbuka else Color(0.82, 0.82, 0.82),
			5, 16, 6)
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 10
	sb.content_margin_bottom = 12
	kartu.add_theme_stylebox_override("panel", sb)
	kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 8)
	kartu.add_child(kolom)
	# Ilustrasi lebar di atas persis sheet, badge d di pojok kanan.
	var bungkus := Control.new()
	bungkus.custom_minimum_size = Vector2(0, 118)
	bungkus.clip_contents = true
	bungkus.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kolom.add_child(bungkus)
	var gambar := TextureRect.new()
	var jalur := str(DUNGEON_GAMBAR.get(kode,
			"res://assets/dungeon/dungeon-arena.png"))
	gambar.texture = load(jalur) if ResourceLoader.exists(jalur) else null
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	gambar.texture_filter = \
			CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gambar.set_anchors_preset(Control.PRESET_FULL_RECT)
	if not terbuka:
		gambar.modulate = Color(0.45, 0.45, 0.45)
	bungkus.add_child(gambar)
	if terbuka:
		var badge_d := _badge_equip("d%d" % int(info["sulit_maks"]),
				HITAM, PUTIH, 18)
		badge_d.set_anchors_preset(Control.PRESET_TOP_RIGHT)
		badge_d.offset_left = -56
		badge_d.offset_right = -6
		badge_d.offset_top = 6
		badge_d.offset_bottom = 42
		badge_d.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bungkus.add_child(badge_d)
	else:
		var gembok := TextureRect.new()
		gembok.texture = _ikon(_hd("kunci"))
		gembok.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		gembok.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		gembok.mouse_filter = Control.MOUSE_FILTER_IGNORE
		gembok.set_anchors_preset(Control.PRESET_CENTER)
		gembok.offset_left = -30
		gembok.offset_right = 30
		gembok.offset_top = -30
		gembok.offset_bottom = 30
		bungkus.add_child(gembok)
	var nama := _label(str(def["nama"]), 25,
			HITAM if terbuka else Color(0.32, 0.32, 0.32))
	_font_card(nama, 25, 0)
	nama.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nama.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	nama.clip_text = false
	nama.custom_minimum_size = Vector2(0, 60)
	nama.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	kolom.add_child(nama)
	if terbuka:
		kolom.add_child(_baris_hadiah_dungeon(kode, info))
		var baris_tombol := HBoxContainer.new()
		baris_tombol.add_theme_constant_override("separation", 10)
		kolom.add_child(baris_tombol)
		var sulit := int(info["sulit_maks"])
		var t_masuk := _tombol("Masuk", 24)
		t_masuk.set_meta("warna_neo", HIJAU_LIME)
		_gaya_tombol(t_masuk, false)
		_font_card(t_masuk, 24, 0)
		t_masuk.custom_minimum_size = Vector2(0, 58)
		t_masuk.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		t_masuk.autowrap_mode = TextServer.AUTOWRAP_OFF
		t_masuk.clip_text = false
		t_masuk.pressed.connect(func(): _masuk_dungeon(kode, sulit))
		baris_tombol.add_child(t_masuk)
		var t_sapu := _tombol("Sapu", 24)
		t_sapu.set_meta("warna_neo", KUNING)
		_gaya_tombol(t_sapu, false)
		_font_card(t_sapu, 24, 0)
		t_sapu.custom_minimum_size = Vector2(0, 58)
		t_sapu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		t_sapu.autowrap_mode = TextServer.AUTOWRAP_OFF
		t_sapu.clip_text = false
		# Sapu cuma kesulitan yang sudah lolos penuh (sistem asli);
		# belum bisa = abu-abu mati, bukan tombol palsu.
		t_sapu.disabled = not bool(info["bisa_sapu"])
		var sulit_sapu := maxi(1, sulit - 1)
		t_sapu.pressed.connect(func(): _sapu_dungeon(kode, sulit_sapu))
		baris_tombol.add_child(t_sapu)
	else:
		var syarat := _label("%s\n???" % str(info["syarat"]), 20,
				Color(0.35, 0.35, 0.35))
		_font_card(syarat, 20, 0)
		syarat.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		syarat.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		syarat.clip_text = false
		syarat.custom_minimum_size = Vector2(0, 52)
		kolom.add_child(syarat)
		var t_kunci := _tombol("Terkunci", 24)
		t_kunci.set_meta("warna_neo", Color(0.28, 0.28, 0.28))
		_gaya_tombol(t_kunci, false)
		_font_card(t_kunci, 24, 6)
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t_kunci.add_theme_color_override(keadaan, PUTIH)
		t_kunci.custom_minimum_size = Vector2(0, 58)
		t_kunci.autowrap_mode = TextServer.AUTOWRAP_OFF
		t_kunci.clip_text = false
		_pasang_ikon_tombol(t_kunci, _hd("kunci"), 36)
		t_kunci.pressed.connect(func():
			_popup_sederhana("Dungeon", str(def["ket"])))
		kolom.add_child(t_kunci)
	return kartu


## Pil hadiah putih ikon+teks + badge Saran persis sheet,
## angka dari sistem asli.
func _baris_hadiah_dungeon(kode: String, info: Dictionary) -> Control:
	var sulit := int(info["sulit_maks"])
	var ikon_nama := "peti"
	var teks := str(info["hadiah"])
	match kode:
		"arena":
			ikon_nama = "gem"
			teks = "Gem %d" % (8 + (sulit - 1) * 2)
		"kereta":
			ikon_nama = "gold"
			teks = "Gold " + Ekonomi.fmt(
					float(QuestSys.gold_menit(state)) * 112.5
					* pow(1.8, sulit - 1))
		"benteng":
			ikon_nama = "bintang"
			teks = "Lencana %d" % (20 + (sulit - 1) * 10)
		"raja":
			ikon_nama = "kristal"
			teks = "Pecahan Kristal x2+"
		"legiun":
			ikon_nama = "cincin"
			teks = "Cincin"
		"roh":
			ikon_nama = "anting"
			teks = "Anting"
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 8)
	var pil := PanelContainer.new()
	var sb_pil := _gaya_neo(PUTIH, 3, 12, 3)
	sb_pil.content_margin_left = 8
	sb_pil.content_margin_right = 8
	sb_pil.content_margin_top = 4
	sb_pil.content_margin_bottom = 4
	pil.add_theme_stylebox_override("panel", sb_pil)
	pil.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	baris.add_child(pil)
	var isi_pil := HBoxContainer.new()
	isi_pil.add_theme_constant_override("separation", 6)
	pil.add_child(isi_pil)
	var ikon := TextureRect.new()
	ikon.texture = _ikon(_hd(ikon_nama))
	ikon.custom_minimum_size = Vector2(36, 36)
	ikon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ikon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	ikon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	isi_pil.add_child(ikon)
	var angka := _label(teks, 20, HITAM)
	_font_card(angka, 20, 0)
	angka.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	angka.clip_text = false
	angka.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	angka.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	isi_pil.add_child(angka)
	var warna_saran: Color = {"hijau": HIJAU_LIME,
			"kuning": KUNING, "merah": PINK}.get(
			str(info["warna"]), KUNING)
	var badge_saran := _badge_equip("Saran\n" + _power_angka(
			float(info["saran"])), warna_saran, HITAM, 16)
	badge_saran.custom_minimum_size = Vector2(72, 0)
	baris.add_child(badge_saran)
	return baris


func _popup_toko_lencana() -> void:
	_ke_state()
	_buka_popup("Toko Lencana")
	popup_isi.add_child(_label("Lencana Desa: %d" % int(QuestSys.idle(state)["lencana"]), 24, TEKS))
	for barang in [["bahan_fuse", "Bahan fuse — 30 lencana"],
			["kunci", "Kunci Kabut — 50 (1x/hari)"],
			["shard", "10 Pecahan Kristal — 100"],
			["equip", "Equip Rare — 200"]]:
		var kode := str(barang[0])
		_tombol_popup(str(barang[1]), func():
			_ke_state()
			_tampilkan_hasil("Toko Lencana",
					DungeonSys.tukar_lencana(state, kode, _tanggal(), rng_ui)))
	_tutup_popup_tombol()


func _masuk_dungeon(kode: String, sulit: int) -> void:
	if not run_dungeon.is_empty():
		_popup_sederhana("Dungeon",
				"Run dungeon masih jalan. Selesaikan atau keluar dulu, run lama tidak ditimpa.")
		return
	_ke_state()
	var hasil := DungeonSys.mulai(state, kode, sulit)
	if hasil["ok"]:
		run_dungeon = hasil["run"]
		run_timer = float(run_dungeon["timer"])
		if arena:
			arena.timer_boss_aktif = false
			arena.mode_farm = true
	_tampilkan_hasil("Dungeon", hasil)


func _sapu_dungeon(kode: String, sulit: int) -> void:
	_ke_state()
	_tampilkan_hasil("Dungeon",
			DungeonSys.sapu(state, kode, sulit, 1, rng_ui, _tanggal()))


func _dungeon_target_kalah() -> void:
	_ke_state()
	var kode := str(run_dungeon["kode"])
	var hasil: Dictionary
	if kode == "roh":
		hasil = DungeonSys.catat_roh(state, run_dungeon, 1)
		_dari_state()
		if tab_aktif == "Dungeon":
			_tampilkan_tab("Dungeon")
		return
	hasil = DungeonSys.langkah_selesai(state, run_dungeon, rng_ui, _tanggal())
	if bool(run_dungeon.get("selesai", false)):
		run_dungeon = {}
		run_timer = 0.0
		_dungeon_selesai_ui()
		_tampilkan_hasil("Dungeon", hasil)
		return
	# Timer per target untuk arena/legiun.
	if kode in ["arena", "legiun"]:
		run_timer = 30.0
	_dari_state()
	_segarkan_bar()
	if bool(hasil.get("perlu_pilih", false)):
		_popup_pilih_cincin()
	elif tab_aktif == "Dungeon":
		_tampilkan_tab("Dungeon")


func _dungeon_selesai_ui() -> void:
	if arena:
		arena.timer_boss_aktif = true
		arena.mode_farm = bool(state["idle"].get("modeFarm", false))


func _popup_pilih_cincin() -> void:
	_buka_popup("Pilih Stat Cincin")
	var opsi := DungeonSys.PILIHAN_CINCIN.duplicate()
	opsi.shuffle()
	for i in 3:
		var kode_stat := str(opsi[i])
		_tombol_popup(kode_stat.to_upper(), func():
			DungeonSys.pilih_stat_cincin(run_dungeon, kode_stat)
			popup.visible = false)


func _dungeon_timer_habis() -> void:
	if run_dungeon.is_empty():
		return
	_ke_state()
	var fraksi := 0.5 if str(run_dungeon["kode"]) == "kereta" else 0.0
	var hasil := DungeonSys.selesai_run(state, run_dungeon, rng_ui, _tanggal(),
			{"fraksi_kereta": fraksi})
	run_dungeon = {}
	_dungeon_selesai_ui()
	_tampilkan_hasil("Dungeon", hasil)


func _keluar_dungeon() -> void:
	if run_dungeon.is_empty():
		return
	_ke_state()
	var hasil := DungeonSys.selesai_run(state, run_dungeon, rng_ui, _tanggal())
	run_dungeon = {}
	run_timer = 0.0
	_dungeon_selesai_ui()
	_tampilkan_hasil("Dungeon", hasil)


## Menu Tambang model sheet Sai: banner hijau lime TAMBANG
## + pil Kedalaman (header), panel Pecahan Kristal, grid galian
## 7x5 + legenda, kartu alat tegak (Gali/Pakai di dalam kartu),
## panel Bijih, panel Riset Kabut 3 jalur. Panel penuh ganti
## arena, auto-battle jalan terus di belakang.
func _tab_tambang() -> void:
	_ke_state()
	TambangSys.segarkan_beliung(state, _unix())
	TambangSys.segarkan_riset(state, _unix())
	if not TambangSys.terbuka(state):
		kotak_isi.add_child(_panel_tambang_terkunci())
		return
	var t := TambangSys.tambang(state)
	kotak_isi.add_child(_bar_kristal_tambang())
	kotak_isi.add_child(_grid_tambang(t))
	var baris_alat := HBoxContainer.new()
	baris_alat.add_theme_constant_override("separation", 14)
	for alat in [["beliung", "Beliung", PINK, PINK, int(t["beliung"])],
			["bom", "Bom", KUNING, BIRU, int(t["bom"])],
			["bor", "Bor", BIRU, Color(0.62, 0.15, 0.90), int(t["bor"])]]:
		baris_alat.add_child(_kartu_alat_tambang(alat, t))
	kotak_isi.add_child(baris_alat)
	kotak_isi.add_child(_panel_bijih_tambang(t))
	kotak_isi.add_child(_panel_riset_tambang())
	for r in TambangSys.RISET:
		var kode := str(r["kode"])
		var lv := TambangSys.level_riset(state, kode)
		_baris("%s %s Lv%d — %s" % [r["jalur"], r["nama"], lv, r["efek"]],
				"Mulai %d bijih" % TambangSys.biaya_riset(kode, lv + 1),
				func():
					_ke_state()
					_tampilkan_hasil("Riset", TambangSys.mulai_riset(state, kode, _unix())))


## Panel Pecahan Kristal model sheet: panel putih, ikon kristal
## ungu + nama dua baris (Kristal ungu), bar pink trek gelap.
func _bar_kristal_tambang() -> Control:
	var shard := int(QuestSys.idle(state).get("shard", 0))
	var panel := _panel_neo(PUTIH, 16)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(baris)
	var ikon := _gambar_neo(_hd("kristal"), Vector2(58, 58))
	ikon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(ikon)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 0)
	kolom.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var atas := _label_neo("Pecahan", 27)
	atas.custom_minimum_size = Vector2(0, 32)
	kolom.add_child(atas)
	var bawah := _label_neo("Kristal", 27, Color(0.62, 0.15, 0.90))
	bawah.custom_minimum_size = Vector2(0, 32)
	kolom.add_child(bawah)
	baris.add_child(kolom)
	var bungkus_bar := Control.new()
	bungkus_bar.custom_minimum_size = Vector2(0, 54)
	bungkus_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bungkus_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	bungkus_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bar := ProgressBar.new()
	bar.min_value = 0
	bar.max_value = 200
	bar.value = shard % 200 if shard % 200 != 0 or shard == 0 else 200
	bar.show_percentage = false
	var sb_latar := _gaya_neo(PUTIH, 3, 14, 3)
	sb_latar.content_margin_left = 3
	sb_latar.content_margin_right = 3
	sb_latar.content_margin_top = 3
	sb_latar.content_margin_bottom = 3
	bar.add_theme_stylebox_override("background", sb_latar)
	var sb_isi := StyleBoxFlat.new()
	sb_isi.bg_color = PINK
	sb_isi.set_corner_radius_all(11)
	bar.add_theme_stylebox_override("fill", sb_isi)
	bar.set_anchors_preset(Control.PRESET_FULL_RECT)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus_bar.add_child(bar)
	var angka := _label_neo("%d / 200" % shard, 26, HITAM, 5,
			HORIZONTAL_ALIGNMENT_RIGHT)
	angka.set_anchors_preset(Control.PRESET_FULL_RECT)
	angka.offset_right = -16
	bungkus_bar.add_child(angka)
	baris.add_child(bungkus_bar)
	return panel


## Grid galian 7x5 model sheet: kotak cokelat gelap di dalam
## panel putih + legenda Belum digali/Kristal ungu/Gem biru/
## Peti emas di bawah grid.
func _grid_tambang(t: Dictionary) -> Control:
	var luar := _panel_neo(PUTIH, 12)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 10)
	luar.add_child(kolom)
	var panel := PanelContainer.new()
	var sb := _gaya_neo(Color(0.24, 0.14, 0.11), 5, 16, 5)
	sb.content_margin_left = 14
	sb.content_margin_right = 14
	sb.content_margin_top = 14
	sb.content_margin_bottom = 14
	panel.add_theme_stylebox_override("panel", sb)
	var grid := GridContainer.new()
	grid.columns = TambangSys.LEBAR
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	panel.add_child(grid)
	var mulai_y := maxi(0, int(t["dalam"]) - 2)
	for baris_y in TambangSys.TINGGI:
		var y := mulai_y + baris_y
		for x in TambangSys.LEBAR:
			grid.add_child(_kotak_tambang_neo(x, y))
	kolom.add_child(panel)
	var legenda := HBoxContainer.new()
	legenda.add_theme_constant_override("separation", 8)
	legenda.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for item in [["res://assets/ikon/shop/shard-04-batu-tempa.png", "Belum digali"],
			[_hd("kristal"), "Kristal ungu"], [_hd("gem"), "Gem biru"],
			[_hd("peti"), "Peti emas"]]:
		var sel := HBoxContainer.new()
		sel.add_theme_constant_override("separation", 4)
		sel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		sel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var g := _gambar_neo(str(item[0]), Vector2(30, 30))
		g.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		sel.add_child(g)
		var l := _label_neo(str(item[1]), 18)
		l.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		sel.add_child(l)
		legenda.add_child(sel)
	kolom.add_child(legenda)
	return luar


func _kotak_tambang_neo(x: int, y: int) -> Button:
	var digali := TambangSys.sudah_digali(state, x, y)
	var tmb := _tombol("", 20)
	tmb.set_meta("warna_neo", Color(0.30, 0.18, 0.13))
	tmb.set_meta("tebal_neo", 3)
	tmb.set_meta("radius_neo", 10)
	tmb.set_meta("bayang_neo", 3)
	_gaya_tombol(tmb, false)
	tmb.custom_minimum_size = Vector2(0, 72)
	tmb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tmb.clip_contents = true
	if digali:
		var ikon_kotak := _ikon_kotak_tambang(
				str(TambangSys.isi_kotak(state, x, y)))
		if ikon_kotak != "":
			var gambar := TextureRect.new()
			gambar.texture = _ikon(ikon_kotak)
			gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
			gambar.set_anchors_preset(Control.PRESET_FULL_RECT)
			gambar.offset_left = 10
			gambar.offset_right = -10
			gambar.offset_top = 8
			gambar.offset_bottom = -8
			gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
			tmb.add_child(gambar)
	else:
		# Batu cokelat berfaset digambar poligon + outline hitam.
		var batu := Control.new()
		batu.set_anchors_preset(Control.PRESET_CENTER)
		batu.offset_left = -34
		batu.offset_right = 34
		batu.offset_top = -34
		batu.offset_bottom = 34
		batu.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var titik := PackedVector2Array([Vector2(34, 4), Vector2(56, 13),
				Vector2(65, 36), Vector2(54, 60), Vector2(30, 66),
				Vector2(10, 56), Vector2(4, 32), Vector2(14, 12)])
		var isi_batu := Polygon2D.new()
		isi_batu.color = Color(0.56, 0.36, 0.23)
		isi_batu.polygon = titik
		batu.add_child(isi_batu)
		var faset := Polygon2D.new()
		faset.color = Color(0.68, 0.46, 0.30)
		faset.polygon = PackedVector2Array([Vector2(34, 4),
				Vector2(56, 13), Vector2(44, 34), Vector2(26, 26)])
		batu.add_child(faset)
		var garis := Line2D.new()
		garis.width = 3.0
		garis.default_color = HITAM
		garis.closed = true
		garis.points = titik
		batu.add_child(garis)
		tmb.add_child(batu)
	var xx := x
	var yy := y
	tmb.pressed.connect(func():
		_ke_state()
		_tampilkan_hasil("Tambang",
				TambangSys.gali(state, xx, yy, alat_tambang, _unix())))
	return tmb


## Kartu alat tegak model sheet: kotak ikon warna besar + badge
## xN di pojok kanan atas, nama tengah, pil Aktif pink / titik
## abu, tombol Gali pink (alat aktif) / Pakai biru di dalam kartu.
## Border kartu pink tebal kalau aktif.
func _kartu_alat_tambang(alat: Array, t: Dictionary) -> Control:
	var kode := str(alat[0])
	var aktif := alat_tambang == kode
	var kartu := PanelContainer.new()
	var sb := _gaya_neo(PUTIH, 7 if aktif else 5, 18, 6)
	if aktif:
		sb.border_color = PINK
	sb.content_margin_left = 14
	sb.content_margin_right = 14
	sb.content_margin_top = 14
	sb.content_margin_bottom = 14
	kartu.add_theme_stylebox_override("panel", sb)
	kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 8)
	kartu.add_child(kolom)
	var bungkus := Control.new()
	bungkus.custom_minimum_size = Vector2(0, 138)
	bungkus.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bungkus.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var kotak := _kotak_ikon(_hd(kode), 138, alat[2], true)
	kotak.set_anchors_preset(Control.PRESET_CENTER)
	kotak.offset_left = -69
	kotak.offset_right = 69
	kotak.offset_top = -69
	kotak.offset_bottom = 69
	bungkus.add_child(kotak)
	var badge := _badge_equip("x%d" % int(alat[4]), alat[3], PUTIH, 22)
	badge.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	badge.offset_left = -76
	badge.offset_right = -2
	badge.offset_top = -6
	badge.offset_bottom = 40
	badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus.add_child(badge)
	kolom.add_child(bungkus)
	kolom.add_child(_label_neo(str(alat[1]), 31, HITAM, 0,
			HORIZONTAL_ALIGNMENT_CENTER))
	var tengah := CenterContainer.new()
	tengah.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var pil := _badge_equip("Aktif" if aktif else "•••",
			PINK if aktif else Color(0.82, 0.78, 0.72),
			PUTIH if aktif else Color(0.45, 0.32, 0.22), 20)
	pil.custom_minimum_size = Vector2(104, 38)
	tengah.add_child(pil)
	kolom.add_child(tengah)
	if aktif:
		kolom.add_child(_tombol_neo("Gali", PINK, func():
			_gali_pertama_tambang(t), 74, 36, "", true))
	else:
		kolom.add_child(_tombol_neo("Pakai", BIRU, func():
			alat_tambang = kode
			_tampilkan_tab("Tambang"), 74, 32, "", true))
	return kartu


## Gali kotak belum digali pertama di grid yang tampil pakai
## alat aktif (tombol Gali di kartu alat model sheet).
func _gali_pertama_tambang(t: Dictionary) -> void:
	_ke_state()
	var mulai_y := maxi(0, int(t["dalam"]) - 2)
	for baris_y in TambangSys.TINGGI:
		for x in TambangSys.LEBAR:
			var y := mulai_y + baris_y
			if not TambangSys.sudah_digali(state, x, y):
				_tampilkan_hasil("Tambang",
						TambangSys.gali(state, x, y, alat_tambang, _unix()))
				return
	_popup_sederhana("Tambang",
			"Grid ini sudah digali semua. Gali kotak di bawah untuk turun lebih dalam.")


## Panel Bijih model sheet: ikon bijih + nama + pil abu jumlah
## + tombol kuning Tukar Bijih.
func _panel_bijih_tambang(t: Dictionary) -> Control:
	var panel := _panel_neo(PUTIH, 16)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	panel.add_child(baris)
	var ikon := _gambar_neo(
			"res://assets/ikon/shop/shard-04-batu-tempa.png",
			Vector2(58, 58))
	ikon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(ikon)
	var nama := _label_neo("Bijih", 34)
	nama.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(nama)
	var jarak := Control.new()
	jarak.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	jarak.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris.add_child(jarak)
	var pil := _pil_neo("res://assets/ikon/shop/shard-04-batu-tempa.png",
			Ekonomi.fmt(float(int(t["bijih"]))), Color(0.82, 0.78, 0.72), 24)
	pil.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(pil)
	var tombol := _tombol_neo("Tukar Bijih", KUNING, _popup_tukar_bijih,
			66, 27)
	tombol.custom_minimum_size = Vector2(208, 66)
	baris.add_child(tombol)
	return panel


## Panel Riset Kabut model sheet: header ungu + 3 kolom jalur
## Gali/Tempur/Hasil (ikon kotak warna, bar progres warna jalur,
## total level asli / 20) + tombol Reset di header.
func _panel_riset_tambang() -> Control:
	var panel := _panel_neo(Color(0.94, 0.92, 1.0), 0)
	var sb_panel: StyleBoxFlat = panel.get_theme_stylebox("panel")
	sb_panel.content_margin_left = 0
	sb_panel.content_margin_right = 0
	sb_panel.content_margin_top = 0
	sb_panel.content_margin_bottom = 16
	panel.clip_contents = true
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 14)
	panel.add_child(kolom)
	var kepala := PanelContainer.new()
	var sb_kepala := _gaya_neo(Color(0.45, 0.12, 0.85), 0, 0, 0)
	sb_kepala.shadow_size = 0
	sb_kepala.content_margin_left = 18
	sb_kepala.content_margin_right = 18
	sb_kepala.content_margin_top = 10
	sb_kepala.content_margin_bottom = 10
	kepala.add_theme_stylebox_override("panel", sb_kepala)
	var baris_kepala := HBoxContainer.new()
	baris_kepala.add_theme_constant_override("separation", 10)
	kepala.add_child(baris_kepala)
	var penyeimbang := Control.new()
	penyeimbang.custom_minimum_size = Vector2(176, 1)
	penyeimbang.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_kepala.add_child(penyeimbang)
	var judul := _label_neo("Riset Kabut", 34, PUTIH, 8,
			HORIZONTAL_ALIGNMENT_CENTER)
	baris_kepala.add_child(judul)
	var reset := _tombol_neo("Reset 10 Gem", KUNING, func():
		_ke_state()
		_tampilkan_hasil("Riset", TambangSys.reset_riset(state)), 52, 21)
	reset.custom_minimum_size = Vector2(176, 52)
	baris_kepala.add_child(reset)
	kolom.add_child(kepala)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 14)
	var bungkus_baris := MarginContainer.new()
	bungkus_baris.add_theme_constant_override("margin_left", 18)
	bungkus_baris.add_theme_constant_override("margin_right", 18)
	bungkus_baris.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus_baris.add_child(baris)
	kolom.add_child(bungkus_baris)
	for jalur in [["Gali", _hd("beliung"), HIJAU_LIME, HIJAU_LIME],
			["Tempur", _hd("senjata"), PINK, PINK],
			["Hasil", _hd("gem"), BIRU, BIRU]]:
		var total := 0
		for r in TambangSys.RISET:
			if str(r["jalur"]) == str(jalur[0]):
				total += TambangSys.level_riset(state, str(r["kode"]))
		var maks := 4 * TambangSys.RISET_LEVEL_MAKS
		var sel := VBoxContainer.new()
		sel.add_theme_constant_override("separation", 6)
		sel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		sel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var tengah := CenterContainer.new()
		tengah.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tengah.add_child(_kotak_ikon(str(jalur[1]), 104, jalur[2], true))
		sel.add_child(tengah)
		sel.add_child(_label_neo(str(jalur[0]), 28, HITAM, 0,
				HORIZONTAL_ALIGNMENT_CENTER))
		sel.add_child(_bar_neo(float(total), float(maks), "", 26, jalur[3]))
		sel.add_child(_label_neo("%d / %d" % [total, maks], 22, HITAM, 0,
				HORIZONTAL_ALIGNMENT_CENTER))
		baris.add_child(sel)
	return panel


## Panel terkunci model sheet: abu-abu, gembok, Buka Stage 3-10,
## tombol Terkunci (ketuk = keterangan).
func _panel_tambang_terkunci() -> Control:
	var panel := _panel_neo(Color(0.42, 0.42, 0.45), 16)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 14)
	panel.add_child(baris)
	var kotak := _kotak_ikon(_hd("kunci"), 92, Color(0.25, 0.25, 0.28), true)
	kotak.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(kotak)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 2)
	kolom.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kolom.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kolom.add_child(_label_neo("Buka Stage 3-10", 34, PUTIH, 7))
	var sub := _label_neo("Selesaikan tahap sebelumnya", 21, PUTIH)
	sub.custom_minimum_size = Vector2(0, 28)
	kolom.add_child(sub)
	baris.add_child(kolom)
	var tombol := _tombol_neo("Terkunci", Color(0.30, 0.30, 0.33), func():
		_popup_sederhana("Tambang",
				"Tambang terbuka sesudah lolos Stage 3-10. Gali bijih dan kristal, lalu tukar jadi bahan."),
			66, 26, "", true)
	tombol.custom_minimum_size = Vector2(188, 66)
	tombol.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(tombol)
	return panel


func _popup_tukar_bijih() -> void:
	_buka_popup("Tukar Bijih")
	for alat in ["bom", "bor"]:
		_tombol_popup("%s — %d bijih" % [alat.capitalize(),
				TambangSys.HARGA_BOM if alat == "bom" else TambangSys.HARGA_BOR],
				func():
					_ke_state()
					_tampilkan_hasil("Tambang", TambangSys.tukar_bijih(state, alat)))
	_tutup_popup_tombol()


## Kartu quest persis contoh: [ikon, warna kotak, warna pastel kartu,
## kategori, judul pakai target asli sistem].
const QUEST_TAMPIL := {
	"bunuh": ["res://assets/ikon/menu/menu-equip.png",
		BIRU, Color(0.80, 0.90, 1.0), "Monster", "Kalahkan %d monster"],
	"upgrade": ["res://assets/ikon/menu/menu-upgrade.png",
		PINK, Color(1.0, 0.85, 0.92), "Upgrade", "Upgrade %d kali"],
	"gacha": ["res://assets/ikon/menu/menu-gacha.png",
		KUNING, Color(1.0, 0.96, 0.78), "Gacha", "Gacha %d kali"],
	"dungeon": ["res://assets/ikon/menu/menu-dungeon.png",
		Color(0.62, 0.15, 0.90), Color(0.90, 0.82, 1.0), "Dungeon",
		"Dungeon %d kali"],
	"tambang": ["res://assets/ikon/menu/menu-tambang.png",
		BIRU, Color(0.82, 0.98, 0.85), "Tambang", "Gali tambang %d kali"],
	"boss": ["res://assets/ikon-hd/damage-monster.png",
		Color(0.95, 0.30, 0.20), Color(1.0, 0.90, 0.88), "Boss",
		"Kalahkan %d boss stage"],
	"coba_boss": ["res://assets/ikon-hd/mahkota.png",
		Color(1.0, 0.62, 0.0), Color(1.0, 0.95, 0.85), "Boss",
		"Coba boss tertinggi %d kali"],
	"fuse": ["res://assets/ikon/menu/menu-equip.png",
		Color(0.62, 0.15, 0.90), Color(0.94, 0.89, 1.0), "Equip",
		"Fuse / enhance %d kali"],
}
## Urutan tampil persis contoh: 5 quest, Login+Roda, sisanya bawah.
const QUEST_URUT := ["bunuh", "upgrade", "gacha", "dungeon", "tambang",
		"boss", "coba_boss", "fuse"]


func _tab_quest() -> void:
	_ke_state()
	QuestSys.reset_harian(state, _tanggal())
	var h: Dictionary = QuestSys.idle(state)["harian"]
	kotak_isi.add_child(_panel_poin_quest(h))
	var daftar := {}
	for q in QuestSys.daftar_quest(state):
		daftar[str(q["kode"])] = q
	# Sheet grup 3: 5 kartu quest vertikal pastel sejajar.
	var baris5 := HBoxContainer.new()
	baris5.add_theme_constant_override("separation", 6)
	baris5.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for i in 5:
		var kode5: String = QUEST_URUT[i]
		if daftar.has(kode5):
			baris5.add_child(_kartu_quest_vertikal(daftar[kode5]))
	kotak_isi.add_child(baris5)
	kotak_isi.add_child(_baris_login_roda())
	for i in range(5, QUEST_URUT.size()):
		var kode: String = QUEST_URUT[i]
		if daftar.has(kode):
			kotak_isi.add_child(_kartu_quest(daftar[kode]))
	kotak_isi.add_child(_judul_seksi_neo(
			"Pencapaian, Event & Tower", KUNING))
	kotak_isi.add_child(_baris_pencapaian_event_tower())
	for p in QuestSys.daftar_pencapaian(state, _kekuatan()):
		kotak_isi.add_child(_kartu_pencapaian(p))


## Kartu quest vertikal persis sheet grup 3: kotak ikon warna di
## atas, nama + progres tengah, bar hijau tipis, pil +10 Poin,
## tombol bawah abu progres / hijau Klaim. Badge SELESAI! kuning
## nempel pojok kanan atas kartu yang siap klaim.
func _kartu_quest_vertikal(q: Dictionary) -> Control:
	var kode := str(q["kode"])
	var tampil: Array = QUEST_TAMPIL.get(kode,
			[_hd("quest"), PINK, PUTIH, "Quest", str(q["nama"])])
	var nama_pendek: String = str({"bunuh": "Kalahkan\nMonster",
			"upgrade": "Upgrade", "gacha": "Gacha",
			"dungeon": "Dungeon", "tambang": "Tambang"}.get(
			kode, str(tampil[3])))
	var kartu := _panel_neo(tampil[2], 6)
	kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 5)
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kartu.add_child(kolom)
	if q["siap"]:
		var badge := _badge_equip("SELESAI!", KUNING, HITAM, 14)
		badge.custom_minimum_size = Vector2(0, 30)
		badge.rotation_degrees = -4.0
		kolom.add_child(badge)
	else:
		var ruang_badge := Control.new()
		ruang_badge.custom_minimum_size = Vector2(0, 30)
		ruang_badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
		kolom.add_child(ruang_badge)
	var tengah := CenterContainer.new()
	tengah.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tengah.add_child(_kotak_ikon(str(tampil[0]), 54, tampil[1], true))
	kolom.add_child(tengah)
	var nama := _label_neo(nama_pendek, 17, HITAM, 0,
			HORIZONTAL_ALIGNMENT_CENTER)
	nama.clip_text = true
	nama.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	nama.custom_minimum_size = Vector2(0, 52)
	nama.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	kolom.add_child(nama)
	kolom.add_child(_label_neo(
			"%d/%d" % [int(q["progres"]), int(q["target"])], 22,
			HITAM, 0, HORIZONTAL_ALIGNMENT_CENTER))
	kolom.add_child(_bar_neo(float(q["progres"]), float(q["target"]),
			"", 20))
	var tengah_pil := CenterContainer.new()
	tengah_pil.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tengah_pil.add_child(_pil_neo(_hd("gold"), "+10 Poin", PUTIH, 12))
	kolom.add_child(tengah_pil)
	var teks_aksi := "Klaim" if q["siap"] else (
			"✓" if q["diklaim"] else (
			"Stage %s" % QuestSys.nama_stage(int(q["buka"]))
			if not q["terbuka"] else
			"%d/%d" % [int(q["progres"]), int(q["target"])]))
	var warna_aksi: Color = HIJAU_LIME if q["siap"] or q["diklaim"] \
			else Color(0.42, 0.42, 0.42)
	var t := _tombol_neo(teks_aksi, warna_aksi, func():
		_ke_state()
		_tampilkan_hasil("Quest", QuestSys.klaim_quest(state, kode)),
			50, 16, "", bool(q["siap"]))
	# Margin isi tombol dirampingkan: bawaan 16+16 bikin 5 kartu
	# sejajar lebih lebar dari panel (tembus card di HP Sai).
	t.set_meta("margin_ikon_kecil", 4)
	_gaya_tombol(t, bool(q["siap"]))
	t.clip_text = true
	if not q["siap"] and not q["diklaim"]:
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t.add_theme_color_override(keadaan, PUTIH)
	kolom.add_child(t)
	return kartu


## Sheet grup 5: 3 kartu Pencapaian / Event Musiman / Menara
## Kabut. Tombolnya fungsi asli: klaim pencapaian pertama yang
## siap (kalau tidak ada, info), popup Event, popup Tower.
func _baris_pencapaian_event_tower() -> Control:
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var tgl := Time.get_datetime_dict_from_system()
	var tema := Event.tema_bulan(int(tgl["month"]))
	var ev := Event.pastikan(state, tgl)
	var tw := Tower.pastikan(state)
	var siap := {}
	for p in QuestSys.daftar_pencapaian(state, _kekuatan()):
		if p["siap"]:
			siap = p
			break
	var data := [
		["Pencapaian", _hd("mahkota"), PUTIH, KUNING,
			"Klaim" if not siap.is_empty() else "Lihat",
			HIJAU_LIME if not siap.is_empty() else KUNING, ""],
		["Event Musiman", _hd("bintang"), Color(0.90, 0.82, 1.0),
			Color(0.62, 0.15, 0.90), "Tier %d/%d" % [
			Event.tingkat_pass(ev), Event.PASS_MAKS], PINK,
			str(tema["nama"])],
		["Menara Kabut", _hd("tower"), Color(0.80, 0.90, 1.0),
			BIRU, "Masuk", BIRU,
			"Lantai %d" % mini(int(tw["lantai"]) + 1,
			Tower.LANTAI_MAKS)],
	]
	for d in data:
		var kartu := _panel_neo(d[2], 12)
		kartu.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var kolom := VBoxContainer.new()
		kolom.add_theme_constant_override("separation", 8)
		kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
		kartu.add_child(kolom)
		var tengah := CenterContainer.new()
		tengah.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tengah.add_child(_kotak_ikon(str(d[1]), 92, d[3], true))
		kolom.add_child(tengah)
		kolom.add_child(_label_neo(str(d[0]), 23, HITAM, 0,
				HORIZONTAL_ALIGNMENT_CENTER))
		if str(d[6]) != "":
			var tengah_pil := CenterContainer.new()
			tengah_pil.mouse_filter = Control.MOUSE_FILTER_IGNORE
			tengah_pil.add_child(_pil_neo("", str(d[6]), BIRU, 17))
			kolom.add_child(tengah_pil)
		var judul := str(d[0])
		var t := _tombol_neo(str(d[4]), d[5], func():
			_ke_state()
			if judul == "Pencapaian":
				if siap.is_empty():
					_popup_sederhana("Pencapaian",
							"Belum ada yang siap klaim. Daftarnya di bawah.")
				else:
					_tampilkan_hasil("Pencapaian",
							QuestSys.klaim_pencapaian(state,
							str(siap["kode"]), _kekuatan()))
			elif judul == "Event Musiman":
				_popup_event()
			else:
				_popup_tower(), 56, 22, "", true)
		kolom.add_child(t)
		baris.add_child(kartu)
	return baris


## Panel Poin Harian persis contoh: judul + petir + poin, peti
## ambang 20/40/60/80 di atas bar progres hijau. Peti ketuk =
## klaim peti poin asli (popup kalau belum cukup/sudah klaim).
func _panel_poin_quest(h: Dictionary) -> Control:
	var panel := _panel_neo(PUTIH, 16)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 6)
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(kolom)
	var peti := QuestSys.daftar_peti_poin(state)
	var maks := int(peti[-1]["ambang"]) if not peti.is_empty() else 80
	var baris_judul := HBoxContainer.new()
	baris_judul.add_theme_constant_override("separation", 10)
	baris_judul.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_judul.add_child(_label_neo("Poin Harian", 34))
	baris_judul.add_child(_gambar_neo(_hd("bintang"),
			Vector2(40, 40)))
	var jarak := Control.new()
	jarak.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	jarak.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_judul.add_child(jarak)
	baris_judul.add_child(_label_neo(
			"%d/%d" % [int(h["poin"]), maks], 36))
	kolom.add_child(baris_judul)
	# Sheet grup 2: peti emas besar (siap/diklaim, centang hijau)
	# dan peti abu terkunci (gembok), berjajar di atas bar.
	var baris_peti := HBoxContainer.new()
	baris_peti.add_theme_constant_override("separation", 10)
	baris_peti.alignment = BoxContainer.ALIGNMENT_END
	baris_peti.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for p in peti:
		var indeks := int(p["indeks"])
		var terbuka: bool = p["diklaim"] or p["siap"]
		var t := _tombol_neo(str(int(p["ambang"])),
				KUNING if terbuka else Color(0.62, 0.62, 0.62),
				func():
					_ke_state()
					_tampilkan_hasil("Peti Poin",
							QuestSys.klaim_peti_poin(state, indeks)),
				92, 18, _hd("peti"))
		t.custom_minimum_size = Vector2(92, 92)
		if not terbuka:
			t.modulate = Color(0.75, 0.75, 0.78)
		var tanda := _label_neo("✓" if p["diklaim"] else (
				"!" if p["siap"] else ""), 26,
				HIJAU_LIME if p["diklaim"] else (
				PINK if p["siap"] else PUTIH), 8,
				HORIZONTAL_ALIGNMENT_RIGHT)
		tanda.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
		tanda.offset_left = -44
		tanda.offset_right = -4
		tanda.offset_top = -42
		tanda.offset_bottom = -4
		t.add_child(tanda)
		if not terbuka:
			var gembok := _gambar_neo(_hd("kunci"), Vector2(34, 34))
			gembok.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
			gembok.offset_left = -40
			gembok.offset_right = -4
			gembok.offset_top = -40
			gembok.offset_bottom = -4
			t.add_child(gembok)
		baris_peti.add_child(t)
	kolom.add_child(baris_peti)
	kolom.add_child(_bar_neo(float(h["poin"]), float(maks), "", 34))
	# Label ambang 20/40/60/80 di bawah bar persis sheet.
	var baris_ambang := HBoxContainer.new()
	baris_ambang.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for p in peti:
		var l := _label_neo(str(int(p["ambang"])), 20, HITAM, 0,
				HORIZONTAL_ALIGNMENT_CENTER)
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		baris_ambang.add_child(l)
	kolom.add_child(baris_ambang)
	return panel


## Pil hadiah quest asli sistem (bukan angka mockup).
func _hadiah_quest_pil(kode: String) -> Control:
	match kode:
		"boss":
			return _pil_neo(_hd("gem"), "x2", PUTIH, 19)
		"gacha":
			return _pil_neo(_hd("tiket"), "x1", PUTIH, 19)
		"dungeon":
			return _pil_neo(_hd("kunci"), "x1", PUTIH, 19)
		"tambang":
			return _pil_neo(_hd("kristal"), "x5", PUTIH, 19)
		"fuse":
			return _pil_neo(
					"res://assets/ikon/shop/shard-04-batu-tempa.png",
					"x3", PUTIH, 19)
	return _pil_neo(_hd("gold"),
			Ekonomi.fmt(float(QuestSys.gold_menit(state) * 15)),
			PUTIH, 19)


func _kartu_quest(q: Dictionary) -> Control:
	var kode := str(q["kode"])
	var tampil: Array = QUEST_TAMPIL.get(kode,
			[_hd("quest"), PINK, PUTIH, "Quest", str(q["nama"])])
	var kartu := _panel_neo(tampil[2], 12)
	kartu.custom_minimum_size = Vector2(0, 112)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kartu.add_child(baris)
	baris.add_child(_kotak_ikon(str(tampil[0]), 76, tampil[1], true))
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 3)
	kolom.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	kolom.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var judul := _label_neo(str(tampil[4]) % int(q["target"]), 25)
	judul.custom_minimum_size = Vector2(0, 36)
	judul.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	judul.clip_text = true
	judul.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	kolom.add_child(judul)
	if q["siap"]:
		var badge := _badge_equip("SELESAI!", HIJAU_LIME, HITAM, 17)
		badge.custom_minimum_size = Vector2(116, 30)
		badge.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		kolom.add_child(badge)
	elif not q["terbuka"]:
		kolom.add_child(_label_neo(
				"Terbuka di Stage %s" % QuestSys.nama_stage(int(q["buka"])),
				18, TEKS_REDUP))
	else:
		kolom.add_child(_label_neo(str(tampil[3]), 18, TEKS_REDUP))
	kolom.add_child(_bar_neo(float(q["progres"]), float(q["target"]),
			"%d/%d" % [int(q["progres"]), int(q["target"])], 30))
	baris.add_child(kolom)
	var kolom_hadiah := VBoxContainer.new()
	kolom_hadiah.add_theme_constant_override("separation", 6)
	kolom_hadiah.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	kolom_hadiah.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kolom_hadiah.add_child(_hadiah_quest_pil(kode))
	kolom_hadiah.add_child(_pil_neo(_hd("bintang"), "+10",
			PUTIH, 17))
	baris.add_child(kolom_hadiah)
	var teks_aksi := "Klaim" if q["siap"] else (
			"✓" if q["diklaim"] else (
			"Stage %s" % QuestSys.nama_stage(int(q["buka"]))
			if not q["terbuka"] else
			"%d/%d" % [int(q["progres"]), int(q["target"])]))
	var warna_aksi: Color = HIJAU_LIME if q["siap"] or q["diklaim"] \
			else Color(0.87, 0.86, 0.82)
	var t := _tombol_neo(teks_aksi, warna_aksi, func():
		_ke_state()
		_tampilkan_hasil("Quest", QuestSys.klaim_quest(state, kode)),
			76, 26, "", bool(q["siap"]))
	t.custom_minimum_size = Vector2(104, 76)
	t.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(t)
	return kartu


## Login 7 Hari + Roda Kabut pink persis contoh. Kotak hari ketuk:
## hari aktif = klaim login asli, lain = info hadiahnya.
func _baris_login_roda() -> Control:
	# Sheet grup 4: panel Login 7 Hari (kotak putih, centang hijau,
	# hari aktif border pink + pita Aktif), di bawahnya roda
	# warna-warni + tombol pink Roda Kabut GRATIS.
	var kolom_luar := VBoxContainer.new()
	kolom_luar.add_theme_constant_override("separation", 12)
	kolom_luar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var panel := _panel_neo(PUTIH, 14)
	var kolom := VBoxContainer.new()
	kolom.add_theme_constant_override("separation", 8)
	kolom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(kolom)
	kolom.add_child(_label_neo("Login 7 Hari", 30))
	var login: Dictionary = QuestSys.idle(state)["login"]
	var hari := clampi(int(login.get("hari", 1)), 1, 7)
	var sudah := str(login.get("tanggal", "")) == _tanggal()
	var klaim_sampai := 7 if sudah and hari == 1 else hari - 1
	var hari_aktif := 0 if sudah else hari
	# [ikon, teks pendek] hadiah asli klaim_login.
	var hadiah := [
		[_hd("gold"), "Gold"], [_hd("gem"), "x4"],
		[_hd("tiket"), "x2"], [_hd("kunci"), "x2"],
		[_hd("kristal"), "x15"], [_hd("gem"), "x8"],
		["res://assets/ikon/shop/shard-03-air-mata-kabut.png", "x12+"],
	]
	var baris_hari := HBoxContainer.new()
	baris_hari.add_theme_constant_override("separation", 6)
	baris_hari.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for i in 7:
		var nomor := i + 1
		var diklaim := nomor <= klaim_sampai
		var aktif := nomor == hari_aktif
		var t := _tombol_neo("Hari %d" % nomor, PUTIH, func():
			_ke_state()
			if aktif:
				_tampilkan_hasil("Login", QuestSys.klaim_login(
						state, _tanggal(), rng_ui))
			elif diklaim:
				_popup_sederhana("Login 7 Hari",
						"Hari %d sudah diklaim." % nomor)
			else:
				_popup_sederhana("Login 7 Hari",
						"Hari %d belum giliran. Hadiahnya tampil di kotaknya."
						% nomor), 118, 15)
		t.set_meta("teks_transparan", true)
		t.set_meta("margin_ikon_kecil", 4)
		_gaya_tombol(t, aktif)
		if aktif:
			for keadaan in ["normal", "hover", "pressed", "focus"]:
				var sb: StyleBoxFlat = t.get_theme_stylebox(keadaan)
				if sb:
					sb.border_color = PINK
					sb.set_border_width_all(3)
		for keadaan in ["font_color", "font_hover_color",
				"font_pressed_color", "font_focus_color"]:
			t.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
		t.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0))
		t.custom_minimum_size = Vector2(0, 118)
		t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var isi := VBoxContainer.new()
		isi.add_theme_constant_override("separation", 2)
		isi.set_anchors_preset(Control.PRESET_FULL_RECT)
		isi.offset_left = 3
		isi.offset_right = -3
		isi.offset_top = 6
		isi.offset_bottom = -6
		isi.mouse_filter = Control.MOUSE_FILTER_IGNORE
		isi.add_child(_label_neo("Hari %d" % nomor, 16, HITAM, 0,
				HORIZONTAL_ALIGNMENT_CENTER))
		var tengah := CenterContainer.new()
		tengah.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if diklaim:
			tengah.add_child(_label_neo("✓", 44,
					Color(0.15, 0.75, 0.10), 6,
					HORIZONTAL_ALIGNMENT_CENTER))
		else:
			tengah.add_child(_gambar_neo(str(hadiah[i][0]),
					Vector2(46, 46)))
		isi.add_child(tengah)
		isi.add_child(_label_neo(
				"✓" if diklaim else str(hadiah[i][1]), 16, HITAM, 0,
				HORIZONTAL_ALIGNMENT_CENTER))
		if aktif:
			var pita := _badge_equip("Aktif", PINK, PUTIH, 15)
			pita.custom_minimum_size = Vector2(0, 28)
			isi.add_child(pita)
		t.add_child(isi)
		baris_hari.add_child(t)
	kolom.add_child(baris_hari)
	kolom_luar.add_child(panel)
	# Roda warna-warni + tombol pink Roda Kabut GRATIS.
	var baris_roda := HBoxContainer.new()
	baris_roda.add_theme_constant_override("separation", 14)
	baris_roda.mouse_filter = Control.MOUSE_FILTER_IGNORE
	baris_roda.add_child(_gambar_neo(_hd("roda-kabut"),
			Vector2(150, 150)))
	var h: Dictionary = QuestSys.idle(state)["harian"]
	var gratis := not bool(h.get("gratisPutar", false))
	var tiket := int(QuestSys.idle(state).get("tiket", 0))
	var t_roda := _tombol_neo("Roda Kabut", PINK, func():
		_ke_state()
		_tampilkan_hasil("Roda Kabut",
				QuestSys.putar_roda(state, rng_ui)), 150, 20)
	t_roda.set_meta("teks_transparan", true)
	_gaya_tombol(t_roda, false)
	for keadaan in ["font_color", "font_hover_color",
			"font_pressed_color", "font_focus_color"]:
		t_roda.add_theme_color_override(keadaan, Color(1, 1, 1, 0))
	t_roda.add_theme_color_override("font_outline_color",
			Color(0, 0, 0, 0))
	t_roda.custom_minimum_size = Vector2(0, 150)
	t_roda.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var isi_roda := VBoxContainer.new()
	isi_roda.add_theme_constant_override("separation", 2)
	isi_roda.alignment = BoxContainer.ALIGNMENT_CENTER
	isi_roda.set_anchors_preset(Control.PRESET_FULL_RECT)
	isi_roda.offset_left = 10
	isi_roda.offset_right = -10
	isi_roda.offset_top = 10
	isi_roda.offset_bottom = -10
	isi_roda.mouse_filter = Control.MOUSE_FILTER_IGNORE
	isi_roda.add_child(_label_neo("Roda Kabut", 40, PUTIH, 10,
			HORIZONTAL_ALIGNMENT_CENTER))
	isi_roda.add_child(_label_neo(
			"GRATIS" if gratis else "Tiket x%d" % tiket, 38,
			KUNING, 10, HORIZONTAL_ALIGNMENT_CENTER))
	t_roda.add_child(isi_roda)
	baris_roda.add_child(t_roda)
	kolom_luar.add_child(baris_roda)
	return kolom_luar


func _kartu_pencapaian(p: Dictionary) -> Control:
	var kode := str(p["kode"])
	var kartu := _panel_neo(
			Color(1.0, 0.98, 0.85) if p["siap"] else PUTIH, 12)
	kartu.custom_minimum_size = Vector2(0, 88)
	var baris := HBoxContainer.new()
	baris.add_theme_constant_override("separation", 12)
	baris.mouse_filter = Control.MOUSE_FILTER_IGNORE
	kartu.add_child(baris)
	baris.add_child(_kotak_ikon(_hd("mahkota"), 68, KUNING, true))
	var nama := _label_neo(str(p["nama"]), 25)
	nama.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	nama.clip_text = true
	nama.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	baris.add_child(nama)
	baris.add_child(_pil_neo(_hd("gem"), "x%d" % int(p["permata"]),
			PUTIH, 20))
	var t := _tombol_neo(
			"Klaim" if p["siap"] else ("✓" if p["diklaim"] else "Belum"),
			HIJAU_LIME if p["siap"] or p["diklaim"]
			else Color(0.87, 0.86, 0.82),
			func():
				_ke_state()
				_tampilkan_hasil("Pencapaian",
						QuestSys.klaim_pencapaian(state, kode,
						_kekuatan())),
			62, 23, "", bool(p["siap"]))
	t.custom_minimum_size = Vector2(118, 62)
	t.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	baris.add_child(t)
	return kartu


func _munculkan_peti_terbang() -> void:
	_ke_state()
	var h: Dictionary = QuestSys.idle(state)["harian"]
	if int(h.get("petiTerbang", 0)) >= QuestSys.PETI_TERBANG_MAKS or arena == null:
		peti_timer = 3600.0
		return
	var jenis := QuestSys.jenis_peti_terbang(rng_ui)
	peti_tombol = _tombol("", 30)
	# Sheet grup 6: peti emas langka = lingkaran glow kuning + sayap
	# cyan + pil label; peti biasa pil label saja.
	peti_tombol.set_meta("warna_neo",
			Color(1.0, 0.78, 0.0) if jenis == "emas" else KUNING)
	peti_tombol.set_meta("radius_neo", 48)
	_gaya_tombol(peti_tombol, false)
	_pasang_ikon_tombol(peti_tombol, "res://assets/ikon-hd/peti.png", 62)
	peti_tombol.custom_minimum_size = Vector2(104, 104)
	if jenis == "emas":
		for sisi in [-1.0, 1.0]:
			var sayap := Polygon2D.new()
			sayap.color = Color(0.45, 0.90, 1.0)
			sayap.polygon = PackedVector2Array([
				Vector2(52 + sisi * 34, 78), Vector2(52 + sisi * 78, 58),
				Vector2(52 + sisi * 70, 84), Vector2(52 + sisi * 84, 88),
				Vector2(52 + sisi * 40, 96)])
			sayap.z_index = -1
			peti_tombol.add_child(sayap)
	var pil_peti := _pil_neo("", "Peti Emas" if jenis == "emas" else "Peti",
			KUNING, 19)
	pil_peti.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	pil_peti.offset_left = -52
	pil_peti.offset_right = 52
	pil_peti.offset_top = -16
	pil_peti.offset_bottom = 18
	pil_peti.z_index = 6
	peti_tombol.add_child(pil_peti)
	peti_tombol.position = Vector2(maxf(80.0, arena.size.x - 90.0), 36.0)
	peti_umur = 0.0
	peti_tombol.pressed.connect(func():
		_ke_state()
		var hasil := QuestSys.buka_peti_terbang(state, jenis, rng_ui)
		if peti_tombol:
			peti_tombol.queue_free()
			peti_tombol = null
		peti_timer = rng_ui.randf_range(180.0, 360.0)
		_tampilkan_hasil("Peti Terbang", hasil))
	arena.add_child(peti_tombol)


func _popup_sederhana(judul: String, isi: String) -> void:
	_buka_popup(judul)
	var teks := _label(isi, 24, TEKS)
	teks.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	popup_isi.add_child(teks)
	_tutup_popup_tombol()


func _label(teks: String, ukuran: int, warna: Color) -> Label:
	var l := Label.new()
	l.text = teks
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	l.add_theme_font_override("font", FONT_CHUNKY)
	l.add_theme_font_size_override("font_size", ukuran)
	l.add_theme_color_override("font_color", warna)
	l.add_theme_color_override("font_outline_color", Color(1, 1, 1, 0.9))
	# Sheet 1 line: outline teks tipis saja, jangan kesan hitam tebal.
	l.add_theme_constant_override("outline_size", 3)
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	l.add_theme_constant_override("shadow_offset_x", 0)
	l.add_theme_constant_override("shadow_offset_y", 0)
	return l


## Terapkan font card Titan One ke Label/Button + outline persis contoh
## (outline_size 0 = tanpa outline, mis. Gold/AUTO/x2/Power).
## Judul gaya kesamping sheet: Titan One chunky miring -3 derajat
## (slant ke kanan), pivot di tengah biar tidak geser dari banner.
func _judul_miring(c: Control) -> void:
	c.rotation_degrees = -3.0
	var atur_pivot := func() -> void:
		if is_instance_valid(c):
			c.pivot_offset = c.size * 0.5
	c.resized.connect(atur_pivot)
	atur_pivot.call_deferred()


func _font_card(c: Control, ukuran: int, outline := 0,
		warna_outline := HITAM) -> void:
	c.add_theme_font_override("font", FONT_CARD)
	c.add_theme_font_size_override("font_size", ukuran)
	c.add_theme_color_override("font_outline_color", warna_outline)
	# Cap outline teks sheet 1 line: judul besar maks 8, teks lain
	# maks 6 — pemanggil lama 10-17 tidak lagi bikin hitam tebal.
	c.add_theme_constant_override("outline_size",
			mini(outline, 8 if ukuran >= 40 else 6))
	c.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	c.add_theme_constant_override("shadow_offset_x", 0)
	c.add_theme_constant_override("shadow_offset_y", 0)


func _tombol(teks: String, ukuran: int) -> Button:
	var t := Button.new()
	t.mouse_filter = Control.MOUSE_FILTER_PASS
	t.text = teks
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	t.clip_text = true
	t.add_theme_font_override("font", FONT_CHUNKY)
	t.add_theme_font_size_override("font_size", ukuran)
	_gaya_tombol(t, false)
	t.button_down.connect(func():
		t.pivot_offset = t.size * 0.5
		create_tween().tween_property(t, "scale", Vector2(0.95, 0.95), 0.08) \
			.set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT))
	t.button_up.connect(func():
		t.pivot_offset = t.size * 0.5
		create_tween().tween_property(t, "scale", Vector2.ONE, 0.16) \
			.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT))
	return t


## StyleBox NEO BRUTALISM: isi warna rata, border hitam tebal,
## sudut kecil, bayangan keras offset (tanpa blur) persis mockup.
func _gaya_neo(warna: Color, tebal := 5, radius := 14,
		bayang := 6) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = warna
	sb.border_color = HITAM
	# Sheet bar/font/judul: pinggiran cuma 1 line tipis (maks 3px),
	# hitam tebal dobel dihilangkan; bayangan offset solid 3px
	# tanpa blur/gradien sama sekali.
	sb.set_border_width_all(mini(tebal, 3))
	sb.set_corner_radius_all(radius)
	sb.shadow_color = HITAM
	sb.shadow_size = 0
	sb.shadow_offset = Vector2(mini(bayang, 2), mini(bayang, 2)) \
			if bayang > 0 else Vector2.ZERO
	sb.content_margin_left = 16
	sb.content_margin_right = 16
	sb.content_margin_top = 10
	sb.content_margin_bottom = 10
	return sb


func _gaya_tombol(t: Button, aktif: bool) -> void:
	# Warna dasar dari meta (tab/overlay/menu), default kuning asam
	# seperti tombol harga Gold di mockup.
	var dasar: Color = t.get_meta("warna_neo") if t.has_meta("warna_neo") else KUNING
	var tebal := 3  # 1 line saja, aktif dibedakan warna/badge
	var bayang := 3
	var radius := 16
	# Tombol kecil arena (pause/x2/AUTO) modelnya beda persis contoh:
	# border/radius/bayangan lebih kecil, bisa tanpa outline teks.
	if t.has_meta("tebal_neo"):
		tebal = mini(int(t.get_meta("tebal_neo")) + (1 if aktif else 0), 3)
	if t.has_meta("bayang_neo"):
		bayang = mini(int(t.get_meta("bayang_neo")), 2)  # bayangan pinggir tipis
	if t.has_meta("radius_neo"):
		radius = int(t.get_meta("radius_neo"))
	var keadaan_warna := {
		"normal": dasar,
		"hover": dasar.lightened(0.12),
		"pressed": dasar.darkened(0.12),
		"focus": dasar.lightened(0.06),
		"disabled": Color(0.85, 0.83, 0.78),
	}
	for keadaan in keadaan_warna:
		var sb := _gaya_neo(keadaan_warna[keadaan], tebal, radius,
				1 if keadaan == "pressed" else bayang)
		# Sheet button: bayangan keras jatuh ke bawah, bukan diagonal.
		sb.shadow_offset = Vector2(1, 1 if keadaan == "pressed" else mini(bayang, 2))
		if t.has_meta("margin_ikon_kecil"):
			var m := int(t.get_meta("margin_ikon_kecil"))
			sb.content_margin_left = m
			sb.content_margin_right = m
			sb.content_margin_top = 5
			sb.content_margin_bottom = 5
		t.add_theme_stylebox_override(keadaan, sb)
	# Teks putih outline hitam di pink/biru/hijau/hitam/merah/ungu,
	# hitam outline putih di kuning/krem/putih — persis sheet button
	# (Masuk/Klaim hijau teksnya putih, Pakai kuning teksnya hitam).
	var gelap := dasar == PINK or dasar == BIRU or dasar == HITAM \
			or dasar == HIJAU_LIME or dasar.r > 0.75 and dasar.g < 0.35 \
			or dasar.b > 0.75 and dasar.r > 0.4 and dasar.g < 0.4
	var warna_teks := Color.WHITE if gelap else HITAM
	if t.has_meta("teks_transparan"):
		warna_teks = Color(1, 1, 1, 0)
	if dasar == HITAM:
		warna_teks = HIJAU_LIME
	t.add_theme_color_override("font_color", warna_teks)
	t.add_theme_color_override("font_hover_color", warna_teks)
	t.add_theme_color_override("font_pressed_color", warna_teks)
	t.add_theme_color_override("font_focus_color", warna_teks)
	t.add_theme_color_override("font_disabled_color", Color(0.35, 0.35, 0.35))
	t.add_theme_color_override("font_outline_color",
			Color(0, 0, 0, 0) if t.has_meta("teks_transparan")
			else (HITAM if gelap else Color(1, 1, 1, 0.9)))
	# Outline tombol sheet 1 line: gelap 6, terang 4 (dulu 10/6).
	t.add_theme_constant_override("outline_size",
			0 if t.has_meta("tanpa_outline") else (6 if gelap else 4))
	# Tanpa gradien: gloss/bevel sheet button lama dimatikan.
	_gloss_button_sheet(t, dasar, radius)


## Gaya sheet button neo: kilau glossy separuh atas + bevel gelap di
## tepi bawah (tombol kelihatan timbul 3D, bukan flat). Dua Panel
## overlay mouse-ignore di atas isi tombol, dibuat sekali lalu
## warnanya disegarkan tiap _gaya_tombol dipanggil lagi.
func _gloss_button_sheet(t: Button, _dasar: Color, _radius: int) -> void:
	# Sheet tanpa gradien sama sekali: kilau gloss + bevel gelap
	# dihilangkan. Node lama (kalau sempat dibuat) disembunyikan.
	for nama in ["bevel_sheet", "gloss_sheet"]:
		var n := t.get_node_or_null(nama) as Control
		if n:
			n.visible = false


## Bungkus gambar dengan clip sudut membulat beneran.
## clip_contents cuma motong persegi sehingga pojok gambar persegi
## tembus keluar border membulat (avatar + arena). Panel ini menggambar
## kotak membulat lalu anaknya di-clip mengikuti alpha kotak itu
## (clip_children), jadi pojok gambar ikut membulat persis border.
func _bungkus_clip_bulat(anak: Control, radius: int,
		warna_latar: Color) -> PanelContainer:
	var bungkus := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = warna_latar
	sb.set_corner_radius_all(radius)
	sb.shadow_size = 0
	sb.content_margin_left = 0
	sb.content_margin_right = 0
	sb.content_margin_top = 0
	sb.content_margin_bottom = 0
	bungkus.add_theme_stylebox_override("panel", sb)
	bungkus.clip_children = CanvasItem.CLIP_CHILDREN_AND_DRAW
	bungkus.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bungkus.add_child(anak)
	return bungkus


func _panel_dengan(anak: Control, meluas := false, jenis := "panel") -> PanelContainer:
	var panel := PanelContainer.new()
	# Panel neo: krem/putih/kuning, border hitam tebal, bayangan keras.
	# Arena: bingkai hitam tebal padding tipis seperti kotak mockup.
	var sb: StyleBoxFlat
	match jenis:
		"baris":
			sb = _gaya_neo(PUTIH, 4, 14, 5)
		"kuning":
			sb = _gaya_neo(KUNING, 5, 14, 6)
		"putih":
			sb = _gaya_neo(PUTIH, 5, 14, 6)
		"card":
			sb = _gaya_neo(PUTIH, 5, 16, 7)
			sb.content_margin_left = 24
			sb.content_margin_right = 24
			sb.content_margin_top = 18
			sb.content_margin_bottom = 18
		"arena":
			sb = _gaya_neo(HITAM, 3, 16, 3)
			# Frame arena 1 line: margin 2 + border 3, bukan 9px.
			sb.content_margin_left = 2
			sb.content_margin_right = 2
			sb.content_margin_top = 2
			sb.content_margin_bottom = 2
		_:
			sb = _gaya_neo(KREM, 5, 16, 7)
			sb.content_margin_left = 24
			sb.content_margin_right = 24
			sb.content_margin_top = 18
			sb.content_margin_bottom = 18
	panel.add_theme_stylebox_override("panel", sb)
	if meluas:
		panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	panel.add_child(anak)
	return panel


## --- Ikon aset menu/tab/baris (aset yang sudah ada, resolusi sumber) ---

func _ikon(path: String) -> Texture2D:
	if _ikon_cache.has(path):
		return _ikon_cache[path]
	var asli: Texture2D = load(path) if ResourceLoader.exists(path) else null
	if asli == null:
		_ikon_cache[path] = null
		return null
	# Normalkan: potong padding transparan tiap aset (menu punya padding
	# atas ~160px, ikon-hd mepet tepi), lalu taruh di kanvas persegi
	# 512x512 dengan isi maks 440px di tengah (ada napas di sekeliling,
	# ujung pedang/beliung tidak nembus kotak ikon). Hasilnya semua ikon
	# tampil sama besar dan sejajar di ukuran berapa pun.
	var img := asli.get_image()
	if img == null or img.is_empty():
		_ikon_cache[path] = asli
		return asli
	img.convert(Image.FORMAT_RGBA8)
	var kotak := img.get_used_rect()
	if kotak.size.x <= 0 or kotak.size.y <= 0:
		_ikon_cache[path] = asli
		return asli
	var potong := img.get_region(kotak)
	var skala := 440.0 / float(maxi(potong.get_width(), potong.get_height()))
	var lebar := maxi(1, roundi(potong.get_width() * skala))
	var tinggi := maxi(1, roundi(potong.get_height() * skala))
	potong.resize(lebar, tinggi, Image.INTERPOLATE_LANCZOS)
	var kanvas := Image.create(512, 512, false, Image.FORMAT_RGBA8)
	kanvas.blend_rect(potong, Rect2i(0, 0, lebar, tinggi),
			Vector2i((512 - lebar) / 2, (512 - tinggi) / 2))
	kanvas.generate_mipmaps()
	var rapi := ImageTexture.create_from_image(kanvas)
	_ikon_cache[path] = rapi
	return rapi


## Tekstur ikon dipotong ke isi aslinya (buang padding transparan
## aset menu) biar ikon tab BESAR memenuhi area atas tombol,
## termasuk Teman yang lebar-pendek. Cache bareng _ikon_cache.
func _ikon_potong(path: String) -> Texture2D:
	var kunci := path + "#potong"
	if _ikon_cache.has(kunci):
		return _ikon_cache[kunci]
	var asli: Texture2D = load(path) if ResourceLoader.exists(path) else null
	if asli == null:
		_ikon_cache[kunci] = null
		return null
	var img := asli.get_image()
	if img == null or img.is_empty():
		_ikon_cache[kunci] = asli
		return asli
	img.convert(Image.FORMAT_RGBA8)
	var kotak := img.get_used_rect()
	if kotak.size.x <= 0 or kotak.size.y <= 0:
		_ikon_cache[kunci] = asli
		return asli
	var atlas := AtlasTexture.new()
	atlas.atlas = asli
	atlas.region = Rect2(kotak)
	_ikon_cache[kunci] = atlas
	return atlas


func _pasang_ikon_tombol(t: Button, path: String, lebar := 36) -> void:
	var tex := _ikon(path)
	if tex == null:
		return
	t.icon = tex
	t.expand_icon = true
	t.add_theme_constant_override("icon_max_width", lebar)
	t.add_theme_constant_override("h_separation", 4)
	# Ikon di kiri teks: margin 14 biar ikon tidak nempel/kepotong tepi.
	# Tombol ikon-di-atas-teks (overlay/tab) menurunkan ke 6 sesudah ini.
	_atur_margin_ikon(t, 14)


func _atur_margin_ikon(t: Button, m: int) -> void:
	t.set_meta("margin_ikon_kecil", m)
	for keadaan in ["normal", "hover", "pressed", "focus", "disabled"]:
		var sb := t.get_theme_stylebox(keadaan)
		if sb:
			sb.content_margin_left = m
			sb.content_margin_right = m
			sb.content_margin_top = 5
			sb.content_margin_bottom = 5


func _kotak_ikon(path: String, ukuran := 64, warna_paksa := Color(0, 0, 0, 0), mentah := false) -> Control:
	var panel := PanelContainer.new()
	# StyleBoxFlat: tekstur 9-slice lama margin 56px, lebih besar dari
	# kotaknya (38-68px), jadi sudutnya tumpang tindih dan ikon kepotong.
	# Kotak ikon berwarna nabrak bergiliran pink/biru/hijau/kuning
	# border hitam tebal, seperti kotak ATK/HP/Crit di mockup.
	var palet := [PINK, BIRU, HIJAU_LIME, KUNING]
	var sb := _gaya_neo(warna_paksa if warna_paksa.a > 0.0
			else palet[abs(hash(path)) % palet.size()], 4,
			clampi(ukuran / 6, 8, 14), 4)
	sb.content_margin_left = 4
	sb.content_margin_right = 4
	sb.content_margin_top = 4
	sb.content_margin_bottom = 4
	panel.add_theme_stylebox_override("panel", sb)
	panel.custom_minimum_size = Vector2(ukuran, ukuran)
	panel.clip_contents = true
	panel.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	panel.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gambar := TextureRect.new()
	# mentah = tekstur asli memenuhi kotak (ikon baris/header besar);
	# biasa = kanvas normalisasi _ikon biar ikon kecil seragam.
	gambar.texture = load(path) if mentah and ResourceLoader.exists(path) else _ikon(path)
	gambar.custom_minimum_size = Vector2(ukuran - 16, ukuran - 16) if mentah else Vector2(ukuran - 18, ukuran - 18)
	gambar.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	gambar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	gambar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	gambar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	gambar.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	gambar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(gambar)
	return panel


func _hd(nama: String) -> String:
	return "res://assets/ikon-hd/" + nama + ".png"


func _ikon_kotak_tambang(isi: String) -> String:
	match isi:
		"bijih":
			return "res://assets/ikon/shop/shard-04-batu-tempa.png"
		"kristal":
			return _hd("kristal")
		"permata":
			return _hd("gem")
		"peti":
			return _hd("peti")
		"batu":
			return _hd("sifat")
	return ""


## Ikon HD detail (generate baru 512px) untuk semua fitur/baris/popup,
## dipilih dari isi teks. Yang paling spesifik dicek dulu.
func _ikon_untuk_teks(teks: String) -> String:
	var t := teks.to_lower()
	if IKON_TAB.has(teks):
		return str(IKON_TAB[teks])
	if t in ["pedang", "busur (aktif)", "tongkat"]:
		return "res://assets/player/player-%s-diam.png" % t.split(" ")[0]
	# Upgrade stat (persis baris Upgrade).
	if t.contains("greater atk"):
		return _hd("greater-atk")
	if t.begins_with("atk"):
		return _hd("atk")
	if t.begins_with("hp"):
		return _hd("hp")
	if t.contains("pemulihan") or t.contains("penyembuh"):
		return _hd("pemulihan")
	if t.contains("kecepatan serang"):
		return _hd("kecepatan-serang")
	if t.contains("peluang kritikal"):
		return _hd("peluang-kritikal")
	if t.contains("damage kritikal"):
		return _hd("damage-kritikal")
	if t.contains("triple"):
		return _hd("triple-shot")
	if t.contains("double"):
		return _hd("double-shot")
	if t.contains("damage monster"):
		return _hd("damage-monster")
	# Shop & mata uang.
	if t.contains("tukar") and t.contains("gem"):
		return _hd("gem")
	if t.contains("paket penambang") or t.contains("beliung"):
		return _hd("beliung")
	if t.contains("bom"):
		return _hd("bom")
	if t.contains("bor"):
		return _hd("bor")
	if t.contains("paket teman") or t.contains("peti pet"):
		return _hd("teman")
	if t.contains("paket penjelajah"):
		return _hd("kunci")
	if t.contains("peti skill"):
		return _hd("skill-petir")
	if t.contains("peti equip") or t.contains("equip rare"):
		return _hd("armor")
	if t.contains("peti bahan") or t.contains("bahan fuse"):
		return _hd("kristal")
	if t.contains("slot loadout"):
		return _hd("kompas")
	if t.contains("kunci"):
		return _hd("kunci")
	if t.contains("tiket") or t.contains("roda"):
		return _hd("tiket")
	if t.contains("air mata") or t.contains("pecahan") or t.contains("shard"):
		return _hd("gem")
	if t.contains("batu tempa"):
		return _hd("kristal")
	if t.contains("peti"):
		return _hd("peti")
	if t.contains("penawaran") or t.contains("paket"):
		return _hd("shop")
	if t.contains("gold"):
		return _hd("gold")
	# Equip & item tas (jenis dari nama barang).
	if t.begins_with("tas:"):
		return _hd("peti")
	if t.contains("fuse") or t.contains("gabung"):
		return _hd("gem")
	if t.contains("kalung") or t.contains("liontin"):
		return _hd("kalung")
	if t.contains("anting"):
		return _hd("anting")
	if t.contains("mainan") or t.contains("boneka") or t.contains("gasing") \
			or t.contains("layangan"):
		return _hd("mainan")
	if t.contains("cincin") or t.contains("aksesori"):
		return _hd("cincin")
	if t.contains("armor") or t.contains("baju") or t.contains("jubah") \
			or t.contains("zirah"):
		return _hd("armor")
	if t.contains("busur") or t.contains("hujan panah"):
		return _hd("double-shot")
	if t.contains("tongkat"):
		return _hd("skill-petir")
	if t.contains("pedang") or t.contains("parang") or t.contains("tebasan") \
			or t.contains("putaran"):
		return _hd("senjata")
	# Skill.
	if t.contains("api"):
		return _hd("skill-api")
	if t.contains("air") or t.contains("danau"):
		return _hd("skill-air")
	if t.contains("petir"):
		return _hd("skill-petir")
	if t.contains("sembuh") or t.contains("cahaya") or t.contains("berkah"):
		return _hd("skill-sembuh")
	# Teman (aset companion 512px yang sudah HD).
	if t.contains("slime daun"):
		return _hd("teman")
	if t.contains("kucing"):
		return "res://assets/companion/companion-kucing-awan.png"
	if t.contains("rubah"):
		return "res://assets/companion/companion-rubah-salju.png"
	if t.contains("kura"):
		return "res://assets/companion/companion-katak-danau.png"
	# Dungeon.
	if t.contains("kereta"):
		return _hd("gold")
	if t.contains("benteng") or t.contains("goblin") or t.contains("lencana"):
		return _hd("dungeon")
	if t.contains("kurcaci") or t.contains("golem"):
		return _hd("kristal")
	if t.contains("legiun"):
		return _hd("mahkota")
	if t.contains("roh kunang"):
		return _hd("skill-sembuh")
	if t.contains("arena") or t.contains("dungeon") or t.contains("sapu") \
			or t.begins_with("run:"):
		return _hd("dungeon")
	# Tambang & riset.
	if t.contains("tambang") or t.contains("kedalaman") or t.contains("gali") \
			or t.contains("bijih") or t.contains("alat:"):
		return _hd("beliung")
	if t.contains("riset"):
		return _hd("sifat")
	# Quest, event, tower, pencapaian.
	if t.contains("menara") or t.contains("tower") or t.contains("lantai"):
		return _hd("tower")
	if t.contains("event"):
		return _hd("event")
	if t.contains("login"):
		return _hd("tiket")
	if t.contains("poin harian") or t.contains("quest"):
		return _hd("quest")
	if t.contains("boss"):
		return _hd("damage-monster")
	if t.contains("kalahkan monster"):
		return _hd("teman")
	if t.contains("gacha"):
		return _hd("gacha")
	if t.contains("lolos stage") or t.contains("kekuatan") or t.contains("job lv") \
			or t.contains("promosi") or t.contains("🏆"):
		return _hd("mahkota")
	# Menu popup lain.
	if t.contains("save") or t.contains("kode") or t.contains("salin") \
			or t.contains("tempel"):
		return _hd("quest")
	if t.contains("sifat") or t.contains("trait") or t.contains("preset") \
			or t.contains("acak ulang"):
		return _hd("sifat")
	if t.contains("info karakter"):
		return "res://assets/player/player-%s-diam.png" \
				% str(state.get("class", "pedang")).to_lower()
	if t.contains("menu"):
		return _hd("kompas")
	if t.contains("shop"):
		return _hd("shop")
	if t.contains("skill"):
		return _hd("skill-api")
	if t.contains("job"):
		return _hd("mahkota")
	if t.contains("teman"):
		return _hd("teman")
	if t.contains("upgrade"):
		return _hd("atk")
	if t.contains("equip"):
		return _hd("armor")
	return _hd("gem")


func _angka(n: int) -> String:
	if absi(n) >= 1000000:
		return Ekonomi.fmt(float(n))
	var teks := str(absi(n))
	var hasil := ""
	while teks.length() > 3:
		hasil = "," + teks.right(3) + hasil
		teks = teks.left(teks.length() - 3)
	return ("-" if n < 0 else "") + teks + hasil


## Power sistem K saja (permintaan Sai): 1240 -> "1.2K", bukan "1,240".
## Di bawah 1000 tampil angka polos; di atasnya satu desimal titik,
## lanjut M/B/T sesudah 999.9K biar tidak jadi "1000.0K".
func _power_angka(n: float) -> String:
	var satuan := ["", "K", "M", "B", "T"]
	var i := 0
	var v := absf(n)
	while v >= 999.95 and i < satuan.size() - 1:
		v /= 1000.0
		i += 1
	if i == 0:
		return str(int(roundf(n)))
	return ("-" if n < 0 else "") + ("%.1f" % v) + satuan[i]
