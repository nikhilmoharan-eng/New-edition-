#!/usr/bin/env bash
# Contact sheets for review.   sheet.sh <video.mp4> <out-dir> [fps=4] [start] [length]
#   whole reel:           sheet.sh out/x.mp4 /tmp/qa
#   one moment, close up: sheet.sh out/x.mp4 /tmp/qa2 10 25.0 2
set -euo pipefail
in=$1 out=$2 fps=${3:-4}
mkdir -p "$out"
ffmpeg -v error -y ${4:+-ss "$4"} ${5:+-t "$5"} -i "$in" -vf "fps=$fps,scale=270:-1,tile=8x3:padding=4" -q:v 3 "$out/sheet_%02d.jpg"
ls "$out"
