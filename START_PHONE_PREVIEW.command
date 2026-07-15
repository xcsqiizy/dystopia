#!/bin/bash
cd "$(dirname "$0")"
PORT=8080

IP=$(ipconfig getifaddr en0 2>/dev/null || true)
if [ -z "$IP" ]; then IP=$(ipconfig getifaddr en1 2>/dev/null || true); fi
if [ -z "$IP" ]; then IP=$(ifconfig | awk '/inet / && $2 != "127.0.0.1" {print $2; exit}'); fi

echo "MY DYSTOPIA PREVIEW SERVER"
echo "--------------------------------"
echo "Laptop: http://localhost:$PORT"
if [ -n "$IP" ]; then
  echo "Phone:  http://$IP:$PORT"
  echo ""
  echo "Keep this Terminal window open and make sure your phone is on the same Wi-Fi network."
else
  echo "Could not detect your Wi-Fi IP. Open System Settings > Wi-Fi > Details to find it."
fi
echo "--------------------------------"

open "http://localhost:$PORT" 2>/dev/null || true
python3 -m http.server "$PORT" --bind 0.0.0.0
