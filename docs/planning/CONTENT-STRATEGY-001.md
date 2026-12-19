# CONTENT-STRATEGY-001 — Content development and release strategy

| Field | Value |
|---|---|
| Status | Approved by product owner |
| Version | 1.3 |
| Approval date | 2026-12-19 (notes-first/contextual learning direction; existing content reviews unaffected) |
| Date | 2026-12-19 |
| Owner | Zaratech |
| Related | VISION-001 v1.3, PERSONAS-001 v1.0, PRODUCT-SPEC-001 v1.3, FLASHCARD-SPEC-001 v1.0, COMPETENCY-001 v1.0, COVERAGE-001 v1.1, LEARNING-NOTES-SPEC-001 v0.1 |
| Baseline | SYLLABUS-001 v1.0 (frozen) |

## 1. Objective

Create and maintain a coherent, original, evidence-oriented content bank for experienced engineers targeting Senior, Staff and Principal roles. Achieve **100% approved traceability to the defined baseline**, not merely a large question count. Deliver useful reviewed increments, with independent validation of technical claims and genuine evidence of coverage. Use a single canonical source for later print, Anki, interoperable JSON and platform experiences.

The approved Flashcard and Competency specifications and the approved Coverage plan govern records and assessment decisions. This strategy describes how to execute that work; it does not approve the pilot, alter the syllabus, change approved rubrics or grant automatic coverage credit.

## 2. Content architecture

| Layer | Canonical source / intended artifact | Purpose |
|---|---|---|
| Syllabus | `curriculum/`: frozen PDF, manifest, editable catalogue | True source of scope, version and intended practical evidence. |
| Objectives | `coverage/inventories/` and pilot explanatory ledger | Source clauses and atomic, assessable objectives, versions, scope and required dimensions. |
| Contextual learning notes | `notes/<pillar>/<module>/` per [LEARNING-NOTES-SPEC-001](../specifications/LEARNING-NOTES-SPEC-001.md) | Read concise contextual explanation, scenario, choices, production boundaries and examples; map taught objective revisions/scope separately. |
| Rich cards | `cards/01-...` through `cards/08-...`; one versioned JSON record per card/exercise | Mechanism recall, compare, implement, diagnose, design and verify, with role-specific probes, evidence and mappings. |
| Behavioral/leadership | `cards/10-behavioral-leadership/` and non-counting practice companions | Authentic STAR prompts and hypothetical leadership scenarios; separately scoped objectives for credit. |
| Coding/LLD | `cards/09-coding-algorithms/` and agreed supplemental structures | Algorithms, data structures, implementation/low-level design practice; own denominator. |
| Scenarios/labs | `scenarios/` | Reproducible practical exercises, integrated diagnosis/design, architectural review, AI-generated-code review and mock context. |
| Release validation | `schemas/`, `tools/`, `tests/` | Structural validation, reproducible checks, reports and future supplemental/release gates. |
| Distribution | `exports/` (planned) and future platform | Generated from approved canonical content; preserve identity, source and answer semantics. |

Keep the frozen syllabus bytes unchanged. Its current eight pillar module counts are 8, 12, 8, 8, 8, 8, 8 and 8 (68 modules). Begin with the implementation pilot, then complete the eight pillars in catalogue order unless the owner explicitly reprioritizes. Coding/algorithms, low-level design, behavioral/leadership and integrated scenarios are complementary, not silent extensions of the baseline. Their inventories and mapping contracts must be approved before they contribute to a coverage claim. Non-counting STAR companions can supplement a reviewed module without altering its denominator.

Keep a single shared body of technical knowledge. Broaden interview probes to service/team, system/multi-team, and organization/portfolio scope where the objective genuinely supports it. Avoid three near-identical cards with only the role label changed. No requirement to fabricate role-level evidence for a foundational definition.

## 3. Current state and planning estimates

At 2026-12-18: 68 baseline modules, one draft module inventory, 25 clauses, 26 atomic pilot objectives, 12 draft assessments (11 cards and one practical), a separate STAR companion, and 26/26 provisionally mapped objectives. Structural tests pass; no denominator or mappings have been formally approved. Module 1.01 has a JDK 21 reference practical run; no JDK 25/Kotlin execution is claimed. All other baseline inventories remain undecomposed.

For scale planning only:

| Proposed output | Working range (not quota) |
|---|---:|
| Atomic baseline learning objectives | 1,000–1,800 |
| Technical rich cards/assessments | 800–1,500 |
| STAR/leadership prompts | 60–100 |
| Practical module exercises | At least the evidence requirements of all 68 modules; number driven by scope |
| Integrated system design case studies | 30–50 |
| Supplemental coding/algorithm exercises | 100–150 |
| Role-calibrated mock packs | 15–30 |

Counts are hypotheses for estimating effort, not approved quantities or additive unique-item totals; an integrated assessment may serve several explicitly tested objectives. Revise estimates after pilot review, representative harder modules, and measured author/review effort. Never reduce objectives or inflate cards to hit a quota.

## 4. Per-module authoring pipeline

Work in small, cohesive Git commits and reviewed increments.

| Step | Input | Activity and primary output | Gate |
|---|---|---|---|
| 1. Freeze and scope | Baseline manifest/PDF/catalogue | Confirm digest, module ID, prerequisites and exact source locator. Record relevant target technology/version scope. | No baseline drift or omitted practical clause. |
| 2. Decompose | Module outcomes, topics and practical evidence | Inventory exact source clauses; independently assessable objective statements with stable IDs; required dimensions and scope pairs. | Review every clause and alternative practical path. Complete denominator only when actual review approves it. |
| 2a. Plan and draft notes | Current inventory and scope | Teach objectives first in backend context; use cases, alternatives, realistic examples, diagnostic evidence and role relevance. Retrofit 1.01/1.02. | Technical/editorial teaching review and exact objective/scope links; no assessment credit. |
| 3. Plan assessments | Reviewed objectives | Create mapping plan: best evidence mode and type, indicator-level intents, role scope, source references, tests. Deduplicate across existing content. | All objectives planned, all five dimensions represented or valid approved integrated assignment; role representation and practical requirement handled. |
| 4. Author | Mapping plan | Draft original rich cards, diagrams/snippets/lab fixtures, model reasoning, concise recall, explicit expected indicators/alternatives, follow-ups, red flags, verification and known limits. | Schema-valid; every stated objective actually assessed by indicators. |
| 5. Verify technically | Draft and primary sources | Check JLS/API/specification or vendor documentation by version, evaluate reasoning, run reference code/fault cases where applicable. Record environment, output, boundary and unresolved uncertainty. | Actual review decision. A passing test, AI output or popularity alone cannot prove a claim. |
| 6. Review editorial/competency | Draft plus evidence | Review primary ask, clarity, prompt/answer consistency, discriminating criteria, level probes, evidence modes, accessibility, candidate privacy and originality. | Actual editorial decision. Address blockers; no manufactured STAR stories or user evidence. |
| 7. Approve mappings | Current reviewed revisions | Confirm exact criterion→objective revision, dimension × scope pairs, relevant roles, and coherent approved practical/integrated evidence. | Both technical/editorial approvals and eligible current records; unresolved material findings block. |
| 8. Validate and assemble | Approved records and artifacts | Run bootstrap, schema/cross-record checks, regression/practical tests, human gap review and release manifest/export QA. | Approved module gates pass for complete-module claim. Requested partial release must disclose precise scope. |
| 9. Publish and maintain | Release candidate | Owner accepts version/limitations, publishes scoped release, collects consented feedback, triages defects and revalidates future changes. | Release gate distinct from draft authoring and candidate mastery. |

Use COVERAGE-001's approved coverage definition and denominator rules. No approximate source matching or topic tag can satisfy semantic coverage. A mapping must point to the current objective and artifact revisions and explicitly assess required dimension × scope pairs. Preserve intended alternative practical paths. Integrated/supplemental mapping contracts are not yet implemented; use zero automatic credit for them until approved and validated.

## 5. Authoring conventions and assessment selection

| Intent | Preferred type and reasoning | Evidence expectation |
|---|---|---|
| Explain mechanism and boundaries | CONCEPT: mechanism, implications, example, limitation | Candidate explanation and counterexample; do not infer implementation or strategy from recall. |
| Choose defensible alternative | COMPARE/DESIGN: constraints, invariant, options, trade-offs, failure, verification | Clear assumptions and selection rationale; alternatives welcome when justified. |
| Inspect/build/repair | IMPLEMENT: contract, solution, edge cases, complexity/tests where relevant | Runnable or inspectable solution, meaningful checks, candidate contributions and limits. |
| Investigate | DIAGNOSE: symptoms, competing hypotheses, evidence, safe mitigation, root cause, regression | Independent signal, expected artifact or experiment; distinguish hypothesis from proof. |
| Substantiate | VERIFY: claim, invariant, independent oracle, adverse cases/recovery, evidence/limitations | Demonstrate meaningful independent checks: not a happy-path assertion or unverified AI output. |
| Recount actual experience | BEHAVIORAL/LEADERSHIP: STAR plus evidence/reflection | Authentic personal contribution, outcome and uncertainty; no canned metrics or fabricated past experiences. |
| Lead a hypothetical change | LEADERSHIP/DESIGN: decision, scope, constraints, stakeholder/adoption/rollback and verification | Hypothetical outcomes explicitly labeled; do not claim actual adoption or production impact. |

Each rich card complies with FLASHCARD-SPEC-001 and current schema. Prefer one coherent primary ask and split independent subquestions where doing so improves recall and objective discrimination. Rich card guide carries the deeper explanation; exports do not drop necessary qualifiers. Prefer original scenarios with plausible constraints over textbook trivia or copies of interview material. Distinguish technical must-have criteria from role-level and optional depth probes; do not make every role demonstrate broader scope on every concept.

For practical labs, state preconditions, runtime dependencies, setup and bounded cleanup, fixture/test oracle, expected failure and corrected behavior, proof arguments and limits. Independently run the reference where appropriate and retain reproducible non-sensitive evidence. Avoid misleading tests that accidentally add synchronization or test only implementation internals. Candidate solution/evidence is distinct from the reference. Use synthetic data, local/sandboxed resources and safe defaults. Never ask for real customer data, credentials or production access.

Cite primary public sources by section and release where possible. Distinguish spec guarantees, implementation-specific observations, preview behavior and architecture/version dependence. Do not extrapolate tested behavior to untested environments. Do not copy substantial protected wording, confidential questions, or claims from an unverified AI answer. Source review is re-triggered when technology/source scope materially changes.

## 6. Review and approval

| Responsibility | Decision |
|---|---|
| Author | Content is ready for review, not approved by authorship; records draft, supplies verification plan/evidence. |
| Technical reviewer | Confirms objective and mapping accuracy, version-specific mechanism, failure cases, test validity and meaningful reference/evidence. |
| Editorial/competency reviewer | Confirms focused prompt, clear and testable indicators, evidence mode, genuine STAR framing, appropriate role scope, no misleading cues. |
| Product owner/release maintainer | Approves scope and pilot/release acceptance, permits explicit non-blocking limitations, prevents unresolved blockers from publishing. |

A reviewer performing both technical and editorial roles must explicitly record both actual decisions and evidence under COVERAGE-001, including revision, reviewer and date. Prefer independent review for the pilot and high-risk claims; do not invent a reviewer, approval or test. Report deferred work/uncertainty. A material correctness, source omission, safety/security/privacy, misrepresentation or invalid approval/mapping issue blocks credit/release until fixed. Purely editorial non-material refinements may be documented and deferred if reviewer agrees.

No candidate submissions, stories, credentials, confidential data or private review histories in the public repository. Governed approval metadata for curriculum records is permitted under the coverage plan; do not paste private discussions or identifying learner information. Keep Git history for content revisions and derive release dashboards from canonical links instead of manually maintained coverage totals.

## 7. Wave plan and dependency gates

| Wave | Deliverable | Dependencies / exit |
|---|---|---|
| 0 — Product alignment | Four product planning documents and repository links | Owner approved the four documents 2026-12-18; market hypotheses remain unvalidated; no feature development implied. |
| 1 — Pilot calibration | Module 1.01 approved source/objective inventory, technical/editorial review, practical lab and role probes calibrated | Resolve pilot review findings; approve coverage rules and denominator, assessments/mappings and pilot calibration. No bulk generation prior to full acceptance; the 2026-12-19 conditional development decision permits only sequential, reviewable draft batches. |
| 2 — Pillar 1 | Contextual notes for all eight modules including 1.01/1.02 retrofit; remaining seven concurrency/asynchronous modules in focused increments (1.02–1.08) | Conditional M01 development acceptance permits one module-sized draft batch at a time; full M01 D04–D06 before M02 acceptance/release. Revisit affected work after calibration; revise schema/validator only through separately reviewed changes. |
| 3 — Pillars 2–8 | Remaining 60 baseline modules | Per-module approved inventories, assessment plans and packages; validated pillar gate. Early access may release reviewed partial material with explicit gaps. |
| 4 — Supplemental scope and integrated cases | Coding/LLD, leadership/STAR, architecture, AI-code review, incident and design cases, mock loops | Approve separate scope and cross-module registry/mapping contracts first; use case design and role calibration; can author drafts during baseline work but no unsupported credit. |
| 5 — Complete content release | Coverage report, reviewed baseline bank, supplemental-track reports, practical and role gates, reproducible exports | Strict baseline gate, independent supplemental review, export QA, licensing/distribution approval and release decision. |
| Parallel platform consumption (conditional M01 development acceptance, alongside M02+) | Subscription learning portal using canonical approved releases; private practice records outside Git | Separate product/architecture/build approval; define now, use synthetic/approved fixtures only for application development, publish only approved content. Paid early access requires all eight Pillar 1 modules, accepted platform MVP and scoped commercial go/no-go; no change to full content/format obligations. |

The 68 baseline modules include Module 1.01, the remaining seven Pillar 1 modules and 60 modules in Pillars 2–8. Do not confuse total inventory with reviewed completion.

After calibration, estimate work in author/reviewer hours, evidence tasks and number of objective/assessment batches. Track cycle time, defects, review findings and practical reproducibility. Determine batch size from review effort and module difficulty, not an arbitrary number of cards per day. Move to a new module when its planned increment is reviewable; no requirement for false approvals just to maintain speed.

## 8. Definition of done

### 8.1 A module may be called complete only when

- [ ] Frozen source integrity confirmed; every outcome/topic/practical clause accounted for.
- [ ] Objective inventory complete, versioned and technically/editorially approved; scope and dimensions explicit.
- [ ] Approved learning notes teach all objectives across applicable scope; each eligible assessment has relevant contextual links, example evidence and note quality gates pass.
- [ ] Active assessments and mappings approved at current compatible revisions; criteria substantiate every required dimension × scope pair.
- [ ] All five dimensions and applicable levels represented, or reviewer-approved integrated assignment supplies the missing dimension as specified; required practical evidence included.
- [ ] Reference claims checked against relevant sources; reference practical execution or explicit limitation documented.
- [ ] Originality, confidentiality, authentic-story and role-calibration checks pass.
- [ ] Structural and regression checks pass; human semantic gaps reviewed; no critical findings or dangling/stale approvals.
- [ ] Module/user-facing limitations and scope clearly stated; release decision separately recorded.

### 8.2 Approved complete baseline release

All 68 baseline module inventories must be complete/current/approved. Aggregate approved teaching and assessment objective coverage are each 100% under COVERAGE-001; contextual card linkage is 100%, all module-level gates pass, and no unresolved material gap or inconsistent mapping remains. `--require-complete` is a necessary structural gate, not sufficient for approval. Supplemental tracks, role-specific mock packs, integrated scenario practices and export QA require their own approved scope, evidence and release gates. Disclose their status separately. No 100% employer-specific interview claim, or inference about an individual learner's readiness, follows from baseline coverage.

### 8.3 Partial/early-access release

Release only reviewed content under an approved license/distribution decision. A manifest identifies version, Git source commit, frozen baseline digest, schema/rubric revision, included objective/artifact IDs/revisions or reproducible index, coverage denominator/status and known gaps, target audience/version scope, practical environment evidence/limits, validation and release decision. State clearly that a partial pack is not the whole programme. Export tests check IDs/revisions, front/back and rich guide correspondence, necessary qualifiers, rendering, navigation, and representative import. No license is currently granted by the repository bootstrap; do not distribute on the assumption that public visibility is permission.

## 9. Automation and commit discipline

Existing local checks:

```sh
python3 -m pip install -r requirements-dev.txt
python3 tools/validate_bootstrap.py
python3 -m unittest discover -s tests -v
python3 tools/validate_coverage.py
python3 tools/validate_coverage.py --json
```

For a claimed complete baseline release:

```sh
python3 tools/validate_coverage.py --require-complete
```

The strict check intentionally fails today. The pilot validator implements module-local baseline structural checks; it does not automatically verify the actual PDF page extraction, establish semantic correctness, validate all supplemental/cross-module contracts or certify a candidate. Future improvements should add targeted tests, deterministic export/manifest generation and CI checks as explicit tasks, not imply they exist.

For each module or logical topic use small commits: objective inventory, learning-note batch, assessment plan if needed, card batch, reference practical and its test evidence, mapping/approval decisions, and gap/release documentation. Schema/validator changes include their regression tests. Run applicable checks before submitting. Keep branches independently reviewable and avoid large all-pillar changes. Do not rewrite published history to regroup work. Follow [AGENTS.md](../../AGENTS.md).

## 10. Content maintenance

- Review authoritative source/version changes and content defects. Triage on severity and affected objectives/artifacts; promptly mark unsafe/incorrect or materially outdated records as ineligible until corrected.
- Use revisions or retirement/replacement, never recycle stable IDs or silently alter the frozen source. Explicitly review baseline changes, record a new baseline revision and rebuild denominator/mappings where affected.
- Invalidate affected approvals for material claims, scope, rubric or artifact revisions; rerun targeted tests and semantic review; derive fresh coverage from the current eligible records.
- Publish changelog/release notes with corrected limitations, impacted modules and migration/re-review guidance (including later spaced-repetition implications). Preserve earlier versions for reproducibility and allow a release rollback.
- Monitor actual learner usability problems, fresh-variant reasoning, defect findings and author/reviewer throughput; adjust plan with product owner. Do not store raw learner evidence in Git, change rubric to inflate results, or treat engagement as mastery.

## 11. Immediate next actions

1. Product-owner approval of the four product documents recorded on 2026-12-18. This does not grant pilot acceptance, validate market hypotheses, approve a platform build or establish licensing.
2. Complete independent technical/editorial review of COVERAGE-001 and Module 1.01. Inspect each clause and criterion, test applicable version-specific claims or record untested boundaries, run reference practical and calibrate with representative trial/reviewer.
3. Resolve pilot findings in focused commits. Record actual review decisions and explicit full pilot acceptance; validate the module and record remaining full-syllabus gaps. The owner granted conditional development acceptance on 2026-12-19, not D04–D06 completion.
4. Begin Module 1.02 draft work in focused batches in parallel with D04–D06. Re-estimate workload and reconcile calibration changes after first subsequent reviewed modules. Full M01 remains required before M02 acceptance.
5. Decide early-access pack scope and license; build export tooling and supplemental contracts through explicit, tested implementation changes. In parallel under conditional M01 development acceptance, prepare the separately approved portal implementation spec and canonical release contract; coordinate ingestion with M02. The 2026-12-19 owner-agreed subscription direction changes delivery timing, not content quality, coverage or release approvals.

## 12. References

- [Product vision](../product/VISION-001.md)
- [Personas](../product/PERSONAS-001.md)
- [Product requirements](../specifications/PRODUCT-SPEC-001.md)
- [Flashcard specification](../specifications/FLASHCARD-SPEC-001.md)
- [Competency framework](../framework/COMPETENCY-001.md)
- [Coverage rules](COVERAGE-001.md)
- [Pilot review pack](PILOT-1.01-review.md)
- [Delivery roadmap](roadmap.md)
