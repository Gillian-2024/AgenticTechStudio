#!/bin/sh
# Swap the season BGM into every finished episode, in parallel (no re-render).
#
# Usage: season-music.sh <slug> [episode ...]      e.g. season-music.sh s01-network e01 e02 sp
# Reads /private/tmp/ats-render/out/<season>-<ep>.mp4, writes .../out/bgm/<season>-<ep>.mp4.
# A <episode_dir>/music.json written by the sound-designer agent overrides the default plan.
set -e
SLUG=$1; shift
S=${SLUG%%-*}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
PY=$HOME/.cache/ats-tools/venv/bin/python
OUT=/private/tmp/ats-render/out
mkdir -p "$OUT/bgm"
for e in "$@"; do
  ep="$ROOT/episodes/$SLUG/$e"
  mj=""; [ -f "$ep/music.json" ] && mj="$ep/music.json"
  "$PY" "$ROOT/scripts/build_bgm.py" "$ep" "$OUT/$S-$e.mp4" "$OUT/bgm/$S-$e.mp4" $mj &
done
wait
for e in "$@"; do
  printf '%s ' "$S-$e"; ffmpeg -hide_banner -i "$OUT/bgm/$S-$e.mp4" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):' | tail -2 | awk '{printf $2" "}'; echo
done
