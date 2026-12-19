# Module 1.01 — Java Memory Model and safe publication: learning notes

**Generated author/reviewer preview — not a published learning pack.**
Canonical JSON records govern revisions and review decisions; this preview is read-only. Related card IDs are derived draft navigation candidates, not independent assessment evidence or release links.

Regenerate from the repository root: `python3 tools/render_notes.py --module 1.01`.

Provisional teaching: 27/27. Provisional fully linked cards: 12/12. Approved taught: 0; approved assessment coverage: 0.

## Reading order

- [Shared state: visibility, atomicity and volatile](#p01-m01-note-001) — 4 min
- [Happens-before and monitor boundaries](#p01-m01-note-002) — 4 min
- [Safe publication, final fields and immutable snapshots](#p01-m01-note-003) — 5 min
- [Atomic read-modify-write and compound invariants](#p01-m01-note-004) — 4 min
- [Lazy initialization and double-checked locking](#p01-m01-note-005) — 3 min
- [Reordering, sequential consistency and CPU store buffering](#p01-m01-note-006) — 5 min
- [VarHandle access modes and fences](#p01-m01-note-007) — 5 min
- [CPU cache coherence, cache-line contention and false sharing](#p01-m01-note-008) — 5 min
- [Practical: prove and test a lost-update repair](#p01-m01-note-009) — 5 min

## P01-M01-NOTE-001

### Shared state: visibility, atomicity and volatile

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Explain surprising results in concurrent request handlers.; Apply: Choose the appropriate primitive for a one-variable update or flag.; Diagnose: Recognize lost updates and visibility failures.

**Why it matters**

A singleton backend service may be called by multiple request-handling threads. Sharing an object is not a thread-safety guarantee. Learn this to tell apart outdated reads, lost updates and broken multi-field guarantees.

**Where you encounter it**

You encounter shared state in process-local caches, configuration flags, in-memory rate limiters and framework components. Libraries may already provide safe concurrency; application-owned mutable fields still need a contract. In Kotlin/JVM, threads and Java interop obey the JVM memory model too.

**Concept and motivation**

Visibility asks which updates a reader is guaranteed to observe. Atomicity asks whether an operation is indivisible with respect to other threads. A data race arises when conflicting accesses to a variable (at least one writes) lack the required happens-before ordering. A logical race is broader: individually synchronized actions may still interleave incorrectly. An unsynchronized plain counter read/write is a data race; volatile increments can lose updates even though the individual volatile accesses have synchronization semantics.

**When to use it — and when not to**

Use a volatile flag for a simple independent state such as an advisory stop signal, with suitable cancellation/wakeup handling. A volatile write and subsequent read of that field provide ordering; volatile does not make count++ or check-then-act one atomic step. For a single counter choose AtomicInteger.incrementAndGet or an existing metrics API; for compound state use a lock or another coherent transition. Avoid custom counters for distributed limits.

**Backend scenario**

Illustrative billing dashboard: two concurrent callbacks record completed events. Both read count=10 and each stores 11. The result is 11, not the required 12. Marking count volatile does not prevent the overlapping read/add/write.

**Example and verification**

Worked trace (not an executed snippet): Java volatile int count; count++ has read/add/write. Kotlin/JVM @kotlin.concurrent.Volatile var count = 0 has the same compound-operation issue with count++. A: read 10; B: read 10; A: write 11; B: write 11. A Java AtomicInteger (also usable directly in Kotlin/JVM) performs incrementAndGet as one atomic operation. After both successful increments, read 12 in the absence of other changes. Check the final count after joining workers; use the forced lost-update lab in NOTE-009 for observed evidence.

**Production implications**

Unexpected counts may also reflect upstream duplicates, dropped events or aggregation; inspect actual requests and counter updates. An in-process atomic value cannot reconcile across replicas or restarts; prefer established metrics instrumentation or a durable coordinated ledger according to the requirement.

**Role considerations**

Senior: identify field ownership and choose atomic/locked access. Staff: document thread-safety contracts for shared components across teams. Principal: separate metrics from durable business invariants in engineering guidance; validate before optimizing.

**Key takeaways**

Visibility is not atomicity. Volatile is not a lock. Protect the complete invariant, not just the variable. Thread-safe in one JVM is not distributed consistency.

**Teaching objectives (revision-specific):** LO-1.01-001 r2, LO-1.01-006 r1, LO-1.01-011 r1

**Related draft practice:** P01-M01-CONCEPT-001 r4

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.4.3–17.4.5, §17.7. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.4.3–17.4.5, §17.7. Checked 2026-12-19.
- [AtomicInteger — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), get, incrementAndGet, compareAndSet. Checked 2026-12-19.
- [AtomicInteger — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), get, incrementAndGet, compareAndSet. Checked 2026-12-19.
- [Kotlin standard library Volatile — Kotlin standard library API (JVM)](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent/-volatile/), JVM backing-field semantics. Checked 2026-12-19.
- Worked reasoning: Illustrative scenario/trace and correctness argument in example_and_verification; not a runtime observation.

---

## P01-M01-NOTE-002

### Happens-before and monitor boundaries

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Reason about whether data can safely cross threads.; Apply: Use existing handoff and monitor contracts.

**Why it matters**

When a request hands work to a background thread, that thread must reliably see the prepared payload. Happens-before (HB) provides the reasoning tool, not a timing guess.

**Where you encounter it**

Executor submission, concurrent queues, task completion and locks provide documented synchronization. Kotlin/JVM synchronized(lock) uses that object's monitor. Don't assume two different locks, a delay or a coroutine suspension establishes the required edge.

**Concept and motivation**

Within-thread program order and qualifying synchronization edges compose transitively into HB. Relevant edges include unlock to a later lock on the same monitor, a volatile write to later read of that field (in synchronization order), thread start to started actions, and termination to successful join. HB constrains observable values; it is not a wall-clock schedule or a claim about which CPU instruction ran first.

**When to use it — and when not to**

Use library-supported handoff (e.g. executor submission) for task ownership transfer; use a shared stable monitor to guard related state if all access paths obey it. Avoid locking across network calls or using different objects for reading and writing. Volatile publication of a flag can order earlier payload preparation for an observing reader; repeated mutable updates may require a stronger protocol.

**Backend scenario**

Illustrative token refresh service: the refresh worker updates a token and expiry together while holding a private lock. A request thread reads both under the same lock. If one reader instead uses a new lock object, it has no matching monitor handoff from the updater.

**Example and verification**

Worked HB diagram: writer acquires M -> sets token and expiry -> releases M; release M synchronizes with reader acquiring M -> reads both -> releases M. Thus the protected writes HB the later protected reads. If the reader executes first it can see the old valid pair; synchronization does not force it to see a future write. In Kotlin/JVM, synchronized(lock) { update pair } and synchronized(lock) { snapshot pair } use the same monitor when lock identity is shared. This is illustrative reasoning, not a compiled snippet. Check all access paths and use a concurrent test with an invariant for matching token/expiry.

**Production implications**

For intermittent inconsistent snapshots, inspect lock identities, uncaptured mutable references and task handoff APIs. Thread dumps/JFR can help locate blocking but cannot prove all reads obey the protocol. Keep critical sections bounded and avoid conflating safety with low latency.

**Role considerations**

Senior: draw the service-level HB graph. Staff: make handoff and ownership explicit in shared library contracts. Principal: set risk-based concurrency review and verification guidance rather than require locks everywhere.

**Key takeaways**

Find the edge and its shared identity, then compose by transitivity. No edge from sleep, hope or unrelated locks. Safe handoff does not imply every future mutation is safe.

**Teaching objectives (revision-specific):** LO-1.01-009 r1, LO-1.01-010 r1

**Related draft practice:** P01-M01-CONCEPT-003 r3

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.1, §17.4.4–17.4.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.1, §17.4.4–17.4.5. Checked 2026-12-19.
- [java.util.concurrent — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html), Memory consistency properties. Checked 2026-12-19.
- [java.util.concurrent — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/package-summary.html), Memory consistency properties. Checked 2026-12-19.
- [Kotlin standard library synchronized — Kotlin standard library API (JVM)](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/synchronized.html), JVM lock parameter and block. Checked 2026-12-19.
- [Kotlin standard library Volatile — Kotlin standard library API (JVM)](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent/-volatile/), JVM backing-field semantics. Checked 2026-12-19.
- Worked reasoning: Illustrative scenario/trace and correctness argument in example_and_verification; not a runtime observation.

---

## P01-M01-NOTE-003

### Safe publication, final fields and immutable snapshots

Revision 1 · draft · 5 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Distinguish initialized state from ongoing mutation.; Apply: Publish reliable configuration and protect construction.

**Why it matters**

Backend services often cache routing rules, feature flags, credentials metadata or configuration. A new instance must be completely initialized before other threads use it, and readers need a consistent snapshot.

**Where you encounter it**

You encounter publication in singleton construction, caches, executor handoff and dynamically reloaded configuration. Prefer a framework's documented lifecycle/handoff guarantees rather than publishing objects via an ordinary unsynchronized shared field.

**Concept and motivation**

Safe publication establishes an appropriate visibility relationship from construction to readers. Java final-field semantics give special initialization guarantees for properly constructed objects that do not escape early, including relevant construction-time state reached through a final reference; they are not a blanket guarantee for non-final fields or later mutable updates. A final reference cannot be reassigned normally but need not reference immutable data. Kotlin val is read-only through that property, not necessarily a final backing field or a deeply immutable object.

**When to use it — and when not to**

Prefer a complete immutable snapshot and a volatile/atomic reference swap, same-lock publication or class initialization for static values. Defensively copy mutable input and ensure contained elements are immutable or safely copied; read-only Kotlin collection interfaces may still alias mutable storage. If ongoing updates must preserve related values, synchronize the entire update or swap a new immutable object. Don't register callbacks, publish this or start a thread that can observe this before construction finishes.

**Backend scenario**

Illustrative feature-routing service: a constructor registers itself with an asynchronous listener before its routing table is assigned. The callback can observe incomplete state. Construct the routing snapshot first, then register or publish it at a documented boundary. Use one snapshot per request to keep the route and its version together.

**Example and verification**

Worked design: create an immutable Java configuration with final fields and no mutable aliases. Once validation finishes, assign the complete object to a volatile Config reference; a reader captures that reference once and reads its immutable fields. Kotlin/JVM equivalent: a simple val-backed data holder with copied immutable contents, published via an @kotlin.concurrent.Volatile var reference (or AtomicReference). Do not assume every val compiles to a final field; inspect JVM fields when relying on that special guarantee. In either case remove early listener registration; use a factory that completes construction before registering. Audit constructor and callback paths, then check concurrent reload and read invariants. Illustrative design, no compiled example.

**Production implications**

Look for partially initialized dependencies, inconsistent config versions, stale mutable aliases and retry callbacks that execute during startup. Test both old and new snapshots under refresh. A consistent local snapshot does not coordinate rollout or versions across processes.

**Role considerations**

Senior: design safe local publication. Staff: define configuration lifecycle and update invariants across components. Principal: favor understandable immutable-snapshot patterns and explicit distributed rollout contracts over unreviewed low-level synchronization.

**Key takeaways**

Construct before exposing. Publish through a documented safe mechanism. Final/val is not deep immutability; snapshot consistency requires controlling aliases and later writes.

**Teaching objectives (revision-specific):** LO-1.01-002 r1, LO-1.01-012 r1, LO-1.01-013 r1, LO-1.01-014 r1

**Related draft practice:** P01-M01-DESIGN-001 r3, P01-M01-IMPLEMENT-001 r3

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.4.5, §17.5–17.5.1. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.4.5, §17.5–17.5.1. Checked 2026-12-19.
- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.2), §12.4.2. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-12.html#jls-12.4.2), §12.4.2. Checked 2026-12-19.
- [Kotlin standard library Volatile — Kotlin standard library API (JVM)](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent/-volatile/), JVM backing-field semantics. Checked 2026-12-19.
- [Kotlin classes — Kotlin language guide](https://kotlinlang.org/docs/classes.html), Construction and initialization order. Checked 2026-12-19.
- [Kotlin collections overview — Kotlin language guide](https://kotlinlang.org/docs/collections-overview.html), Read-only and mutable collection interfaces. Checked 2026-12-19.
- Worked reasoning: Illustrative scenario/trace and correctness argument in example_and_verification; not a runtime observation.

---

## P01-M01-NOTE-004

### Atomic read-modify-write and compound invariants

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Apply: Choose an atomic update or a coherent synchronization boundary.; Diagnose: Spot check-then-act races even in atomic APIs.

**Why it matters**

An in-process concurrency gate, counter or state machine often must update a value only if a condition is true. Even individually safe reads and writes can break a business invariant.

**Where you encounter it**

AtomicInteger, AtomicReference, concurrent collections and lock-based APIs can implement shared-state transitions. Many frameworks already coordinate ownership; inspect the API contract before introducing custom synchronization. Kotlin/JVM can directly use Java atomic types.

**Concept and motivation**

An atomic read-modify-write combines the read and update into a single operation with defined atomic semantics. Compare-and-set succeeds only when the expected value still matches. A check followed by a separate atomic update has an interleaving window. A CAS retry may recompute state repeatedly; user callbacks must not perform repeated external effects.

**When to use it — and when not to**

For an independent count use incrementAndGet. For a one-variable conditional transition use a documented atomic update or compare-and-set loop if a higher-level abstraction is unsuitable. For a local concurrency bound, a semaphore is typically simpler than a custom counter; for multi-variable state, consider a lock or immutable aggregate with atomic replacement. Avoid lock-free complexity without measured need and do not hold locks around remote operations.

**Backend scenario**

Illustrative service guard: a maximum of 100 active tasks. At 99, two threads independently check count < 100, then call incrementAndGet. Both updates are individually atomic yet 101 tasks may be admitted. A real guard must also release permits exactly once on completion/cancellation.

**Example and verification**

Worked trace: both observe 99. A CAS(99,100) succeeds; B's CAS(99,100) fails, so it retries/rechecks and rejects at 100. A matching single-variable protocol can preserve the bound provided every path uses it. Kotlin/JVM can use the same AtomicInteger methods. A lock protecting check and increment, or an appropriate Semaphore.tryAcquire with finally release, is easier to review. Check that invalid/duplicate releases, exceptions and cancellation cannot violate the permit invariant. This is an illustrative reasoning example, not a runtime performance claim.

**Production implications**

Measure rejected/admitted work, concurrency and latency under load; contention may cause retries or blocking. Use bounded admission and measure workload rather than assume CAS is faster. A process-local limit is per instance; use a distinct architecture for shared limits across services.

**Role considerations**

Senior: specify a correct transition and failure cleanup. Staff: choose a reusable admission mechanism and stress under actual workload. Principal: decide where local guards suffice and where distributed quotas or durable enforcement are justified.

**Key takeaways**

Atomic operations do not compose automatically. Choose a synchronization mechanism at the scope of the invariant. Keep retry logic pure and release ownership exactly once.

**Teaching objectives (revision-specific):** LO-1.01-015 r1

**Related draft practice:** P01-M01-IMPLEMENT-002 r3

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.1, §17.4.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.1, §17.4.5. Checked 2026-12-19.
- [AtomicInteger — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), get, incrementAndGet, compareAndSet. Checked 2026-12-19.
- [AtomicInteger — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), get, incrementAndGet, compareAndSet. Checked 2026-12-19.
- [Kotlin standard library synchronized — Kotlin standard library API (JVM)](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/synchronized.html), JVM lock parameter and block. Checked 2026-12-19.
- Worked reasoning: Illustrative scenario/trace and correctness argument in example_and_verification; not a runtime observation.

---

## P01-M01-NOTE-005

### Lazy initialization and double-checked locking

Revision 1 · draft · 3 min · Java-21, Java-25

**Learning focus:** Understand: Recognize unsafe lazy publication.; Apply: Prefer simpler initialization patterns; review volatile DCL when unavoidable.

**Why it matters**

Some services defer building a costly client, routing table or compiled rule set. Hand-rolled lazy initialization can create duplicate instances or publish an incompletely visible object.

**Where you encounter it**

Dependency injection containers, singleton factories and initialization-on-demand holders often handle initialization already. Audit custom caches/factories and static lazy accessors rather than replacing documented framework mechanisms.

**Concept and motivation**

Double-checked locking (DCL) first tests the shared reference without a lock, then tests again under a shared monitor before initializing. A plain unsynchronized reference read lacks the publication edge. A Java volatile reference gives the required release/acquire-style publication; the inner lock/second check prevents two initialized instances. The constructed object must not escape early; later mutations need their own protocol.

**When to use it — and when not to**

Prefer eager construction or an initialization-on-demand holder for simple static values; evaluate a framework-managed singleton, or synchronize the whole getter if access frequency allows. Use volatile DCL only when lazy creation plus low-overhead successful reads is needed and the lifecycle is clear. Initialization failures, reset and disposal need additional design.

**Backend scenario**

Illustrative service: concurrent callers lazily create an expensive serializer setup. A missing second check can create two instances; a missing volatile reference permits unsafe publication to the fast path.

**Example and verification**

Illustrative Java structure (not standalone): private volatile Client client; get(): local = client; if local is null, synchronize on a private stable lock; local = client; if local is null, local = constructFully(); client = local; return local. The volatile write publishes construction to later volatile readers of that field; monitor protects initialization. If construction throws, don't publish a partially built reference. Review each return path and test concurrent first use, failures and retries; never claim a passing test alone establishes safe publication.

**Production implications**

Look for startup bursts, repeated expensive initialization, partially initialized dependencies and resources leaked by duplicate construction. Avoid blocking I/O under heavily contended locks where architecture permits; manage initialization asynchronously using a suitable documented primitive and failure policy if needed.

**Role considerations**

Senior: repair DCL and justify publication. Staff: consolidate lazy-resource patterns into tested utilities. Broader Principal judgement belongs in shared lifecycle/architecture cases, not an invented claim that every lazy field requires portfolio governance.

**Key takeaways**

First check: fast path. Second check: one construction. Volatile: safe visibility. Prefer simpler lifecycle mechanisms where possible.

**Teaching objectives (revision-specific):** LO-1.01-016 r1

**Related draft practice:** P01-M01-IMPLEMENT-003 r3

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.4–17.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.4–17.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.2), §12.4.2. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-12.html#jls-12.4.2), §12.4.2. Checked 2026-12-19.
- Worked reasoning: Illustrative scenario/trace and correctness argument in example_and_verification; not a runtime observation.

---

## P01-M01-NOTE-006

### Reordering, sequential consistency and CPU store buffering

Revision 1 · draft · 5 min · Java-21, Java-25, CPU-model-dependent

**Learning focus:** Understand: Distinguish Java-model outcomes from physical instructions.; Diagnose: Avoid drawing invalid conclusions from racy observations.

**Why it matters**

A service can appear correct with one development workload yet fail under optimization or a different CPU. Learn the memory-model contract rather than relying on source order or familiar test results.

**Where you encounter it**

JIT compilers optimize Java code and CPUs buffer/execute memory operations using architecture-specific rules. You usually do not implement these mechanisms; they become relevant when reviewing custom concurrent algorithms or explaining why a spin-loop or racy flag is unsafe.

**Concept and motivation**

Sequential consistency is the model of one global interleaving consistent with each thread's program order. Correctly synchronized Java programs get the corresponding guarantee (data-race freedom when considering sequentially consistent executions). In a racy execution, Java permits some observations not explainable by that simple interleaving; causality and other JMM constraints still apply. Compiler/JIT transformations must respect permitted observable behavior, but may eliminate/reuse loads or reorder independent operations. Java source order is not a record of the physical execution.

**When to use it — and when not to**

Establish synchronization through documented locks, atomics and handoffs. Don't use sleep, extra logging or processor-specific assumptions as a fix. In low-level investigations use model reasoning and correctly designed litmus tests, and inspect generated code only to understand one implementation/configuration.

**Backend scenario**

Illustrative event handoff: two workers set their own ready field and immediately read the other's field. Both reads can return the initial value without proving that either worker's write was physically moved in its source sequence.

**Example and verification**

Worked store-buffering trace: initially x=y=0; A: x=1; r1=y; B: y=1; r2=x. With plain unsynchronized fields, both r1 and r2 may be zero. Under a single sequentially consistent interleaving that outcome is impossible: each read of zero must precede the other write, producing a cycle with per-thread order. On Intel 64/IA-32 normal write-back memory, stores pending in per-core buffers can help explain why a later load of a different location observes old peer state. That is a possible architectural explanation, not proof of the JIT's instructions or the actual hardware trace; other architectures have different ordering rules. Test model-permitted outcomes with dedicated litmus tooling rather than infer physical reorder from a single result.

**Production implications**

A missing failure after log statements, debug runs or deployment to x86 is not evidence of correctness. Extra synchronization may perturb the result. Test supported runtimes and architectures; compare compiler or CPU diagnostics only with a stated hypothesis, and correct the language-level synchronization protocol.

**Role considerations**

Senior: identify missing synchronization. Staff: distinguish JMM reasoning from environment-specific evidence when reviewing shared runtime code. Principal: require portability and reproducible concurrency verification for high-risk library choices rather than ban legitimate optimizations.

**Key takeaways**

Model first, implementation second. Proper synchronization restores useful interleaving reasoning. An allowed outcome is not a measured execution trace.

**Teaching objectives (revision-specific):** LO-1.01-003 r1, LO-1.01-007 r2, LO-1.01-008 r1, LO-1.01-027 r1

**Related draft practice:** P01-M01-CONCEPT-002 r5

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.4, especially §17.4.3–17.4.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.4, especially §17.4.3–17.4.5. Checked 2026-12-19.
- [Intel 64 and IA-32 Software Developer's Manual — Order 253668 (Intel 64/IA-32)](https://cdrdv2-public.intel.com/835754/253668-sdm-vol-3a.pdf#page=295), Vol 3A, §8.2 memory ordering; read may pass earlier write to different location. Checked 2026-12-19.
- [Linux kernel memory barriers — Kernel documentation, architecture-dependent guidance](https://docs.kernel.org/core-api/wrappers/memory-barriers.html), Cache coherency and CPU memory barriers (hardware context; not Java API). Checked 2026-12-19.
- Worked reasoning: Illustrative scenario/trace and correctness argument in example_and_verification; not a runtime observation.

---

## P01-M01-NOTE-007

### VarHandle access modes and fences

Revision 1 · draft · 5 min · Java-21, Java-25

**Learning focus:** Understand: Know what library memory-ordering choices mean.; Apply: Select a documented access protocol only where necessary.

**Why it matters**

Most backend applications should rely on concurrent collections, locks and atomics. VarHandle matters when evaluating specialized queues, memory-sensitive data structures or JVM library internals. Understanding it helps review custom protocols without reinventing them.

**Where you encounter it**

Java 21/25 VarHandle provides typed access to fields and other supported variables using different ordering strengths, including read/write/fetch-and-update modes where supported. Libraries may use these explicitly; the declaring field's modifier alone does not dictate a VarHandle access mode.

**Concept and motivation**

Plain access has ordinary non-volatile ordering semantics (consult access type/atomicity guarantees). Opaque access coherently orders accesses to the same location but does not establish general publication of other fields. Release writes order preceding accesses before publication; matching acquire reads that observe the release order later accesses after it. Volatile accesses provide stronger ordering, including total ordering of volatile operations. Fence APIs constrain specified categories of operations on either side; e.g. a releaseFence constrains prior loads/stores relative to later stores, acquireFence constrains prior loads relative to later loads/stores, fullFence orders loads/stores across it. Standalone fences do not make increments atomic or automatically create a correct signaling protocol.

**When to use it — and when not to**

Prefer ordinary thread confinement, standard primitives or volatile access for clarity. Use acquire/release only with an explicit protocol and proof when weaker ordering is justified; opaque may suit a deliberately weak observation of one location, not dependent payload publication. Plain access is not safe for arbitrary concurrent mutable state. Use exact access-mode documentation and supported operations for the handle type.

**Backend scenario**

Illustrative single-producer/single-consumer in-memory slot: writer fills a plain payload and signals ready; consumer must not use payload until it observes ready. If a team chooses an opaque ready flag, the needed ordering for other data is not established.

**Example and verification**

Worked decision: writer writes payload then sets ready with setRelease; reader uses getAcquire on the same handle and consumes only after it observes that release value. With a one-shot flag and correctly managed ownership, this can order payload visibility. A volatile flag or a standard queue is usually easier. Reusing the slot requires an additional acknowledgment/ownership protocol; add neither arbitrary fences nor optimistic read of payload before acquiring. Verify with a formal edge argument and a targeted litmus test on claimed supported runtimes; no performance or runtime result claimed here.

**Production implications**

A protocol can pass stress testing yet have a weak-memory bug. Check exact modes, coordinates, mixed-mode access and release/acquire match; changing to fullFence everywhere isn't a substitute for a correct algorithm. Compare performance only after independently establishing correctness and testing target hardware/JDKs.

**Role considerations**

Senior: recognize access-mode boundaries and choose standard primitives. Staff: review an explicit protocol, tests and compatibility for shared primitives. Principal: require specialist review for rare high-risk low-level code; select library and support policy based on measured need.

**Key takeaways**

Opaque is not general safe publication. Release/acquire requires a correct communicated state. Fences order actions; they do not alone provide mutual exclusion, atomic composition or a complete protocol.

**Teaching objectives (revision-specific):** LO-1.01-017 r1, LO-1.01-018 r1

**Related draft practice:** P01-M01-COMPARE-001 r3

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.4.4–17.4.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.4.4–17.4.5. Checked 2026-12-19.
- [VarHandle — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/VarHandle.html), Access mode ordering and fence methods. Checked 2026-12-19.
- [VarHandle — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/invoke/VarHandle.html), Access mode ordering and fence methods. Checked 2026-12-19.
- Worked reasoning: Illustrative scenario/trace and correctness argument in example_and_verification; not a runtime observation.

---

## P01-M01-NOTE-008

### CPU cache coherence, cache-line contention and false sharing

Revision 1 · draft · 5 min · Java-21, Java-25, CPU-model-dependent

**Learning focus:** Understand: Separate hardware behavior from JMM correctness.; Diagnose: Use evidence to distinguish true sharing, false sharing and other bottlenecks.

**Why it matters**

A high-throughput Java service may retain correct results while throughput stops scaling as CPU concurrency increases. Coherence and cache-line traffic are one possible cause; they are not proof of a bug without measurements.

**Where you encounter it**

Per-worker metrics, queue head/tail counters, partition processors and pooled shared state may interact with hardware caches. Cache line size, layout, placement, JDK optimizations and available performance counters are platform-specific. Usually use established data structures rather than manage object layout manually.

**Concept and motivation**

Coherence protocols coordinate values and ownership for cached memory locations at cache-line granularity; they do not guarantee every multivariable read sees a sequentially consistent snapshot. True sharing occurs when workers contend for the same logical value. False sharing occurs when different logical variables occupy the same cache line and at least one frequent writer causes coherence traffic that affects other cores. Hardware barriers constrain ordering of specified memory operations according to the architecture; Java synchronization contracts may compile to different instruction sequences on different CPUs.

**When to use it — and when not to**

First remove unnecessary shared updates or shard/aggregate when semantics allow. For true sharing, reducing logical contention can help; for false sharing, separating hot data placement may help but increases footprint and depends on layout. Do not assume adjacent Java fields always occupy one cache line, manually padded objects always separate lines, or x86 ordering validates a racy Java program. Use JMM rules for correctness and actual hardware evidence for performance.

**Backend scenario**

Illustrative Kafka consumer-side metrics: unrelated worker counters show worsening throughput on separate cores. Candidate causes include true sharing of a central counter, false sharing of adjacent per-worker counters, lock blocking, scheduling and GC. The fact that throughput stalls at higher thread counts doesn't distinguish them.

**Example and verification**

Worked diagnostic plan: baseline a representative workload, record throughput and latency by worker count and CPU topology, inspect lock contention/GC and use cache-to-cache/coherence events if supported (e.g. perf c2c or vendor profiler on an appropriate host). Compare the same logical workload with separated per-worker state vs adjacent state, controlling scheduling, warm-up and allocation. If only separate layout reduces contested-line events and improves repeatable throughput, that supports false sharing; still verify actual layout and rule out changes to semantics or other bottlenecks. If all workers truly update one value, layout alone cannot remove its logical contention. No benchmark result claimed.

**Production implications**

CPU counters are model-dependent and may require permissions; absence of a counter is not absence of an issue. Lock profiles, JFR, allocation/GC and workload data complement hardware evidence. A faster benchmark does not prove JMM correctness. Neither hardware cache coherence nor a presumed barrier instruction is an alternative to documented Java happens-before rules.

**Role considerations**

Senior: build a controlled comparison and defend the hypothesis. Staff: locate cross-component traffic and support a reusable measurement procedure. Principal: justify architecture-specific tuning costs, portability and regression guards across the fleet.

**Key takeaways**

True sharing is about a shared variable; false sharing about a shared line. Coherence is not a complete memory model. Profile, isolate and retest before modifying layout.

**Teaching objectives (revision-specific):** LO-1.01-004 r1, LO-1.01-019 r1, LO-1.01-020 r1, LO-1.01-021 r1, LO-1.01-022 r1

**Related draft practice:** P01-M01-CONCEPT-004 r3, P01-M01-DIAGNOSE-001 r4, P01-M01-VERIFY-001 r2

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.4–17.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.4–17.5. Checked 2026-12-19.
- [VarHandle — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/VarHandle.html), Access mode ordering and fence methods. Checked 2026-12-19.
- [VarHandle — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/invoke/VarHandle.html), Access mode ordering and fence methods. Checked 2026-12-19.
- [Linux kernel documentation — Kernel documentation, architecture-dependent guidance](https://docs.kernel.org/kernel-hacking/false-sharing.html), False sharing; detection and mitigation. Checked 2026-12-19.
- [Linux kernel memory barriers — Kernel documentation, architecture-dependent guidance](https://docs.kernel.org/core-api/wrappers/memory-barriers.html), Cache coherency and CPU memory barriers (hardware context; not Java API). Checked 2026-12-19.
- [Intel 64 and IA-32 Software Developer's Manual — Order 253668 (Intel 64/IA-32)](https://cdrdv2-public.intel.com/835754/253668-sdm-vol-3a.pdf#page=295), Vol 3A, §8.2 memory ordering; read may pass earlier write to different location. Checked 2026-12-19.
- [OpenJDK JMH samples — Living OpenJDK JMH sample, checked date recorded](https://github.com/openjdk/jmh/blob/master/jmh-samples/src/main/java/org/openjdk/jmh/samples/JMHSample_22_FalseSharing.java), JMHSample_22_FalseSharing. Checked 2026-12-19.
- Worked reasoning: Illustrative scenario/trace and correctness argument in example_and_verification; not a runtime observation.

---

## P01-M01-NOTE-009

### Practical: prove and test a lost-update repair

Revision 1 · draft · 5 min · Java-21, Java-25

**Learning focus:** Apply: Build and repair a repeatable counter reproducer.; Diagnose: Force a counterexample and distinguish stress observations from proof.; Understand: Explain the ordering/invariant of the corrected implementation.

**Why it matters**

Backend bugs caused by overlapping callback updates are often intermittent. This practical teaches independently demonstrating the defect, repairing the invariant and communicating evidence rather than reporting a passing unit test.

**Where you encounter it**

Use this method for shared service counters and custom state transitions, not as a replacement for database concurrency controls or a real production load test. The frozen module permits a lost-update or unsafe-publication practical; this note uses lost update, retaining both conceptual topics elsewhere.

**Concept and motivation**

A reproducible counterexample disproves correctness for the stated invariant. A stress test samples schedules and may miss the defect; one passing run does not prove absence of races. Correctness requires an explicit synchronization argument as well as targeted tests, including failure handling.

**When to use it — and when not to**

Force a known failing schedule to establish the cause; repair the entire read-add-write with the same monitor or an appropriate atomic increment. Keep the forcing barrier outside the corrected critical section to avoid a barrier/lock deadlock. Then use a separate unforced concurrent stress workload; document its runtime, controls and limitations.

**Backend scenario**

Illustrative event-counting backend: two successful calls from zero should result in two, but simultaneous read of zero followed by separate updates can produce one. The reference has a volatile field in both implementations to isolate the compound logical race; it is not a demo of unsafe plain-field publication or CPU reordering.

**Example and verification**

Practice first: write a harness with a barrier after each buggy read but before writes. Then inspect scenarios/practical/1.01/LostUpdate.java and its README. Commands from repo root: java scenarios/practical/1.01/LostUpdate.java 200; java scenarios/practical/1.01/LostUpdate.java stress 5. In corrected path: main initialization -> both thread starts; A acquires M -> reads 0 -> writes 1 -> releases M; release M synchronizes with B acquiring M -> reads 1 -> writes 2 -> releases M; both terminations -> successful joins -> final read 2. Reverse worker order also works. Same-monitor mutual exclusion prevents overlapping modifications. Stress matrix: 2/4/8 workers, 10,000/50,000 increments per worker, five repetitions per combination; a start barrier permits contention without forcing each overlap, order alternates and final count must equal workers × increments. Fail on worker error/timeout; report observed buggy and fixed counts. Recorded example runs: 200/200 forced buggy=1 and fixed=2; 29/30 stress buggy failures, zero fixed failures, errors or timeouts. JDK 21 only; JDK 25 execution pending.

**Production implications**

Do not claim the stress run establishes liveness, all schedules, memory-model correctness by itself or production performance. One buggy stress round in this run matched the expected count. Repeat and pair with the HB/invariant argument, target-runtime checks, adverse schedule tests and meaningful independent review; logs or extra synchronization can mask behavior. Candidate must create/execute their own evidence, not recite author results.

**Role considerations**

Senior: provide a bounded reproducer, repair and proof. Staff: help teams adopt reproducible concurrency regression tests. Principal: decide appropriate verification rigor for shared infrastructure and acknowledge residual risks; do not equate a green CI run with proof.

**Key takeaways**

Controlled reproduction and unforced stress serve different purposes. Fix the invariant, diagram HB, check worker failures and report runtime/workload/repetitions. A passing trial is not exhaustive evidence.

**Teaching objectives (revision-specific):** LO-1.01-005 r1, LO-1.01-023 r1, LO-1.01-024 r1, LO-1.01-025 r2, LO-1.01-026 r1

**Related draft practice:** P01-M01-VERIFY-002 r4

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.1, §17.4.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.1, §17.4.5. Checked 2026-12-19.
- [CyclicBarrier — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CyclicBarrier.html), await and memory consistency properties. Checked 2026-12-19.
- [CyclicBarrier — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CyclicBarrier.html), await and memory consistency properties. Checked 2026-12-19.
- [AtomicInteger — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), get, incrementAndGet, compareAndSet. Checked 2026-12-19.
- [AtomicInteger — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), get, incrementAndGet, compareAndSet. Checked 2026-12-19.
- Executable example EX-01: `scenarios/practical/1.01/LostUpdate.java`; recorded passing environments: Java-21; pending: Java-25.

---
