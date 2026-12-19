# FLASHCARD-SPEC-001 — Flashcard Design Specification

| Field | Value |
|---|---|
| Status | Approved |
| Version | 1.0 |
| Approval date | 2026-12-17 |
| Date | 2026-12-17 |
| Owner | Zaratech |
| Baseline | SYLLABUS-001 v1.0 |
| Related | COMPETENCY-001, COVERAGE-001 |

## 1. Purpose

Build an original, evidence-oriented question bank preparing experienced engineers for senior, staff and principal interviews. Support active recall, spoken technical explanations, scenario reasoning, code review, system design and authentic behavioral stories. Teach mechanisms and trade-offs, not memorized scripts.

## 2. Scope

The curriculum contains eight pillars and 68 modules. Coding/algorithms, low-level design, integrated system design, and behavioral/leadership topics supplement this baseline as explicitly tagged interview tracks. All assessable subtopics must be traceable to reviewed cards or assessment artifacts. No claim of universal employer-specific interview coverage is made.

## 3. Card types

| Type | Candidate task | Answer approach |
|---|---|---|
| CONCEPT | Explain underlying mechanisms and boundaries | Definition, mechanism, implications, example, limitation |
| COMPARE | Select among alternatives | Constraints, alternatives, trade-offs, choice, reassessment |
| IMPLEMENT | Write, inspect or repair code/configuration | Contract, solution, complexity, edge cases, tests |
| DIAGNOSE | Investigate a realistic malfunction | Symptoms, hypotheses, independent evidence, mitigation, diagnosis, regression |
| DESIGN | Architect a system or component | Requirements, invariants, constraints, proposal, trade-offs, failure modes, verification |
| VERIFY | Independently substantiate correctness | Claim, invariant, oracle, test/fault cases, evidence, limitations |
| BEHAVIORAL | Describe an actual past experience | STAR + evidence/reflection |
| LEADERSHIP | Drive multi-team or organization-wide change | STAR for experience; decision and adoption framework for hypothetical design |

STAR means Situation, Task, Action, Result. Evidence and reflection are our additions, not official Amazon practices. Actual story answers must come from the candidate. A fictional scenario may have an illustrative solution only if labeled as such; never fabricate a candidate's metrics, employers or experience.

## 4. Content contract

One rich card per JSON object or versioned Markdown document; rich canonical schema and formal JSON validation to be finalized before production generation. Exportable front/back text must stay concise; longer technical answers, rubrics and interviewer probes belong in the associated guide.

Required rich-card fields:

- `id`: stable globally unique ID, e.g. `P01-M01-CONCEPT-001`. Never recycle an ID.
- `revision`, `status`: draft/reviewed/approved/retired; retain history.
- `pillar_id`, `module_id`, `objective_ids`: source mapping; additional-track IDs when not syllabus-derived.
- `type`, `target_levels`: Senior/Staff/Principal or multiple, with level-specific expectations.
- `prompt`: one primary ask. Indicate actual experience vs hypothetical case.
- `recall_answer`: concise review answer; for behavioral cards use prompts/indicators rather than a canned story.
- `answer_framework`, `expected_indicators`: essential reasoning and evidence points.
- `follow_ups`: escalating interviewer probes, with mapped expected indicators.
- `red_flags`: substantive misconceptions or missing safety/correctness boundaries.
- `competency_dimensions`: understand/design/implement/diagnose/verify as applicable.
- `leadership_competencies`: apply only when relevant.
- `references`: authoritative sources with section/version and date where applicable.
- `technology_scope`: JDK 21/25, Kotlin, Spring, DB/broker version or vendor-neutral scope.
- `verification`: appropriate independent evidence or accepted answer limitations.

Optional: scenario IDs, snippets, diagrams, tests, alternate valid solutions, timebox, misconception tags, difficulty and prerequisite IDs.

Personal practice responses, scores and review progress must remain outside the shared content repository.

## 5. Answer quality

- Distinguish fact, hypothesis, evidence and recommendation.
- Include failure modes, real constraints and alternative valid paths.
- Follow-ups deepen, rather than merely repeat, the question.
- Technical cards must distinguish versions, implementation-specific behavior and preview features.
- Don't require STAR for definitions, code exercises or hypothetical architecture design. Do require personal contribution and authentic results for experience-based prompts.
- Use design/diagnostic cards to exercise judgment; do not require a single architecture when multiple defensible options exist.
- Include independent verification of AI-proposed claims, tests, profiles, logs or source behavior where applicable.

## 6. Coverage and review

Every module maps to a set of atomic, reviewable learning objectives. Every objective must map to at least one approved card or assessment exercise. Across each module, plan to exercise all five competency dimensions unless a documented rationale records why one belongs in an integrated assessment. At least 340 dimension-card slots (68 × 5) are a planning starting point, not a required number of unique cards or a proof of coverage.

A technical reviewer verifies correctness and applicability, and an editorial reviewer verifies prompt clarity, level, answer indicators, references and evidence. One card may cover multiple objectives only if the answer criteria test each explicitly. Draft and retired cards do not satisfy approved coverage. See COVERAGE-001.

## 7. Acceptance gates

- Unique stable IDs, valid mappings and complete required fields.
- Review all answer claims against primary documentation, tests, or sound explicit reasoning.
- Every follow-up has assessment indicators, and no fictional STAR story is represented as real.
- Verify level-specific criteria against COMPETENCY-001, including cross-team impact where applicable.
- Achieve 100% approved mapping of in-scope atomic objectives before claiming complete bank coverage.
- Version-specific claims are reviewed, referenced and marked as such.
- Exporter preserves prompts, answers, IDs and necessary qualifiers; check artifacts for truncation or loss.
- No confidential employer questions, proprietary material, personal candidate data or secrets.

## 8. Initial pilot

Module 1.01 — Java Memory Model and Safe Publication. First decompose every topic into atomic objectives; then author, review and refine all appropriate card types. Obtain approval of the spec, rubric, mapping rules and pilot before generating the remaining modules.

### Contextual learning notes (2026-12-19 product direction)

[LEARNING-NOTES-SPEC-001](LEARNING-NOTES-SPEC-001.md) adds complementary first-class teaching content, not additional required answer text. Design cards against objectives and their relevant notes; enable learners to consult notes and return to the same question. Derive revision-aware contextual links from reviewed objective relationships rather than duplicate editable links. Notes do not satisfy assessment indicators or establish learner competency; unaided attempts remain distinct from assisted study. Existing v1.0 assessment contract/approval is unchanged; note schema and related release linkage require separate review.

## 9. Open decisions

- Canonical rich-card file format and schema version.
- Single or multiple cards per objective and role; guided by pilot, not arbitrary quotas.
- Review process and release criteria.
- Candidate-facing spaced repetition, mock-interview grading and exports.
- Licensing/public distribution.

## 10. Public reference

Amazon's public software development interview guidance distinguishes technical coding and system-design exercises from Leadership Principles preparation:
https://www.amazon.jobs/content/en-gb/how-we-hire/interview-prep/software-development-topics

STAR is a useful behavioral response structure; this project does not claim affiliation or use proprietary interview materials.
