#!/bin/zsh
# Mix a recorded voice-over into a reel, lower the music under it, export a Meta-ready MP4.
#
#   ./add-voice.sh <reel.mp4> <voice.m4a|wav|mp3> <out.mp4> [delay_seconds] [music_level]
#
#   delay_seconds  when the voice starts in the video (default 0). Use it if your recording begins with silence
#                  removed, or negative is not supported: trim leading silence instead.
#   music_level    music volume under the voice, 0–1 (default 0.22)
#
# Example:
#   ./add-voice.sh r3-thira-ml/out/zelexto-r3-thira-ml.mp4 ~/Desktop/my-voice-ml.m4a final/R3-thira-ML-voice.mp4
set -e
[[ $# -lt 3 ]] && { sed -n 2,12p "$0"; exit 1; }
VID=$1; VOICE=$2; OUT=$3; DELAY=${4:-0}; MUSIC=${5:-0.22}
MS=$(printf "%.0f" $(echo "$DELAY*1000" | bc -l))
mkdir -p "$(dirname "$OUT")"
ffmpeg -v error -y -i "$VID" -i "$VOICE" -filter_complex \
 "[1:a]aresample=48000,highpass=f=80,afftdn=nf=-25,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-15:TP=-1.5:LRA=9,adelay=${MS}:all=1[v]; \
  [0:a]aresample=48000,volume=${MUSIC}[m]; \
  [m][v]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" \
 -map 0:v -map "[a]" -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium -movflags +faststart -c:a aac -b:a 192k "$OUT"
echo "wrote $OUT"
