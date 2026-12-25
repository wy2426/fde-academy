# FDE Academy — Verified OpenAI Developer Documentation

**Retrieval date:** 2026-12-25 (America/Los_Angeles)
**Method:** WebFetch of official pages (developers.openai.com, openai.github.io SDK docs, GitHub raw changelogs), PyPI JSON API and npm registry for package versions. Raw captures are saved under `/workspace/fde-academy-research/sources/`.
**Scope note:** Documentation changes frequently. Re-verify before each curriculum release; record the date in release notes. Nothing here was executed against the live API (no API calls with credentials were made), so runtime behavior is **documented, not tested**.

## 1. Sources consulted

| Topic | URL | Status |
| --- | --- | --- |
| Deprecations | https://developers.openai.com/api/docs/deprecations | Retrieved |
| Migrate to the Responses API | https://developers.openai.com/api/docs/guides/migrate-to-responses | Retrieved |
| Legacy Completions guide | https://developers.openai.com/api/docs/guides/completions | Retrieved |
| Legacy Completions reference (marked "Deprecated") | https://developers.openai.com/api/reference/resources/completions/methods/create/ | Retrieved |
| Models | https://developers.openai.com/api/docs/models | Retrieved |
| Structured outputs | https://developers.openai.com/api/docs/guides/structured-outputs | Retrieved |
| Function calling | https://developers.openai.com/api/docs/guides/function-calling | Retrieved |
| MCP servers | https://developers.openai.com/api/docs/guides/tools-connectors-mcp | Retrieved |
| Agents (runtime options) | https://developers.openai.com/api/docs/guides/agents | Retrieved |
| Migrate from OpenAI Evals | https://developers.openai.com/api/docs/guides/evals | Retrieved |
| Evaluation best practices | https://developers.openai.com/api/docs/guides/evaluation-best-practices | Retrieved |
| Agents SDK (Python) | https://openai.github.io/openai-agents-python/ | Retrieved |
| Agents SDK (Python) MCP | https://openai.github.io/openai-agents-python/mcp/ | Retrieved |
| Agents SDK (TypeScript) | https://openai.github.io/openai-agents-js/ | Retrieved |
| Agents SDK (TypeScript) MCP | https://openai.github.io/openai-agents-js/guides/mcp/ | Retrieved |
| Codex CLI | https://developers.openai.com/codex/cli | Retrieved (docs now branded "ChatGPT Learn") |
| Codex non-interactive mode | https://developers.openai.com/codex/noninteractive | Retrieved |
| Codex AGENTS.md | https://developers.openai.com/codex/guides/agents-md | Retrieved |
| Codex best practices | https://developers.openai.com/codex/learn/best-practices | Retrieved |
| Codex docs root https://developers.openai.com/codex/ | Retrieved, but renders a ChatGPT Learn landing page rather than a Codex overview; use the specific Codex pages above |
| openai-python changelog | https://github.com/openai/openai-python (raw CHANGELOG.md) | Retrieved |
| openai-node changelog | https://github.com/openai/openai-node (raw CHANGELOG.md) | Retrieved |
| Promptfoo guide guess https://developers.openai.com/api/docs/guides/promptfoo | 404 — URL does not exist; Promptfoo itself is referenced by the official Evals migration page but its docs were not separately verified |

## 2. Responses API (recommended for new projects)

- The migration guide states: "The Responses API is our new API primitive, an evolution of Chat Completions…" and "**While Chat Completions remains supported, Responses is recommended for all new projects.**"
- Endpoint: `POST /v1/responses`. Input via `input` (string or list of items); output convenience accessor `output_text` in the SDKs.
- Built-in tools listed: web search, file search, computer use, code interpreter, remote MCP, plus custom functions.
- State: `store` (responses stored at least 30 days by default), `previous_response_id` for chaining, and the Conversations API. Even with `previous_response_id`, all previous input tokens in the chain are billed as input tokens.
- Stateless/ZDR: set `store: false` and replay reasoning items (returned with `encrypted_content`). ZDR organizations have `store: false` enforced.
- Use `developer` messages for standing rules and top-level `instructions` for per-response guidance.
- Structured Outputs: Python `client.responses.parse(..., text_format=PydanticModel)` → `response.output_parsed`; TypeScript `openai.responses.parse` with `zodTextFormat` from `openai/helpers/zod`. Applications must still handle refusals, incomplete responses, API errors, and business-rule validation.
- **Curriculum decision:** All FDE Academy live examples use the Responses API. Chat Completions may be mentioned for compatibility reading only.

## 3. Current models (from the Models page, 2026-12-25)

| Model | Positioning (page wording summarized) | Input / Output price per 1M tokens |
| --- | --- | --- |
| GPT-6.3 Astra (`gpt-6.3-astra`, ID seen in official code samples) | "our flagship model for complex reasoning and coding" | $8 / $40 |
| GPT-6.2 Sol (`gpt-6.2-sol`) | balance intelligence and cost; "everyday work, from coding to powering agents at scale" | $2 / $10 |
| GPT-6.1 Terra (`gpt-6.1-terra`) | fast, efficient; visual reasoning, computer use, writing | $1 / $5 |
| GPT-6 Luna (`gpt-6-luna`) | "most efficient model for focused, high-volume tasks" | $0.1 / $0.5 |

- The Models page says all latest models support text and image input, text output, and are available via the Responses API and client SDKs.
- Prices are as displayed on 2026-12-25 and must be re-checked before any cost estimate.
- **Cost rule for FDE Academy:** default labs run offline against deterministic mocks. Live calls require explicit learner/owner authorization. For live runs, prefer `gpt-6-luna` or `gpt-6.2-sol` for cost, and make the model ID configurable via environment variable (e.g., `OPENAI_MODEL`) rather than hard-coded.

## 4. Agents SDK

### Python
- Package: `openai-agents` (PyPI). Latest version observed: **0.30.0** (requires Python >= 3.10).
- Primitives: Agents (instructions + tools), Agents as tools / Handoffs, Guardrails. Features: sandbox agents, realtime agents, voice agents, function tools (schema generation + Pydantic validation), MCP server tool calling, sessions, human in the loop, tracing.
- Uses the Responses API by default for OpenAI models.
- Versioning caveat (official release notes): versioned `0.Y.Z`; **minor `Y` bumps may contain breaking changes**. Pin the version in lab lockfiles.
- Minimal example (official): `from agents import Agent, Runner`; `Runner.run_sync(agent, "...")`; requires `OPENAI_API_KEY`.

### TypeScript
- Package: `@openai/agents` (npm). Latest version observed: **0.25.0** (`@openai/agents-core` and `@openai/agents-openai` also 0.25.0).
- Official example: `import { Agent, run } from '@openai/agents'; const result = await run(agent, '...'); result.finalOutput`.
- Supports sandbox agents (`@openai/agents/sandbox`), realtime/voice (`@openai/agents/realtime`), handoffs, guardrails, function tools, tracing.

### Runtime choice (official Agents guide)
- **Agents API**: OpenAI runs a managed Codex harness for long-running tasks.
- **Agents SDK**: agent loop runs inside your application.
- **Responses API**: direct model calls / build an agent from scratch.
- The guide notes an Agents API session, an SDK session, a Responses conversation, and a sandbox are different resources.
- **Curriculum decision:** teach the Responses API loop first (learner owns the loop), then the Agents SDK. The managed Agents API is optional enrichment (ENR-03).

## 5. MCP (Model Context Protocol)

### Responses API
- Tool type `"mcp"`. Use `server_url` for a remote MCP server, or `tunnel_id` for a local/private server through **Secure MCP Tunnel**. Optional `authorization` (OAuth token), `allowed_tools` to restrict imported tools, `server_label`, `server_description`.
- Approvals: by default OpenAI requests approval before data is shared with a remote MCP server. `require_approval: "always"` produces an `mcp_approval_request` output item; respond with an `mcp_approval_response` in a follow-up request.
- **`connector_id` is deprecated for models released after September 1, 2026.** Built-in connectors are "Legacy connectors", retained only for existing (pre-cutoff) models.
- Safety guidance: prompt injection risk; always require approval for sensitive actions; be careful with URLs in tool calls/outputs; connect only to trusted/official servers; log and review data shared with third-party MCP servers.

### Agents SDK
- Python: `HostedMCPTool` (Responses API calls remote server), `MCPServerStreamableHttp`, `MCPServerSse`, `MCPServerStdio`. Supports `mcp` Python package `>=1.19.0,<3`.
- TypeScript: hosted MCP tools, Streamable HTTP, stdio; `MCPServerSSE` exists but "SSE has been deprecated by the MCP project. Prefer Streamable HTTP or stdio for new integrations."
- Codex CLI: `codex mcp` adds local or remote MCP servers.

**Curriculum decision (Lab D):** build a local synthetic MCP server (stdio or Streamable HTTP on localhost) over the fictional Meridian knowledge base and mock ticketing system; require approval for any write (e.g., ticket update). Do not use `connector_id`.

## 6. Codex

- CLI install (macOS/Linux, official): `curl -fsSL https://chatgpt.com/codex/install.sh | sh`; npm package `@openai/codex` latest observed **0.180.0**. Codex is **not installed** on the build box (`codex: command not found`).
- Sign-in: first run offers "Sign in with ChatGPT or another available sign-in method."
- Interactive commands shown: `/init` (create AGENTS.md), `/status`, `/permissions`, `/model`, `/review`, `/plan`. Other features: `codex resume`, `codex --image`, subagents, `codex --search`, `codex mcp`, `codex completion`.
- `/review` reviews uncommitted changes, a commit, or a base branch without modifying the working tree.
- Non-interactive: `codex exec "<task>"`; progress to stderr, final message to stdout; `--ephemeral` avoids persisting session files. **`codex exec` defaults to a read-only sandbox**; allow edits with `--sandbox workspace-write`; `danger-full-access` only in isolated environments.
- AGENTS.md discovery: global `~/.codex/AGENTS.override.md` else `AGENTS.md`; then from project root down to cwd, per directory `AGENTS.override.md` → `AGENTS.md` → fallback names; concatenated root-down so nearer files override; combined size limit `project_doc_max_bytes` (32 KiB default). `## Code Review Rules` section customizes Codex GitHub code review.
- Best practices: prompt with Goal, Context, Constraints, "Done when"; plan first for difficult tasks; Git checkpoints before/after tasks.
- Docs default model display: Codex CLI shows `gpt-6.2-sol`; best-practices suggests GPT-6.2 Sol for most tasks and GPT-6.3 Astra for cross-package changes.

**Curriculum decision (Lab B):** Codex use is optional and requires the learner's own Codex sign-in. Labs must also work with any approved coding agent or without one, and independent assessments prohibit AI assistance. Lab B verification is based on tests and Git history, not on which agent was used.

## 7. Evaluation

- **The OpenAI Evals API and dashboard shut down on November 30, 2026** (also Datasets, prompt optimizer, and graders for eval workflows). The official migration page recommends **Promptfoo** ("To run your first evaluation, get started with Promptfoo" also appears in Evaluation best practices).
- Best practices: eval-driven development; task-specific evals; save examples (removing personal data); automate scoring; continuous evaluation; calibrate automated scoring with human feedback. Avoid generic metrics only, biased datasets, vibe-based evals, ignoring human feedback.
- Workflow: define objective → collect dataset → define metrics → run and compare → continuously evaluate.
- Evaluator types: metric-based, human evals, LLM-as-a-judge/model graders. "LLMs are better at discriminating between options" — prefer pairwise comparison, classification, or criteria scoring.
- **Curriculum decision (Lab G):** build a project-owned, executable evaluation harness (versioned JSONL golden datasets, deterministic validators, rubric-based human scoring, optional model grader behind a provider interface and live opt-in). Promptfoo may be offered as an optional integration (it is a separate open-source tool; adding it is a dependency decision, not a paid service). Do not call `/v1/evals` or fine-tuning grader endpoints.

## 8. SDKs

| SDK | Package | Latest observed (2026-12-25) | Notes |
| --- | --- | --- | --- |
| Python | `openai` (PyPI) | **3.76.1** (released 2026-12-23; requires Python >= 3.10) | Changelog "Unreleased (next minor)" mentions websocket SDK errors default changing in v4 — pin `openai>=3.76,<4` |
| Node/TypeScript | `openai` (npm) | **7.82.1** (released 2026-12-23) | Pin `openai@^7.82.1` |
| Agents SDK Python | `openai-agents` | 0.30.0 | Minor bumps may break |
| Agents SDK TS | `@openai/agents` | 0.25.0 | |
| Codex CLI | `@openai/codex` | 0.180.0 | Not installed on box |

Recommended usage: instantiate `OpenAI()` which reads `OPENAI_API_KEY` from the environment; call `client.responses.create(...)` / `responses.parse(...)`; never put keys in client-side code. Box note: system `python3` (3.13.5) has no `pip` module; Node v24.24.0 and npm 11.21.2 are available. The build agent should use a virtual environment with a bootstrap installer (e.g., `uv` or `ensurepip`) and lockfiles.

## 9. Do Not Use / Deprecated (hard list for the build agent)

| Item | Status as of 2026-12-25 | Use instead |
| --- | --- | --- |
| Assistants API (`/v1/assistants`, threads, runs) | **Sunset August 26, 2026; no longer available** | Responses API + Conversations API; Agents SDK |
| `OpenAI-Beta: assistants=v1` header | Shut down Dec 18, 2024 | n/a |
| Legacy Completions `/v1/completions` (`client.completions.create`) | Reference marked **Deprecated**; base models `gpt-3.5-turbo-instruct`, `babbage-002`, `davinci-002` shut down Sept 28, 2026 | Responses API (`input` instead of `prompt`) |
| Evals API and dashboard, eval Datasets, prompt optimizer, eval graders | **Shut down November 30, 2026** | Project eval harness; Promptfoo |
| `/v1/prompts` and reusable prompt objects | Shut down November 30, 2026 | Keep prompts in code |
| Agent Builder | Shut down November 30, 2026 | Agents SDK |
| Self-serve fine-tuning API, `/v1/fine_tuning/jobs`, `/alpha/graders/run`, `/alpha/graders/validate` | Shut down December 15, 2026 (HTTP 410) | Not needed for curriculum |
| MCP `connector_id` (built-in connectors) | Deprecated for models released after Sept 1, 2026 | `server_url` or `tunnel_id` |
| MCP SSE transport | Deprecated by the MCP project (per Agents JS docs) | Streamable HTTP or stdio |
| Legacy local shell tool (ended with `codex-mini-latest`) | Removed | Current shell tool |
| `/v1/edits` | Shut down Jan 4, 2024 | n/a |
| `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini` | Deprecated; shutdown Jan 14, 2027 | `gpt-6-luna` |
| `gpt-5.1`, `gpt-5.3-codex`, `gpt-5.4-nano` | Deprecated; shutdown Apr 1, 2027 | `gpt-6.2-sol` / `gpt-6-luna` |
| `gpt-5-pro`, `o3-pro` | Shut down Dec 11, 2026 | `gpt-6.2-sol` (`reasoning.mode: pro`) |
| `gpt-3.5-turbo`, `gpt-4`, `gpt-4-turbo` families | Shut down Oct 23, 2026 | GPT-5.6 family (per notice) — prefer current GPT-6 models |
| Any model with `preview` in the name | May be retired with ~2 weeks' notice | GA models |
| Chat Completions API | **Still supported**, but not recommended for new projects | Responses API (acceptable only for compatibility discussion) |

## 10. Critical facts the build agent must follow

1. Use the **Responses API** for all live model calls; never the Assistants API or legacy Completions.
2. Do **not** build on the OpenAI Evals API (shut down Nov 30, 2026). Implement a local eval harness; Promptfoo is the official suggested replacement and optional.
3. Use MCP via `server_url`/`tunnel_id`, not `connector_id`; require approval for sensitive/write tool calls.
4. Pin SDK versions: `openai` Python 3.76.x (<4), `openai` Node 7.82.x, `openai-agents` 0.30.x, `@openai/agents` 0.25.x.
5. Default model configurable; prefer current GPT-6 family; avoid deprecated GPT-4o/4.1 and preview models.
6. Live API and Codex usage require credentials and explicit cost authorization; otherwise run deterministic mocks, labeled as simulated.
7. `codex exec` is read-only by default; never recommend `danger-full-access` outside isolated sandboxes.
