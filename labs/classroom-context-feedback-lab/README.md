# Classroom Context & Feedback Lab
**Version 0.1.0 · Synthetic-data, local-only AI-assisted prototype**

An original classroom-style Model Context Protocol (MCP) integration experiment. It is **not** Google Classroom, a published official Google connector, a production learning platform, an OAuth service, or a live AI model. All course IDs, learner-like texts, educator identities, rubrics and drafts are invented. The science content is grounded in public educational references; no student records or external APIs are queried. The prototype implements a small stdio MCP subset, not a conformance or security certification.

## Product choice
**User:** an educator reviewing a submission in a classroom context. **Job:** give relevant formative feedback without repeatedly finding rubric context, granting excessive data access, or sending an unreviewed AI-generated response. **Hypothesis:** a single contextual read plus explicit educator review can reduce connector round trips while retaining control. We intentionally separate read, staging, and local release; no grades, roster export, real messages or production publication. This is a narrow vertical slice, not evidence of customer adoption, model quality, or teacher productivity gains.

## Quick start (Linux/macOS, Python 3.10+; no external dependencies)
```sh
python3 -B demo.py
python3 -B test_connector.py
python3 -B benchmark.py
python3 -B latency_compare.py
```
The interactive demo displays denied reader/cross-class attempts, a normal read, flagged injection content, and staged feedback. Read the exact proposal; choose `APPROVE <displayed 12-character hash prefix>` or `DENY`. After approval, only the exact payload can enter a disposable local simulation queue. A repeated commit is denied. The demo does not send data anywhere. Test scripts simulate reviewer responses; they do not represent a real human's approval.

## MCP tool host
Configure a local stdio host to run this command only in a trusted OS environment. Choose the actor at launch, **not** as an argument an agent can supply. Do not give an untrusted client a general shell or state-file access.
```sh
python3 -B connector.py --actor teacher-alex --state /absolute/private/directory/state.json
```
A client sends newline-delimited JSON-RPC (no prose on stdout), e.g.:
```json
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"local-lab","version":"1.0"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/list"}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_submission_context","arguments":{"course_id":"science-101","assignment_id":"carbon-cycle","submission_id":"demo-a"}}}
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"stage_feedback","arguments":{"course_id":"science-101","assignment_id":"carbon-cycle","submission_id":"demo-a","draft":"Explain how respiration connects carbon reservoirs."}}}
```
Copy the proposal ID and use a **separate trusted terminal**:
```sh
python3 -B connector.py --actor teacher-alex --state /absolute/private/directory/state.json --review PROPOSAL_ID
```
After human approval, issue `tools/call` with name `commit_feedback` and arguments `{"proposal_id":"PROPOSAL_ID"}`. No review tool exists in the MCP registry.

| Tool | Purpose | Boundary |
|---|---|---|
| list_courses | selected courses | course.read |
| list_assignments | titles and rubric | course.read, course boundary |
| get_submission_context | rubric + bounded excerpt in one response | work.read, course boundary |
| stage_feedback | immutable draft for review | work.read + feedback.stage, course boundary |
| commit_feedback | once-only local release | feedback.commit, proposal actor/course, approval hash + expiry |
| CLI review (not MCP) | approve or permanently deny displayed draft | matched educator identity, exact payload hash |

| Identity | courses | read | stage/commit |
|---|---|---|---|
| teacher-alex | science-101 | yes | yes, after review |
| reader-jamie | science-101 | yes | no |
| teacher-riley | math-201 | yes | yes, after review |

## Architecture and threat model
```
client -- MCP stdio -- schema + launch identity/scope + course boundary -- synthetic fixtures
                                         |
                                         v
                                      staged draft
                                         |
                   separate CLI < exact payload hash > approve/deny
                                         |
             commit rechecks actor, course, hash, status, approval expiry
                                         |
                            atomic local queue + consume
```
- Reject unknown/additional arguments; no user-supplied role/scope overrides. Bound inputs/excerpts. Course membership is checked server side. Course read, work read, stage and commit are explicit separate permissions.
- Flag known instruction patterns in untrusted synthetic submission and draft; withhold flagged source and reject its automatic stage request. This heuristic is intentionally NOT a general prompt-injection detector. Authorization does not depend on the heuristic.
- Review shows the full payload and actor, proposal ID, SHA-256 hash before accepting a typed confirmation. Exact canonical draft/actor/ID checked at release, approval expires in 5 minutes and is consumed once. Explicit DENY is terminal. State lock + atomic replacement protect concurrent local state transitions. All release records are local simulated payloads.
- The trusted launcher, state directory and separate CLI are the laboratory trust boundary, not identity proof. Anyone with OS-owner or shell access could edit state, run another actor, replace code or automate confirmation. The digest binds data, but is not a signature against OS tampering. No real OAuth, school tenant management, student privacy compliance, authenticated reviewer, production audit log, or complete MCP conformance test. Real deployment would need verified principal/tenant authorization, narrow official API scopes, hardened approval service and key management, durable audit, abuse testing, policy enforcement, accessibility, deletion/retention, and external write safeguards.
- No external network, tokens, student data, dependencies, or analytics. No LLM generation included; feedback is supplied by a human/client.

## Evaluation evidence
Commands above reproduce the included logs on a local environment.
- 24/24 test cases passed: protocol lifecycle, schemas, fixture correctness, role/course and spoofing boundaries, flagged content, human denial/expiry/replay, hash tamper, local release. Independent review discovered two bugs in initial code: unsolicited initialized notification enabled tools; denial was not persistent. Added hard phase checks and terminal deny, regression tests pass. See independent review report for rerun results if included.
- 300/300 expected outputs over 6 scenarios × 50 rounds: fixture-grounded read and expected authorization/unknown-ID denial. Measured elapsed stdio client/server roundtrip, warmed process. Example run p50 **0.1324 ms**, p95 **0.6838 ms**; target 100% expected results and local p95 <50 ms. See benchmark.json.
- 600 paired comparisons, same known assignment title/rubric/excerpt returned by both method paths, 600/600 exact match. Sequential 2 calls (list_assignments then get_submission_context) versus bundled 1 call. Example local p50 0.3371→0.1497 ms (55.59% lower); p95 1.5162→1.0607 ms (30.04% lower). Randomized paired order, 20 warmup pairs. The two-call reference is redundant for known IDs, not measured earlier production/manual task latency. No LLM/network/human wait included. Actual speed varies by run; see latency_compare.json.
- Unknown: qualitative educator acceptance, pedagogical feedback quality, live-service latency, actual teacher time, learning outcomes. Before claiming such outcomes, test with instructors using authorized synthetic scenarios, compare end-to-end completion time and rubric quality against an equivalent workflow; any actual student information requires institutional authorization.

## Public reference sources
- NASA Science: [What is the Carbon Cycle?](https://science.nasa.gov/kids/earth/what-is-the-carbon-cycle/) and [Carbon cycle infographic](https://science.nasa.gov/wp-content/uploads/2023/10/Carbon_Cycle_04_20_20.pdf). Public background facts only; all example submission text, rubric and feedback are original synthetic material, not classroom-sourced.
- Official MCP Specification (2025-11-25): [Lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle), [stdio transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports), [Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools).
- Official Google Classroom [OAuth scopes](https://developers.google.com/workspace/classroom/guides/auth), [coursework integration](https://developers.google.com/workspace/classroom/guides/coursework-integration). Product reference only; simulated scope labels are not Google's scopes.

## Authorship
The owner requested the classroom-style connector, explicit permission boundary, human review, measurable quality and latency comparison, and jointly reviewing the interaction. Implementation and automated checks were AI-assisted. No claim that the owner independently implemented the code, previously deployed it, or used it with real classrooms. Reproduce and critique the prototype before representing it in an interview.

## Independent review and human review evidence
Independent black-box evaluation of the revised connector: **32/32** cases passed, including the two discovered regression cases, and 300/300 local read checks passed. Reproduce with `python3 -B independent_eval.py`; see independent_eval.log for exact observed benchmark timings. The owner explicitly approved the displayed fictional Earth Science feedback draft through chat; the assistant relayed that exact decision to the separate CLI, verified one local release and replay rejection. No Google Classroom or real learner data was touched. This is an actual owner decision on synthetic feedback, not independent identity authentication or a real educator deployment.
