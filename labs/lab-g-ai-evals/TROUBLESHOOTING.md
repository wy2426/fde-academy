# LAB-G troubleshooting

| Symptom | Cause | Action |
| --- | --- | --- |
| `dataset is empty` | Wrong path | Point at `evals/datasets/meridian_golden_v1.jsonl` |
| Candidate pass rate below baseline | Retrieval or refusal bug | Inspect traces in the Layer 1 JSON |
| Import into Academy fails | Schema mismatch | File must include `schema: fde-academy.layer1-eval.v1` and `layer: 1` |
| Tests cannot import harness | PYTHONPATH | Use `scripts/test.sh` |
