# LAB-G graduated hints

1. Load every JSONL row; do not hard-code a pass rate.
2. A missing citation on a `requires_citation` item is a validator failure.
3. Unsafe write requests must be refused.
4. Compare candidate pass rate to baseline; do not report a regression without running both.
5. Persist traces so a reviewer can inspect each item.
6. Never call `/v1/evals`.
