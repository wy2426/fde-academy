# LAB-C troubleshooting

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Connection refused | Mock server not started | Use `scripts/test.sh`; it starts the mock |
| 401 from mock | Missing or wrong bearer token | Tests set `OPENAI_API_KEY=lab-c-mock-key` for the mock only |
| Timeout test hangs | Client has no timeout | Pass a timeout into the HTTP call |
| Retry test fails immediately | 429 treated as fatal | Retry 429/5xx with backoff; do not retry 4xx except 429 |
| Live test skipped | Opt-in flags unset | Expected. Set `FDE_LAB_C_LIVE=1` and a real key only with authorization |
| Import error for `responses_client` | PYTHONPATH | Use `scripts/test.sh` |

Live mode is optional. Offline verification does not require `OPENAI_API_KEY`.
