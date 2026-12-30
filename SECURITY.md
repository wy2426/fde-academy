# Security

## Secrets

- `OPENAI_API_KEY` is server-side only. It is never bundled to the browser.
- Do not commit `.env` files.
- Labs default to offline mocks.

## Assessment integrity

- Reference solutions live in `labs/*/reference_solution/` and are not served by assessment APIs.
- Independent mode blocks tutor solutions.

## Data

- Meridian Industrial Systems data is synthetic and fictional.
- Learner records are keyed by the signed-in viewer when the host provides one. When identity is absent, a dedicated session endpoint creates a random pseudonymous ID with a signed 30-day HttpOnly SameSite=Strict cookie (Secure in hosted deployments). A new signing key is generated and stored server-side in the database. Existing default learner records are preserved but no longer selected for public requests. A verified preview identity is scoped separately from production. Guest identity is browser-bound, not proof of a human identity.

## Application controls

- SQL uses parameterized queries.
- Tutor, evidence, lab-report, assessment, and deliverable inputs have length limits.
- Tutor turns are limited per learner, per client address, and globally so dropping cookies cannot reset paid model spend.
- Uncredentialed learner API calls fail closed; the browser starts an isolated guest session first. Cross-site guest writes are rejected. Never store real employer or personal data in a guest workspace. Before a real pilot, verify isolation using two browsers in the deployed environment.
- Lab reports are self-submitted, not reviewer-verified; successful imports do not award mastery. Historical verification or L3 awards require separate manual audit. Capstone reports are synthetic software evidence and not human performance.
- The app does not execute uploaded code.

## Reporting

Curriculum defects can be filed in Curriculum Studio as technical or instructional.
