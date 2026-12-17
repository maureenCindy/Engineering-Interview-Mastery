# COMPETENCY-001 — Interview competency and assessment framework

| Field | Value |
|---|---|
| Status | Approved |
| Version | 1.0 |
| Date | 2026-12-18 |
| Owner | Zaratech |
| Baseline | SYLLABUS-001 v1.0 |
| Related | FLASHCARD-SPEC-001 v1.0, COVERAGE-001 |

## 1. Purpose and assessment boundaries

Assess observable senior, staff and principal engineering capability, not job title, years of experience, confidence, memorization or code volume. These are programme-specific role anchors; titles and expectations vary across employers. Technical depth remains necessary at every level. A single technical answer is not sufficient to establish an overall role level.

The framework applies to technical recall, hypothetical designs, code and diagnostic exercises, verification activities, and authentic behavioral or technical-leadership questions. STAR is used for past experiences; it is not required for a technical definition or hypothetical design.

## 2. Five technical competency dimensions

| Dimension | Observable evidence |
|---|---|
| Understand | Explains mechanisms, assumptions, limits and failure modes accurately; distinguishes guarantees from implementation details. |
| Design | Clarifies requirements and invariants, chooses and justifies alternatives against constraints, risk, cost and lifecycle. |
| Implement | Produces or reviews maintainable, correct code/configuration, with explicit contracts, failure handling and tests. |
| Diagnose | Forms competing hypotheses, independently checks evidence, mitigates safely and establishes an evidence-backed root cause. |
| Verify | Establishes invariants and independent checks, tests adverse cases and recovery, and communicates limitations and remaining uncertainty. |

## 3. Role anchors by competency

| Dimension | Senior — service/team | Staff — multi-team/system | Principal — organization/portfolio |
|---|---|---|---|
| Understand | Explain mechanisms and service-level consequences; identify relevant version or workload limits. | Trace interactions across runtime, data, services and team boundaries; identify systemic constraints. | Evaluate technical capabilities and limits across a portfolio; translate deep understanding into strategic standards and direction. |
| Design | Independently design a reliable service with explicit invariants, trade-offs and operational needs. | Resolve cross-service design conflicts and contracts; drive adoption of reusable architecture and evolutionary changes. | Set organization-scale architecture direction, prioritize investment, govern exceptions and plan staged evolution. |
| Implement | Deliver correct, maintainable changes with meaningful tests and operational controls. | Implement or guide critical shared capabilities, improve integration contracts and remove recurring implementation hazards. | Demonstrate depth on critical implementation decisions; create durable engineering mechanisms, standards and guardrails rather than personally coding every service. |
| Diagnose | Reproduce and resolve ambiguous production failures using independent evidence; mitigate safely. | Lead cross-team investigation, identify systemic causes and prevent recurring classes of incidents. | Prioritize portfolio-wide reliability or security risks, establish diagnostic practices and drive evidence-based long-term remediation. |
| Verify | Demonstrate correctness of a change with adverse-case, recovery and regression evidence. | Establish shared verification patterns, quality gates and cross-service assurance with measured adoption. | Establish organization-scale assurance strategy, risk-based standards, exception review and durable outcome measurement. |

These boundaries demonstrate increasing scope, autonomy, ambiguity and sustained impact; they are not job-title tests or a reason to infer capability that was not observed. An individual recall card may assess the same foundational mechanism across all three levels and legitimately provide no staff/principal scope evidence. Use appropriate cross-team, design or behavioral follow-ups to assess broader scope.

## 4. Cross-cutting assessment lenses

The five technical dimensions remain the primary competency model. The following four lenses complement them; apply each where relevant to the prompt and never use them as additional numerical scores.

| Lens | Observable indicators | Red flags |
|---|---|---|
| Engineering judgement | Identifies constraints, credible alternatives, reversibility, risk, trade-offs and conditions for revisiting a decision. | Unsupported certainty; pattern or technology selection without context; ignoring meaningful failure modes. |
| Technical leadership | Aligns stakeholders, communicates decisions, resolves disagreement constructively, mentors and enables adoption; scope appropriate to level. | Claiming credit without clarifying contribution; dictating adoption without addressing constraints or objections; authority substituted for evidence. |
| Business impact | Connects engineering decisions to customer outcomes, reliability, risk, cost or delivery; uses honest baseline and outcome measures when available. | Vanity metrics; invented measures; unqualified causal claims; ignoring cost or customer impact. |
| Accountability | Owns decisions and mistakes, identifies personal contribution, independently verifies claims, communicates uncertainty and follows through on prevention. | Fabricated experience or evidence; concealment of material risks; relying on AI output or a happy-path test as proof. |

These lenses apply across technical, design and STAR questions. Assess impact at the appropriate scope; do not require organization-wide adoption evidence for a single concept question.

## 5. Ordinal performance and evidence

Assign ratings for each applicable dimension based on the evidence actually observed.

| Rating | Meaning |
|---|---|
| Not observed | No adequate observation for that dimension; not zero and not evidence of failure. |
| Developing | Partial or incorrect reasoning, major gaps or substantial guidance required. |
| Advanced | Correct explanation or implementation in a defined problem with key checks; limited evidence under ambiguity. |
| Senior | Independently demonstrates the relevant capability at service/team scope in a representative problem. |
| Staff | Demonstrates deeper cross-system or cross-team scope, influence and durable outcomes where relevant. |
| Principal | Demonstrates organizational/portfolio scope, strategic judgement and durable technical mechanisms where relevant. |

Record each dimension separately, along with the prompt/card revision, evidence or answer excerpt, applicable level anchors, observed gaps, and uncertainty. Distinguish Not observed from Not applicable to this prompt (the latter is a prompt-design designation, not a performance rating). Do not sum, average or rank the ordinal labels. Do not infer a job level from a flashcard recall score, title or rehearsed answer.

### Evidence modes

- **Recall/explanation:** establishes understanding when the response accurately explains the mechanism and its boundaries. It does not by itself prove production impact or implementation ability.
- **Hypothetical design/diagnostic:** establishes reasoning about a supplied problem; assumptions and unverified outcomes remain explicitly hypothetical.
- **Practical exercise:** candidate code, tests, traces, profiles, logs or other authorized artifacts support demonstrated implementation, diagnosis or verification. A passing test alone is not conclusive.
- **Behavioral STAR self-report:** a candidate's own real situation, task, action and result, with evidence and reflection. Ask for personal contribution, honest measurements, alternatives and what they learned. A credible report is not the same as independently corroborated production evidence. Do not solicit confidential employer evidence or private candidate data in this public repository.

Technical claims in the canonical card bank must have suitable references or test evidence. Candidate mastery and the correctness of an authored answer are separate assessments; neither substitutes for the other.

### Strong answer and follow-up criteria

A strong answer is technically accurate, answers the actual prompt, states relevant assumptions, identifies meaningful limits/failures, and uses the appropriate evidence mode. Design and leadership responses should explain alternatives and scope; diagnostic and verification responses should distinguish hypotheses from confirmed facts.

Each rich card supplies explicit must-have indicators, acceptable alternatives, probes and material red flags as required by FLASHCARD-SPEC-001. Follow-up answers may change the observed dimension or level only when the new evidence supports it. A material safety, security or correctness defect is recorded as a gap rather than offset by polished storytelling. Reviewers should calibrate against representative examples; disagreement and uncertainty are recorded, not hidden in a numerical aggregate.

An overall senior/staff/principal readiness conclusion requires a representative set of observations across relevant technical dimensions and scope/leadership expectations. This bank supports preparation and structured evaluation, not a guarantee of hiring or a substitute for an employer's assessment.

## 6. Leadership taxonomy

Ownership, customer impact, evidence-driven investigation, judgement under ambiguity, constructive disagreement, simplification, high standards, technical strategy, mentorship, accountability, delivery, cost efficiency and responsible engineering.

Leadership cues are transferable and inspired by public practices including STAR, not proprietary hiring questions or an official employer rubric. A real story may demonstrate multiple competencies, but do not double-count outcomes that were not observed. Use authentic stories and evidence/reflection; fictional illustrative solutions are permissible only when labeled hypothetical.

## 7. Use in card authoring

Every assessment artifact identifies applicable technical dimensions and target role levels; leadership competencies and cross-cutting lenses are applied where relevant. The expected indicators and follow-ups must show what is sufficient for the particular prompt and role scope, including alternate valid approaches and limits. Coverage is assessed against source objectives under COVERAGE-001, not by candidate performance ratings.
