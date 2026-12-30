# LAB-I | Versioned local deployment — executable vertical slice

Meridian Industrial Systems is fictional. This exercise trains real localhost process deployment and rollback, not cloud provisioning, production networking, or the entire LAB-I curriculum.

## Task

The business needs a technical support service that can adopt a new release without losing the previous healthy process if the candidate fails its health check. Implement the learner policy in `starter.py`.

Python 3.10+; no paid API or external packages.

From this directory:

    python3 test_release.py --target starter --report learner-release.json

Two contracts should fail initially. Fix the learner policy, not the test suite. Run again until all seven pass. For facilitator verification only:

    python3 test_release.py --target reference

The core creates version-specific Python service artifacts, calculates SHA-256, launches actual child processes on local ephemeral ports, and sends real HTTP requests. The prior process is stopped only after promotion; rollback launches the prior verified artifact. A failed candidate must not replace the active process. This is not a reverse proxy or live traffic switch, and does not guarantee zero downtime; there is no cloud deployment or external customer data. The simple manager is sequential, not a production concurrency implementation.

## Deliverables

- Passing learner test report, patch and explanation.
- Incident timeline: healthy release → failed candidate rejected → version 2 promoted → rollback to version 1.
- Operational runbook: health gate, integrity check, process shutdown, rollback, failure signals, limitations.
- Five-minute teach-back: explain why an HTTP 200 alone is insufficient and why changing a release label is not an actual rollback.

Reset by restoring a fresh copy of starter.py from the original commit. Tests create temporary artifacts and clean up child processes. Do not expose this service to the internet. Reference code is publicly visible and is not a held-out exam. A facilitator must observe an unseen change and review the learner's explanation.

## Coverage

This provides selected COMP-25/COMP-01/COMP-02 practice in local release lifecycle, health gates, incident response and rollback. It does not complete the broader LAB-I track (containers, production CI/CD, cloud infrastructure, external monitoring, persistence migration, and other work remain). Do not import this report as verified mastery.
