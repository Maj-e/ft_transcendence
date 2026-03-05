#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOCK_PORT="${MOCK_API_PORT:-3100}"
FRONT_PORT="${FRONTEND_PORT:-5173}"

cleanup() {
  if [[ -n "${MOCK_PID:-}" ]] && kill -0 "$MOCK_PID" 2>/dev/null; then
    kill "$MOCK_PID" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

cd "$ROOT_DIR"

echo "[integration] starting mock backend on :$MOCK_PORT"
MOCK_API_PORT="$MOCK_PORT" node scripts/mock-backend.mjs &
MOCK_PID=$!

sleep 1
if ! kill -0 "$MOCK_PID" 2>/dev/null; then
  echo "[integration] mock backend failed to start"
  exit 1
fi

echo "[integration] starting frontend on :$FRONT_PORT (proxy /api -> http://localhost:$MOCK_PORT)"
cd "$ROOT_DIR/frontend"
VITE_DEV_API_TARGET="http://localhost:$MOCK_PORT" FRONTEND_PORT="$FRONT_PORT" npm run dev
