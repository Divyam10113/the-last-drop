#!/bin/bash
# Double-click this file to play The Last Drop.
# It serves the game from this folder (only to this computer) and opens it in your browser.
# Close this Terminal window to stop the game server.
#
# The game always runs at http://localhost:8765. Your save belongs to that exact
# address, so the launcher never switches to another port.

cd "$(dirname "$0")" || exit 1
PORT=8765
URL="http://localhost:$PORT"

if lsof -nP -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  if curl -fs "$URL/sw.js" 2>/dev/null | grep -q "last-drop"; then
    echo "The Last Drop is already running at $URL"
    open "$URL"
    exit 0
  fi
  echo "Something else is using port $PORT, so the game can't start there."
  echo "Close that program (or restart your Mac) and double-click this file again."
  read -r -p "Press Return to close this window."
  exit 1
fi

echo "The Last Drop is running at $URL"
echo "Close this window to stop it."
( sleep 1; open "$URL" ) &
exec python3 -m http.server "$PORT" --bind 127.0.0.1
