#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
echo "== LAB-A starter (expect fail) =="
bash labs/lab-a-foundations/scripts/reset.sh
set +e
bash labs/lab-a-foundations/scripts/test.sh
A_STARTER=$?
set -e
if [[ "$A_STARTER" -eq 0 ]]; then echo "LAB-A starter unexpectedly passed"; exit 1; fi
echo "== LAB-A reference (expect pass) =="
LAB_TARGET="$ROOT/labs/lab-a-foundations/reference_solution" bash labs/lab-a-foundations/scripts/test.sh
echo "== LAB-A reset =="
bash labs/lab-a-foundations/scripts/reset.sh

echo "== LAB-C starter (expect fail) =="
bash labs/lab-c-api-integration/scripts/reset.sh
set +e
bash labs/lab-c-api-integration/scripts/test.sh
C_STARTER=$?
set -e
if [[ "$C_STARTER" -eq 0 ]]; then echo "LAB-C starter unexpectedly passed"; exit 1; fi
echo "== LAB-C reference (expect pass) =="
LAB_TARGET="$ROOT/labs/lab-c-api-integration/reference_solution" bash labs/lab-c-api-integration/scripts/test.sh
echo "== LAB-C reset =="
bash labs/lab-c-api-integration/scripts/reset.sh

echo "== LAB-G starter (expect fail) =="
bash labs/lab-g-ai-evals/scripts/reset.sh
set +e
bash labs/lab-g-ai-evals/scripts/test.sh
G_STARTER=$?
set -e
if [[ "$G_STARTER" -eq 0 ]]; then echo "LAB-G starter unexpectedly passed"; exit 1; fi
echo "== LAB-G reference (expect pass) =="
LAB_TARGET="$ROOT/labs/lab-g-ai-evals/reference_solution" bash labs/lab-g-ai-evals/scripts/test.sh
echo "== LAB-G reset =="
bash labs/lab-g-ai-evals/scripts/reset.sh

echo "== Eval harness =="
python3 evals/harness/run_eval.py

echo "== Python lab contract tests =="
python3 -m unittest tests.labs.test_lab_contracts

echo "== App unit tests =="
cd "$ROOT/app"
env -u DATABASE_URL npm test

echo "verify-all: complete"
