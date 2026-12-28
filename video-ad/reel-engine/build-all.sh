#!/usr/bin/env bash
# Render every reels/<date>/spec.json at 30 fps, at most 2 renders at a time,
# and copy each mp4 to content-plan/assets/reels/<date>.mp4.
#   ./build-all.sh              all dates with a spec
#   ./build-all.sh 2026-12-11   one date
#   extra flags pass through: --force (overwrite hand-made reels), --no-copy, --fps 60
set -euo pipefail
cd "$(dirname "$0")"
TARGET=all
if [[ $# -gt 0 && "$1" != --* ]]; then TARGET="$1"; shift; fi
node build-reel.js check "$TARGET"
node build-reel.js build "$TARGET" --fps 30 --jobs 2 "$@"
