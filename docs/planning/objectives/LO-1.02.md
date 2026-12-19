# LO-1.02 — Locks, atomic primitives and concurrent collections

| Field | Value |
|---|---|
| Status | Draft source/objective pre-review; technical and editorial approval pending |
| Milestone | M02.1 / M02-D01 |
| Baseline | SYLLABUS-001 v1.0, PDF p. 4 |
| Revision | Canonical inventory r1 |
| Source | [Frozen syllabus](../../../curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf), [catalogue](../../../curriculum/syllabus-modules.md#module-102--locks-atomic-primitives-and-concurrent-collections) |

## 1. Source traceability

Author pre-review compared the actual PDF page 4 text (extracted with pdftotext) to the catalogue before decomposition. The canonical [JSON inventory](../../../coverage/inventories/1.02.json) contains 31 source clauses and 34 draft objectives. This is not an approved denominator. On 2026-12-19 the product owner responded "All good. Approved let’s proceed" to the draft objective and portal documents, authorizing the next draft authoring/modeling step. No explicit separate current-revision technical/editorial pass metadata was supplied; the inventory remains draft. See the first batch review below. No reference practical or learner result has been created.

| Source clause | Exact fragment (normalized punctuation in catalogue reconstruction) |
|---|---|
| O1 | Select synchronization mechanisms and demonstrate their safety and liveness properties. |
| T1.1 | Intrinsic monitors |
| T1.2 | ReentrantLock |
| T1.3 | fair versus unfair locking |
| T1.4 | Condition |
| T1.5 | ReadWriteLock |
| T1.6 | and StampedLock optimistic reads. |
| T2.1 | CAS |
| T2.2 | AtomicBoolean/Integer/Long/Reference |
| T2.3 | LongAdder trade-offs |
| T2.4 | atomic field updaters |
| T2.5 | ABA problem |
| T2.6 | and stamped references. |
| T3.1 | ConcurrentHashMap atomic compound operations |
| T3.2 | BlockingQueue |
| T3.3 | CopyOnWriteArrayList |
| T3.4 | concurrent sets |
| T3.5 | and immutable snapshots. |
| T4.1 | Deadlock |
| T4.2 | livelock |
| T4.3 | starvation |
| T4.4 | lock ordering |
| T4.5 | lock granularity |
| T4.6 | contention |
| T4.7 | lock-free/wait-free/obstruction-free progress |
| T4.8 | linearizability. |
| P1 | Implement a bounded concurrent service |
| P2 | and provoke a deadlock |
| P3 | diagnose a thread dump |
| P4 | repair lock ordering |
| P5 | and compare contention with a lock-free design. |

## 2. Proposed atomic objectives

All non-practical objectives propose Java 21/25 and Kotlin/JVM applicability via shared JVM mechanisms or Java interop; prompt/rubric must actually assess that scope. Do not assume Kotlin coroutine semantics or claim Kotlin executions. The practical is initially scoped to Java 21/25; reviewer must confirm this scope and any untested environments explicitly. The referenced version scope is not executed evidence.

| Objective suffix (LO-1.02-) | Source | Dimension | Observable target |
|---|---|---|---|
| 001 | O1, T1.1, T1.2 | design | Select and justify intrinsic monitoring or explicit locking for a supplied shared-state invariant, including exclusion, visibility, required progress and exception-safe release. |
| 002 | T1.1 | understand | Explain intrinsic monitor ownership, reentrancy, exclusion and ordering, distinguishing instance/class monitor identity and the corresponding Kotlin/JVM synchronized construct. |
| 003 | T1.2 | implement | Implement or repair a ReentrantLock critical section, with correct lock ownership, release and explicit acquisition/timeout or interruption handling where required. |
| 004 | T1.3 | design | Compare fair and unfair locking for a supplied workload, explaining performance and starvation trade-offs and limits of any fairness guarantee. |
| 005 | T1.4 | implement | Implement or inspect a Condition-based producer/consumer wait protocol with the appropriate predicate, loop, signaling and lock discipline. |
| 006 | T1.5 | design | Choose and justify a ReadWriteLock for a supplied read/write workload, explaining correctness boundaries, upgrade/downgrade constraints and when it is unsuitable. |
| 007 | T1.6 | implement | Inspect or repair a StampedLock optimistic read that validates a snapshot and uses a safe fallback, including stamp lifecycle and restrictions. |
| 008 | T2.1 | understand | Explain compare-and-set and retry/recheck behavior for a competing update, including interference and the invariant to preserve. |
| 009 | T2.2 | implement | Use AtomicBoolean to implement or inspect a single atomic state transition with explicit reset/ownership assumptions. |
| 010 | T2.2 | implement | Use AtomicInteger to implement a correct bounded integer update with range and multi-step invariant checks as appropriate. |
| 011 | T2.2 | implement | Use AtomicLong for a supplied concurrent long-valued counter or transition, including overflow constraints and required observations. |
| 012 | T2.2 | implement | Use AtomicReference to implement or repair a reference/snapshot transition and explain how failed CAS requires recomputing from current state. |
| 013 | T2.3 | design | Compare LongAdder with an atomic counter for throughput versus required observation/linearization semantics; justify a choice against a supplied counter contract. |
| 014 | T2.4 | implement | Inspect or implement an atomic field updater use with required field/access conditions, typed updater selection and a safe shared update protocol. |
| 015 | T2.5 | diagnose | Identify ABA in a supplied CAS interleaving and explain the correctness consequence rather than treating reference equality as proof of unchanged history. |
| 016 | T2.6 | implement | Sketch a stamped-reference repair for the specified ABA scenario with an atomic reference-and-stamp update and explicit stamp lifecycle/limits. |
| 017 | T3.1 | implement | Repair a compound ConcurrentHashMap operation using an appropriate atomic per-key operation where its contract suffices; distinguish cross-key invariants and callback constraints. |
| 018 | T3.2 | design | Select a BlockingQueue and capacity/backpressure contract for a bounded producer-consumer scenario, including interruption and shutdown considerations. |
| 019 | T3.3 | design | Evaluate CopyOnWriteArrayList for a stated update/read workload, distinguishing iteration semantics, memory cost and mutation trade-offs. |
| 020 | T3.4 | design | Choose an appropriate concurrent set for stated uniqueness, ordering, update and iteration requirements; distinguish individual atomic operations from compound workflows. |
| 021 | T3.5 | implement | Construct and safely publish an immutable collection snapshot, distinguishing a defensive copy from a read-only view of mutable data in Java and Kotlin/JVM. |
| 022 | O1, T4.1 | diagnose | Identify a deadlock cycle from supplied lock ownership and wait relationships, distinguishing deadlock from slow progress or unrelated blocked threads. |
| 023 | O1, T4.2 | diagnose | Diagnose livelock from repeated interactions without useful progress and identify an applicable mitigation and observable check. |
| 024 | O1, T4.3 | diagnose | Diagnose starvation from unequal progress evidence, distinguish it from contention/deadlock and explain a mitigation with limits. |
| 025 | T4.4 | design | Define a consistent acquisition order across multiple locks for a given operation and justify how the ordering addresses the stated cycle risk. |
| 026 | T4.5 | design | Evaluate lock granularity for a concrete shared-state service, preserving atomic invariants while trading coordination overhead against concurrency. |
| 027 | T4.6 | diagnose | Interpret supplied lock contention evidence and distinguish it from alternative bottlenecks using controlled measurements and workload context. |
| 028 | O1, T4.7 | understand | Distinguish lock-free, wait-free and obstruction-free progress guarantees and classify a specified algorithm under explicit assumptions. |
| 029 | O1, T4.8 | verify | Check a supplied concurrent operation history against a sequential specification and real-time order; justify a feasible linearization or counterexample. |
| 030 | O1, P1 | implement | Implement a runnable bounded concurrent service, state capacity/acceptance and shared-state invariants, and supply an oracle with bounded execution. |
| 031 | P2 | diagnose | Provoke an intentional deadlock in the selected service or equivalent isolated fixture with actual observed wait/ownership evidence and safe bounded teardown. |
| 032 | P3 | diagnose | Capture and analyze a real thread dump of the reproduced deadlock, identifying affected threads, locks and the wait-for cycle. |
| 033 | O1, P4 | implement | Repair lock ordering on the same defect path, execute a regression and explain the safety/progress argument and residual risks. |
| 034 | O1, P5 | verify | Run a matched contention comparison against a defensible lock-free design or equivalent lock-free shared-state component, defining comparable semantics, workload, invariants, runtime, repetitions, observed throughput/latency/progress and errors/limitations; do not assume either approach wins. |

## 3. Practical plan and role calibration

Proposed integrated lab: a bounded service with a multi-lock operation and an isolated deadlock reproduction, captured thread dump, ordering fix and matched comparison with an appropriate lock-free design/component whose contract can be justified. A child process or bounded harness must enable safe teardown; distinguish normal oracle failures from harness errors/timeouts. Require a real captured dump, repeatable fixes/observations and explicit trade-offs/limitations. Do not label a blocking bounded service wholly lock-free merely because one counter or component is lock-free. The practical design/code and actual executions are separate tasks.

Senior foundation: implement and explain shared-state invariants; diagnose actual deadlock and compare synchronization alternatives. Staff probes: multi-team shared queue/counter contracts, contention evidence and incremental remediation. Principal probes: risk-tiered concurrency standards, assurance/ownership and trade-offs across services. These are proposed hypothetical probes, not proof of a candidate’s past role; the authentic STAR companion remains separate and non-counting unless separately mapped.

## 4. Next review gate

- [ ] Human technical/editorial reviewer reviews all source clauses, scope, practical requirements and objective granularity, including splits for atomic variants and progress/linearizability.
- [ ] Confirm scope and practical oracle/alternative semantics; resolve any omissions and explicitly decide current inventory revision.
- [ ] Author focused cards/mappings and reference practical only against known current objectives; authoritative API/spec verification required for technical answers.
- [ ] Reconcile M01 calibration changes, preserve drafts until actual approvals, validate coverage and practical evidence.

No new overall coverage percentage; at initial inventory creation Module 1.02 had zero mappings and no approved covered objectives. Current draft mapping status is below.

Structural checks: bootstrap and coverage validation pass (2/68 inventories; zero complete modules). The existing missing-inventory regression fixture now removes 1.02 explicitly in its temporary copy because the canonical draft inventory exists; the negative assertion is preserved. All 21 regression tests pass.


## 5. Batch A — locks and conditions (2026-12-19)

| Card (P01-M02-) | Objectives (LO-1.02-) | Indicators | Evidence mode |
|---|---|---|---|
| DESIGN-001 r1 | 001, 004 | I01, I02 | Hypothetical, service and broader role probes |
| CONCEPT-001 r1 | 002 | I01 | Recall |
| IMPLEMENT-001 r1 | 003 | I01 | Hypothetical timed-acquisition repair |
| IMPLEMENT-002 r1 | 005 | I01 | Hypothetical condition protocol |
| DESIGN-002 r1 | 006 | I01 | Hypothetical, service and broader role probes |
| IMPLEMENT-003 r1 | 007 | I01 | Hypothetical optimistic-read repair |

The six [canonical cards](../../../cards/01-concurrency/1.02) carry version-specific primary Java 21/25 API/spec references and explicit Kotlin/JVM applicability. Author checked intrinsic monitor identity/order, lock ownership and timed/fair-acquisition limits, predicate loops and signaling, read-write lock upgrade/downgrade rules, and optimistic-read validation/stamp discipline. Sources include JLS §8.4.3.6 and §17.1/§17.4.5, [ReentrantLock](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html), [Condition](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/Condition.html), [ReentrantReadWriteLock](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/ReentrantReadWriteLock.html), [StampedLock](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/StampedLock.html) and [Kotlin synchronized](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/synchronized.html). Mapped criteria are local to the exact r1 artifacts; Staff/Principal probes are hypothetical scope extensions, not additional source credit or actual experiences.

Structural QA passed: 18 current cards across two inventories; M01 27/27 provisionally mapped, M02.1 7/34 provisionally mapped, zero approved covered; all 21 regression tests pass. No practical code or runtime execution in this batch; remaining 008–034 include atomic operations, collections, progress and liveness, linearizability and all five mandatory practical parts. Formal objective, card and mapping decisions and calibration reconciliation remain open. Next batch: CAS/atomic types, LongAdder, field updaters, ABA and stamped references (008–016).


## 6. Notes retrofit and Batch B — CAS and atomic primitives (2026-12-19)

The [generated review preview](../../../notes/01-concurrency/1.02/README.md) renders 11 canonical draft notes: NOTE-001–005 teach 001–007 (retrofitted to Batch A), NOTE-006–011 teach 008–016 (written before Batch B). Notes distinguish direct and indirect backend use, contract, choice/alternatives, practical reasoning, operational risks and role expectations. Examples are worked reasoning rather than runnable evidence. The preview is reproducible; links derive from current objective revision and technology scope, not automatic semantic approval.

| Card (P01-M02-) | Objectives (LO-1.02-) | Indicators | Evidence mode |
|---|---|---|---|
| CONCEPT-002 r1 | 008 | I01 | Hypothetical CAS trace |
| IMPLEMENT-004 r1 | 009 | I01 | Hypothetical conditional ownership |
| IMPLEMENT-005 r1 | 010 | I01 | Hypothetical bounded int transition |
| IMPLEMENT-006 r1 | 011 | I01 | Hypothetical long transition |
| IMPLEMENT-007 r1 | 012 | I01 | Hypothetical immutable reference transition |
| DESIGN-003 r1 | 013 | I01 | Hypothetical counting/admission design |
| IMPLEMENT-008 r1 | 014 | I01 | Hypothetical field updater repair |
| DIAGNOSE-001 r1 | 015, 016 | I01, I02 | Hypothetical ABA trace and stamped repair |

Each new assessment retains exact draft criterion mappings; Java SE 21/25 API references and Kotlin/JVM interop are in canonical records. Author source-based preparation covers CAS retries and side-effect boundaries, typed bounded transitions and arithmetic range, identity versus value equality, LongAdder observation versus admission guarantees, updater field/access requirements, and ABA/version lifecycle. Staff/Principal probes address broader responsibility where appropriate; none imply actual candidate experience or a passed evaluation.

**Current structural snapshot:** 16/34 provisional assessment and teaching objectives; 14/14 draft cards fully contextually linked (11 notes). No approved coverage or note/card/mapping decisions; the objective inventory is still draft. Bootstrap and coverage validators pass; regression suite passes, including the generated-preview consistency test (47 tests). No practical execution, measured performance or learner calibration claimed for this batch. Remaining objectives: 017–021 concurrent collections/snapshots; 022–029 liveness, contention, progress and linearizability; 030–034 reference practical. Continue in focused draft batches; incorporate pending M01 feedback before release or approval.
