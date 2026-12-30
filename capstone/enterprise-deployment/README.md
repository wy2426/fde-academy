# FDE Academy — Enterprise Deployment Capstone v0.1
Independent educational project; not an official OpenAI program. Meridian is fictional. Everything runs locally; no credentials, cloud spend, or Tesla assets required. The provider is a deterministic simulation, not a live model. This is a scoped practice vertical slice, not a production architecture or a validated FDE certification.

## Start
Requires Python 3.10+. From this directory:

```bash
python3 service.py --mode starter --form practice
# Open http://127.0.0.1:8765
# In a second terminal:
python3 test_capstone.py --mode starter --form practice --report learner-practice.json
```

The starter deliberately fails. Edit `policy_starter.py`, not the tests or fixtures. Re-run until the contract is green. Use `policy_reference.py` only for guided practice or after independent submission. Use a fresh database (`--db practice.sqlite`) per participant and do not publish the service beyond localhost. `console.html` must be opened through the local server. `pilot.html` is a separate facilitator-only local dashboard; it does not send data to the Academy website.

## Mission
Meridian wants faster technical support triage while protecting tenant data, requiring human approval for writes, and safely handling provider failures. The customer needs a working solution and evidence it will not cause a duplicate or unauthorized ticket. A reader should get a relevant cited answer or escalation; an approver can submit a ticket; the operator can simulate a release change, inject transient or sustained provider failures, inspect metrics and roll back the simulated release. Actual HTTP requests, SQLite transactions and tenant checks run locally. `/ops deploy` and `/ops rollback` change a simulated release label and fault state; they are not actual cloud deployments, CI/CD or versioned artifact rollbacks.

| Milestone | Academy mapping | Learner deliverable |
|---|---|---|
| Discovery | Existing pathway / customer discovery | User workflow, baseline, scope, success metric, exclusions |
| Build | A/B/C/D/E | Task spec, git diff, API request, tool authorization, retry policy |
| Validate | F/G/H | Tenant-safe context, evidence-backed response, test report, risk review |
| Deploy | I | Start local HTTP service, health check, fault injection, simulated rollback and metrics |
| Deliver | Capstone | Reproducible runbook, tradeoffs, handoff, actual limitations |

This maps to all nine tracks; it does not replace their complete lab curricula. MCP, Codex, persistent conversational memory, real LLM calls, genuine versioned release rollback, cloud provisioning and customer system integration are not implemented in this slice. SQLite persists tickets and audit events, not conversation memory. All demo tokens are intentionally public. No confidential data.

## Learner acceptance contract
- Grounded answers use relevant authorized synthetic sources; unknown answers escalate; untrusted instructions are ignored.
- Transient provider failure is retried once; persistent failure is bounded and escalated.
- Writes require the correct role and an explicit boolean approval; duplicate keys are idempotent and conflicting payloads rejected.
- Only operators may simulate release changes or view metrics; record health checks and fault recovery.
- 18/18 HTTP contract tests; critical checks must all pass. Passing the reference implementation is software verification, not human mastery.
- Submit a task spec, git diff, report JSON, decision record, runbook, rollback record, and a five-minute teach-back explaining why checks matter. Do not claim real business savings; define how to measure them in production.

## Pilot protocol — facilitator only
Recruit 3–5 consenting software engineers. Use pseudonymous IDs and approved synthetic data. Begin with the independent pre-task (form A = sensor, B = valve), counterbalance A/B order by participant, then provide practice training (pump), then independent post-task with the other form. Same time cap (60 minutes), tooling, instructions and rubric for each attempt. Permit a separate AI-assisted professional mode, but record it separately; do not combine with unaided results. A/B share complexity and contract, but equivalence is a hypothesis, not yet empirically calibrated. Public fixtures and reference code are visible; do not treat them as hidden tests. Before a high-integrity pilot, prepare privately held fixture variants and a fresh independent modification task, withhold solution and reviewer cases, observe execution, and record prior exposure. For each form, start from a clean starter copy, run `python3 test_capstone.py --mode starter --form pre|post --report evidence.json` after learner changes, and review the diff and live explanation. Run the simulated incident separately. Record unsuccessful attempts and time cap; no missing participant is a pass.

Decision rubric 1–5: 1 cannot explain decisions; 2 identifies issues with guidance; 3 independently explains correct tradeoffs and limitations; 4 compares viable options and demonstrates failure handling; 5 justifies decisions against business/security constraints and transfers them to an unseen variation. Record reviewer findings, assistance, failure category and revision action. Dashboard `pilot.html` stores local reviewed attempts and computes paired completion, time change among successful pairs, critical pass rate and decision quality. Proposed targets: >=80% post independent pass, 100% critical pass, >=30% paired time reduction and >=4/5 mean post decision quality. No measured pilot results yet. Small, uncontrolled pilot results are descriptive, not causal proof of learning transfer to real enterprise environments.

## Iteration
For every recurring failure, classify technical bug, unclear instruction, missing prerequisite, assessment design, environment/setup or genuine learner knowledge gap; link the finding to a revision, owner, date, and re-test. Re-run practice and fresh variants after changes. Real-world transfer requires a separately approved real project and independent review.
