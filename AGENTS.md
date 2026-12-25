# AGENTS.md

Instructions for coding agents working in FDE Academy.

## Identity of the project

FDE Academy is an independent educational project. Never describe it as an official OpenAI program, partnership, or certification.

## Source of truth

Load curriculum facts from the repository root files:

- `REQUIREMENTS.md`
- `OPENAI_DOCS_VERIFIED.md`
- `COMPETENCY_FRAMEWORK.json`
- `REQUIREMENTS_TRACEABILITY.csv`
- `CURRICULUM_MAP.json`

Do not invent mastery, metrics, or agent logs.

## API constraints

- Use the Responses API (`POST /v1/responses`) for live model calls.
- Do not use Assistants API, legacy Completions, or the OpenAI Evals API.
- Keep `OPENAI_API_KEY` server-side only.
- Default labs and evals run offline.

## Assessment integrity

- Reference solutions stay out of independent assessment flows.
- Independent Understanding Assessment mode must not reveal solutions.
- Viewing content never grants mastery.

## Labs

Starter code must fail tests. Reference solutions must pass. Reset scripts restore starter state.
