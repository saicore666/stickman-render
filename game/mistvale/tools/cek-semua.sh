#!/usr/bin/env bash
# Cek wajib sebelum ekspor APK (tes-bug-godot.md #2):
# - sintaks semua .gd (grep SCRIPT ERROR, exit code Godot tidak cukup)
# - semua uji dengan timeout agar gagal compile tidak menggantung
# Pakai: bash tools/cek-semua.sh [path-godot]
set -u
cd "$(dirname "$0")/.." || exit 1
GODOT="${1:-$HOME/workspace/tools/godot/Godot_v4.7.2-stable_linux.x86_64}"
gagal=0

echo "== Cek sintaks semua .gd =="
while IFS= read -r f; do
	out=$(timeout 30 "$GODOT" --headless --path . --check-only --script "$f" 2>&1)
	if echo "$out" | grep -q "SCRIPT ERROR"; then
		echo "GAGAL sintaks: $f"
		echo "$out" | grep -A2 "SCRIPT ERROR" | head -6
		gagal=1
	fi
done < <(find . -name '*.gd' -not -path './.godot/*' | sort)
[ "$gagal" -eq 0 ] && echo "Sintaks semua lulus."

echo "== Uji =="
for t in tests/test_*.gd sistem/tes_sistem.gd; do
	# Cek semua tombol menekan 458 tombol: terukur 77 detik di VM,
	# jadi batas 45 detik selalu timeout palsu. Beri ruang khusus.
	batas=45
	[ "$t" = "tests/test_fungsi_semua_tombol.gd" ] && batas=240
	out=$(timeout "$batas" "$GODOT" --headless --path . --script "$t" 2>&1)
	kode=$?
	if [ "$kode" -ne 0 ] || echo "$out" | grep -qE "SCRIPT ERROR|^GAGAL"; then
		echo "GAGAL uji: $t (exit $kode)"
		echo "$out" | tail -15
		gagal=1
	else
		echo "LULUS $t"
	fi
done

echo "== Scene utama 300 frame =="
out=$(timeout 45 "$GODOT" --headless --path . --quit-after 300 2>&1)
if echo "$out" | grep -q "SCRIPT ERROR"; then
	echo "GAGAL scene utama"
	echo "$out" | grep -A2 "SCRIPT ERROR" | head -12
	gagal=1
else
	echo "LULUS scene utama"
fi

exit "$gagal"
