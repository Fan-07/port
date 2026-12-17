#!/usr/bin/env bash
# Turn the green-screen parry clip into a transparent WebM the site plays over the page.
# usage: scripts/key-parry.sh path/to/parry.mp4
set -euo pipefail
in="$1"
out="public/parry/parry.webm"
mkdir -p public/parry
# chromakey removes the green, despill cleans green fringe, scale keeps the file small
ffmpeg -y -i "$in" -an \
  -vf "chromakey=0x00ff00:0.18:0.08,despill=type=green,scale=1280:-2,format=yuva420p" \
  -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 32 -row-mt 1 -auto-alt-ref 0 "$out"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$out"
ls -la "$out"
