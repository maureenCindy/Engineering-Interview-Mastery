# PERSONAS-001 — Target audience and learner personas

| Field | Value |
|---|---|
| Status | Approved by product owner — persona hypotheses remain to be validated |
| Version | 1.0 |
| Approval date | 2026-12-18 |
| Date | 2026-12-18 |
| Owner | Zaratech |
| Related | VISION-001 v1.0, PRODUCT-SPEC-001, COMPETENCY-001 v1.0 |

## 1. Audience definition

The initial customer is an experienced software engineer investing in individual-contributor interview preparation. Start with backend/platform/distributed systems and backend-oriented full-stack engineers who already understand programming fundamentals and have some real-world delivery experience. The technical anchor is Java 21/25, Kotlin/JVM and related backend systems; transferable principles apply outside the stack.

The profiles below are **fictional archetypes**, not researched demographics or actual candidate records. Target level means the role a learner is preparing for, not a level already demonstrated. Prior job titles and years of experience may inform a study plan but never determine readiness.

### Audience priority

| Segment | Priority | Product boundary |
|---|---|---|
| Experienced engineers targeting Senior | Core | Service/team ownership, technical depth, reliability and independent evidence. |
| Senior or Staff engineers targeting Staff | Core | Cross-team architectural influence, reusable capabilities and systemic failures. |
| Staff/Principal candidates targeting Principal | Core | Portfolio-wide risk, technical direction, governance and durable outcomes. |
| Backend-oriented full-stack, cloud/platform engineers | Adjacent | Same transferable objectives; clearly disclose stack-specific gaps. |
| Hands-on architects, engineering managers, internal learning cohorts | Secondary | Use relevant modules and role prompts, not an IC-level certification or people-management curriculum. |
| New programmers and specialized non-backend candidates | Not initial focus | Provide prerequisite guidance; avoid claiming full junior, frontend, mobile, data, ML or security-specialist coverage. |
| Recruiters and hiring panels seeking candidate screening | Not initial focus | Distinct use case of an assessment product; preparation evidence cannot be automatically reused as a hiring decision. |

The learner may self-pay, be sponsored by an employer, or use training provided by Zaratech. A future purchaser/administrator is not necessarily the learner and must not gain private story or practice access without a separately defined, consent-aware arrangement.

## 2. Persona S — Senior engineer seeking technical depth

**Context:** An experienced individual contributor who can implement services independently but wants to strengthen runtime, consistency, networking, security and failure-analysis knowledge, or return to interviewing after years in one stack.

**Job to be done:** When preparing for a Senior interview, help me identify important technical gaps and practise explaining, implementing and verifying reliable solutions under realistic constraints.

| Need | Product response |
|---|---|
| Limited time around delivery responsibilities | Goal-driven study plan, concise answers, review queue, resumable module progression and targeted references. |
| Can use frameworks but struggles to explain internals | Mechanism-focused cards with incorrect assumptions, examples and deeper follow-ups. |
| Needs realistic problem-solving practice | Bounded implementation, controlled concurrency and production diagnosis exercises with explicit oracles. |
| Needs to explain own contribution | Authentic STAR prompts, evidence/reflection and practice probes for ownership and outcomes. |

**Representative prompt:** Two requests race a non-atomic check-and-update against a balance. Explain the failure, correct the implementation and verify the invariant under concurrency.

**Meaningful preparation evidence:** Mechanism explained correctly, working repair or defensible implementation, adverse-case evidence and clear limitations, plus authentic service/team examples.

**Avoid:** Treating a recalled definition or one successful test as proof of Senior readiness.

## 3. Persona T — Staff candidate expanding influence

**Context:** A strong Senior or existing Staff engineer who has delivered complex services and needs to articulate decisions across multiple teams, integration boundaries and evolution of shared capabilities.

**Job to be done:** When targeting Staff scope, help me connect technical depth to system-wide decisions, stakeholder alignment, shared engineering mechanisms and prevention of repeated problems.

| Need | Product response |
|---|---|
| Deep expertise in one service may not show broader judgement | Cross-service design variants, explicit invariants, contract evolution and migration scenarios. |
| Difficult to describe influence without formal authority | STAR evidence prompts for disagreement, adoption, personal contribution and measured results. |
| Needs credible trade-off practice | Scenario alternatives with constraints (reliability, latency, cost, risk, delivery), reversibility, rollout and verification. |
| Wants feedback on scope, not generic correct answers | Staff-specific probes and indicators; distinction between a service fix and a cross-system mechanism. |

**Representative prompt:** Several services have duplicate-charge faults after retries. Establish a shared idempotency contract, demonstrate how it handles concurrent attempts and failure/recovery, and guide adoption across owners.

**Meaningful preparation evidence:** Correct system-level reasoning, explicit responsibility boundaries, rollout, integration checks, handling disagreement and credible adoption/outcome evidence appropriate to the prompt.

**Avoid:** Merely relabeling a Senior recall question as Staff or requiring a fabricated organization-wide story.

## 4. Persona P — Principal candidate developing strategic technical judgement

**Context:** An experienced Staff/Principal candidate with leadership experience whose role involves setting direction across systems, making investments and resolving portfolio-level technical risks. Wants to retain deep technical credibility rather than answer exclusively in strategic language.

**Job to be done:** When targeting Principal scope, help me build a defensible technical direction, prioritize investments, demonstrate depth on critical decisions and articulate sustained organizational outcomes.

| Need | Product response |
|---|---|
| Technical details and organizational strategy are often prepared separately | Shared foundation plus deeper portfolio cases; require the underpinning mechanism and the strategic decision. |
| Needs risk-based governance rather than mandates | Standards, exceptions, phased migrations, accountability, competing objectives and evidence-driven reassessment. |
| Hard to communicate impact at scale | Authentic stories with baseline, personal contribution, stakeholder trade-offs, adoption, resulting outcomes and uncertainty. |
| Wants to know what has not been demonstrated | Dimension-level evidence and Not observed markers; role-calibrated loop with actionable next steps. |

**Representative prompt:** A business-critical portfolio has recurring transaction-correctness defects. Prioritize remediation and investment, set a durable engineering policy, define exceptions and adoption mechanisms, and explain how you will independently verify impact across services.

**Meaningful preparation evidence:** Credible depth on the critical invariant, organization-scale priorities and durable mechanisms, trade-offs, accountable ownership, outcome measurement and uncertainty.

**Avoid:** Treating job title, confident strategy language or a large proposed architecture as Principal readiness.

## 5. Shared user needs and variation

| Cross-cutting need | Senior emphasis | Staff emphasis | Principal emphasis |
|---|---|---|---|
| Technical knowledge | Mechanism and service boundary | Interactions across systems | Technology limits and strategic standards |
| Design | Robust service | Cross-service agreements | Portfolio evolution and governance |
| Implement | Correct feature/change | Shared capabilities and integration | Critical implementation judgement and durable guardrails |
| Diagnose | Investigate a failure | Prevent recurring classes across teams | Prioritize systemic risks and resilience strategy |
| Verify | Invariant and adverse tests | Shared verification mechanisms | Organization-scale assurance and measurable adoption |
| Behavioral story | Personal ownership and outcomes | Influence across teams | Strategy, governance and sustained outcomes |

These are relative scope anchors from COMPETENCY-001, not universal hiring thresholds. Shared concepts should appear once where possible. Role filters should surface suitable probes and exercises without hiding prerequisites necessary for a higher level.

## 6. Candidate journey

| Stage | Learner question | Product capability | Evidence of usefulness |
|---|---|---|---|
| Choose | What role, stack and preparation objective matter? | Select a target level, available time, interests and current confidence; permit changes. | Learner understands scope and limitations. |
| Discover | What am I missing? | Self-assessment and representative diagnostic practice, with Not observed separate from incorrect. | Gaps and priorities are meaningful rather than guessed from title. |
| Plan | What should I study next? | Explain priorities and prerequisite suggestions, with manual overrides. | Learner can choose a realistic schedule. |
| Learn and recall | Can I explain the concept unaided? | Front/back recall, explanatory guide, indicated versions, references, spaced review. | Fresh prompt or variant demonstrates understanding beyond recognition. |
| Apply | Can I solve and independently verify a representative problem? | Practical tasks, system design, troubleshooting, candidate evidence and feedback. | Check invariant, alternative, adverse-case reasoning, recovery and limitations. |
| Tell | Can I communicate real experience appropriately? | Private STAR story workspace or offline worksheet; probes matched to role. | Candidate reports personal action, outcome and uncertainty truthfully. |
| Simulate | Can I combine capabilities in an interview? | Time-boxed mock loop, rubric and evidence-linked feedback. | Observed strengths/gaps across applicable dimensions; no false inference from absent evidence. |
| Iterate | What is my next priority? | Targeted review plan and refresh changed/version-sensitive content. | Learner can act on feedback and repeat with new variants. |

## 7. Constraints and access needs

- Learners may have full-time work, interrupted sessions and varied preparation deadlines; support manageable units, saved private progress where a platform exists, and offline/distributable content where licensed.
- Treat reading, accessibility, device and connectivity preferences as design constraints; verify usability with prospective learners, not assumptions.
- Some learners cannot disclose employer-specific details or cannot truthfully answer a particular behavioral prompt. Allow anonymized details, honest evidence limits, a related authentic story or hypothetical technical practice distinctly labeled.
- Stated confidence and card-review completion are not capability evidence. Do not invent an inferred role based on credentials, years, location, language accent or job title.
- User-generated evidence must remain private by default, with explicit permission and purpose-bound sharing if a later feature enables coaching. The public repository holds shared prompts and reference material, not candidate records.

## 8. Research and validation plan

Conduct discovery and pilot sessions with a small, diverse set of consenting prospective learners from all three target levels and, separately, potential training sponsors. The sample size and timeline are open until recruitment constraints are known.

Test hypotheses:

1. Learners value integrated technical, practical and behavioral preparation more than a recall-only deck.
2. The proposed role anchors and probes are understandable, distinguish scope, and do not misrepresent employer titles.
3. A module-local pack is a useful unit of study; concise recall plus a richer guide avoids information overload.
4. Candidates can interpret coverage, private study progress and demonstrated performance as different concepts.
5. Participants can start a practical exercise and obtain meaningful feedback without disclosing confidential information.
6. Learners can identify a next action after a mock or diagnostic session.
7. Willingness to pay and preferred formats justify any additional platform cost.

Capture task success, obstacles, qualitative feedback and self-reported usefulness; test fresh exercises where possible. Collect only consented, necessary data and keep it outside this public repo. Document anonymized research findings and revise personas through versioned decisions; do not invent results or claim representativeness from a small sample.

## 9. References

- [Product vision](VISION-001.md)
- [Competency and role anchors](../framework/COMPETENCY-001.md)
- [Pilot review pack](../planning/PILOT-1.01-review.md)
