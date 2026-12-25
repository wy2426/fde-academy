# LAB-C graduated hints

Guided Practice only.

1. Confirm the client posts to `/v1/responses` and sends `Authorization: Bearer <key>` from the environment.
2. A timeout must abort a hung request. The mock can delay longer than the configured timeout.
3. HTTP 429 and 503 should retry with backoff, up to a maximum attempt count. HTTP 400 should not retry.
4. Structured output lives in the Responses payload. Validate required fields (`answer`, `citations`) before returning.
5. If the model refuses or the response is incomplete, raise a typed error rather than returning empty text.
6. Record `usage.input_tokens` and `usage.output_tokens` and estimate cost from the configured price table.
7. Never call `/v1/assistants`, `/v1/completions`, or `/v1/evals`.
