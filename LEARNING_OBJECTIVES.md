# Learning Objectives

FDE Academy is an independent educational project. These objectives are observable and evidence-gated. Viewing content does not grant mastery.

## COMP-17 — Software engineering foundations

**Domain:** Engineering Foundations

**Job task:** Clone a customer-adjacent repository, set up its environment, run its tests, query its database, and make a small verified change.

**Observable skills:**
- Sets up a project from documented instructions
- Uses Git to isolate and review changes
- Writes and runs tests
- Debugs a failing test using evidence
- Explains request/response flow

**L3 objective:** Independently sets up, modifies, tests, and debugs a small service in Python or TypeScript.

## COMP-06 — Direct code contribution and technical debugging

**Domain:** Engineering Delivery

**Job task:** Reproduce a defect blocking a customer deployment, fix it in code, and prove the fix with tests.

**Observable skills:**
- Reproduces a bug reliably
- Isolates root cause
- Implements a minimal correct fix
- Adds a regression test

**L3 objective:** Independently reproduces, diagnoses, fixes, and tests a defect in an unfamiliar codebase.

## COMP-18 — AI-assisted engineering workflows (Codex) with verification

**Domain:** Engineering Delivery

**Job task:** Use a coding agent to implement a scoped change in a repository, review the diff, catch an incorrect change, and deliver a test-backed pull request.

**Observable skills:**
- Writes precise task specs
- Configures project instructions
- Reviews agent diffs critically
- Identifies incorrect or unsafe agent output
- Produces test-backed PRs

**L3 objective:** Independently specifies, supervises, verifies, and corrects agent-assisted changes.

## COMP-11 — Production-oriented code quality and review

**Domain:** Engineering Delivery

**Job task:** Review a pull request for a customer-facing service and improve code quality, tests, and error handling before release.

**Observable skills:**
- Writes maintainable code
- Reviews code for correctness, security, maintainability
- Adds meaningful tests
- Gives actionable review feedback

**L3 objective:** Independently writes and reviews production-quality frontend and backend code.

## COMP-19 — API integration engineering

**Domain:** Applied AI Engineering

**Job task:** Integrate the Responses API into a backend service with authentication, structured outputs, streaming, retries, timeouts, and usage tracking.

**Observable skills:**
- Authenticates securely
- Parses structured responses
- Handles streaming
- Implements retries/timeouts
- Logs usage and estimates cost

**L3 objective:** Independently builds a robust integration with structured output, error handling, retries, and timeouts.

## COMP-12 — LLM application development and model behavior

**Domain:** Applied AI Engineering

**Job task:** Design an LLM feature for a customer workflow, choose model and prompting strategy, and explain how nondeterminism, refusals, and latency affect users.

**Observable skills:**
- Selects appropriate model for task and budget
- Designs prompts/instructions
- Anticipates model failure modes
- Explains model behavior impact on UX

**L3 objective:** Independently builds an LLM-powered feature and explains its model-behavior risks.

## COMP-20 — Tool calling and MCP integration

**Domain:** Applied AI Engineering

**Job task:** Give an assistant tools to search a synthetic knowledge base and read/update a mock ticketing system, with schema validation and approval for writes.

**Observable skills:**
- Defines clear tool schemas
- Validates tool inputs
- Executes tools safely
- Implements approval for consequential writes
- Handles tool errors

**L3 objective:** Independently builds an agent with validated tools and an MCP integration including write approvals.

## COMP-22 — Context engineering, retrieval, and memory

**Domain:** Applied AI Engineering

**Job task:** Design retrieval and context construction for a documentation assistant and decide whether persistent memory is justified.

**Observable skills:**
- Constructs grounded context
- Implements retrieval
- Cites sources
- Manages session state
- Evaluates context strategies

**L3 objective:** Independently builds grounded retrieval with citations and session state.

## COMP-21 — Agent engineering and reliability

**Domain:** Applied AI Engineering

**Job task:** Build an agent workflow that decomposes a support task, uses tools, handles failures with retries and timeouts, and escalates to a human.

**Observable skills:**
- Designs agent loop with stopping conditions
- Implements retries and idempotency
- Adds escalation
- Traces runs
- Diagnoses injected faults

**L3 objective:** Independently builds a reliable agent workflow with retries, timeouts, stopping, and escalation.

## COMP-23 — AI evaluation engineering

**Domain:** Applied AI Engineering

**Job task:** Build an evaluation harness with a versioned golden dataset, measure a baseline, make a controlled change, and report tradeoffs.

**Observable skills:**
- Defines eval objectives and metrics
- Builds versioned datasets
- Implements graders
- Runs baseline and comparisons
- Analyzes failures

**L3 objective:** Independently builds and runs an eval harness with baseline and regression comparison.

## COMP-24 — Defensive security review and permissions

**Domain:** Security and Operations

**Job task:** Threat-model a training application, identify vulnerabilities such as prompt injection or missing authorization, and remediate them.

**Observable skills:**
- Builds a threat model
- Identifies vulnerabilities in provided code
- Remediates and verifies fixes
- Applies least privilege

**L3 objective:** Independently threat-models and remediates vulnerabilities in a training application.

## COMP-25 — Responsible deployment and operations

**Domain:** Security and Operations

**Job task:** Deploy a full-stack assistant to a staging-like environment with configuration, monitoring, rollback plan, and operational documentation.

**Observable skills:**
- Deploys reproducibly
- Configures via environment
- Adds health checks and monitoring
- Executes rollback
- Writes runbooks

**L3 objective:** Independently deploys with configuration, monitoring, and documented procedures.

## COMP-02 — Full-stack engineering and customer value creation

**Domain:** Engineering Delivery

**Job task:** Build a full-stack assistant (frontend, backend, persistence, AI integration) that addresses a measured customer workflow problem.

**Observable skills:**
- Implements frontend and backend
- Persists data
- Integrates AI
- Connects features to user needs

**L3 objective:** Independently builds a working full-stack AI application tied to a user need.

## COMP-01 — End-to-end technical delivery from prototype to stable deployment

**Domain:** Engineering Delivery

**Job task:** Take a customer use case from prototype through evaluated, secured, deployed, and handed-off system.

**Observable skills:**
- Plans delivery stages
- Moves prototype to stable deployment
- Meets acceptance criteria
- Hands off with documentation

**L3 objective:** Independently delivers a simulated deployment from prototype to stable, documented handoff.

## COMP-03 — Customer discovery, collaboration, and adoption

**Domain:** Customer Delivery

**Job task:** Interview simulated customer stakeholders, define the real problem and baseline, and plan adoption.

**Observable skills:**
- Asks useful discovery questions
- Separates stated requests from underlying needs
- Defines baseline
- Plans adoption

**L3 objective:** Independently conducts discovery with simulated stakeholders and produces problem definition and adoption plan.

## COMP-04 — Technical scoping, sequencing, and blocker management

**Domain:** Customer Delivery

**Job task:** Turn discovery findings into technical scope, acceptance criteria, sequenced plan, and blocker log.

**Observable skills:**
- Writes testable acceptance criteria
- Sequences work by dependency and risk
- Identifies blockers early
- Defines out of scope

**L3 objective:** Independently scopes and sequences a delivery with acceptance criteria and blocker plan.

## COMP-05 — Tradeoffs between delivery speed, scope, and quality

**Domain:** Customer Delivery

**Job task:** Respond to a mid-engagement scope change by proposing options and adjusting the plan.

**Observable skills:**
- Identifies tradeoffs
- Proposes options with consequences
- Adjusts plans
- Documents decisions

**L3 objective:** Independently makes and documents tradeoff decisions that protect delivery.

## COMP-07 — Reusable tools, playbooks, and engineering patterns

**Domain:** Engineering Delivery

**Job task:** Extract a repeated integration pattern from the capstone into a documented, tested building block.

**Observable skills:**
- Identifies reusable patterns
- Builds parameterized tools
- Documents usage
- Tests components

**L3 objective:** Independently creates a reusable, documented, tested building block.

## COMP-08 — Field feedback to Research and Product based on evidence

**Domain:** Customer Delivery

**Job task:** Turn evaluation failures and customer observations into a structured product/model feedback report.

**Observable skills:**
- Collects field evidence
- Classifies failures
- Writes actionable feedback
- Separates anecdote from pattern

**L3 objective:** Independently produces evidence-backed feedback with reproducible examples.

## COMP-09 — Clear ownership, coordination, and follow-through

**Domain:** Customer Delivery

**Job task:** Coordinate simulated engineering, security, and operations stakeholders with clear owners, updates, and closed action items.

**Observable skills:**
- Clarifies ownership
- Publishes clear status
- Follows through on actions
- Escalates appropriately

**L3 objective:** Independently coordinates a simulated engagement with clear ownership and follow-through.

## COMP-10 — Delivery in ambiguous technical environments

**Domain:** Judgment and Communication

**Job task:** Start a delivery with incomplete requirements, state assumptions, and adapt as new information arrives.

**Observable skills:**
- Identifies unknowns
- States assumptions
- Makes reversible decisions
- Adapts plans on new evidence

**L3 objective:** Independently delivers in an ambiguous scenario with documented assumptions.

## COMP-14 — Technical and stakeholder communication

**Domain:** Judgment and Communication

**Job task:** Present architecture and results to simulated executives and engineers, tailoring depth to each audience.

**Observable skills:**
- Explains technical decisions in English
- Tailors to audience
- Writes clear documentation
- Communicates limitations

**L3 objective:** Independently explains a system and decisions clearly to technical and non-technical audiences.

## COMP-15 — Risk identification and adaptation

**Domain:** Judgment and Communication

**Job task:** Identify security, data, delivery, and adoption risks in a deployment plan and adapt mitigations.

**Observable skills:**
- Identifies risks early
- Prioritizes risks
- Adapts plans
- Communicates risks

**L3 objective:** Independently identifies and mitigates risks in a delivery scenario.

## COMP-13 — Decision-making under pressure

**Domain:** Judgment and Communication

**Job task:** Respond to a simulated production incident or urgent customer escalation with a timely, sound decision.

**Observable skills:**
- Triages quickly
- Simplifies the problem
- Decides within time box
- Communicates status

**L3 objective:** Independently makes sound, timely decisions in a pressure scenario.

## COMP-16 — Professional judgment during consequential decisions

**Domain:** Judgment and Communication

**Job task:** Decide whether to enable an automated write action in a customer workflow, weighing safety, customer impact, and reversibility.

**Observable skills:**
- Frames stakes
- Weighs options
- Escalates consequential risks
- Remains clear and calm

**L3 objective:** Independently makes and justifies a consequential decision with appropriate safeguards.

