# M01 — Validated Content Pilot

| Field | Value |
|---|---|
| Milestone | M01 |
| Specification revision | 1.1 |
| Status | Conditionally accepted for MVP development; full pilot acceptance pending D04–D06 |
| Dependencies | M00 complete |
| Owner | Zaratech product owner |
| Target date | Not committed; estimate after review |
| Governing plan | MILESTONE-PLAN-001, PRODUCT-SPEC-001 stage A |

## 1. Outcome

Establish the quality and authoring standard for all subsequent curriculum modules through a calibrated, independently reviewed Module 1.01 — Java Memory Model and Safe Publication. A structural pass alone does not complete this milestone.

## 2. Entry state (2026-12-18)

- Frozen baseline: 68 modules; Module 1.01 source ledger has 25 clauses and 26 draft atomic objectives.
- 12 rich draft assessments (11 technical cards and one integrated practical); all 26 draft objectives provisionally mapped. STAR companion is non-counting.
- Schemas, module-local validator and 13 regression tests exist; no pilot denominator, card or mapping is formally approved.
- JDK 21 reference lost-update exercise passed 200 controlled rounds on amd64. JDK 25 and Kotlin runtime executions are not claimed.
- COVERAGE-001 v0.3 is adopted for pilot implementation, final review pending.

### M01-D01 acceptance update (2026-12-18)

[Source and coverage review evidence](../reviews/M01-D01-source-and-coverage-review.md): all 25 clauses verified against the actual PDF and catalogue, COVERAGE-001 v1.0 (the accepted v0.4 rules) and approved inventory revision 2 (27 objectives), 23/27 provisional mappings with four explicit gaps, 17 passing regression tests. Product owner explicitly confirmed both technical and editorial review decisions on 2026-12-18; canonical approval metadata now recorded. M01-D01 complete; pilot denominator 27 with 0 approved mapping coverage (0%). Controlled reproduction is not the mandatory stress test; all cards and mappings remain draft.

### M01-D02 pre-review update (2026-12-18)

[Technical pre-review](../reviews/M01-D02-rich-assessment-technical-review.md): all 12 assessments inspected, draft technical corrections and four gap resolutions, JDK 21 controlled and stress evidence, Java 25/Kotlin execution limits, 27/27 provisional mappings and zero approved covered. Product owner approved the technical findings on 2026-12-18 for the exact reviewed snapshot at remote commit 3e195ad; no card or mapping approvals, no pilot acceptance. M01-D03 is authorized. Any later card revision requires targeted technical review before canonical approval.

### M01-D03 pre-review update (2026-12-18)

[Editorial and competency pre-review](../reviews/M01-D03-editorial-and-competency-review.md) refines all 12 card revisions, explicit Senior/Staff/Principal cues, evidence modes, authentic STAR prompts and interviewer guide; all 27 draft mappings and mapped technical indicator texts unchanged. Product owner accepted the editorial findings and snapshot f6fd703 on 2026-12-18. Targeted technical delta review still required at D05. Proposed pacing is not trialed; M01-D04 independent practical/learner calibration remains pending.

### M01-D04 author rehearsal update (2026-12-18)

[Practical and learning calibration evidence](../reviews/M01-D04-practical-and-learning-calibration.md): prompt-only candidate pack, separate reviewer runbook, blank anonymized findings form, 21 passing Python regression tests, author-run controlled/stress and isolated negative-control checks (bad oracle, worker exception and worker timeout rejected). Actual independent trial, timings and calibration decisions remain pending; do not mark D04 complete.

### Sequencing decision — 2026-12-18

The product owner asked to keep D04 open and proceed. Proceed with reversible D05 preparation in parallel: current-revision technical delta and semantic mapping pre-review, draft corrections, review packet and structural QA. This is not a waiver, completion of D04, or authorization to promote any card/mapping or declare pilot acceptance. A consenting independent trial/walkthrough, actual calibration findings and timing/anchor decisions remain mandatory before D05 approval. If the trial changes an assessment, re-review the resulting revision and regenerate its candidate pack before approval. D06 and M02 remain gated. No calendar deadline or participant is assumed.

### M01-D05 parallel preparation update (2026-12-18)

[Current-revision technical and mapping pre-review](../reviews/M01-D05-current-revision-and-mapping-pre-review.md): review packet for 12 exact card revisions and all 27 proposed semantic mappings. Two draft corrections (SC definition and evidence-based sharing diagnosis), updated guide, fresh candidate prompt pack smoke and 21 passing tests. D04 independent trial and calibration still open; D05 human review/approval, D06 and M02 remain gated.

### Conditional development acceptance — 2026-12-19

| Field | Decision |
|---|---|
| Decision maker | Zaratech product owner |
| Decision | Owner stated "M01 accepted" and agreed to conditional acceptance for development, prioritizing a well-designed, scalable, flexible MVP over unnecessary perfection. |
| Reviewed starting snapshot | Remote commit e3d1da2c42ee912687f8ad6d81dc342053ac0988; [D05 exact revision pre-review](../reviews/M01-D05-current-revision-and-mapping-pre-review.md). |
| Authorized now | M02 draft work, starting with Module 1.02, progressing in small module-sized batches with actual review; M05-D01 platform definition / implementation spec in parallel. |
| Not authorized by this decision | Full M01 completion, automatic card/mapping approvals, broader bulk generation, platform implementation without D01 go/no-go, content release or paid launch. |
| Open evidence | D04 independent trial/calibration and runtime limitation decision; D05 actual current-revision technical/editorial/mapping approvals; D06 final pilot acceptance and reusable calibrated template. |
| Coverage (at decision) | 27/27 provisional mappings, 0/27 approved covered, 0/68 complete modules; overall denominator not yet computable. |
| Release gate | Full M01 D04–D06 plus existing M02 content/release gates before M02 acceptance; M05 MVP and commercial/production go/no-go additionally before M05-EA paid early access. |
| Owner of open items | Product owner; actual independent participant/date still unconfirmed. |

This explicitly supersedes the 2026-12-18 **development sequencing** restriction; it does not waive the D04-before-D05 approval rule or any content acceptance criteria. D04 trial and D05 human decisions may run in parallel with M02 authoring and M05 specification. Keep draft records out of published releases; use only synthetic or authorized approved content for portal development/testing. If calibration reveals a material defect in the shared method, pause affected downstream work, revise/re-review/re-test affected artifacts and track the remaining impact before release. Do not wait for cosmetic perfection; document non-blocking limitations with real reviewer decisions.

## 3. Deliverables

| ID | Deliverable | Acceptance evidence |
|---|---|---|
| M01-D01 (complete) | Approved coverage rules and pilot source inventory | [COVERAGE-001](../COVERAGE-001.md) and [objective ledger](../objectives/LO-1.01.md) checked against actual frozen PDF p. 4 and catalogue. Review denominator, every clause, practical alternatives and dimension × scope requirements. Record actual decisions with revision/date/rationale. If review finds an omission, update the reviewed denominator and mappings; 26 was the initial draft count; M01-D01 approved 27, not a fixed quota. |
| M01-D02 (complete) | Technical review of rich assessments | Inspect each prompt, answer, exact expected indicator, references/version scope, failure cases, red flags and verification limits. Verify API/spec claims against primary sources. Execute practical reference where applicable; document untested environments. Resolve blockers. |
| M01-D03 (complete) | Editorial/competency review and role calibration | Check clarity, answer discrimination, suitable Senior/Staff/Principal probes, all five dimensions, authentic STAR framing, alternate valid paths and evidence modes. No role inference from recall alone. |
| M01-D04 (open — independent trial pending) | Calibrated practical and learning workflow | Review/test the candidate task, reproduction, fix, happens-before diagram, oracle, bounded failure handling and limitations. Trial the pack with a representative learner or independent reviewer; record consented/anonymized usability findings, timebox and calibration decisions, not private answers. |
| M01-D05 (pre-review ready — approval blocked by D04) | Approved inventory, artifacts and individual mappings | Record actual technical/editorial approvals of current revisions, inspect semantic indicator-to-objective coverage and validate all required dimensions/scope/roles/practical gates. Store governed review metadata, not private review histories. |
| M01-D06 | Acceptance report and reusable module template | Update the pilot review pack with decision evidence, issue resolutions, validator output, accepted limitations and calibrated author/review workflow. Product owner explicitly accepts the full pilot before M02 acceptance/release and broader bulk authoring; limited module-sized draft work is permitted by the 2026-12-19 conditional decision. |

## 4. Definition of done

- [x] Bootstrap verifies unchanged frozen PDF digest and 68 module IDs (revalidate before milestone acceptance).
- [x] Coverage specification v1.0, complete pilot source ledger and objective denominator approved (M01-D01).
- [ ] All 12 existing assessments reviewed, with any justified additions/changes traced and reviewed at current revisions.
- [ ] All current in-scope approved pilot objectives Covered (100% of reviewed pilot denominator); all applicable dimension × scope and role/practical requirements pass. Module 1.01 complete according to COVERAGE-001.
- [ ] Both technical and editorial decisions, mapping approvals, reference verification evidence/limits and calibration findings recorded.
- [ ] Structural/regression tests pass; independent semantic review has no unresolved critical findings.
- [ ] Review pack updated and product owner records acceptance and date.

This is **module-level** coverage. Overall baseline percentage remains Not yet computable until the complete denominator is approved; the strict full-baseline gate must still reject an incomplete bank.

## 5. Scope boundaries

No broad generation across modules 1.02–1.08 or further pillars before full pilot acceptance. Begin M02 one module-sized batch at a time under the conditional decision. No hosted platform, licensing grant or commercial release implied. If review surfaces schema or validator deficiencies, isolate fixes and regression tests in focused commits. Do not mark reviews passed automatically.

## 6. References and sign-off

- [Pilot review pack](../PILOT-1.01-review.md)
- [Pilot rich deck](../../../cards/01-concurrency/1.01)
- [Practical scenario](../../../scenarios/practical/1.01)
- [Coverage rules](../COVERAGE-001.md)
- [Competency framework](../../framework/COMPETENCY-001.md)
- [Content strategy](../CONTENT-STRATEGY-001.md)

Development acceptance: conditional, recorded above. Full pilot acceptance: pending. Record actual technical/editorial decisions, evidence links, accepted limitations and owner/date when D04–D06 are satisfied. M02 development and M05-D01 definition are authorized; M02 acceptance and paid release remain gated.
