#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

if [ ! -d "dist" ]; then
  echo "Building production frontend..."
  npm run build
fi

PORT="${PORT:-3000}"
echo "Starting CivicPulse Nagawara (Ward 23) Dashboard at http://localhost:${PORT}"
echo "Press Ctrl+C to stop the server."

# Attempt to open browser cleanly if desktop environment is available
if command -v xdg-open >/dev/null 2>&1; then
  (sleep 1.2 && xdg-open "http://localhost:${PORT}" >/dev/null 2>&1 || true) &
fi

PORT="$PORT" node server/index.js
