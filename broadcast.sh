#!/usr/bin/env bash
# Headless 24/7 X Live Broadcast Pipeline on Sovereign VPS (Xvfb + Chromium + Self-Healing Watchdog + Live Music & 1nc0gn30/GhostByte Voices + FFmpeg)
set -euo pipefail

# Raise soft open-file limit so Chromium renderer processes never hit EMFILE (1024 default)
ulimit -n 65536 2>/dev/null || true

MODE="${1:-stream}"
DISPLAY_NUM="${STREAM_DISPLAY:-:99}"
HUD_URL="${STREAM_HUD_URL:-http://127.0.0.1:8799/}"
HUD_BASE="${HUD_URL%/}"
RTMP_ENV="${HOME}/.config/zoth-stream/rtmp.env"
AUDIO_PY="${HOME}/stream/venv/bin/python3"
AUDIO_ENGINE="${HOME}/stream/audio-engine.py"
CHROME_PID_FILE="/tmp/zoth-chrome.pid"
WATCHDOG_LOG="/tmp/chrome-watchdog.log"

WATCHDOG_PID=""
XVFB_PID=""
AUDIO_PID=""

kill_chromium_tree() {
  local cpid=""
  [ -f "$CHROME_PID_FILE" ] && cpid="$(cat "$CHROME_PID_FILE" 2>/dev/null || true)"
  if [ -n "$cpid" ] && kill -0 "$cpid" 2>/dev/null; then
    pkill -TERM -P "$cpid" 2>/dev/null || true
    kill -TERM "$cpid" 2>/dev/null || true
    sleep 1
    pkill -KILL -P "$cpid" 2>/dev/null || true
    kill -KILL "$cpid" 2>/dev/null || true
  fi
  pkill -TERM -f "chromium.*127\.0\.0\.1:8799" 2>/dev/null || true
  rm -f "$CHROME_PID_FILE"
}

launch_chromium() {
  # Wait briefly for HUD server on cold boot
  for _ in $(seq 1 10); do
    if curl -fsS --max-time 2 "${HUD_BASE}/health" >/dev/null 2>&1; then
      break
    fi
    sleep 0.5
  done

  DISPLAY="$DISPLAY_NUM" chromium \
    --no-sandbox \
    --disable-dev-shm-usage \
    --disable-background-timer-throttling \
    --disable-renderer-backgrounding \
    --disable-gpu \
    --disable-gpu-rasterization \
    --disable-accelerated-2d-canvas \
    --disable-extensions \
    --disable-background-networking \
    --disable-sync \
    --disable-infobars \
    --no-first-run \
    --kiosk \
    --window-size=1280,720 \
    --window-position=0,0 \
    --autoplay-policy=no-user-gesture-required \
    "$HUD_URL" >/tmp/chrome-stream.log 2>&1 &
  local pid=$!
  echo "$pid" > "$CHROME_PID_FILE"
}

chromium_watchdog() {
  # Never exit watchdog on transient probe errors
  set +e +u +o pipefail
  local zero_streak=0
  local last_refresh=0
  sleep 20
  while true; do
    local now
    now="$(date +%s)"
    local cpid=""
    [ -f "$CHROME_PID_FILE" ] && cpid="$(cat "$CHROME_PID_FILE" 2>/dev/null)"

    # 1. Check Chromium main process liveness
    if [ -z "$cpid" ] || ! kill -0 "$cpid" 2>/dev/null; then
      echo "[$(date -u +%FT%TZ)] [watchdog] Chromium process died — relaunching cleanly on $DISPLAY_NUM (RTMP stays live)" | tee -a "$WATCHDOG_LOG" >&2
      launch_chromium
      zero_streak=0
      sleep 15
      continue
    fi

    # 2. Check HUD SSE connectivity (detects "Aw, Snap!" / renderer crash / white screen)
    local health
    health="$(curl -fsS --max-time 3 "${HUD_BASE}/health" 2>/dev/null)"
    if [ -n "$health" ] && echo "$health" | grep -q '"ok":true'; then
      local sse
      sse="$(echo "$health" | sed -n 's/.*"sseClients":\([0-9]*\).*/\1/p')"
      if [ -n "$sse" ] && [ "$sse" -eq 0 ] 2>/dev/null; then
        zero_streak=$((zero_streak + 1))
        if [ "$zero_streak" -eq 2 ]; then
          echo "[$(date -u +%FT%TZ)] [watchdog] sseClients=0 for 30s (Aw Snap / hung renderer) — sending Ctrl+R on $DISPLAY_NUM" | tee -a "$WATCHDOG_LOG" >&2
          DISPLAY="$DISPLAY_NUM" xdotool key --clearmodifiers Return 2>/dev/null || true
          sleep 0.5
          DISPLAY="$DISPLAY_NUM" xdotool key --clearmodifiers ctrl+r 2>/dev/null || true
        elif [ "$zero_streak" -ge 3 ]; then
          echo "[$(date -u +%FT%TZ)] [watchdog] sseClients still 0 after reload — restarting Chromium cleanly on $DISPLAY_NUM (RTMP stays live)" | tee -a "$WATCHDOG_LOG" >&2
          kill_chromium_tree
          sleep 1
          launch_chromium
          zero_streak=0
        fi
      else
        zero_streak=0
      fi
    fi

    # 3. Preventive FD / RSS hygiene ceiling for multi-week 24/7 uptime
    if [ $((now - last_refresh)) -ge 600 ]; then
      for rpid in $(pgrep -f "chromium.*--type=renderer" 2>/dev/null); do
        local fds rss
        fds="$(ls "/proc/$rpid/fd" 2>/dev/null | wc -l)"
        rss="$(ps -p "$rpid" -o rss= 2>/dev/null | tr -d ' ')"
        if { [ -n "$fds" ] && [ "$fds" -gt 2500 ] 2>/dev/null; } || { [ -n "$rss" ] && [ "$rss" -gt 1600000 ] 2>/dev/null; }; then
          echo "[$(date -u +%FT%TZ)] [watchdog] Preventive HUD reload: renderer pid=$rpid fds=$fds rss_kb=$rss" | tee -a "$WATCHDOG_LOG" >&2
          curl -fsS --max-time 3 -X POST "${HUD_BASE}/api/control/reload" >/dev/null 2>&1 || \
            DISPLAY="$DISPLAY_NUM" xdotool key --clearmodifiers ctrl+r 2>/dev/null || true
          last_refresh="$now"
          break
        fi
      done
    fi

    sleep 15
  done
}

cleanup() {
  [ -n "${WATCHDOG_PID:-}" ] && kill "$WATCHDOG_PID" 2>/dev/null || true
  [ -n "${AUDIO_PID:-}" ] && kill "$AUDIO_PID" 2>/dev/null || true
  kill_chromium_tree
  [ -n "${XVFB_PID:-}" ] && kill "$XVFB_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# Start virtual 1280x720x24 display (no mouse cursor)
Xvfb "$DISPLAY_NUM" -screen 0 1280x720x24 -nocursor -ac +extension RANDR >/tmp/xvfb-stream.log 2>&1 &
XVFB_PID=$!
sleep 1.5

# Launch headless Chromium kiosk rendering our live VPS Broadcast HUD
launch_chromium
sleep 4

if [ "$MODE" = "snapshot" ]; then
  OUT="${2:-/tmp/vps-stream-preview.png}"
  ffmpeg -y -f x11grab -draw_mouse 0 -video_size 1280x720 -i "${DISPLAY_NUM}.0" -frames:v 1 "$OUT" >/dev/null 2>&1
  echo "SNAPSHOT_OK=$OUT"
  exit 0
fi

# Start self-healing Chromium renderer watchdog (recovers Aw Snap without dropping RTMP)
chromium_watchdog &
WATCHDOG_PID=$!

# Stream live to X / Periscope RTMP (never echoes RTMP_KEY)
if [ ! -f "$RTMP_ENV" ]; then
  echo "Missing $RTMP_ENV" >&2
  exit 1
fi
set -a
source "$RTMP_ENV"
set +a
if [ -z "${RTMP_SERVER:-}" ] || [ -z "${RTMP_KEY:-}" ]; then
  echo "RTMP_SERVER or RTMP_KEY missing in $RTMP_ENV" >&2
  exit 1
fi

echo "[zoth-vps-broadcaster] Streaming 1280x720@30fps CFR H.264 High (4000k, veryfast, bf=1) + AAC 192k + v13 Studio Pro -> ${RTMP_SERVER} (key hidden)"
nice -n 5 "$AUDIO_PY" "$AUDIO_ENGINE" 2>>/tmp/audio-engine.log | ffmpeg -hide_banner -loglevel warning \
  -thread_queue_size 1024 -probesize 10M -analyzeduration 0 -f x11grab -draw_mouse 0 -video_size 1280x720 -framerate 30 -i "${DISPLAY_NUM}.0" \
  -thread_queue_size 2048 -f s16le -ar 44100 -ac 2 -i pipe:0 \
  -map 0:v:0 -map 1:a:0 \
  -fps_mode cfr -r 30 \
  -c:v libx264 -threads 4 -profile:v high -level 4.1 -preset veryfast \
  -bf 1 -rc-lookahead 10 -aq-mode 1 -sc_threshold 0 -pix_fmt yuv420p \
  -b:v 4000k -maxrate 4400k -bufsize 8000k -g 60 -keyint_min 60 \
  -c:a aac -b:a 192k -ar 44100 -ac 2 \
  -f flv "${RTMP_SERVER%/}/${RTMP_KEY}"
