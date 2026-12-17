# COVERAGE-001 — Coverage inventory and validation plan

**Status:** Proposed | **Version:** 0.1

The frozen 43-page `curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf` is the baseline. The 68 modules are enumerated in `curriculum/syllabus-manifest.json`, and the editable catalogue retains the detailed topic groups, outcomes and practical evidence.

## Baseline scope

| Pillar | Module range | Count |
|---|---|---:|
| Concurrency and asynchronous programming | 1.01–1.08 | 8 |
| Distributed systems, data and networking | 2.01–2.12 | 12 |
| JVM, SQL and performance | 3.01–3.08 | 8 |
| Security | 4.01–4.08 | 8 |
| Framework and persistence | 5.01–5.08 | 8 |
| Correctness and verification | 6.01–6.08 | 8 |
| Software architecture and evolution | 7.01–7.08 | 8 |
| Production engineering and reliability | 8.01–8.08 | 8 |
| **Total** | | **68** |

## Objective inventory

For each module, split topic groups into independently assessable objectives. Assign stable identifiers, e.g. `LO-1.01-001`. Capture source topic text, page/module reference, objective statement, scope, required competency dimensions, mapped card or exercise IDs, status, review notes and exclusions rationale when needed.

Examples (illustrative only; not the complete Module 1.01 inventory):

| Objective | Module | Assessment target | Status |
|---|---|---|---|
| LO-1.01-001 | 1.01 | Explain visibility vs atomicity and happens-before | Draft |
| LO-1.01-002 | 1.01 | Establish safe publication and final-field guarantees | Draft |
| LO-1.01-003 | 1.01 | Explain legal instruction reordering and data races | Draft |
| LO-1.01-004 | 1.01 | Diagnose false sharing and distinguish JMM from hardware | Draft |
| LO-1.01-005 | 1.01 | Reproduce and verify unsafe publication or lost updates | Draft |

## Definition of coverage

Coverage = 100 × (in-scope atomic objectives with approved assessment mappings) / (total approved in-scope atomic objectives).

The denominator must be complete and reviewer-approved before a coverage percentage can be claimed. A module is not complete until the full objective inventory and mapped card/assessment review are both complete. Separate metrics track all 68 modules, per-dimension representation and the supplemental tracks. No blanket guarantee for every interview or every employer.

The existing 20 prototype flashcards are not approved evidence and are excluded from verified coverage. Current state: 68 module IDs inventoried, atomic objective decomposition pending, verified coverage not yet computable.

## Validation plan

1. Freeze syllabus manifest and check PDF integrity.
2. Review objective inventory against every topic clause, outcome and practical evidence prompt.
3. Detect missing/duplicate IDs, dangling references, version-sensitive content and unsupported exclusions.
4. Approve each mapping against actual answer criteria; mere keyword occurrence is insufficient.
5. Report uncovered objectives and gaps, and block comprehensive-coverage claims until resolved.
6. Repeat checks whenever syllabus, card, objective or rubric versions change.
