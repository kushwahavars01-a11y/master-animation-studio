#!/usr/bin/env bash
set -euo pipefail

# 2-pass linear FFmpeg loudnorm helper at 48 kHz (-ar 48000) — v2.2.
# Usage:
#   bash scripts/loudnorm_2pass.sh <input_media> <output_media> [I=-16] [TP=-1.5] [LRA=11]
#
# - Verifies an audio stream exists before running loudnorm.
# - Safely parses loudnorm JSON from ffmpeg stderr (immune to metadata braces).
# - Guards against pure-silence inputs (input_i == "-inf"), falling back cleanly to 48kHz resample.
# - Auto-detects video streams (skips -c:v copy on audio-only inputs).
# - Selects clean output audio codec by extension (.wav -> pcm_s16le, .mp4/.mov/.m4a/.mkv -> aac 192k).
# - Verifies final sample rate is 48000 Hz via ffprobe.

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <input> <output> [I=-16] [TP=-1.5] [LRA=11]" >&2
  exit 2
fi

INPUT="$1"
OUTPUT="$2"
TARGET_I="${3:--16}"
TARGET_TP="${4:--1.5}"
TARGET_LRA="${5:-11}"

if [[ ! -f "$INPUT" ]]; then
  echo "Error: input file not found: $INPUT" >&2
  exit 2
fi

command -v ffmpeg >/dev/null 2>&1 || { echo "Error: ffmpeg not found" >&2; exit 2; }
command -v ffprobe >/dev/null 2>&1 || { echo "Error: ffprobe not found" >&2; exit 2; }
command -v python3 >/dev/null 2>&1 || { echo "Error: python3 not found" >&2; exit 2; }

HAS_AUDIO="$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$INPUT" || true)"
if [[ -z "$HAS_AUDIO" ]]; then
  echo "Error: no audio stream found in $INPUT" >&2
  exit 1
fi

HAS_VIDEO="$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_type -of csv=p=0 "$INPUT" || true)"
VIDEO_ARGS=()
if [[ -n "$HAS_VIDEO" ]]; then
  VIDEO_ARGS=(-c:v copy)
fi

EXT="${OUTPUT##*.}"
EXT_LOWER="$(echo "$EXT" | tr '[:upper:]' '[:lower:]')"
CODEC_ARGS=()
case "$EXT_LOWER" in
  wav) CODEC_ARGS=(-c:a pcm_s16le) ;;
  mp4|mov|m4a|mkv) CODEC_ARGS=(-c:a aac -b:a 192k) ;;
esac

echo "[Pass 1/2] Measuring loudness of $INPUT ..."
RAW_LOG="$(ffmpeg -hide_banner -nostats -i "$INPUT" \
  -af "loudnorm=I=${TARGET_I}:TP=${TARGET_TP}:LRA=${TARGET_LRA}:print_format=json" \
  -f null - 2>&1)"

PARSED="$(python3 -c '
import json, re, sys
text = sys.stdin.read()
candidates = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", text, re.S)
if not candidates:
    sys.stderr.write("Error: could not find loudnorm JSON block in ffmpeg output\n")
    sys.exit(1)
d = json.loads(candidates[-1])
print(d["input_i"], d["input_tp"], d["input_lra"], d["input_thresh"], d["target_offset"])
' <<<"$RAW_LOG")"

read -r MEASURED_I MEASURED_TP MEASURED_LRA MEASURED_THRESH OFFSET <<<"$PARSED"
echo "Measured: I=${MEASURED_I} TP=${MEASURED_TP} LRA=${MEASURED_LRA} thresh=${MEASURED_THRESH} offset=${OFFSET}"

if [[ "$MEASURED_I" == "-inf" || "$MEASURED_THRESH" == "-inf" || "$MEASURED_TP" == "-inf" ]]; then
  echo "[Pass 2/2] Input is pure silence (-inf); skipping linear loudnorm and resampling to 48000 Hz ..."
  ffmpeg -hide_banner -y -i "$INPUT" \
    "${VIDEO_ARGS[@]}" \
    "${CODEC_ARGS[@]}" \
    -ar 48000 \
    "$OUTPUT"
else
  echo "[Pass 2/2] Applying linear loudnorm at 48000 Hz -> $OUTPUT ..."
  FILTER="loudnorm=I=${TARGET_I}:TP=${TARGET_TP}:LRA=${TARGET_LRA}:measured_I=${MEASURED_I}:measured_TP=${MEASURED_TP}:measured_LRA=${MEASURED_LRA}:measured_thresh=${MEASURED_THRESH}:offset=${OFFSET}:linear=true:print_format=summary"
  ffmpeg -hide_banner -y -i "$INPUT" \
    "${VIDEO_ARGS[@]}" \
    -af "$FILTER" \
    "${CODEC_ARGS[@]}" \
    -ar 48000 \
    "$OUTPUT"
fi

ACTUAL_SR="$(ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate -of default=nw=1:nk=1 "$OUTPUT")"
if [[ "$ACTUAL_SR" != "48000" ]]; then
  echo "Error: expected 48000 Hz output, got ${ACTUAL_SR} Hz" >&2
  exit 1
fi

echo "Done: $OUTPUT (verified ${ACTUAL_SR} Hz, target I=${TARGET_I} LUFS, TP=${TARGET_TP} dBTP)"
