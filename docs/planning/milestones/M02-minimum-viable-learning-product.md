# M02 — Minimum Viable Learning Product

| Field | Value |
|---|---|
| Milestone | M02 |
| Specification revision | 1.3 |
| Status | Authoring paused at two-module checkpoint; release blocked until full M01 acceptance |
| Dependencies | M01 conditional development acceptance for draft work; full D04–D06 acceptance before M02 acceptance/release |
| Owner | Zaratech product owner |
| Target date | Not committed |
| Governing plan | MILESTONE-PLAN-001, PRODUCT-SPEC-001 stage B |

## 1. Outcome

**2026-12-19 priority update:** [owner platform-first decision](../decisions/DEC-2026-12-19-platform-first.md) pauses new M02 batches at the current 1.01/partial 1.02 snapshot while prioritizing M05 development and testing. Completion criteria and mandatory reviews are unchanged. Resume remaining objectives/modules after portal validation, incorporating feedback.

First usable, content-first release: a learner can independently prepare for concurrency and asynchronous-programming interviews through an eight-module learning pack. This is the first major content release, not the complete syllabus and not a requirement to build a web application. After conditional M01 development acceptance, M05-D01 can proceed independently alongside M02; the approved first-pillar content release is one of two acceptance dependencies for M05-EA paid early access. Coordinate the versioned release contract with M05 without imposing platform dependencies on offline pack acceptance.

## 2. Scope

Pillar 1 (modules 1.01–1.08) of frozen SYLLABUS-001 v1.0. Reuse the M01 framework as a provisional authoring template; do not treat its draft cards as approved. Develop seven remaining modules one at a time with focused review, incorporate trial findings and re-review affected work. Start 1.02 now. Include scoped practical exercises, role-specific authentic STAR practice, representative system design and mock interview practice. Supplementary practice has its own scope and is non-counting until supplemental/integrated mapping contracts are approved.

## 3. Deliverables

| ID | Deliverable | Acceptance evidence |
|---|---|---|
| M02-D01 | All eight Pillar 1 module inventories and assessments | Each complete source ledger, approved objective denominator/current mappings, dimension × scope/role gates and practical evidence pass. Eight module completions recorded; exact scope and reviewed coverage disclosed separately from unresolved syllabus-wide coverage. |
| M02-D02 | Contextual learning notes, study guide and learning flow | All eight modules including 1.01/1.02 retrofit meet [LEARNING-NOTES-SPEC-001](../../specifications/LEARNING-NOTES-SPEC-001.md); 100% approved teaching coverage and contextual assessment linkage, reviewed examples, prerequisites, role pathways, concise recall and rich answers, gap-reflection worksheet; usable bidirectional note/practice navigation in selected offline format. |
| M02-D03 | Practical learning | Reference setup, test/oracle, failure cases, fix/verification, independent evidence and documented environment limits for every mandatory module practical. Learner attempts separately from reference solutions. |
| M02-D04 | STAR and system design practice | Senior, Staff and Principal authentic-experience prompts plus at least one representative concurrency-centered integrated design case. Explicit constraints, defensible alternatives, failure modes and verification. No invented experience or unsupported mapping credit. |
| M02-D05 | Representative mock practice | At least one scoped concurrency interview practice loop per target level (may share core technical prompts with calibrated follow-ups), applicable dimensions and evidence criteria, actionable gap report/worksheet. Not a comprehensive job interview. |
| M02-D06 | Versioned learning pack | Select at least one portable learning format appropriate to learners; document license/distribution approval, manifest of included IDs/revisions/source versions, reproducible packaging, format QA and limitations. If a format is not included, disclose that; full format obligations remain at M04. |
| M02-D07 | Learner validation and revised estimates | Trial representative learner journeys with consenting learners, capture qualitative usability and targeted recall/application evidence honestly, collect non-sensitive feedback, measure author/reviewer effort and record next-priority decisions. Market demand/extrapolation not assumed. |

## 4. Delivery batches

Until M01-D04–D06 are resolved, use module-sized, reviewable draft batches (not mass generation); flag source/version/evidence limits and review dependencies. Material pilot findings pause affected work and require an impact check before reusing an affected template. Draft content can be used in private development but not a release. Full first-pillar coverage and all existing release gates remain required. Avoid adding infrastructure or content outside the MVP merely to optimize for hypothetical future scale.

- [ ] M02.1: Module 1.02 — [draft inventory r1](../objectives/LO-1.02.md) prepared (31 source clauses, 34 draft objectives); 14 rich draft assessments map 16/34 provisionally (locks/conditions and CAS/atomic primitives). Owner accepted draft direction for continued authoring; formal technical/editorial/mapping approvals, remaining batches and reference practical pending.
- [x] M02-D02 owner approved spec to proceed; module-local note contract and separate teaching/linkage validation implemented for review.
- [x] M02-D02 Module 1.01 [reviewer preview](../../../notes/01-concurrency/1.01/README.md): nine draft notes, 27/27 provisional teaching objective coverage and 12/12 contextual draft card linkage. No actual note or card approvals; JDK 25 practical execution outstanding.
- [x] M02-D02 Module 1.02 partial [reviewer preview](../../../notes/01-concurrency/1.02/README.md): 11 draft notes, 16/34 provisional teaching objective coverage, 14/14 contextual draft card linkage (including all six earlier cards). No new runtime evidence.
- [ ] Review 1.01/1.02 notes, schema and semantic relevance; execute representative learner calibration; continue notes-first for remaining 1.02 objectives (017–034) and integrated practical.
- [ ] M02.2: Module 1.03 — same gates.
- [ ] M02.3: Module 1.04 — same gates.
- [ ] M02.4: Module 1.05 — same gates.
- [ ] M02.5: Module 1.06 — same gates.
- [ ] M02.6: Module 1.07 — same gates.
- [ ] M02.7: Module 1.08 — same gates.
- [ ] M02.8: Integrate accepted 1.01–1.08, practice components, study guide, manifest and package.
- [ ] M02.9: Learner trial, defect remediation, evidence review and release decision.

## 5. Definition of done

- [ ] Full M01 accepted (D04–D06, not conditional development acceptance); eight complete reviewed modules; all Pillar 1 approved atomic objectives covered under COVERAGE-001.
- [ ] Required practical and applicable competency/role evidence represented, with original references and actual review decisions.
- [ ] All eight modules have reviewed contextual notes, 100% approved teaching coverage and 100% contextual card linkage; verify reference examples and demonstrate note → practice → note → resume in selected format. Learner calibration checks fresh application, not mere reading.
- [ ] Study guide, STAR practice, design case and representative mock loops are usable without a platform.
- [ ] Manifest, selected export/learning format and packaging reproducibility validated; explicit partial-scope disclosure and no unresolved blocking technical/privacy/IP findings.
- [ ] Licensing/distribution decision explicitly approved before distribution; product owner records a scoped release decision.
- [ ] Learner feedback and calibrated effort/quality findings recorded; revised content delivery estimates and findings communicated to the parallel M05 business/UX review and paid early-access decision.

Full-baseline strict release validation will still fail; never claim complete syllabus coverage. The remaining 60 modules belong to M03.

## 6. Out of scope and sign-off

No M02 obligation to build accounts, payments, an AI coach or custom platform; subscriptions and portal features belong to M05. M02 acceptance alone never authorizes paid portal access. No commitment to pricing or a date. Acceptance pending: record release revision, approved pack scope/coverage evidence, QA, learner feedback, license decision, chosen delivery format, accepted limits and product owner decision.

References: [Product requirements](../../specifications/PRODUCT-SPEC-001.md), [Content strategy](../CONTENT-STRATEGY-001.md), [Coverage rules](../COVERAGE-001.md), [previous milestone](M01-validated-content-pilot.md).
