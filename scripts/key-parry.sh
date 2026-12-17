#!/usr/bin/env bash
# Turn the green-screen parry clip into a transparent WebM the site plays over the page.
# The clip's first 0.25s is the game's white flash (green washed out, can't be keyed),
# so it is cut; the site draws that flash itself. What's left: the arm out and held
# (0.25-0.62s, the built-in hitstop), then the follow-through and retract.
# usage: scripts/key-parry.sh media-src/parry.mp4
set -euo pipefail
in="$1"
mkdir -p public/parry
ffmpeg -v error -y -ss 0.25 -t 0.72 -i "$in" -an \
  -vf "chromakey=0x00d500:0.16:0.06,despill=type=green:mix=0.6:expand=0.2,scale=1280:-2,format=yuva420p" \
  -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 -row-mt 1 -auto-alt-ref 0 -metadata:s:v:0 alpha_mode=1 public/parry/parry.webm
# a still of the held frame, used as a fallback where transparent video doesn't play (safari)
ffmpeg -v error -y -ss 0.40 -i "$in" -frames:v 1 \
  -vf "chromakey=0x00d500:0.16:0.06,despill=type=green:mix=0.6:expand=0.2,format=rgba" public/parry/parry-hold.png
ls -la public/parry
