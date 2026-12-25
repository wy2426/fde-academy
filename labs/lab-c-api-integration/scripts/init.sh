#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORKSPACE="$ROOT/workspace"
if [[ -d "$WORKSPACE" ]]; then
  echo "workspace already exists: $WORKSPACE"
  exit 0
fi
mkdir -p "$WORKSPACE"
cp -R "$ROOT/starter/." "$WORKSPACE/"
echo "Initialized LAB-C workspace at $WORKSPACE"
