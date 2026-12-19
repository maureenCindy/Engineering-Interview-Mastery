# LO-1.02 — Locks, atomic primitives and concurrent collections

| Field | Value |
|---|---|
| Status | Draft source/objective pre-review; technical and editorial approval pending |
| Milestone | M02.1 / M02-D01 |
| Baseline | SYLLABUS-001 v1.0, PDF p. 4 |
| Revision | Canonical inventory r1 |
| Source | [Frozen syllabus](../../../curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf), [catalogue](../../../curriculum/syllabus-modules.md#module-102--locks-atomic-primitives-and-concurrent-collections) |

## 1. Source traceability

Author pre-review compared the actual PDF page 4 text (extracted with pdftotext) to the catalogue before decomposition. The canonical [JSON inventory](../../../coverage/inventories/1.02.json) contains 31 source clauses and 34 draft objectives. This is not an approved denominator. No card, mapping, reference practical or learner result has been created here.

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

No new overall coverage percentage; Module 1.02 has zero mappings and no approved covered objectives.

Structural checks: bootstrap and coverage validation pass (2/68 inventories; zero complete modules). The existing missing-inventory regression fixture now removes 1.02 explicitly in its temporary copy because the canonical draft inventory exists; the negative assertion is preserved. All 21 regression tests pass.
