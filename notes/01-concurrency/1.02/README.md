# Module 1.02 — Locks, atomic primitives and concurrent collections: learning notes

**Generated author/reviewer preview — not a published learning pack.**
Canonical JSON records govern revisions and review decisions; this preview is read-only. Related card IDs are derived draft navigation candidates, not independent assessment evidence or release links.

Regenerate from the repository root: `python3 tools/render_notes.py --module 1.02`.

Provisional teaching: 16/34. Provisional fully linked cards: 14/14. Approved taught: 0; approved assessment coverage: 0.

## Reading order

- [Intrinsic monitors: protecting a service invariant](#p01-m02-note-001) — 4 min
- [ReentrantLock: deadlines, interruption and fairness](#p01-m02-note-002) — 4 min
- [Condition: waiting for a predicate, not a notification](#p01-m02-note-003) — 4 min
- [Read-write locks: concurrency for read-mostly state](#p01-m02-note-004) — 4 min
- [StampedLock: optimistic reads and validated snapshots](#p01-m02-note-005) — 4 min
- [CAS and AtomicBoolean: conditional ownership](#p01-m02-note-006) — 4 min
- [AtomicInteger and AtomicLong: bounded counters and overflow](#p01-m02-note-007) — 4 min
- [AtomicReference: replacing an immutable snapshot](#p01-m02-note-008) — 4 min
- [LongAdder: statistical totals versus exact admission](#p01-m02-note-009) — 4 min
- [Atomic field updaters: embedded fields in many objects](#p01-m02-note-010) — 4 min
- [ABA and AtomicStampedReference: when identity is not history](#p01-m02-note-011) — 4 min

## P01-M02-NOTE-001

### Intrinsic monitors: protecting a service invariant

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Identify monitor identity and the visibility contract.; Apply: Select the simplest lock that protects a shared invariant.

**Why it matters**

A singleton service may share mutable application state across requests. A monitor matters when you must make several changes appear indivisible, not merely make one read visible. You already rely indirectly on monitor/lock contracts when using synchronized library operations.

**Where you encounter it**

In Java, instance synchronized methods use the receiver's monitor; static synchronized methods use the defining Class object's monitor. An explicit synchronized block uses the specified object's monitor. Kotlin/JVM synchronized(guard) uses the monitor of guard and can use Java locking APIs. Do not assume a framework singleton makes its fields thread-safe.

**Concept and motivation**

Only one thread at a time can own a given intrinsic monitor; the owner may enter it again (reentrancy). Exiting the block releases the matching acquisition, including exceptional exit. Unlock of the monitor happens-before a subsequent lock of that same monitor, so both exclusion and ordering depend on identical lock identity. Two unrelated monitors do not protect one invariant.

**When to use it — and when not to**

Use a private stable common monitor for brief, local shared-state transitions where unconditional acquisition is acceptable. Prefer a standard higher-level concurrent structure when its contract suffices. Choose ReentrantLock when acquisition must be timed or interruptible, or multiple conditions are needed (NOTE-002/003). Avoid unnecessary shared state, externally accessible lock objects, remote calls under lock and blocking where a nonblocking handoff is required.

**Backend scenario**

Illustrative quota service: a local cache has capacity and reserved fields invariant 0 <= reserved <= capacity. Reservation and capacity changes must atomically check and update this relationship. Locking reservation on this while locking capacity changes on Config.class does not establish one shared exclusion boundary.

**Example and verification**

Worked decision: choose one private guard for both updates and snapshot reads. Java: synchronized(guard) { validate positive request; check remaining; commit reservation or reject; }. Kotlin/JVM: synchronized(guard) { the same check and transition }. These are pseudocode fragments. If a caller must abandon the attempt after a wait budget, replace both paths with the same explicit lock protocol; don't change just one. Verify competing requests, invalid size, failed validation and exceptions. The invariant must hold after every public operation; mutual exclusion alone cannot repair faulty arithmetic.

**Production implications**

Slow critical sections can queue unrelated callers; profile lock wait and hold duration, not just CPU. Minimize protected work without splitting the invariant. A monitor is local to an object/process, not a transaction across replicas. A thread dump can identify involved monitors but not prove protocol correctness.

**Role considerations**

Senior: find shared mutable state and precise ownership. Staff: align lock identity and access contracts across callers. Principal: favor understandable, evidence-backed synchronization defaults with exceptions for measured requirements.

**Key takeaways**

One invariant, one shared protection protocol. Instance monitor and class monitor differ. Reentrancy isn't unlimited progress. Choose explicit acquisition features only when required.

**Teaching objectives (revision-specific):** LO-1.02-001 r1, LO-1.02-002 r1

**Related draft practice:** P01-M02-CONCEPT-001 r1, P01-M02-DESIGN-001 r1

**Sources and example evidence**

- [Java Language Specification — Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.1 and §17.4.5. Checked 2026-12-19.
- [Java Language Specification — Java SE 25](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), §17.1 and §17.4.5. Checked 2026-12-19.
- [Lock API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/Lock.html), Synchronization guarantees and usage. Checked 2026-12-19.
- [Lock API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/Lock.html), Synchronization guarantees and usage. Checked 2026-12-19.
- [Kotlin synchronized — Kotlin/JVM](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/synchronized.html), JVM synchronization on the supplied lock. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-002

### ReentrantLock: deadlines, interruption and fairness

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Apply: Write exception-safe acquisition and release paths.; Diagnose: Interpret fairness and lock-wait differences.

**Why it matters**

Backend requests and batch workers cannot always wait indefinitely for a hot resource. Explicit JVM locks enable bounded or interruptible acquisition while retaining a shared-state guarantee.

**Where you encounter it**

You see ReentrantLock in shared caches, admission controllers and library code. Java and Kotlin/JVM use the same object/API; Kotlin does not require a checked-exception declaration but interruption still changes control flow.

**Concept and motivation**

The owning thread may acquire repeatedly and must release each hold. lock() waits; lockInterruptibly() can abandon acquisition after interruption; tryLock() attempts immediate acquisition; timed tryLock can wait subject to budget and interruption. Release only a successfully acquired hold, generally using try/finally around the protected body. A fair ReentrantLock favors longer-waiting contenders when contended; the nonfair default can improve throughput but may postpone individuals. CPU scheduling and reentrance mean fairness is not a service-level deadline or FIFO completion guarantee. Untimed tryLock may acquire ahead of queued contenders even on a fair lock.

**When to use it — and when not to**

If simple monitor acquisition suffices, use it; if caller timeout or interruption is a contractual requirement, a shared ReentrantLock is a good fit. Consider fair mode for observed long-tail acquisition starvation and compare it against default under equal load; avoid trading throughput for unneeded ordering. Never silently convert interrupt to success or conflate timeout with business rejection.

**Backend scenario**

Illustrative rate-admission service: deny BUSY after a failed 50 ms acquisition but distinguish it from NO_CAPACITY after locking and checking the ledger. Caller cancellation must not release a lock it never acquired.

**Example and verification**

Illustrative Java/Kotlin-JVM pattern (not a standalone program): if (!guard.tryLock(50, TimeUnit.MILLISECONDS)) return BUSY; try { return update(); } finally { guard.unlock(); }. The Java method declares InterruptedException or translates under a documented boundary policy; Kotlin can let it propagate too. For indefinite interruptible acquisition substitute lockInterruptibly() before try. If already reentrant, each successful additional hold still requires its own release. Test a different holder thread, timeout, interrupted waiter, update exception and a subsequent successful acquisition.

**Production implications**

Measure throughput, wait-time percentiles and per-worker operations under controlled concurrency, separating acquisition time from service time. A fair lock often costs throughput; don't infer zero starvation for arbitrary scheduling or strict tail latency. Bound protected computations and avoid slow I/O within the lock.

**Role considerations**

Senior: handle ownership, interrupt and timeout. Staff: standardize outcomes and measure workload fairness. Principal: agree risk-based service latency policies with measured exceptions rather than mandate fair locks everywhere.

**Key takeaways**

Acquire before try/finally; only unlock after acquisition. Timeout, interruption and rejection differ. Lock fairness is a queueing policy, not a scheduling promise.

**Teaching objectives (revision-specific):** LO-1.02-003 r1, LO-1.02-004 r1

**Related draft practice:** P01-M02-DESIGN-001 r1, P01-M02-IMPLEMENT-001 r1

**Sources and example evidence**

- [ReentrantLock API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html), Ownership, fairness and acquisition forms. Checked 2026-12-19.
- [ReentrantLock API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html), Ownership, fairness and acquisition forms. Checked 2026-12-19.
- [Lock API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/Lock.html), Synchronization guarantees and usage. Checked 2026-12-19.
- [Lock API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/Lock.html), Synchronization guarantees and usage. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-003

### Condition: waiting for a predicate, not a notification

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Explain release, waiting and reacquisition.; Apply: Prefer bounded queues or implement a correct predicate protocol.

**Why it matters**

A producer can outrun a consumer; a request worker may need to wait until capacity is available. A condition variable supports waiting without monopolizing the lock needed by the other worker.

**Where you encounter it**

Java Condition comes from a Lock via newCondition; Java and Kotlin/JVM use it through the same lock. BlockingQueue often handles the protocol for you. You generally need custom conditions only when the shared predicate is more complex than an existing queue abstraction.

**Concept and motivation**

For ReentrantLock, await releases its associated lock while waiting and reacquires before normal return or InterruptedException. Signaling makes a waiter eligible to resume, not the owner immediately. Waiters can wake spuriously, compete with others, or see a predicate become false again. The protected predicate, state transition and signal must share the lock; use a while loop, not an if. Distinct conditions can represent notEmpty and notFull.

**When to use it — and when not to**

Prefer ArrayBlockingQueue or another suitable bounded abstraction for common producer/consumer needs. Use custom Condition only when multiple explicit guarded predicates or composite state require it. Choose signal for an eligible homogeneous waiter when the protocol justifies it; signalAll may be safer for heterogeneous predicates or lifecycle changes, but can create extra wake-ups. Set interruption and close policies and never wait for application callbacks while holding the lock.

**Backend scenario**

Illustrative worker pool with a small bounded queue: a producer waits for size < capacity while full; a consumer waits for size > 0 while empty. An if-based wait mistakenly removes from an empty queue after another consumer wins the lock.

**Example and verification**

Worked pseudocode: acquire guard; try { while (queue empty AND not closed) notEmpty.await(); if (queue empty AND closed) return END; item=remove; notFull.signal(); return item; } finally { unlock; }. Producer mirrors the predicate full AND not closed, rejects on close and signals notEmpty after append. Close changes state under guard and signals all waiters on both conditions. Apply the same sequence of Java calls from Kotlin. Test multiple consumers, concurrent producers, interrupt, close-empty, close-full and synthetic extra signals. Assert 0 <= size <= capacity and accepted work is not duplicated.

**Production implications**

Look for high waiter counts, queue age and saturation rather than equate waiting with a deadlock. Avoid lost lifecycle signals, stuck shutdown, unbounded producer blocking and using signal without the corresponding protected state update. Use backpressure measured against downstream capacity.

**Role considerations**

Senior: design predicate loops and cleanup. Staff: standardize bounded admission/close contracts between teams. Principal: favor common tested queue primitives and monitor overload risk across services.

**Key takeaways**

Wait on state in a loop. Await gives up and reacquires the shared lock. Signal after state changes. Close and interrupt need explicit behavior.

**Teaching objectives (revision-specific):** LO-1.02-005 r1

**Related draft practice:** P01-M02-IMPLEMENT-002 r1

**Sources and example evidence**

- [Condition API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/Condition.html), await, signal, signalAll and implementation considerations. Checked 2026-12-19.
- [Condition API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/Condition.html), await, signal, signalAll and implementation considerations. Checked 2026-12-19.
- [ReentrantLock API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html), Ownership, fairness and acquisition forms. Checked 2026-12-19.
- [ReentrantLock API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html), Ownership, fairness and acquisition forms. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-004

### Read-write locks: concurrency for read-mostly state

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Explain reader/writer exclusion and transitions.; Apply: Choose a read/write lock only when the workload and invariants warrant it.

**Why it matters**

Read-heavy routing or reference-data services may spend CPU time serializing independent lookups. A read-write lock can permit parallel readers while preserving exclusive updates.

**Where you encounter it**

It appears in mutable shared caches, indexes and library state. Java ReentrantReadWriteLock exposes readLock and writeLock; Kotlin/JVM uses those same locks. Most simple read-mostly configuration is better served by immutable snapshot replacement rather than fine-grained read locking.

**Concept and motivation**

Readers can hold the read lock concurrently when no conflicting writer holds it; a writer excludes other readers/writers. ReentrantReadWriteLock has optional fairness; neither a wait-time budget nor starvation freedom follows just from using two modes. A writer may acquire read while holding write, then release write to downgrade. A reader cannot safely upgrade by simply acquiring write while holding read; competing readers can block progress.

**When to use it — and when not to**

Choose a shared read/write lock when readers are genuinely parallel, hold duration is sufficient to justify overhead, updates are less frequent, and all readers/writers use the same lock. For short operations, one mutex may be simpler and faster. For immutable complete configurations prefer atomic/volatile snapshots. Do not put long I/O under read lock or allow references to mutable internal data to escape after unlock.

**Backend scenario**

Illustrative local product catalogue: readers search an in-memory mutable index; a refresh updates several structures that must stay consistent. A read path wants to insert a missing entry. Calling write.lock() while holding read can block itself and other contenders.

**Example and verification**

Worked transition: capture the missing condition under read, release read, acquire write, recheck the condition because another thread may have inserted, then update if still needed. To downgrade a write after preparing state: acquire read while holding write, release write, read safely and finally release read. Use try/finally for each successful acquisition in Java or Kotlin/JVM. Test writer/read exclusion, the recheck race and exceptions; use a fixed workload to compare mutex vs read/write vs snapshots.

**Production implications**

Watch writer wait distributions, throughput, read/write ratios and lock hold time. Long readers can delay owner updates; high write frequency, cache effects and lock bookkeeping may outweigh reader parallelism. Validate under realistic distribution and account for snapshot allocation cost.

**Role considerations**

Senior: correctly choose modes and avoid read-to-write upgrade. Staff: design a migration with measurable read/write workloads. Principal: require performance evidence and consistency criteria before introducing shared-library locking complexity.

**Key takeaways**

Read mode is not permission to write. Release/recheck/acquire for an attempted upgrade; writer-to-reader downgrade is supported. Measure instead of assuming read-heavy means faster.

**Teaching objectives (revision-specific):** LO-1.02-006 r1

**Related draft practice:** P01-M02-DESIGN-002 r1

**Sources and example evidence**

- [ReentrantReadWriteLock API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantReadWriteLock.html), Reentrancy, fairness, read/write acquisition and downgrading. Checked 2026-12-19.
- [ReentrantReadWriteLock API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/ReentrantReadWriteLock.html), Reentrancy, fairness, read/write acquisition and downgrading. Checked 2026-12-19.
- [Lock API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/Lock.html), Synchronization guarantees and usage. Checked 2026-12-19.
- [Lock API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/Lock.html), Synchronization guarantees and usage. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-005

### StampedLock: optimistic reads and validated snapshots

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Explain the optimistic mode's tentative observations.; Apply: Use or review a valid fallback read protocol.

**Why it matters**

A frequently queried mutable pair of values can be expensive to guard on every read. Optimistic read mode can reduce reader coordination in narrowly suitable performance-sensitive, read-mostly components.

**Where you encounter it**

You may encounter Java StampedLock in specialized shared-state implementations. Kotlin/JVM uses the Java methods and long stamp value. Most backend data needs standard locks or immutable/atomic snapshots; don't assume the lower-level API is the default.

**Concept and motivation**

StampedLock has read, write and optimistic-read modes. A successful tryOptimisticRead returns a nonzero stamp without taking a read lock. Copy fields into local variables, then validate the stamp before using the snapshot; a failed validation means fallback is required. The tentative values may be inconsistent, so don't perform unsafe operations or side effects based on them. It is not reentrant and doesn't promise a particular fairness policy. Release actual read/write holds using the correct stamp/mode; optimistic stamps are not held locks to unlock.

**When to use it — and when not to**

Consider it only when the tentative reading is safe even if fields are temporarily inconsistent, all mutations use the same write lock, and measurement justifies the protocol. Prefer volatile immutable snapshots for copyable state; use a conventional lock for complex traversal of mutable structures or calls into code that may reenter. Never use a failed or stale stamp as a held read lock.

**Backend scenario**

Illustrative in-process routing stats: a writer changes lower and upper thresholds together; reader must report one valid pair. Reader captures low, writer updates both, reader captures high. Using without validation can expose a pair that violates the invariant.

**Example and verification**

Worked Java/Kotlin-JVM algorithm: s = lock.tryOptimisticRead(); if s != 0 then copy low/high into locals and accept only if lock.validate(s); otherwise, or if validation fails, s = lock.readLock(); try { recopy both fields } finally { lock.unlockRead(s) }; return the accepted locals. Writer uses writeLock()/unlockWrite() with try/finally. Do not return values, call callbacks or traverse unstable pointers before validation; avoid unlock on optimistic stamps. Test overlapping writers and validation failures with an invariant over each returned pair; no performance result claimed.

**Production implications**

High write rates can invalidate most reads; track fallback rates, latency and correctness against a simpler alternative. Non-reentrancy can deadlock a recursive code path. Treat stamps as local capability tokens, not durable versions or distributed fencing tokens.

**Role considerations**

Senior: correctly validate and fall back. Staff: audit and benchmark a shared component and agree support boundaries. Principal: require specialist review and rollback criteria for rare optimized protocols rather than blanket adoption.

**Key takeaways**

Copy, validate, then use. Failed optimistic read must reacquire and reread. Only release actual locks. Non-reentrancy and mutation discipline matter.

**Teaching objectives (revision-specific):** LO-1.02-007 r1

**Related draft practice:** P01-M02-IMPLEMENT-003 r1

**Sources and example evidence**

- [StampedLock API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html), Optimistic reads, modes, validation and stamp lifecycle. Checked 2026-12-19.
- [StampedLock API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/StampedLock.html), Optimistic reads, modes, validation and stamp lifecycle. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-006

### CAS and AtomicBoolean: conditional ownership

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Know what CAS establishes and what it cannot establish.; Apply: Choose the simplest conditional state transition.

**Why it matters**

Two requests can race to start one refresh or acquire a local execution slot. CAS makes a simple conditional state transition atomic rather than separately checking and then acting.

**Where you encounter it**

You already encounter atomic APIs in Java concurrent collections, async libraries and process-local guards. Kotlin/JVM can import java.util.concurrent.atomic.AtomicBoolean and other Java atomic classes directly. You often use a documented higher-level abstraction instead of a custom retry loop.

**Concept and motivation**

Compare-and-set changes a value only when it matches the expected value at the atomic operation. A competing writer may cause failure; if the contract calls for retry, read current state again and recompute the candidate. Some operations should reject rather than retry. Retrying can repeat calculations; don't perform non-idempotent external side effects inside a retry function. CAS of one value doesn't preserve unrelated variables or by itself establish lock-free/wait-free progress of a whole service.

**When to use it — and when not to**

Use AtomicBoolean for one explicit local ownership transition; prefer a managed scheduler or appropriate semaphore/lock for richer policies. A one-shot flag should not be reset casually. For a reusable synchronous guard, only the successful owner may reset after completing its work, including failure cleanup. For asynchronous work release on actual completion and handle ownership across generations; a plain flag may be insufficient. Distributed single execution needs another coordination and idempotency contract.

**Backend scenario**

Illustrative refresh service: two triggers call a function that first reads running then writes true. Both read false and both refresh. A competing compareAndSet(false,true) lets exactly one acquire the local flag while held.

**Example and verification**

Worked Java/Kotlin-JVM pattern (pseudocode): if (!running.compareAndSet(false, true)) return BUSY; try { refreshSynchronously(); } finally { running.set(false); }. The loser performs no reset and no refresh. If refresh merely schedules an asynchronous task, this finally releases too soon; use a completion-aware ownership protocol instead. After reset, a later call may legitimately succeed, so this does not provide exactly-once execution. Test two contenders with first held until second attempts; exercise throwing work and reentry/reset assumptions.

**Production implications**

Track overlap, busy responses and time held. Under contention, repeated CAS failures can consume CPU; avoid spinning forever or treating retries as an end-to-end latency guarantee. A locally correct guard is per process and disappears on restart, so it cannot enforce uniqueness across replicas.

**Role considerations**

Senior: implement ownership exactly and explain failure. Staff: choose or standardize a refresh/admission primitive, preserving cancellation and completion. Principal: define when local coordination is sufficient versus service-wide consistency requiring durable mechanisms.

**Key takeaways**

CAS is a conditional atomic update, not a transaction. Re-read/recompute only if retry is needed. Flag reset belongs to the winning owner and lifecycle; no global exactly-once guarantee.

**Teaching objectives (revision-specific):** LO-1.02-008 r1, LO-1.02-009 r1

**Related draft practice:** P01-M02-CONCEPT-002 r1, P01-M02-IMPLEMENT-004 r1

**Sources and example evidence**

- [AtomicBoolean API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicBoolean.html), compareAndSet and set. Checked 2026-12-19.
- [AtomicBoolean API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicBoolean.html), compareAndSet and set. Checked 2026-12-19.
- [AtomicInteger API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), compareAndSet, get, incrementAndGet. Checked 2026-12-19.
- [AtomicInteger API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), compareAndSet, get, incrementAndGet. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-007

### AtomicInteger and AtomicLong: bounded counters and overflow

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Apply: Implement a single-value invariant via atomic update.; Diagnose: Find check-then-act races and overflow.

**Why it matters**

Atomic counters are useful for process-local in-flight counts, sequence numbers and state transitions. Their methods are individually atomic, but a sequence of safe methods can still exceed a business bound.

**Where you encounter it**

Java AtomicInteger/AtomicLong support operations on one int/long. Kotlin/JVM uses the same classes (Int/Long arguments). A monitoring system may expose counters already; resource admission usually benefits from semaphores or bounded queues rather than custom counters.

**Concept and motivation**

get then addAndGet is two steps, so a separate range test can race. A successful CAS at the observed value can commit a bounded candidate. An AtomicLong offers a wider range, not infinite capacity; incrementAndGet can wrap according to integral arithmetic. A read gives a point observation of that value, not an atomic snapshot of other state.

**When to use it — and when not to**

Use the appropriate atomic type for a single numeric value where exactly ordered updates matter. Reject invalid amounts before adding; guard overflow with comparisons under stated nonnegative bounds or checked arithmetic. Avoid arithmetic checks on a stale value followed by unconditional mutation. Prefer AtomicLong for long range counters, LongAdder for suitable statistical totals (NOTE-009), Semaphore for permit lifecycle, and a lock/atomic immutable aggregate for related fields.

**Backend scenario**

Illustrative bounded local reservation: remaining is 3, two requests want 2. Both read 3; separate unconditional subtraction produces -1. For process-local sequence IDs near Long.MAX_VALUE, silent wrap would reuse invalid negative IDs.

**Example and verification**

Worked loop (pseudocode for both languages): if n <= 0 reject; repeatedly read r = remaining.get(); if n > r reject; if remaining.compareAndSet(r, r - n) return accepted; otherwise reread. With nonnegative r and positive n <= r, subtraction cannot underflow. For a local increasing nonnegative AtomicLong sequence, read s, reject when s == Long.MAX_VALUE; CAS(s,s+1) or retry. Return s+1 only after success, not a separate get that may reflect later increments. Test two contenders, exact boundary, invalid n and exhaustion. Avoid assuming retries eventually succeed for each thread.

**Production implications**

Failure metrics distinguish invalid requests, exhausted capacity and contention. The sequence is only unique within that initialized, never-reset local counter; it is neither persistent nor globally unique. Coordinate permit returns and cancellation; an isolated atomic decrement does not by itself prevent duplicate release.

**Role considerations**

Senior: prove range and operation result. Staff: establish shared admission/ID contracts and load-test retries. Principal: distinguish process-local capacity and identifiers from distributed and durable requirements.

**Key takeaways**

A bounded invariant needs one atomic conditional transition. AtomicLong can overflow. Return the committed update result, not a later observation. Prefer a higher-level resource primitive where possible.

**Teaching objectives (revision-specific):** LO-1.02-010 r1, LO-1.02-011 r1

**Related draft practice:** P01-M02-IMPLEMENT-005 r1, P01-M02-IMPLEMENT-006 r1

**Sources and example evidence**

- [AtomicInteger API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), compareAndSet, get, incrementAndGet. Checked 2026-12-19.
- [AtomicInteger API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), compareAndSet, get, incrementAndGet. Checked 2026-12-19.
- [AtomicLong API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicLong.html), compareAndSet, get and atomic arithmetic. Checked 2026-12-19.
- [AtomicLong API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicLong.html), compareAndSet, get and atomic arithmetic. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-008

### AtomicReference: replacing an immutable snapshot

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Apply: Publish coherent multi-field state with a reference transition.; Understand: Reason about CAS comparison and recomputation.

**Why it matters**

Configuration updates, routing state and local flags often need to change multiple logically related fields together. A single reference swap can publish a complete immutable state without locks around each independent read.

**Where you encounter it**

You see AtomicReference in shared caches, state machines and library implementations; Kotlin/JVM directly uses the typed Java class. Ordinary volatile reference assignment is adequate when concurrent writers are intentionally last-writer-wins.

**Concept and motivation**

CAS compares references by identity, not equals. A candidate immutable replacement can be derived from the current snapshot; if a competitor changed the reference, fail and compute from a fresh observation. The reference update is atomic but does not make the referred object's mutable internals safe or coordinate external effects. A correct pure update function may execute more than once under interference.

**When to use it — and when not to**

Use immutable snapshots with no mutable aliases for a read-heavy aggregate, CAS when concurrent writers must preserve each other's changes, and a mutex for complex or non-repeatable state updates. Do not allocate large snapshots or loop indefinitely without workload evidence. If state changes cause a database write or notification, use a proper transaction/idempotency design; never put those effects in the retry transformation.

**Backend scenario**

Illustrative routing configuration: worker A adds region A, worker B adds region B, both derive from snapshot S. Unconditional set may discard one addition. CAS of the exact observed reference preserves both additions if the loser rereads and rebuilds.

**Example and verification**

Worked trace: both observe S0. A builds S1 from S0 and CAS(S0,S1) succeeds. B's CAS(S0,S2) fails. B reads S1, builds S3 containing both modifications and CAS(S1,S3). Reader captures ref.get() once, so it sees a whole snapshot. Java and Kotlin/JVM can use compareAndSet(old,updated) with a fresh immutable replacement; don't compare a value-equal copy as expected reference or reuse S2 after failure. Test forced stale update, immutable aliasing, concurrent readers and final union of edits.

**Production implications**

Measure allocation, copy costs, retry rates and latency; high contention with large snapshots may make a lock simpler. A successfully published snapshot is internal to the JVM, not a coordinated configuration rollout across instances. If an old reference can return and history matters, consider ABA/version lifecycle (NOTE-011).

**Role considerations**

Senior: implement the immutable transition. Staff: define configuration merge and ownership policies between components. Principal: evaluate consistency requirements and staged distributed rollout rather than mistake AtomicReference for an external authority.

**Key takeaways**

Compare the observed reference by identity. Recompute on interference. One pointer swap can publish a coherent immutable aggregate; it cannot make mutable internals or external effects atomic.

**Teaching objectives (revision-specific):** LO-1.02-012 r1

**Related draft practice:** P01-M02-IMPLEMENT-007 r1

**Sources and example evidence**

- [AtomicReference API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicReference.html), compareAndSet, get, updateAndGet. Checked 2026-12-19.
- [AtomicReference API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicReference.html), compareAndSet, get, updateAndGet. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-009

### LongAdder: statistical totals versus exact admission

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Distinguish distributed accumulation and exact observations.; Apply: Choose the appropriate counter for a concrete contract.

**Why it matters**

High-rate request instrumentation may create contention on one shared counter. LongAdder is useful when aggregate observation is statistical, not when the number controls admission or ordering.

**Where you encounter it**

Metrics libraries or frequency maps may use adders indirectly. Java and Kotlin/JVM can invoke LongAdder.increment(), add() and sum(). Most backend engineers should use an existing metrics API unless a specific in-memory contract requires a counter implementation.

**Concept and motivation**

LongAdder can distribute increments across internal accumulation variables and later combine values. Under concurrent updates, sum is not an atomic snapshot; updates during traversal may not be reflected as one instantaneous total. In the absence of updates it returns the accurate sum within long arithmetic range. AtomicLong provides atomic operations and a single-value point read, but one hot updated location can contend.

**When to use it — and when not to**

Consider LongAdder for high-contention statistical counting when scrape semantics allow concurrent approximation; benchmark with the actual read/update ratio. Use AtomicLong for exact single-value operation results or CAS-based range checks; use a Semaphore/lock for permit admission when appropriate. Don't use sum followed by increment as a strict limit. Avoid reset/sumThenReset concurrently unless an explicitly reviewed relaxed epoch contract tolerates races.

**Backend scenario**

Illustrative telemetry: tally completed HTTP requests for a periodic graph, and separately restrict active requests to 200. The metric can tolerate a scrape that misses an overlapping increment; the bound cannot tolerate two callers simultaneously passing a check.

**Example and verification**

Worked decision: record completion via metrics library or LongAdder.increment; after all known workers complete and join, sum equals count (assuming no reset/overflow). During live scrape, label the observation as a statistical total, not a synchronized snapshot with other fields. For admission, choose a semaphore and release on completion, or a separate atomic conditional counter. In Java and Kotlin/JVM, verify equal workloads at several worker counts: final summed result, update throughput and scrape latency without extrapolating results to all machines.

**Production implications**

LongAdder may allocate more space and summing costs grow relative to a single atomic read. Measure under low as well as high contention; don't claim guaranteed improvement. Review cumulative overflow, scrape/reset semantics, replica aggregation and durable accounting separately.

**Role considerations**

Senior: choose by observability versus correctness contract. Staff: standardize metrics semantics and benchmark instrumentation overhead. Principal: prevent reporting infrastructure counters from being used as authoritative business ledgers.

**Key takeaways**

LongAdder trades exact concurrent snapshot for scalable accumulation. Accurate after quiescence is not a strict live limit. Counter choice follows the observation contract, not a speed slogan.

**Teaching objectives (revision-specific):** LO-1.02-013 r1

**Related draft practice:** P01-M02-DESIGN-003 r1

**Sources and example evidence**

- [LongAdder API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/LongAdder.html), Class description, sum, reset and sumThenReset. Checked 2026-12-19.
- [LongAdder API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/LongAdder.html), Class description, sum, reset and sumThenReset. Checked 2026-12-19.
- [AtomicLong API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicLong.html), compareAndSet, get and atomic arithmetic. Checked 2026-12-19.
- [AtomicLong API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicLong.html), compareAndSet, get and atomic arithmetic. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-010

### Atomic field updaters: embedded fields in many objects

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Understand: Recognize low-level field updater constraints.; Apply: Review legal field and shared access discipline.

**Why it matters**

A service with many in-memory state objects may avoid allocating a separate AtomicInteger for every small field by using one updater for a field shared across instances. This is specialized library-level optimization, not a default application pattern.

**Where you encounter it**

AtomicIntegerFieldUpdater and related typed updaters update selected volatile instance fields. Java library internals or performance-critical state holders may use them. For Kotlin/JVM, an explicit Java holder with a legal field and updater avoids assuming a Kotlin property exposes a suitable JVM field.

**Concept and motivation**

AtomicIntegerFieldUpdater.newUpdater(Holder.class, fieldName) needs a non-static volatile int instance field and appropriate access from the calling class. AtomicLongFieldUpdater targets volatile long; AtomicReferenceFieldUpdater targets a compatible volatile reference field with the specified type. Creation can fail on invalid name, type, modifier or access. Updaters have a weaker scope of guaranteed atomicity than standalone atomic types: correct use depends on compatible updates using the updater protocol, not arbitrary writes outside it.

**When to use it — and when not to**

Use a standalone AtomicInteger for clarity unless measured object count/allocation motivates an updater. Consider VarHandle only with a justified low-level access contract. Define one stable shared updater, hide fields from direct writes and use a single protocol. Do not attempt to update static, final, boxed Integer or ordinary nonvolatile int fields with AtomicIntegerFieldUpdater. Kotlin @Volatile alone does not ensure the generated field's accessibility/type; inspect the actual JVM field or use the Java holder interface.

**Backend scenario**

Illustrative many-session cache: each Session has volatile int references; an updater shared across sessions increments one object's field. Another method uses references++ directly and loses increments despite the updater being used elsewhere.

**Example and verification**

Worked Java sketch: class Session { private volatile int refs; private static final AtomicIntegerFieldUpdater<Session> REFS = AtomicIntegerFieldUpdater.newUpdater(Session.class, "refs"); int retain() { return REFS.incrementAndGet(this); } }. Keep all updates through the same protocol and method; Kotlin callers use retain() on the Java holder (or a deliberately verified compatible JVM field arrangement). This fragment is illustrative and not standalone. Test two holders, concurrent increments on one, independence of the other, invalid field creation and audit for bypassing writes.

**Production implications**

Changing field modifiers/types, compiler-generated backing fields or access boundaries can break initialization at runtime. Validate at startup/test time, inspect layout and benchmark allocation/throughput before trading maintainability for memory savings. Reference counting also needs separate overflow and ownership invariants.

**Role considerations**

Senior: know constraints and spot mixed updates. Staff: justify specialized memory layout with measured data and tests. Principal: limit low-level mechanisms to reviewed library boundaries and documented support/compatibility.

**Key takeaways**

Updater requires the correct volatile instance field and access. One updater can act on many objects, but all updates must obey one protocol. Prefer ordinary atomics without a measured reason.

**Teaching objectives (revision-specific):** LO-1.02-014 r1

**Related draft practice:** P01-M02-IMPLEMENT-008 r1

**Sources and example evidence**

- [AtomicIntegerFieldUpdater API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicIntegerFieldUpdater.html), Class description, newUpdater, compareAndSet, incrementAndGet. Checked 2026-12-19.
- [AtomicIntegerFieldUpdater API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicIntegerFieldUpdater.html), Class description, newUpdater, compareAndSet, incrementAndGet. Checked 2026-12-19.
- [AtomicInteger API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), compareAndSet, get, incrementAndGet. Checked 2026-12-19.
- [AtomicInteger API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), compareAndSet, get, incrementAndGet. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---

## P01-M02-NOTE-011

### ABA and AtomicStampedReference: when identity is not history

Revision 1 · draft · 4 min · Java-21, Java-25, Kotlin-JVM

**Learning focus:** Diagnose: Identify an intervening transition hidden by the same reference.; Apply: Design a versioned comparison with lifecycle limits.

**Why it matters**

Sometimes a backend state machine must ensure the state has not changed since observation, not just that a current reference equals the old one. A reference CAS can miss an intervening round trip to the same object (ABA).

**Where you encounter it**

You encounter ABA reasoning in pooled objects, reused nodes, compact lock-free structures and conditional ownership transitions. Java garbage collection reduces some native memory-reuse hazards but doesn't prevent the same live object being reinserted or reused. Most application code should use existing data structures rather than implement custom lock-free algorithms.

**Concept and motivation**

A reader observes reference A. Other operations move state A -> B -> A. CAS expecting A may succeed even though the observed history no longer holds. This is wrong only when the algorithm relies on absence of intervening changes; a value-based contract may not care. AtomicStampedReference atomically couples reference identity with an integer stamp; compare-and-set includes expected and new reference and stamp.

**When to use it — and when not to**

Prefer a fresh immutable state object per transition or an established concurrent structure with a correct protocol. If reuse is required and history matters, use a jointly compared version under defined lifecycle rules. Every relevant transition must advance the stamp, and int can wrap; bound token life or choose a stronger protocol if an outstanding operation could span reuse. Do not treat stamps as permanent identifiers or distributed fencing tokens.

**Backend scenario**

Illustrative local pool: a lease holder reads node A and its ownership generation; another task removes A, processes it, then returns the same A to the pool with a different generation. The stale holder's identity-only CAS can remove A under a wrong prior-generation assumption.

**Example and verification**

Worked trace: observe pair (A,7) using get(stampHolder) to read a consistent pair (Kotlin/JVM can use IntArray(1) for the stamp holder). Concurrent actors change (A,7)->(B,8)->(A,9). A stale compareAndSet(A,C,7,8) now fails because stamp differs even though A is the same object; reread the pair and revalidate ownership, then select the next stamp if the contract allows. Use a single paired CAS, not separate reference and stamp checks. Force the interleaving in a test and exercise reset/wrap bounds. This is a reasoning example, not an executed test.

**Production implications**

StampedReference detects the stated ABA only if all relevant transitions update the stamp and reuse cannot wrap into an outstanding version. It doesn't solve reclamation, lost ownership or remote duplicate effects automatically. Simpler synchronization can be safer than a custom pool.

**Role considerations**

Senior: identify the failed invariant and repair local transition. Staff: assess pool and ownership lifecycle across callers. Principal: require evidence and explicit version-reuse policy for specialized concurrent structures; don't impose stamped references indiscriminately.

**Key takeaways**

Same reference is not proof of unchanged history. Couple stamp and reference atomically. Define advancement, lifetime and wrap limits; prefer existing correct abstractions.

**Teaching objectives (revision-specific):** LO-1.02-015 r1, LO-1.02-016 r1

**Related draft practice:** P01-M02-DIAGNOSE-001 r1

**Sources and example evidence**

- [AtomicStampedReference API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicStampedReference.html), get(int[]), compareAndSet. Checked 2026-12-19.
- [AtomicStampedReference API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicStampedReference.html), get(int[]), compareAndSet. Checked 2026-12-19.
- [AtomicReference API — Java SE 21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicReference.html), compareAndSet, get, updateAndGet. Checked 2026-12-19.
- [AtomicReference API — Java SE 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicReference.html), compareAndSet, get, updateAndGet. Checked 2026-12-19.
- [Calling Java from Kotlin — Kotlin/JVM](https://kotlinlang.org/docs/java-interop.html), Java API interoperability and exception handling. Checked 2026-12-19.
- Worked reasoning: Illustrative backend scenario and reasoned trace/proposed checks; not an executable program or runtime observation.

---
