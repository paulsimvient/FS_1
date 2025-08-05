#!/bin/bash
set -e

echo "Testing health endpoint..."
curl -f http://localhost:8080/health && echo "Health check passed!"

echo "Testing WebSocket connection..."
if command -v websocat > /dev/null; then
  echo "hello from bash" | websocat ws://localhost:8080/ws
else
  echo "websocat not installed, skipping WebSocket test."
fi 