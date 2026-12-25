# LAB-C — API Integration

**Track:** LAB-C  
**Competencies:** COMP-19, COMP-12  
**Execution mode:** offline mock Responses API by default; live tests labeled and opt-in  
**Estimated effort:** 6 hours  
**Status:** implemented (see `reports/VERIFICATION_REPORT.md` for executed test results)

FDE Academy is an independent educational project. This lab is not an official OpenAI lab.

## Scenario

Meridian Industrial Systems needs a backend wrapper around the **Responses API** (`POST /v1/responses`) so a support assistant can request structured answers. The default path talks to a deterministic local mock server. Live calls require an explicit opt-in and `OPENAI_API_KEY`.

Do **not** use the Assistants API, legacy Completions, or the shut-down Evals API.

## Prerequisites

LAB-A (COMP-17) at L3, or diagnostic evidence that foundations are already demonstrated.

## Learning objectives

- Authenticate with an API key from the environment, never from source
- Call `POST /v1/responses` with `input` (not legacy `prompt`)
- Validate structured output and handle refusals / incomplete responses
- Apply timeouts and bounded retries with backoff on 429 and 5xx
- Record token usage and estimated cost
- Keep offline mock tests separate from labeled live tests

## Setup

```bash
bash labs/lab-c-api-integration/scripts/init.sh
```

## Test (offline, default)

```bash
bash labs/lab-c-api-integration/scripts/test.sh
```

Starter code is expected to fail. The mock server starts automatically during tests.

Evidence report:

```bash
bash labs/lab-c-api-integration/scripts/test.sh --report
```

## Optional live smoke test

Live tests are **opt-in**, labeled, and skipped unless both are set:

```bash
export FDE_LAB_C_LIVE=1
export OPENAI_API_KEY=...   # never commit this
bash labs/lab-c-api-integration/scripts/test.sh --live
```

Default model is read from `OPENAI_MODEL` and falls back to `gpt-6-luna`. Prefer current GPT-6 family models. Do not use deprecated GPT-4o / GPT-4.1 or preview models.

## Reset

```bash
bash labs/lab-c-api-integration/scripts/reset.sh
```

## Independent challenge

Implement a robust client: timeout, retries, structured validation, usage accounting, and no hard-coded secrets. Prove it against the mock server.

Do not open `reference_solution/` until an independent attempt is submitted.

## Security and cost

- Offline mock is the default. Live calls spend money and require authorization.
- Never put API keys in client-side code or committed files.
- Bound retries. Unbounded retries can amplify cost and load.
- Log token usage; do not log API keys.

## Hints and troubleshooting

See `HINTS.md` and `TROUBLESHOOTING.md`. Transfer exercise: `TRANSFER.md`.
