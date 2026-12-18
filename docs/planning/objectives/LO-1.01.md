# LO-1.01 — Java Memory Model and Safe Publication

| Field | Value |
|---|---|
| Status | Approved — technical/editorial sign-offs recorded in canonical inventory |
| Owner acceptance date | 2026-12-18 |
| Version | 1.0 (canonical inventory revision 2; approved statements unchanged) |
| Baseline | SYLLABUS-001 v1.0 |
| Source location | PDF p. 4, Module 1.01 |
| Scope | Java 21/25, Kotlin/JVM where applicable; distinguish Java specifications from JVM/hardware implementation details |
| Related | COVERAGE-001, COMPETENCY-001, FLASHCARD-SPEC-001 |

## 1. Source-clause ledger

Source: [frozen syllabus PDF](../../../curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf) (p. 4) and [module catalogue](../../../curriculum/syllabus-modules.md#module-101--java-memory-model-and-safe-publication). Identifiers are local to this module. This explanatory snapshot records the source fragments and intended decomposition. The [JSON inventory](../../../coverage/inventories/1.01.json) is canonical.

| Source clause | Source fragment |
|---|---|
| O1 | Explain memory visibility and establish the happens-before relations that make shared-state operations correct. |
| T1.1 | Visibility versus atomicity |
| T1.2 | data races |
| T1.3 | instruction reordering |
| T1.4 | compiler and CPU optimizations |
| T1.5 | sequential consistency and happens-before |
| T2.1 | Monitor and volatile semantics |
| T2.2 | final-field initialization guarantees |
| T2.3 | safe publication |
| T2.4 | immutability |
| T2.5 | and constructor escape |
| T3.1 | Atomic read-modify-write versus compound operations |
| T3.2 | double-checked locking |
| T3.3 | VarHandle access modes |
| T3.4 | and memory fences |
| T4.1 | CPU cache coherence |
| T4.2 | false sharing |
| T4.3 | cache-line contention |
| T4.4 | and memory barriers |
| T4.5 | distinguish language guarantees from hardware assumptions |
| P1 | Reproduce an unsafe publication or lost-update bug |
| P2 | then correct it |
| P3 | Submit a happens-before diagram |
| P4 | and a repeatable stress test |
| P5 | explain why one passing run is insufficient |

## 2. Proposed atomic objectives

All 27 objectives below are approved at the recorded current revisions, with no approved assessment mappings. Human technical and editorial passes were confirmed by the product owner on 2026-12-18. Objectives 001, 007 and 025 are revision 2; all other existing objectives and new 027 are revision 1. Required dimensions specify the minimum intended assessment mode; the module as a whole exercises all five dimensions. Scope qualifiers are recorded in the JSON inventory. Formal technical and editorial review decisions are recorded in the canonical JSON inventory. Existing IDs are preserved; objective 027 separates CPU optimization behavior from compiler/JIT optimization (007). The source ledger remains unchanged.

| Objective ID | Source clauses | Independently assessable target | Required dimension |
|---|---|---|---|
| LO-1.01-001 | O1, T1.1 | Distinguish visibility and atomicity of shared-state operations in Java and Kotlin/JVM, including the consequences of treating them as interchangeable. | understand |
| LO-1.01-002 | O1, T2.3 | Select and justify a safe publication mechanism for a shared object under stated concurrency constraints. | design |
| LO-1.01-003 | T1.3 | Reason about permitted instruction reordering in a stated concurrent program and why source order alone is insufficient across threads. | understand |
| LO-1.01-004 | T4.2 | Diagnose false sharing in a supplied workload and identify measurements that would distinguish it from other contention. | diagnose |
| LO-1.01-005 | P1 | Reproduce one unsafe-publication or lost-update bug with a controlled, observable example. Either pathway is permitted by the practical requirement. | diagnose |
| LO-1.01-006 | T1.2 | Identify data races in a supplied code example using the Java memory model's definition. | understand |
| LO-1.01-007 | T1.4 | Explain how compiler or JIT optimizations can affect observable shared-state behavior within Java memory-model constraints, without inferring a specific physical execution order. | understand |
| LO-1.01-008 | T1.5 | Explain sequential consistency and its relationship to correctly synchronized Java programs; identify why it cannot be assumed for arbitrary racy execution. | understand |
| LO-1.01-009 | O1, T1.5 | Determine whether a happens-before relationship exists using relevant synchronization and program-order rules; explain its implications for visibility. | understand |
| LO-1.01-010 | T2.1 | Explain the memory visibility and ordering effects of monitor acquisition/release on the same monitor. | understand |
| LO-1.01-011 | T2.1 | Explain volatile access semantics and distinguish their ordering/visibility guarantees from atomicity of compound operations. | understand |
| LO-1.01-012 | T2.2 | Explain final-field initialization guarantees and their construction/publication constraints, without treating all reachable mutable state as immutable. | understand |
| LO-1.01-013 | T2.4 | Design an immutable shared object and distinguish immutability from a final reference to mutable state. | design |
| LO-1.01-014 | T2.5 | Identify premature constructor escape in a supplied example and repair the construction/publication boundary. | implement |
| LO-1.01-015 | T3.1 | Choose an appropriate atomic read-modify-write operation or synchronization boundary for a compound invariant; identify when separately atomic operations are insufficient. | implement |
| LO-1.01-016 | T3.2 | Inspect or repair a double-checked locking implementation and justify its publication and synchronization mechanism. | implement |
| LO-1.01-017 | T3.3 | Compare VarHandle plain, opaque, acquire/release and volatile access modes for a given synchronization requirement and justify the selected mode. | design |
| LO-1.01-018 | T3.4 | Explain the intended ordering guarantees and limitations of Java memory-fence APIs in a stated example; do not assume an arbitrary fence can replace correct synchronization. | understand |
| LO-1.01-019 | T4.1 | Explain the role and limits of CPU cache coherence in understanding shared-memory behavior. | understand |
| LO-1.01-020 | T4.3 | Distinguish cache-line contention for genuinely shared state from false sharing and reason about mitigation based on observed workload evidence. | diagnose |
| LO-1.01-021 | T4.4 | Explain the role of hardware memory barriers in ordering memory operations, without assuming a fixed one-to-one correspondence with Java operations on all architectures. | understand |
| LO-1.01-022 | T4.5 | Distinguish Java language guarantees from hardware-specific observations and identify an invalid portability assumption in a supplied design. | verify |
| LO-1.01-023 | P2 | Correct the selected reproducible unsafe-publication or lost-update bug with a mechanism that preserves the stated shared-state invariant. | implement |
| LO-1.01-024 | O1, P3 | Produce a happens-before diagram for the selected corrected example and identify the relevant synchronization edges and visibility argument. | verify |
| LO-1.01-025 | P4 | Create and execute a repeatable concurrent stress test for the selected defect and fix beyond a single forced schedule; document runtime, workload, repetitions, controls, invariant/oracle, observed outcomes, errors and limits. | verify |
| LO-1.01-026 | P5 | Explain why a single successful execution is insufficient evidence of concurrency correctness and what independent reasoning or additional testing is required. | verify |
| LO-1.01-027 | T1.4 | Explain how CPU memory-system behavior (e.g. store buffering) can affect observations in a concurrent program; distinguish model-permitted outcomes from architecture-specific explanations and avoid assuming a specific hardware execution trace. | understand |

## 3. Practical evidence and planned assessment

P1–P5 form an integrated practical requirement (LO-1.01-005, 023–026). The candidate can choose unsafe publication **or** lost update for the practical reproduction/correction, as stipulated in the baseline; the concept and reasoning objectives address both visibility and atomicity. The chosen example must have a valid invariant, a correction, a happens-before diagram where applicable to the correct synchronization argument, and a repeatable stress test with stated limitations. A deterministic controlled interleaving is valuable reproduction/regression evidence but does not replace the repeatable concurrent stress workload required by P4. The reference practical must be extended and reviewed in M01-D02–D04; the current 200 controlled rounds are not represented as a stress-test pass. Do not treat a reproduced flaw or its fix as verified solely from a single passing run.

Use focused recall and comparison cards for key mechanisms; implementation/code review for publication, atomic compound updates and double-checked locking; diagnosis for cache-line contention and race reproduction; verification for diagrams, controlled stress, invariants and portability. Cross-team or principal-level follow-ups may ask about adoption of concurrency standards, systemic investigation and assurance practices; they must not substitute leadership stories for required technical correctness.

## 4. Approved denominator and current coverage status

- **25** approved source clauses (outcome, all topic fragments and practical evidence).
- **27** approved atomic objectives, linked to the reviewed clause ledger; all source-clause IDs referenced and all five dimensions represented in the intended objectives.
- **0** approved assessment mappings. The 12 rich draft assessments exist separately. After revision, 23/27 objectives are structurally provisionally mapped; 001 is missing Kotlin-JVM scope and 007, 025, 027 lack current proposed mappings. This is an honest authoring gap for the next reviews, not an approved coverage result.
- **Approved Module 1.01 objective coverage: 0/27 (0%)** — the denominator is approved; card and mapping approvals are pending. Approved baseline coverage remains Not yet computable because the remaining 67 module inventories are missing.

Scope, objective decomposition and the practical requirements were reviewed for the denominator. The actual card indicators, reference practical execution, stress evidence and role calibration still require review. Not all objectives need the same number of cards.

## 5. Review checklist

- [x] Checked ledger against extracted PDF p. 4 and catalogue; all 25 fragments, outcome and practical evidence retained (2026-12-18).
- [x] AI-assisted pre-review separated compiler/JIT and CPU reasoning, added explicit Kotlin/JVM visibility/atomicity scope and restored the mandatory repeatable stress test. The human product owner subsequently confirmed both technical and editorial review.
- [x] Human review and acceptance of the inventory dimensions, technology scope and practical intent recorded; inspect exact role/indicator evidence in D02/D03.
- [x] Product owner accepted the revised objective inventory on 2026-12-18.
- [x] Human product owner explicitly confirmed both technical and editorial sign-offs; recorded passes for inventory revision 2 and current objective revisions.
- [ ] Author and review cards/exercises and explicit assessment mappings; require real evidence for practical claims.
- [ ] Validate coverage and report uncovered objectives before approving the pilot.
