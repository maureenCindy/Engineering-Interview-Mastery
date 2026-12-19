# VISION-001 — Engineering Interview Mastery: Product Vision

| Field | Value |
|---|---|
| Status | Approved by product owner |
| Version | 1.3 |
| Approval date | 2026-12-19 (contextual learning notes and delivery direction; prior v1.0 approved 2026-12-18) |
| Date | 2026-12-19 |
| Owner | Zaratech |
| Product | Engineering Interview Mastery (working name) |
| Source baseline | SYLLABUS-001 v1.0 |
| Related | PERSONAS-001, PRODUCT-SPEC-001, CONTENT-STRATEGY-001, COMPETENCY-001 |

## 1. Vision

Help experienced software engineers develop, demonstrate and communicate engineering capability at Senior, Staff and Principal levels, using a structured, evidence-oriented learning programme.

Engineering Interview Mastery is a professional engineering mastery programme with interview preparation as its primary use case. Flashcards are one learning mechanism, not the entire product. The desired outcome is a candidate who can explain a mechanism, reason about trade-offs, implement a correct solution, diagnose a realistic failure, independently verify results and communicate the impact of their decisions.

**Positioning:** A comprehensive, role-calibrated interview preparation programme for experienced backend, platform and distributed-systems engineers, grounded in Java 21/25, Kotlin/JVM and transferable engineering principles.

## 2. Problem and opportunity

These are product hypotheses to validate with prospective learners, not findings from completed market research.

Experienced engineers may have considerable practical experience while lacking a systematic way to identify knowledge gaps, explain mechanisms precisely under questioning, demonstrate correctness, and relate their own engineering decisions to scope and outcomes. Preparation resources may emphasize recall, algorithms or architecture independently rather than integrating all three with production diagnosis, verification and leadership.

The opportunity is to provide a coherent curriculum and a traceable path from study to practice to demonstrated preparation, without requiring the learner to assemble unrelated resources or memorize model answers.

## 3. Customer and scope

| Priority | Audience | Desired outcome |
|---|---|---|
| Primary | Experienced backend/software engineers preparing for Senior, Staff or Principal individual-contributor interviews | Identify gaps, improve technical depth, practise defensible decisions and communicate authentic experience. |
| Adjacent | Platform/SRE-adjacent engineers, experienced full-stack engineers with backend responsibilities and engineers transitioning to broader scope | Transfer principles across technologies and contexts; practise system-level and organization-level judgement. |
| Secondary | Hands-on solution architects, technically active engineering managers and internal technical-learning cohorts | Maintain or extend relevant engineering capability; support structured development conversations. |

Do not equate years of experience, job title or certification with demonstrated capability. The primary product is candidate-directed preparation, not a general-purpose beginner course or a hiring-decision system. Persona assumptions are separate from the competency framework.

## 4. Product pillars

| Component | Value | Finished-state evidence |
|---|---|---|
| Comprehensive curriculum | A reliable scope and learning map | Frozen baseline, approved objective inventory, prerequisite guidance and explicit supplemental scope. |
| Contextual learning notes | Learn engineering in context before testing recall | Concise approved notes explain backend relevance, indirect/direct use, decisions, trade-offs, production implications and examples; link to relevant practice. |
| Technical flashcards | Active recall and concise explanation | Original rich cards with model reasoning, counterexamples, follow-ups, alternative solutions and version-aware source references. |
| Authentic STAR practice | Ability to communicate genuine experience | Private prompts, evidence and reflection, role-calibrated probes, and guidance for gaps in experience. |
| Practical engineering exercises | Application and independent verification | Reproducible tasks, expected invariants, failure cases, candidate-owned evidence, reference solutions and limitations. |
| System design case studies | Judgement under ambiguity and failure | Requirements, scale and trade-offs, contracts, failure modes, rollout and verification; more than one defensible solution. |
| Mock interviews and readiness | Deliberate practice and actionable feedback | Representative loops with role-specific evidence criteria, observed gaps and suggested next study steps. |

The baseline remains the 68 modules of SYLLABUS-001 v1.0 (eight pillars). Coding and algorithms, low-level design, behavioral/technical leadership and integrated interview loops extend it as separately governed scope. Neither a flashcard count nor a study-progress percentage demonstrates syllabus or interview completeness.

## 5. Product principles

1. **Teach engineering in context, not technology in isolation.** Understand where a concept matters, when to apply or avoid it and how to reason about application behaviour before testing recall. **Evidence over memorization.** Require reasons, limits, counterexamples and appropriate independent verification, not recognition alone.
2. **One body of foundational knowledge, progressively broader scope.** Senior focuses on services/teams; Staff on systems/multiple teams; Principal on strategic and durable portfolio-level mechanisms. These are our anchors, not universal employer titles.
3. **Authentic experience only.** STAR (Situation, Task, Action, Result) plus our evidence/reflection prompts is used for real experience. Technical and hypothetical prompts use appropriate reasoning frameworks. No fictional candidate outcomes.
4. **Traceability before scale.** The frozen syllabus, versioned objectives and explicit reviewed mappings govern content completeness. AI may assist authoring, but human review and independent evidence govern correctness.
5. **Practical and accessible.** Support paced study, observable practice and reusable content. Design for individual self-study and future instructor-led use.
6. **Privacy and integrity.** Personal practice, scores and stories are private; employers' confidential material and proprietary interview questions do not enter the shared content bank.
7. **Technology depth without vendor lock-in.** The JVM stack is the initial anchor; distributed systems, architecture, security, testing and operations principles transfer. Do not suggest comprehensive coverage of every language, framework, speciality or company interview.

## 6. Delivery and long-term vision

| Stage | Outcome | Boundary |
|---|---|---|
| A — Calibrated content pilot | Module 1.01: reviewed objective denominator, assessments and reference practical; trial with representative learners or an independent reviewer | Review COVERAGE-001 and the pilot before bulk authoring. Current mappings are draft. |
| B — Curated early-access learning packs | Deliver reviewed modules and selected supplementary practice in useful formats; gather feedback | Declare the exact released modules, objectives, roles and limitations. Not a complete curriculum. Technology/platform choices remain open. |
| C — Complete curriculum release | All 68 module inventories and mappings pass approved coverage and practical/role/dimension gates; independently validate agreed supplemental tracks, mock loops and exports | A completeness claim must satisfy COVERAGE-001, FLASHCARD-SPEC-001 and release QA. |
| D — Interactive candidate experience | Search, structured plans, active recall and spaced review, private STAR story practice, labs, design scenarios, mock interviews and evidence-based gap reporting | A browser-based subscription learning portal is the intended product. Plan its workstream after conditional M01 development acceptance, in parallel with Pillar 1 draft content; full M01 D04–D06 remain required before first-pillar acceptance. Architecture, providers, pricing, hosting and publication require separate decisions. A restricted MVP may use approved partial content; paid early access requires the entire first pillar and platform plus release/commercial readiness. |

Content is maintained as versioned, portable repository records. A platform should consume the canonical content, not become an independently edited answer bank.

## 7. Relationship to Zaratech offerings

Engineering Interview Mastery supports individuals developing capability. Zaratech's AI-Native Engineering Capability initiative evaluates demonstrated engineering capability through practical, evidence-oriented assessments for organizations. Keep the products' purposes, rubrics, data, consent, releases and branding claims separate. Reuse general principles or explicitly licensed, independently reviewed content where appropriate; never transfer private candidate answers or assessment histories between products automatically.

On 2026-12-19 the product owner agreed to a subscription-based candidate web portal as the intended commercial direction, with early paid access targeted after the complete first pillar and platform MVP are accepted. Validate demand, willingness to pay, retention, learner usefulness, delivery/support cost and distribution rights before enabling checkout; pricing, plans, payment provider, launch date and actual market demand are not approved or established. Portable self-study packs remain a delivery capability; instructor-led training and optional coaching remain separate opportunities. Enterprise hiring assessment, hiring recommendations and certification are outside the initial product.

## 8. Success measures and constraints

| Measure | Interpretation |
|---|---|
| Approved baseline objective coverage | Content-bank completeness under COVERAGE-001; target 100% only for the approved baseline denominator. |
| Representative learning improvement | Paired or fresh-variant exercises before/after study, measured by dimension and comparable evidence mode, not rote memorization. |
| Candidate usefulness | Learners can identify priority gaps, explain decisions, practise effectively and understand next steps; collect consented qualitative feedback and task-completion observations. |
| Reliability of content | Technical/editorial review pass evidence, defects, turnaround and re-review after changed dependencies. |
| Delivery viability | Author/review effort, support demand and voluntary learner engagement; establish baselines in pilot before committing commercial targets. |

We do not promise a job offer, employer-specific interview coverage, a formally recognized credential, a universal readiness score or a reliable prediction of a hiring decision. The public development repository does not itself grant permission for reuse or distribution; agree licensing and commercial terms before a distributable release.

## 9. Product decisions to review

- Initial target personas, JVM-first focus and content-first path approved on 2026-12-18. Validate assumptions and determine release timing through the pilot.
- Validate learner demand and usability; prioritize delivery formats based on evidence.
- Decide audience access, ownership, licensing, subscription terms, price, payment provider and launch go/no-go separately. Public development source is not a paywall or an exclusivity promise; paid value must be the maintained learning experience and clearly stated service features.
- Product requirements and content strategy approved; the 2026-12-19 conditional acceptance authorizes limited module-sized drafts and portal definition while completing independent pilot review; no bulk generation or release before full pilot acceptance.

## 10. Governing references

- [Frozen syllabus and module catalogue](../../curriculum/syllabus-modules.md)
- [COMPETENCY-001](../framework/COMPETENCY-001.md)
- [FLASHCARD-SPEC-001](../specifications/FLASHCARD-SPEC-001.md)
- [COVERAGE-001](../planning/COVERAGE-001.md)
- [Pilot review pack](../planning/PILOT-1.01-review.md)
