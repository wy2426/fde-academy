#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORKSPACE="$ROOT/workspace"
rm -rf "$WORKSPACE"
mkdir -p "$WORKSPACE"
cp -R "$ROOT/starter/." "$WORKSPACE/"
echo "Reset LAB-A workspace from starter/"
