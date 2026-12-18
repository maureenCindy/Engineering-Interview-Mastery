# LO-1.01 — Java Memory Model and Safe Publication

| Field | Value |
|---|---|
| Status | Draft — source checked; approval pending |
| Version | 0.2 |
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

All objectives below are draft, revision 1, unreviewed, with no approved assessment mappings. Required dimensions specify the minimum intended assessment mode; the module as a whole exercises all five dimensions. Scope qualifiers are recorded in the JSON inventory. Formal technical/editorial approval remains pending. The draft IDs retain the intent of the v0.1 illustrative examples while splitting additional independent concepts.

| Objective ID | Source clauses | Independently assessable target | Required dimension |
|---|---|---|---|
| LO-1.01-001 | O1, T1.1 | Distinguish visibility and atomicity of shared-state operations, including the consequences of treating them as interchangeable. | understand |
| LO-1.01-002 | O1, T2.3 | Select and justify a safe publication mechanism for a shared object under stated concurrency constraints. | design |
| LO-1.01-003 | T1.3 | Reason about permitted instruction reordering in a stated concurrent program and why source order alone is insufficient across threads. | understand |
| LO-1.01-004 | T4.2 | Diagnose false sharing in a supplied workload and identify measurements that would distinguish it from other contention. | diagnose |
| LO-1.01-005 | P1 | Reproduce one unsafe-publication or lost-update bug with a controlled, observable example. Either pathway is permitted by the practical requirement. | diagnose |
| LO-1.01-006 | T1.2 | Identify data races in a supplied code example using the Java memory model's definition. | understand |
| LO-1.01-007 | T1.4 | Explain how compiler and CPU optimizations can affect observed shared-state behavior without assuming a particular processor execution order. | understand |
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
| LO-1.01-025 | P4 | Create a repeatable stress or controlled-interleaving test of the selected failure and fix; document runtime, workload, controls, outcomes and limits. | verify |
| LO-1.01-026 | P5 | Explain why a single successful execution is insufficient evidence of concurrency correctness and what independent reasoning or additional testing is required. | verify |

## 3. Practical evidence and planned assessment

P1–P5 form an integrated practical requirement (LO-1.01-005, 023–026). The candidate can choose unsafe publication **or** lost update for the practical reproduction/correction, as stipulated in the baseline; the concept and reasoning objectives address both visibility and atomicity. The chosen example must have a valid invariant, a correction, a happens-before diagram where applicable to the correct synchronization argument, and a repeatable stress test with stated limitations. Do not treat a reproduced flaw or its fix as verified solely from a single passing run.

Use focused recall and comparison cards for key mechanisms; implementation/code review for publication, atomic compound updates and double-checked locking; diagnosis for cache-line contention and race reproduction; verification for diagrams, controlled stress, invariants and portability. Cross-team or principal-level follow-ups may ask about adoption of concurrency standards, systemic investigation and assurance practices; they must not substitute leadership stories for required technical correctness.

## 4. Initial coverage status

- **25** proposed source clauses (outcome, all topic fragments and practical evidence).
- **26** draft atomic objectives, linked to the proposed clause ledger; all source-clause IDs referenced and all five dimensions represented in the intended objectives.
- **0** approved assessment mappings. No flashcards or exercises are authored/approved by this inventory.
- **Verified coverage: Not yet computable** — the source and objective inventory is pending review.

Scope, objective decomposition and practical evidence must be reviewed before this denominator can be used in an approved coverage calculation. Card count is intentionally unspecified until the mapping and schema are agreed; not all objectives need the same number of cards.

## 5. Review checklist

- [x] Checked ledger against extracted PDF p. 4 and catalogue; all 25 fragments, outcome and practical evidence retained (2026-12-18).
- [ ] Confirm independently assessable objectives, scope and JDK version treatment.
- [ ] Confirm all five competency dimensions and relevant cross-team/organization-scope probes.
- [ ] Review objective IDs and revisions; approve the inventory.
- [ ] Author and review cards/exercises and explicit assessment mappings; require real evidence for practical claims.
- [ ] Validate coverage and report uncovered objectives before approving the pilot.
