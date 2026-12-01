#!/bin/sh
# Mux rendered frames + voice track + cover into the final MP4 at about -16 LUFS.
#
# Usage: export_mp4.sh <frames_dir> <audio.m4a> <cover.png> <duration_s> <out.mp4>
#
# Loudness: one fixed gain for the whole track, then a peak limiter. Not ffmpeg
# loudnorm: in its one-pass mode it changes gain over time and pushed the last
# sentence of sample 01 to near 0 dBFS (muddy ending, 2026-12-01). The gain is
# measured first with ebur128, so the result lands at -16 LUFS +- 0.5.
# Limit is set on sample peaks at -2.5 dBFS so the true peak (inter-sample) stays under -1 dBTP.
set -e
FR=$1 AU=$2 CV=$3 DUR=$4 OUT=$5
I=$(ffmpeg -hide_banner -i "$AU" -af ebur128 -f null - 2>&1 | awk '/^ *I:/{v=$2} END{print v}')
G=$(awk -v i="$I" 'BEGIN{printf "%.2f", -16 - i}')
echo "input $I LUFS, gain ${G} dB"
ffmpeg -y -loglevel error -framerate 30 -i "$FR/f%05d.png" -i "$AU" -i "$CV" \
  -map 0:v -map 1:a -map 2:v -c:v:0 libx264 -pix_fmt yuv420p -crf 18 \
  -c:v:1 png -disposition:v:1 attached_pic \
  -af "aresample=48000,volume=${G}dB,alimiter=limit=0.75:attack=5:release=80:level=false" \
  -c:a aac -b:a 192k -t "$DUR" "$OUT"
ffmpeg -hide_banner -i "$OUT" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):' | tail -2
