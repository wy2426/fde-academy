#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${LAB_TARGET:-$ROOT/workspace}"
REPORT=0
LIVE=0
for arg in "$@"; do
  if [[ "$arg" == "--report" ]]; then REPORT=1; fi
  if [[ "$arg" == "--live" ]]; then LIVE=1; fi
done
if [[ ! -d "$TARGET/responses_client" ]]; then
  echo "Target $TARGET is missing responses_client/. Run scripts/init.sh first." >&2
  exit 2
fi
if [[ "$LIVE" -eq 1 ]]; then
  export FDE_LAB_C_LIVE=1
  echo "LIVE MODE requested. This spends API credits if OPENAI_API_KEY is set."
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
