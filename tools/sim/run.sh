#!/bin/bash
# Runs a batch of all-bot games headless and prints a summary.
# usage: tools/sim/run.sh [games=200] [apocalypseTurn=0] [name=result]
# Needs Python and Microsoft Edge or Google Chrome. Results go to tools/sim/results/<name>.json.
DIR="$(cd "$(dirname "$0")" && pwd)"
GAMES=${1:-200}; APOC=${2:-0}; NAME=${3:-result}
mkdir -p "$DIR/results"
OUT="$DIR/results/$NAME.json"; rm -f "$OUT"
PORT=$((8800 + RANDOM % 100))
PROFILE="$DIR/results/browser-$PORT"

BROWSER=""
for b in "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" "/c/Program Files/Microsoft/Edge/Application/msedge.exe" \
         "/c/Program Files/Google/Chrome/Application/chrome.exe" "$LOCALAPPDATA/Google/Chrome/Application/chrome.exe" \
         "$(command -v google-chrome)" "$(command -v chromium)" "$(command -v microsoft-edge)"; do
  [ -n "$b" ] && [ -x "$b" ] && BROWSER="$b" && break
done
[ -z "$BROWSER" ] && { echo "No Edge or Chrome found."; exit 1; }

python "$DIR/server.py" "$OUT" $PORT &
SERVER=$!
sleep 1
"$BROWSER" --headless=new --disable-gpu --no-first-run --mute-audio \
  --disable-background-timer-throttling --disable-renderer-backgrounding --user-data-dir="$PROFILE" \
  "http://127.0.0.1:$PORT/sim.html?games=$GAMES&apoc=$APOC" >/dev/null 2>&1 &
wait $SERVER

# Close the headless browser (all its processes use this profile folder).
if command -v powershell >/dev/null; then
  powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*browser-$PORT*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }"
else
  pkill -f "browser-$PORT"
fi
sleep 2; rm -rf "$PROFILE" 2>/dev/null
python "$DIR/summary.py" "$OUT"
