#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORKSPACE="$ROOT/workspace"
if [[ -d "$WORKSPACE" ]]; then
  echo "workspace already exists: $WORKSPACE"
  echo "Run scripts/reset.sh to restore starter code."
  exit 0
fi
mkdir -p "$WORKSPACE"
cp -R "$ROOT/starter/." "$WORKSPACE/"
echo "Initialized LAB-A workspace at $WORKSPACE"
echo "Next: bash labs/lab-a-foundations/scripts/test.sh"
