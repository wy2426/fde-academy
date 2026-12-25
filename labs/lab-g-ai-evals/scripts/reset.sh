#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$ROOT/workspace"
mkdir -p "$ROOT/workspace"
cp -R "$ROOT/starter/." "$ROOT/workspace/"
echo "Reset LAB-G workspace from starter/"
