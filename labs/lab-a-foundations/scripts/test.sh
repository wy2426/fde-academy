#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${LAB_TARGET:-$ROOT/workspace}"
REPORT=0
if [[ "${1:-}" == "--report" ]]; then
  REPORT=1
fi
if [[ ! -d "$TARGET/meridian_lab" ]]; then
  echo "Target $TARGET is missing meridian_lab/. Run scripts/init.sh first." >&2
  exit 2
fi
JSON_TMP="$(mktemp)"
set +e
python3 "$ROOT/scripts/run_tests.py" --target "$TARGET" --tests "$ROOT/tests" --json-out "$JSON_TMP"
STATUS=$?
set -e
if [[ "$REPORT" -eq 1 ]]; then
  python3 "$ROOT/scripts/report.py" "$JSON_TMP" "$TARGET/lab-report.json"
fi
rm -f "$JSON_TMP"
exit "$STATUS"
