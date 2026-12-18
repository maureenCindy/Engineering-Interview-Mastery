# Practical pilot — lost update (Module 1.01)

**Hypothetical exercise**, not a candidate's past experience. Goal: reproduce and fix a shared-counter bug, justify the happens-before relationships and establish repeatable evidence. This is the lost-update alternative allowed by the syllabus; unsafe publication is addressed in separate conceptual and implementation cards.

## Candidate task

Before inspecting the reference solution, explain what must hold after two successful increments from zero. Write a harness that forces both workers to read the old value before either can write, then fix the counter. Submit your own code, diagram, runtime/architecture, round count, observed counts, and limits. Keep personal practice artifacts outside the shared repository.

## Reference reproduction

```sh
java scenarios/practical/1.01/LostUpdate.java 200
```

The buggy path uses a volatile counter: each individual read/write has volatile semantics but the compound update is not atomic. A barrier between read and write deterministically forces two snapshots of zero so both writes store one. This logical race is not evidence of a plain conflicting-access data race. The fixed path serializes the read-add-write under the same monitor; the start barrier stays outside the critical section. Worker failure and join timeout fail the run instead of being misreported as success.

## Happens-before argument (one possible order)

```text
main initializes counter -> start A / start B
A: acquire M -> read 0 -> write 1 -> release M
                                          |
                          synchronizes-with (same monitor)
                                          v
B:                                 acquire M -> read 1 -> write 2 -> release M
A termination -> successful join A in main
B termination -> successful join B in main
main after both joins -> read 2
```

Edges within a thread are program order; starts, the same-monitor handoff and successful joins supply cross-thread edges. Reverse acquisition order is equally valid. Mutual exclusion prevents overlap; transitive happens-before establishes visibility. The volatile field is redundant for the corrected increments and final read after joins, but kept the same across experiment paths. AtomicInteger.incrementAndGet is a valid independent correction for a single counter.

## Verification limits

This is a controlled-interleaving regression, not an exhaustive stress or memory-model test. Repeat rounds under multiple runtimes, loads and architectures; report failures, timeouts and setup. Use dedicated concurrency litmus/stress tooling and review all access paths for the real implementation. A passing run cannot prove all possible schedules, liveness or safety. JDK 25 and Kotlin execution have not been tested here. The harness imposes synchronizing actions; do not use it to claim reproduction of weak-memory publication.

## Reference run


`JDK 21.0.13.1; amd64; 200 rounds: buggy=1, fixed=2 in every round`
