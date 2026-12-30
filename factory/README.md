# FDE Academy | Autonomous Software Factory v0.1

This is a bounded **agentic development harness**, not a claim that a fleet of agents has already run or that the website auto-deploys. It uses the official non-interactive Codex CLI, in separate builder and read-only reviewer invocations, with deterministic verification in between. No production credential is needed for the first mission.

## Run

From a clean clone of the repository with a current, authenticated Codex CLI and Python 3.10+:

    python3 factory/run.py --task lab-i
    python3 factory/run.py --task lab-i --execute --attempts 2

The first command is a free plan-only run. The second consumes the operator's Codex allowance or API charges, depending on authentication. At most two builder and two reviewer invocations occur with these options, each bounded by a timeout. The script does not schedule or persist an agent.

## Control loop

Approved task JSON → isolated clone (no origin) → builder (workspace-write) → fixed verification argv → independent reviewer invocation (read-only) → bounded repair loop → candidate patch + evidence → human-reviewed PR → existing CI → authorized deployment.

The reviewer is an AI review, not an independent human security review. A passing test or reviewer message is not proof of safety. Logs are local and may include sensitive content from the repository: never upload unreviewed traces. Scope validation is a post-execution guard, not a substitute for an operating-system sandbox. Use only a disposable development machine or container without production credentials. The runner does not enforce a monetary ceiling beyond explicit call count and timeouts. It does not use elevated sandbox modes, merge, push, publish, provision, or email participants. Review candidate patches and test code before executing outside the isolated environment.

## Mission queue

- lab-i: executable versioned local deployment and actual rollback (first task)
- Next missions require separately reviewed task manifests: LAB-D tool/MCP integration; LAB-E reliability; LAB-F context/memory; LAB-H defensive review; LAB-B agent-assisted engineering. Do not mark any complete until full implementation and actual verification.

References: https://developers.openai.com/blog/codex-as-a-platform and https://developers.openai.com/blog/eval-skills

## Evidence contract

Preserve run.json, actual test logs, review logs and candidate.patch. Use only observed evidence. An agent run is not human learning performance. Human learner pilot, deployment host access and live model validation remain separate release gates.
