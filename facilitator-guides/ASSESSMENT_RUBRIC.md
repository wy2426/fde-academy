# Assessment rubric — implemented tracks

## LAB-A

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Reproduction | Cannot run tests | Runs tests | Interprets failures |
| Root cause | Guesses | Partial | Identifies each defect |
| Fix | Tests still fail | Some pass | All pass |
| Explanation | Missing | Incomplete | Symptom, cause, proof |

## LAB-C

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Endpoint | Deprecated API | Completions | Responses API |
| Robustness | No timeout/retry | Partial | Timeout, retry, validation |
| Cost | None | Tokens only | Tokens and estimate |
| Labeling | Mixes live/offline | Unclear | Offline vs live labeled |

## LAB-G

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Dataset | Hard-coded score | Loads some items | Versioned golden set |
| Validators | Missing | Partial | Citations, phrases, refusal |
| Comparison | None | One system | Baseline vs candidate |
| Traces | None | Summary only | Per-item traces |
