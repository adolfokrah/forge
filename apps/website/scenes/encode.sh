#!/bin/sh
# Records a scene and encodes it: ./encode.sh <scene.html> <out-base> <width> <height> [poster-at-%]
# e.g. ./encode.sh hero.html ../public/hero/hero 1440 900
set -e
cd "$(dirname "$0")"
F=$(mktemp -d)
R=$(../../desktop/node_modules/.bin/electron record.mjs "$1" "$F" "$3" "$4" 2>&1 | grep frames)
FPS=$(echo "$R" | awk '{printf "%.2f", $2 / $4}')
ffmpeg -y -loglevel error -framerate "$FPS" -i "$F/f%05d.jpg" -vf "fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 26 -movflags +faststart -an "$2.mp4"
ffmpeg -y -loglevel error -framerate "$FPS" -i "$F/f%05d.jpg" -vf fps=30 -c:v libvpx-vp9 -b:v 0 -crf 40 -row-mt 1 -an "$2.webm"
# Poster: the last frame, or the frame at a given percentage of the way through.
if [ -n "$5" ]; then N=$(ls "$F" | wc -l); cp "$F/$(ls "$F" | sed -n "$((N * $5 / 100))p")" "$2-poster.jpg"; else cp "$F/$(ls "$F" | tail -1)" "$2-poster.jpg"; fi
rm -rf "$F"
echo "$2: $R"
