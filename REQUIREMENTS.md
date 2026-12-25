# FDE Academy — Requirements Specification (JD Research)

**Project:** FDE Academy — an independent educational project for Vicky Yang / Wenjun Yang, inspired by public OpenAI job descriptions.
**Disclaimer:** FDE Academy is not an official OpenAI onboarding program, internal curriculum, partnership, or certification, and must never be represented as one.
**Prepared by:** JD Research Agent role (sequential role-based workflow; no independent parallel agents were launched for this artifact).
**Version:** 1.0.0

## 1. Retrieval metadata

| Field | Value |
| --- | --- |
| Retrieval date | 2026-12-25 (America/Los_Angeles) |
| Source 1 (primary curriculum development spec) | https://openai.com/careers/technical-curriculum-developer-san-francisco/ |
| Source 2 (target learner role spec) | https://openai.com/careers/forward-deployed-engineer-%28fde%29-sf-san-francisco/ |
| Retrieval method | WebFetch succeeded for both URLs (full page content returned; no 403/Cloudflare block). Cross-checked with a direct HTTP GET of the raw HTML (HTTP 200 for both); requirement text matched. WebSearch fallback was not needed for the JDs. |
| Verbatim snapshot | `/workspace/fde-academy-research/sources/JD_SNAPSHOTS.md` |
| Raw doc captures | `/workspace/fde-academy-research/sources/*.md` |
| Posting status | Both postings were live and returned full content on 2026-12-25. Postings can change; re-verify before each curriculum release and bump the version if text changes. |

### Assumptions and caveats

1. Requirement IDs are assigned by this project; the postings themselves do not number items. IDs follow posting order within each section.
2. Counts verified from the postings: TCD = 5 responsibilities (TCD-R1..R5) + 6 core qualifications (TCD-Q1..Q6) + 3 additional experience areas (TCD-A1..A3) = **14**. FDE = 9 responsibilities (FDE-R1..R9) + 8 qualifications (FDE-Q1..Q8) = **17**. The FDE posting has no "additional experience" section.
3. Two sentences in the FDE "About the role" narrative state role duties and success measures beyond the bullet lists. They are recorded as context items **FDE-C1** and **FDE-C2** so nothing is lost, and are counted separately from the 17 bullets.
4. Compensation, benefits, location/hybrid/travel statements, and EEO text are recorded as posting metadata only; they are not learning requirements.
5. The TCD posting describes what a *curriculum developer* must do. It is treated as the specification for how FDE Academy itself is designed and maintained (mapped to WP-01..WP-14). The FDE posting describes what the *learner* must become able to do (mapped to COMP-01..COMP-16).
6. Quoted text below is verbatim from the postings (typographic apostrophes normalized). Summaries are project paraphrases and are labeled as such.

## 2. Classification scheme (4-way)

| Classification | Meaning |
| --- | --- |
| **Direct job requirement** | Text stated in a JD (a responsibility, qualification, or valued experience). |
| **Derived engineering competency** | A capability the learner or the system must develop that is inferred from, but not literally stated as, a JD line (e.g., software engineering foundations, security review, evaluation engineering). |
| **Recommended instructional strategy** | A project design choice about *how* to teach or assess (backward design, worked examples, assessment modes, spaced reassessment). Not a JD requirement. |
| **Optional enrichment content** | Valuable but non-essential material that is not required to demonstrate a competency. |

Every JD item below is classified as a **Direct job requirement**. The derived, recommended, and optional items are listed separately in Section 5 so the four categories are never conflated.

## 3. Technical Curriculum Developer (SF) — structured extraction

Role of this JD in the project: **curriculum development specification** (what FDE Academy must be and how it must be built and maintained).

### 3.1 Responsibilities ("In this role, you will")

| ID | Verbatim text | Summary (paraphrase) | Classification | Work package(s) |
| --- | --- | --- | --- | --- |
| TCD-R1 | "Define the learning pathway: Translate role competencies into prerequisites, observable learning objectives, and a progression from foundational preparation to realistic customer delivery." | Build a competency-based pathway with prerequisites, observable objectives, and progression to customer delivery. | Direct job requirement | WP-01 |
| TCD-R2 | "Own the curriculum from design through delivery: Coordinate technical reviewers and delivery partners, manage dependencies, and use pilot findings to decide what to improve first." | Own the curriculum lifecycle; coordinate reviewers; manage dependencies; prioritize improvements from pilot findings. | Direct job requirement | WP-02 |
| TCD-R3 | "Build reliable, hands-on labs: Create tested examples covering Codex engineering workflows, API and tool integration, agent reliability, context and memory, and evaluation—with repeatable environments, clear setup and troubleshooting, and practice in defensive security review, permissions, and responsible deployment." | Build tested, reproducible labs across Codex workflows, API/tool integration, agent reliability, context/memory, evaluation, defensive security, permissions, responsible deployment. | Direct job requirement | WP-03 |
| TCD-R4 | "Make learning reusable: Adapt existing lessons and labs where they fit, create new material for gaps in the FDE role, and equip technical facilitators with guides and examples they can teach consistently." | Reuse/adapt existing material, fill FDE-specific gaps, produce facilitator guides for consistent delivery. | Direct job requirement | WP-04 |
| TCD-R5 | "Use evidence to improve learning: Look at what learners can do independently in practice and distinguish missing prerequisites, confusing instruction, and lab issues." | Use independent learner performance evidence; separate prerequisite gaps, instruction problems, and lab issues. | Direct job requirement | WP-05 |

### 3.2 Core qualifications ("You might thrive in this role if you")

| ID | Verbatim text | Summary (paraphrase) | Classification | Work package(s) |
| --- | --- | --- | --- | --- |
| TCD-Q1 | "Have a proven track record turning complex technical work into role-based learning, with clear objectives, realistic scenarios, reliable labs, and checks that show whether a learner can apply the skill." | Role-based learning with clear objectives, realistic scenarios, reliable labs, application checks. | Direct job requirement | WP-06 |
| TCD-Q2 | "Have a strong technical background, with hands-on experience building and deploying software or AI solutions and working with customers or delivery teams to scope requirements, explain technical tradeoffs, and evaluate results." | Hands-on building/deploying; customer scoping, tradeoff explanation, results evaluation. | Direct job requirement | WP-07 |
| TCD-Q3 | "Are an engaging teacher and clear writer who has worked credibly with engineers, explained technical decisions, and troubleshot live." | Teaching, technical writing, explaining decisions, live troubleshooting. | Direct job requirement | WP-08 |
| TCD-Q4 | "Regularly test the workflows you teach and know how to use learner feedback and evidence from practice to improve the experience." | Continuously test taught workflows; improve from feedback and practice evidence. | Direct job requirement | WP-09 |
| TCD-Q5 | "Work well across engineering, customer-facing teams, and learning or credential partners, with clear ownership and respect for the independence of assessment." | Cross-functional collaboration; clear ownership; assessment independence. | Direct job requirement | WP-10 |
| TCD-Q6 | "Thrive in an ambiguous, fast-paced environment and feel comfortable making decisions with limited authority." | Operating under ambiguity; decisions with limited authority. | Direct job requirement | WP-11 |

### 3.3 Additional experience areas ("Additional experience we value")

| ID | Verbatim text | Summary (paraphrase) | Classification | Work package(s) |
| --- | --- | --- | --- | --- |
| TCD-A1 | "Experience as a forward-deployed engineer, solutions engineer, or in a comparable customer-facing technical delivery role." | Customer-facing technical delivery experience (simulated in FDE Academy via customer engineering scenarios). | Direct job requirement (valued, not mandatory) | WP-12 |
| TCD-A2 | "Experience building reusable lab environments, evaluation workflows, or learning analytics for technical audiences." | Reusable lab infra, eval workflows, learning analytics. | Direct job requirement (valued, not mandatory) | WP-13 |
| TCD-A3 | "Experience designing role-based learning alongside an independent credential or certification program, or delivering technical education across live and self-paced formats." | Role-based learning with independent credentialing; multiple delivery formats. | Direct job requirement (valued, not mandatory) | WP-14 |

Note: "Additional experience we value" items are preferences in the posting, not minimum requirements. They are still accounted for (WP-12..WP-14) and classified as direct JD text.

## 4. Forward Deployed Engineer (FDE) - SF — structured extraction

Role of this JD in the project: **target learner role specification** (what the learner must be able to do).

### 4.1 Context items from "About the role" (narrative, not bullets)

| ID | Verbatim text | Classification | Maps to |
| --- | --- | --- | --- |
| FDE-C1 | "You will own discovery, technical scoping, system design, build, and production rollout, partnering directly with customer engineering and domain teams." | Direct job requirement | COMP-01, COMP-03, COMP-04 |
| FDE-C2 | "You will measure success through production adoption, measurable workflow impact, and eval-driven feedback that changes product and model roadmaps." | Direct job requirement | COMP-03, COMP-08, COMP-12 |

### 4.2 Responsibilities ("In this role you will")

| ID | Verbatim text | Classification | Primary competency | Part B item |
| --- | --- | --- | --- | --- |
| FDE-R1 | "Own technical delivery across multiple deployments from first prototype to stable production" | Direct job requirement | COMP-01 | B1 |
| FDE-R2 | "Build full-stack systems that deliver customer value and sharpen how we learn" | Direct job requirement | COMP-02 | B2 |
| FDE-R3 | "Embed closely with customer teams, understand their needs, and guide adoption of what you build" | Direct job requirement | COMP-03 | B3 |
| FDE-R4 | "Scope work, sequence delivery, and remove blockers early" | Direct job requirement | COMP-04 | B4 |
| FDE-R5 | "Make trade-offs between scope, speed, and quality; adjust plans to protect delivery" | Direct job requirement | COMP-05 | B5 |
| FDE-R6 | "Contribute directly in the code when progress or clarity depends on it" | Direct job requirement | COMP-06 | B6 |
| FDE-R7 | "Codify working patterns into tools, playbooks, or building blocks that others can use" | Direct job requirement | COMP-07 | B7 |
| FDE-R8 | "Share field feedback that helps Research and Product understand where the models succeed and where they can improve" | Direct job requirement | COMP-08 | B8 |
| FDE-R9 | "Keep teams moving through clarity and follow-through" | Direct job requirement | COMP-09 | B9 |

### 4.3 Qualifications ("You might thrive in this role if you")

| ID | Verbatim text | Classification | Primary competency | Part B item |
| --- | --- | --- | --- | --- |
| FDE-Q1 | "Bring 5+ years of engineering or technical deployment experience that includes customer-facing work" | Direct job requirement | COMP-01 (readiness report; experience cannot be substituted) | — (experience requirement) |
| FDE-Q2 | "Have scoped and delivered complex systems in fast-moving or ambiguous environments" | Direct job requirement | COMP-10 | B10 |
| FDE-Q3 | "Write and review production-grade code across frontend and backend using Python, JavaScript, or comparable stacks" | Direct job requirement | COMP-11 | B11 |
| FDE-Q4 | "Have built or deployed systems powered by LLMs or generative models and understand how model behaviour affects product experience" | Direct job requirement | COMP-12 | B12 |
| FDE-Q5 | "Simplify complexity and make fast, sound decisions under pressure" | Direct job requirement | COMP-13 | B13 |
| FDE-Q6 | "Communicate clearly with engineers, product teams, and customer stakeholders" | Direct job requirement | COMP-14 | B14 |
| FDE-Q7 | "Spot risks early and adjust without slowing down" | Direct job requirement | COMP-15 | B15 |
| FDE-Q8 | "Model calm and judgment when the stakes are high" | Direct job requirement | COMP-16 | B16 |

**Experience caveat (FDE-Q1):** The posting values 5+ years of engineering or technical deployment experience including customer-facing work. Completing FDE Academy does not replace that experience. The readiness report must describe demonstrated skills, remaining gaps, and experience that still requires real customer engagements. Simulation evidence is never presented as real client experience.

## 5. Derived, recommended, and optional items

These are **not** JD lines. They come from the project brief (Parts A–D) or from curriculum design judgment, and are labeled accordingly.

### 5.1 Derived engineering competencies

| ID | Item | Derived from | Competency |
| --- | --- | --- | --- |
| DER-01 | Software engineering foundations (Python, JS/TS, Git, CLI, HTTP, JSON, env vars, dependencies, SQL, testing, debugging, basic system design) | FDE-Q3, FDE-R6 (prerequisite skills) | COMP-17 |
| DER-02 | AI-assisted engineering workflow with verification of agent output (Codex) | TCD-R3 ("Codex engineering workflows"), FDE-R6 | COMP-18 |
| DER-03 | API integration engineering (auth, streaming, retries, rate limits, cost) | TCD-R3 ("API and tool integration"), FDE-Q4 | COMP-19 |
| DER-04 | Tool calling and MCP integration with permission boundaries | TCD-R3 ("tool integration", "permissions") | COMP-20 |
| DER-05 | Agent reliability engineering | TCD-R3 ("agent reliability") | COMP-21 |
| DER-06 | Context engineering, retrieval, and memory lifecycle | TCD-R3 ("context and memory") | COMP-22 |
| DER-07 | AI evaluation engineering | TCD-R3 ("evaluation"), FDE-C2 ("eval-driven feedback") | COMP-23 |
| DER-08 | Defensive security review, permissions, least privilege | TCD-R3 ("defensive security review, permissions"), FDE-Q7 | COMP-24 |
| DER-09 | Responsible deployment and operations | TCD-R3 ("responsible deployment"), FDE-R1 | COMP-25 |

### 5.2 Recommended instructional strategies

| ID | Strategy | Rationale |
| --- | --- | --- |
| STR-01 | Backward design from observable job performance | WP-06; objectives describe what the learner can build, explain, diagnose, evaluate, deliver |
| STR-02 | Diagnostic-driven foundations; skip content when mastery is demonstrated | WP-01, WP-03 Lab A |
| STR-03 | Worked examples → deliberate practice → fading scaffolding → independent transfer | WP-06 |
| STR-04 | Three assessment modes (guided practice; professional AI-assisted execution; independent understanding) | WP-10 |
| STR-05 | Mission-based organization around realistic FDE engagements (Meridian Industrial Systems capstone) | WP-06, WP-07, Part D |
| STR-06 | Teach-back and recorded technical walkthroughs | WP-08 |
| STR-07 | Spaced reassessment and retention checks | WP-14, Part E |
| STR-08 | Controlled fault injection for debugging practice | WP-03 Lab E |

### 5.3 Optional enrichment content

| ID | Item | Note |
| --- | --- | --- |
| ENR-01 | Voice/realtime agents (Agents SDK realtime) | Not required by either JD |
| ENR-02 | Sandbox agents in the Agents SDK | Useful for agent labs but not required |
| ENR-03 | Managed Agents API (OpenAI-hosted Codex harness) | Awareness only; SDK/Responses suffice for curriculum |
| ENR-04 | Computer use / hosted tools beyond file search and web search | Optional |
| ENR-05 | Validation with real, consenting external users (templates only) | WP-12 optional |
| ENR-06 | Multi-agent orchestration patterns beyond a single justified comparison | Use only when evaluation supports it |

## 6. Coverage statement

- TCD: 14/14 items assigned IDs and mapped to WP-01..WP-14.
- FDE: 17/17 bullet items assigned IDs; 16/16 Part B competencies covered by COMP-01..COMP-16; FDE-Q1 additionally drives the readiness report. Context items FDE-C1 and FDE-C2 are traced.
- Full mapping: `REQUIREMENTS_TRACEABILITY.csv`.
