# Facilitator runbook | Meridian v0.1
Independent educational project. No employer data, no confidential code, no official OpenAI credential.

## Before recruitment
- Run all three reference contract suites and the deliberate starter failure. Verify two browser identities cannot read or modify one another's records. Keep reviewer cases and reference answers off learner copies.
- Review the assessment for relevance with an experienced engineer not involved in writing the solution. Record feedback; calibrate expected difficulty and available time. Do not claim A/B equivalence until measured.
- Recruit 3–5 consenting engineers outside any required employer training, with applicable permission. Pilot IDs P01–P05; no names, employer, or private source code in reports.
- A participant can decline or withdraw. Keep the mapping from contact to pseudonym separately and delete it after scheduling. Keep only consented, sanitized evidence; agree on retention and publication beforehand.

## Session
1. Record prior experience and exposure to public reference code. Assign A→B or B→A alternately. Use a fresh starter workspace for each task; 60-minute cap per independent assessment; identical allowed resources, environment, and rubric. Unaided means no coding agent, solution, tutor, or facilitator hints. AI-assisted professional mode is valuable but recorded separately.
2. Pre-assessment: define the customer's success criteria, fix the learner policy, run HTTP contracts, demonstrate a fault and explain one technical tradeoff. Record completion time using an external stopwatch (not test runtime), pass/fail, seven critical checks, and decision score.
3. Training: use the practice form, existing A/C/G labs where relevant and the mapped capstone activities. Document which activities were actually completed and any help. Do not show the post-task reference.
4. Post-assessment: switch form; use a fresh starter and a privately prepared variation or change request that was not present during practice. Ask the learner to demonstrate, explain, and modify the code without assistance. Document prior exposure and unsuccessful tasks. A/B fixtures differ, but share the same public contract; the private variant is necessary for stronger evidence.
5. Debrief: ask what blocked the learner, which explanations helped, which instructions were inaccurate or ambiguous, and what they would need to deploy safely in a real environment. Record direct feedback only with permission.
6. Reviewer: inspect the diff, observe the rerun and teach-back, verify critical checks independently, and record any assistance. Do not infer competence from a green reference test.

## Reviewer artifacts
- Task specification and scoped requirements.
- Git diff or sanitized patch; observed report JSON.
- Health check, incident response and simulated rollback record.
- Technical decision score 1–5 (1: cannot explain; 2: guided; 3: independent and accurate; 4: compares options and handles failure; 5: transfers to an unseen variation and explains business/security tradeoffs).
- Failure classification A–F (prerequisite, concept, implementation, environment, instruction, assessment).
- Separate local pilot dashboard entry with reviewer verification, assistance and time. Never put real participant evidence in GitHub or a public demo.

## Success metrics (proposed, not achieved)
- Independent completion: eligible paired post attempts passing all 18 contract checks and all critical checks / eligible paired post attempts. Report numerator, denominator, missing and unsuccessful attempts.
- Paired deployment-task time: mean of each successful pair's percentage change; explicitly disclose successful-pair count and time cap.
- Critical security pass: post attempts passing all seven critical checks / eligible paired post attempts.
- Decision quality: reviewer mean /5. Record exact rubric and reviewer consistency.
- Unseen modification: count learners independently completing reviewer-held change and explaining behavior; report separately from the public contract.

Initial targets: 80% independent completion, 30% paired time reduction, 100% critical pass, mean decision quality 4/5. Small uncontrolled pilot results are descriptive, not proof of causality or real-world transfer.

## Recruitment copy (send only to approved volunteers)
I'm piloting an independent technical enablement project for engineers learning to build and deploy AI-enabled systems. Would you be open to trying a synthetic enterprise deployment challenge and sharing candid feedback? The pilot includes an initial task, targeted practice and a follow-up task; each assessment is capped at 60 minutes. No employer data or proprietary code is used. Participation is voluntary, and any published results would be anonymized and shared only with your permission.

## Iteration log
For each finding record: finding ID, affected task, observed evidence, failure class, revision decision, owner, testable acceptance criterion, date, retest result. Prioritize integrity/security defects before UX changes. Publish only aggregate consented outcomes and limitations; retain zero as the participant count until real data is collected.
