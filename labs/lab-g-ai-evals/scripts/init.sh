#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [[ -d "$ROOT/workspace" ]]; then
  echo "workspace already exists: $ROOT/workspace"
  exit 0
fi
mkdir -p "$ROOT/workspace"
cp -R "$ROOT/starter/." "$ROOT/workspace/"
echo "Initialized LAB-G workspace at $ROOT/workspace"
