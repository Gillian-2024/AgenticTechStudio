#!/bin/sh
# Lay a background track under the voice + sfx track, ducked while anyone speaks.
#
# Usage: mix_bgm.sh <voiceover_sfx.m4a> <bgm.mp3> <duration_s> <out.m4a> [bgm_db=-20]
#
# The BGM loops to cover the episode, sits bgm_db below full scale, is pushed down a
# further ~10 dB by a sidechain compressor keyed on the voice, and fades in 0.5 s /
# out 1.5 s. Output goes on to scripts/export_mp4.sh, which sets the final loudness.
set -e
VO=$1 BG=$2 DUR=$3 OUT=$4 DB=${5:--20}
FO=$(awk -v d="$DUR" 'BEGIN{printf "%.2f", d - 1.5}')
ffmpeg -y -loglevel error -i "$VO" -stream_loop -1 -i "$BG" -filter_complex "\
[0:a]aresample=48000,asplit=2[vo][key];\
[1:a]aresample=48000,atrim=0:$DUR,volume=${DB}dB,afade=t=in:d=0.5,afade=t=out:st=$FO:d=1.5[bg];\
[bg][key]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=350[duck];\
[vo][duck]amix=inputs=2:duration=first:normalize=0[m]" \
  -map "[m]" -t "$DUR" -c:a aac -b:a 192k "$OUT"
echo "$OUT"
