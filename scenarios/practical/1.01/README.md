# Practical pilot — lost update (Module 1.01)

**Hypothetical exercise**, not a candidate's past experience. Goal: reproduce and fix a shared-counter bug, justify the happens-before relationships and establish repeatable evidence. This is the lost-update alternative allowed by the syllabus; unsafe publication is addressed in separate conceptual and implementation cards.

## Independent pilot calibration

Use the [candidate-only pack instructions](calibration/CANDIDATE.md), [reviewer runbook](calibration/REVIEWER.md) and [blank findings template](calibration/TRIAL-FINDINGS-TEMPLATE.md) for M01-D04. Do not give this reference answer to a candidate before the first attempt. The independent session remains separate from the author reference runs below.

## Candidate task

Before inspecting the reference solution, explain what must hold after two successful increments from zero. Write a harness that forces both workers to read the old value before either can write, then fix the counter. Beyond the forced schedule, stress both implementations using multiple worker counts and repeated, unforced overlapping increments. Submit your own runnable code, happens-before diagram, runtime/architecture, workload, repetitions, controls, oracle, observed counts, error/timeout handling, and limits. Keep personal practice artifacts outside the shared repository.

## Reference reproduction

```sh
java scenarios/practical/1.01/LostUpdate.java 200
java scenarios/practical/1.01/LostUpdate.java stress 5
```

The buggy path uses a volatile counter: each individual read/write has volatile semantics but the compound update is not atomic. A barrier between read and write deterministically forces two snapshots of zero so both writes store one. This logical race is not evidence of an unsynchronized plain-field conflict. The fixed path serializes the read-add-write under the same monitor; the start barrier stays outside the critical section. Worker failure and join timeout fail the run instead of being misreported as success.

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

## Concurrent stress protocol

The same buggy read-add-write and synchronized increment paths are exercised without the per-increment read rendezvous. Each trial creates a fresh counter and starts the workers together; their subsequent interleavings are uncontrolled. The matrix is 2, 4 and 8 workers, each performing 10,000 or 50,000 increments, five repetitions per configuration for each path. Alternate execution order per repetition. No sleeps or assumed CPU placement. Each run therefore executes 30 buggy and 30 corrected trials (4,200,000 requested increments per path).

The oracle is the product of worker count and increments per worker after all successful joins. A smaller buggy result is an invariant failure, not a harness failure; a full buggy count is possible and does not exonerate the bug. Any incorrect corrected count, out-of-range count, caught worker exception or timeout fails the process. The start and forced barriers use a five-second timeout, joins share a 20-second trial deadline, and live workers are interrupted on exit. Daemon workers prevent an unresponsive worker from keeping this standalone exercise alive. A failed or interrupted run is not success. The synchronized correction and final value proof remain the same. Run in separate processes to repeat the experiment; do not expect identical spontaneous failure counts.

## Reference execution — 2026-12-18

The controlled run and two stress runs below were executed in this workspace using OpenJDK 21.0.13.1 amd64, OpenJDK 64-Bit Server VM, nine JVM-visible processors, default JVM options. Each completed and reported no worker errors or timeouts. This is correctness evidence, not a throughput benchmark.

```text
JDK 21.0.13.1; amd64; OpenJDK 64-Bit Server VM; 9 available processors
Controlled: 200 rounds: buggy=1, fixed=2 in every round
JDK 21.0.13.1; amd64; OpenJDK 64-Bit Server VM; 9 available processors
Stress: workers=2 iterations/worker=10000 rounds=5 expected=20000 buggy-range=16879..20000 buggy-invariant-failures=4/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=2 iterations/worker=50000 rounds=5 expected=100000 buggy-range=72280..89383 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=4 iterations/worker=10000 rounds=5 expected=40000 buggy-range=31076..37411 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=4 iterations/worker=50000 rounds=5 expected=200000 buggy-range=101815..158110 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=8 iterations/worker=10000 rounds=5 expected=80000 buggy-range=58363..71169 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=8 iterations/worker=50000 rounds=5 expected=400000 buggy-range=120551..325007 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress summary: buggy-invariant-failures=29/30 fixed-invariant-failures=0/30 errors=0 timeouts=0
JDK 21.0.13.1; amd64; OpenJDK 64-Bit Server VM; 9 available processors
Stress: workers=2 iterations/worker=10000 rounds=5 expected=20000 buggy-range=15232..19731 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=2 iterations/worker=50000 rounds=5 expected=100000 buggy-range=81536..91022 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=4 iterations/worker=10000 rounds=5 expected=40000 buggy-range=25437..37595 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=4 iterations/worker=50000 rounds=5 expected=200000 buggy-range=103097..153397 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=8 iterations/worker=10000 rounds=5 expected=80000 buggy-range=45221..64763 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=8 iterations/worker=50000 rounds=5 expected=400000 buggy-range=184212..286284 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress summary: buggy-invariant-failures=30/30 fixed-invariant-failures=0/30 errors=0 timeouts=0
```

Combined stress: 59/60 buggy invariant failures; 0/60 corrected invariant failures. One buggy trial reached its expected count despite the defect. The controlled 200/200 counterexamples distinguish a reproducible logical bug from an incidental workload effect.

## Verification limits

The stress matrix samples schedules; it is not exhaustive, a weak-memory litmus suite, or proof of safety/liveness. The start barrier intentionally synchronizes before updates, but does not force their interleavings. The exercise demonstrates lost updates, not unsafe publication or CPU reordering. Use dedicated concurrency litmus/stress tooling and review all access paths for real implementations. JDK 25 was unavailable, as was the Kotlin compiler; no JDK 25 or Kotlin runtime execution is claimed. The practical objective scopes Java 21/25; the same JLS and API contracts were reviewed for both versions. Before practical calibration/release, independently reproduce on the target JDKs or record an explicit reviewer decision concerning environment limitations.
