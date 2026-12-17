# Advanced Backend Engineering & Distributed Systems — Module Catalogue

> Editable transcription of the 68-module content of the v1.0 syllabus. The PDF is the frozen baseline, including programme scope, assessment, delivery plan, traceability, and technical references.

**Baseline:** December 2026; Java 21/25 + Kotlin.

## Pillar 1: Concurrency, Multithreading & Asynchronous Programming

Build safe concurrent systems and reason about performance under contention, cancellation and resource pressure.

### Module 1.01 — Java Memory Model and safe publication

**Outcome:** Explain memory visibility and establish the happens-before relations that make shared-state operations correct.

**Topics:**

- Visibility versus atomicity; data races; instruction reordering, compiler and CPU optimizations; sequential consistency and happens-before.
- Monitor and volatile semantics; final-field initialization guarantees; safe publication, immutability and constructor escape.
- Atomic read-modify-write versus compound operations; double-checked locking; VarHandle access modes and memory fences.
- CPU cache coherence, false sharing, cache-line contention and memory barriers; distinguish language guarantees from hardware assumptions.

**Practical evidence:** Reproduce an unsafe publication or lost-update bug, then correct it. Submit a happens-before diagram and a repeatable stress test; explain why one passing run is insufficient.

### Module 1.02 — Locks, atomic primitives and concurrent collections

**Outcome:** Select synchronization mechanisms and demonstrate their safety and liveness properties.

**Topics:**

- Intrinsic monitors, ReentrantLock, fair versus unfair locking, Condition, ReadWriteLock and StampedLock optimistic reads.
- CAS, AtomicBoolean/Integer/Long/Reference, LongAdder trade-offs, atomic field updaters; ABA problem and stamped references.
- ConcurrentHashMap atomic compound operations, BlockingQueue, CopyOnWriteArrayList, concurrent sets and immutable snapshots.
- Deadlock, livelock, starvation, lock ordering, lock granularity, contention; lock-free/wait-free/obstruction-free progress; linearizability.

**Practical evidence:** Implement a bounded concurrent service and provoke a deadlock; diagnose a thread dump, repair lock ordering and compare contention with a lock-free design.

### Module 1.03 — Thread pools, scheduling and bounded resources

**Outcome:** Design execution pools that fail predictably under overload and respect resource budgets.

**Topics:**

- Platform threads, lifecycle, interruption, daemon threads, scheduler overhead and context switching; ExecutorService lifecycle.
- ThreadPoolExecutor core/max threads, bounded queues, rejection policies, caller-runs trade-offs; ForkJoinPool, work stealing and common-pool blocking.
- CPU-bound versus blocking I/O tasks; admission control, Semaphore, CountDownLatch, CyclicBarrier and Phaser.
- Scheduling and periodic tasks, timeout propagation, queue growth, cancellation and interruption hygiene; thread, socket and DB connection limits.

**Practical evidence:** Overload a worker pool; measure queueing, utilization and p99 latency. Introduce admission control and a bounded queue; prove graceful termination.

### Module 1.04 — Virtual threads and Java structured concurrency

**Outcome:** Compare execution models on JDK 21 and 25 and control resource use independently of thread count.

**Topics:**

- Project Loom: virtual vs platform threads, carrier scheduling, mount/unmount, blocking I/O; why virtual threads are not pooled for reuse.
- JDK 21 monitor pinning vs JDK 24+ (JEP 491); native/foreign calls may still pin; measure rather than mandate ReentrantLock.
- ThreadLocal lifecycle and footprint; ScopedValue (preview in 21, final in 25), immutable bindings and context boundaries.
- StructuredTaskScope: preview API differences across JDKs; ownership of subtasks, joins, failure policies, deadlines and cancellation; semaphores for scarce dependencies.

**Practical evidence:** Run equivalent blocking workloads on 21 and 25, inspect JFR and saturation. Demonstrate bounded downstream concurrency and explicitly label preview-only code.

### Module 1.05 — CompletableFuture and asynchronous composition

**Outcome:** Compose asynchronous work while preserving deadlines, context and exception semantics.

**Topics:**

- CompletionStage composition: thenApply/thenCompose, allOf/anyOf, completion threading and non-async vs async variants.
- Explicit executors vs common pool; starvation from blocking or nested waits; rejection and resource isolation.
- Exception handling, retries, timeouts, cancellation limits, aggregation and partial results; avoid swallowed failures.
- Context propagation across async boundaries; MDC, traces, security identity and cleanup; bridge to coroutines and reactive types.

**Practical evidence:** Repair a starving fan-out service; test timeout, partial failure and context isolation without relying on thread sleeps.

### Module 1.06 — Kotlin coroutine internals and structured concurrency

**Outcome:** Reason about suspend functions, task ownership, cancellation and exception propagation.

**Topics:**

- Suspension vs blocking; continuation and state-machine model; CoroutineContext, Job, CoroutineScope, dispatchers and context elements.
- Dispatchers.IO vs Default, limitedParallelism, custom executors, blocking bridges, withContext; CPU and I/O isolation.
- launch vs async, coroutineScope vs supervisorScope, SupervisorJob, exception handling; child failure and cancellation semantics.
- Cooperative cancellation, ensureActive, timeouts, try/finally, cleanup, NonCancellable; avoid GlobalScope and unowned work.

**Practical evidence:** Implement a coroutine fan-out with cancellation, timeout and partial-failure policies; verify all children finish and no context leaks.

### Module 1.07 — Kotlin Flow, Reactive Streams and backpressure

**Outcome:** Choose appropriate flow-control and execution models for asynchronous streams.

**Topics:**

- Cold Flow, suspend-based flow control, flowOn, buffer, conflate, collectLatest, exception transparency; channels and select.
- Hot flows: StateFlow, SharedFlow, replay, lifecycle, buffering and overflow; ordering and cancellation.
- Reactive Streams demand, Publisher/Subscriber, Reactor Mono/Flux, schedulers, bounded buffering and blocking event-loop hazards.
- Interop between blocking, virtual threads, coroutines and Reactor; adapters, context propagation, backpressure vs load shedding.

**Practical evidence:** Build a slow-consumer simulation; compare buffering, conflation, demand and dropping. Demonstrate bounded memory and observable cancellation.

### Module 1.08 — Concurrency correctness and parallel performance

**Outcome:** Verify thread-safe behavior and quantify performance without confusing speed with correctness.

**Topics:**

- Safety, liveness, invariants, linearization points, atomicity boundaries and race reproduction; shared-state vs message-passing strategies.
- Parallel algorithms, divide-and-conquer, work stealing, contention, Amdahl's law, cache locality and false sharing.
- JCStress for Java memory-model outcomes; Lincheck for Kotlin/JVM concurrent operations; repeated stress, deterministic scheduling where possible.
- Reproducible experiments, barriers/latches not sleeps, correctness under CPU limits; inspect pool metrics, thread dumps and JFR.

**Practical evidence:** Model a shared counter or bounded queue, run a stress/linearizability test and benchmark alternatives; submit results and validity limitations.

## Pillar 2: Distributed Systems, Data Engineering & Networking

Design reliable services across networks, storage engines and brokers; reason explicitly about failures and guarantees.

### Module 2.01 — Distributed systems fundamentals and consistency

**Outcome:** Translate business invariants into consistency and availability requirements under realistic failures.

**Topics:**

- Partial failure, asynchronous networks, timeouts and uncertain outcomes; fault models (crash, omission, partition, Byzantine overview).
- CAP availability/consistency under partition; PACELC latency/consistency trade-offs; avoid applying CAP as a simplistic database label.
- Linearizability, sequential and causal consistency, eventual consistency; read-your-writes, monotonic reads and session guarantees.
- Physical time, drift/skew, monotonic clocks, Lamport and vector clocks; ordering, causality and time-based expiry.

**Practical evidence:** Simulate delayed and partitioned replicas, specify allowed histories and justify a consistency model for balances versus notifications.

### Module 2.02 — Consensus, replication and coordination

**Outcome:** Explain quorum-based agreement and design coordination that remains safe through failover.

**Topics:**

- Raft and Paxos concepts: replicated logs, terms/ballots, election, majority quorum, commit, safety/liveness and recovery.
- Leader/follower vs leaderless replication; split brain, stale reads, quorum reads/writes, replication lag and failure detection.
- Distributed locks, leases and expiration, fencing tokens, compare-and-set; membership and leader election; coordination services.
- Failure recovery, duplicate commands, log compaction/snapshotting and membership changes; distinguish consensus from 2PC and database isolation.

**Practical evidence:** Simulate paused lease holders and leader failover; use fencing tokens to prevent stale writes, with an invariant and failure timeline.

### Module 2.03 — Distributed transactions and durable workflows

**Outcome:** Preserve business invariants across services when remote outcomes are uncertain.

**Topics:**

- Local ACID, distributed atomic commit and 2PC limits; dual-write failure modes, transactional outbox, CDC polling or log-based relay.
- Saga orchestration vs choreography; compensating actions, compensation failures, durable execution, workflow engines and human steps.
- Idempotency key scope, fingerprinting, atomic deduplication, concurrent duplicates, expiry, response replay and crash recovery.
- Inbox pattern, reconciliation, business state machines, retries and correlation; guarantees at database, broker and external side-effect boundaries.

**Practical evidence:** Design and implement duplicate-charge recovery after a timeout, persist evidence of exactly one business effect, and test crash/restart and concurrent duplicate requests.

### Module 2.04 — Resilience, overload and failure containment

**Outcome:** Create an end-to-end protection strategy that avoids amplifying failures.

**Topics:**

- Connection/request/deadline timeouts, timeout budgets and cancellation; bounded retries with exponential backoff and jitter; retry ownership.
- Circuit breakers and state transitions, bulkheads, fallbacks and degraded modes; idempotency and retry eligibility.
- Load shedding, admission control, queue bounds, backpressure, priority and fairness; retries and cascading failures.
- Dependency failure analysis, resource saturation, health signals, retry storms and graceful recovery; resilience configuration testing.

**Practical evidence:** Inject a dependency outage and latency; compare naive retry behavior with bounded retry, bulkhead and circuit breaker policies using metrics.

### Module 2.05 — Caching and acceleration

**Outcome:** Select caching strategies that preserve correctness under expiry, failure and concurrent load.

**Topics:**

- Cache-aside, read-through, write-through/write-behind; local vs remote caches, Redis and invalidation strategies.
- TTL, eviction, negative caching, penetration, cache stampede, avalanche, randomized expiry and request coalescing.
- Stale-while-revalidate, cache coherence, consistency windows, version keys; CDC/event-driven invalidation and race conditions.
- Cache keys (tenant, identity, permissions), hot keys, memory and cost; hit rate, latency and availability; cache failure behavior.

**Practical evidence:** Run a cache stampede and stale-read experiment; compare remedies and demonstrate tenant-safe keys and correct invalidation.

### Module 2.06 — Relational transactions and storage engines

**Outcome:** Choose transaction isolation and storage designs based on workload and correctness.

**Topics:**

- ACID, Read Uncommitted, Read Committed, Repeatable Read, Serializable; dirty/nonrepeatable/phantom reads, lost update and write skew.
- MVCC, snapshots, PostgreSQL Serializable Snapshot Isolation; optimistic versioning vs pessimistic row locks, deadlocks and retry rules.
- B-tree/B+ tree vs LSM-tree, write/read/space amplification, WAL, durability, recovery, buffer pools and fsync trade-offs.
- Constraints, uniqueness, foreign keys, indexes and data normalization; isolation implementation differences across databases.

**Practical evidence:** Reproduce write skew and lost updates with two transactions; choose constraints/locking/isolation, test retries and justify the fix.

### Module 2.07 — Data modelling, distributed storage and migrations

**Outcome:** Design data ownership, partitioning and safe schema evolution.

**Topics:**

- Relational, key-value, document, object, search, graph and time-series stores; schema design, access patterns, trade-offs and data integrity.
- Partitioning/sharding, partition keys, skew/hot partitions, resharding, global IDs; consistent hashing and replication topology.
- Read replicas, replica lag, read-after-write routing, failover, backups and point-in-time recovery; data placement and residency.
- Expand-and-contract migrations, backfills, online index creation, compatibility, migration verification and rollback/roll-forward.

**Practical evidence:** Plan a mixed-version, zero-downtime change with a backfill; demonstrate every deployment phase preserves data invariants and supports recovery.

### Module 2.08 — Messaging and event delivery

**Outcome:** Make delivery, ordering and side-effect guarantees explicit and test them.

**Topics:**

- Queues vs pub/sub vs logs; Kafka topic/partition/offset, consumer groups, assignment, eager vs cooperative sticky rebalancing, static membership and newer group protocol overview, lag/backpressure.
- At-most-once, at-least-once, effectively-once business effects; Idempotent and transactional producers, atomic output + consumer offsets, read_committed and exactly-once in supported Kafka boundaries; external side-effect limits.
- Per-partition ordering, key selection, producer acknowledgements, replication/durability, offset commits, redelivery and poison messages.
- DLQ/retry topics, backoff and replay, retention/compaction, RabbitMQ acknowledgement and routing comparison; access control, schema validation.

**Practical evidence:** Build an idempotent consumer with manual commit and DLQ policy; inject a crash before/after effect and rebalance; prove recovery and ordering claims.

### Module 2.09 — Stream processing and event-driven data

**Outcome:** Build stateful, evolvable pipelines handling late, duplicate and out-of-order events.

**Topics:**

- Event vs processing time, tumbling/sliding/session windows, watermarks, grace periods and late data; state stores and changelogs.
- Stream joins, aggregations, checkpoints, replay, state recovery, rescaling and processing guarantees.
- Event contracts, Avro/Protobuf/JSON Schema, schema registry, backward/forward/full compatibility, event versioning.
- CQRS, Event Sourcing, materialized views, projections, replay, snapshots, schema evolution and temporal queries; trade-offs and alternatives.

**Practical evidence:** Build a windowed projection with late/duplicated input, test replay and schema upgrade, and reconcile results against source records.

### Module 2.10 — API design, networking and transport

**Outcome:** Design interoperable APIs and explain latency, failure and security boundaries in their transport.

**Topics:**

- OSI/TCP-IP basics; TCP connection lifecycle, congestion, retransmission, UDP/QUIC, DNS resolution and caching, TLS handshake and certificates.
- HTTP semantics, HTTP/1.1/2/3, multiplexing, REST resource design and status/error models, gRPC/Protobuf, streaming; GraphQL/webhooks overview.
- Contracts, idempotent HTTP methods, request validation, pagination (offset vs cursor/keyset), filtering, sorting, versioning and backwards compatibility.
- Connection pooling, keep-alive, timeouts, proxy headers, request sizes, compression, serialization and network diagnostics.

**Practical evidence:** Build version-compatible REST and gRPC endpoints; test pagination under concurrent inserts, contract compatibility and transport deadlines.

### Module 2.11 — Traffic management and capacity planning

**Outcome:** Allocate capacity based on measurable workload and prevent traffic concentration.

**Topics:**

- L4 vs L7 balancing, health checks, DNS/service discovery, reverse proxies, API gateways and service mesh trade-offs.
- Round robin, least connections, consistent hashing, sticky sessions, regional routing; connection reuse and load distribution.
- Token bucket, leaky bucket, fixed/sliding window rate limits, quotas, burst control, tenant fairness and distributed counters.
- Throughput, latency, utilization, Little's Law, concurrency budgets, horizontal/vertical scaling, bottleneck estimation and saturation.

**Practical evidence:** Estimate capacity for a target workload, run a controlled load test, compare prediction with measurement and design overload policies.

### Module 2.12 — Multi-region, tenancy and disaster resilience

**Outcome:** Design isolation and continuity strategies that fit availability, data and cost constraints.

**Topics:**

- Multi-tenant data isolation (shared/schema/database), tenant-aware routing, noisy-neighbour mitigation, per-tenant quotas and migration.
- Multi-AZ vs multi-region, active-active/passive topologies, replication topology, latency and region loss; conflict resolution and failback.
- RPO/RTO, recovery plans, backup retention, restoration tests, disaster drills, dependency inventory and recovery order.
- Data residency, jurisdiction, consistency during failover, capacity reserve, operational complexity and cost trade-offs.

**Practical evidence:** Create a disaster recovery and tenant isolation design; demonstrate a restore/failover exercise with measured recovery time and bounded data loss.

## Pillar 3: JVM Internals, SQL Tuning & Performance Engineering

Investigate memory, execution, database and operating-system bottlenecks using reproducible evidence.

### Module 3.01 — JVM memory and object model

**Outcome:** Explain total JVM memory usage and distinguish heap, native and container exhaustion.

**Topics:**

- Object headers, references, alignment, compressed oops/class pointers; allocation and thread-local allocation buffers.
- Heap regions/generations (collector-specific Eden, Survivor, Old), Metaspace, code cache, stacks, direct ByteBuffer/native memory and memory maps.
- Strong/soft/weak/phantom references, reference queues, reachability and leaks; classloader leaks, direct buffer lifecycle.
- RSS vs committed/reserved heap; Native Memory Tracking, container/cgroup memory accounting, leak vs workload growth; exit 137 is SIGKILL, not proof of OOM.

**Practical evidence:** Investigate a container killed with low Java heap usage; correlate cgroup events, RSS, NMT and allocation evidence before proposing a fix.

### Module 3.02 — Garbage collection and latency

**Outcome:** Choose and evaluate collectors based on allocation, throughput, pauses and available resources.

**Topics:**

- GC roots, tracing, marking, relocation, generational hypothesis, barriers, remembered sets, allocation and promotion; fragmentation.
- STW pauses, safepoints, concurrent phases, allocation rate, promotion/evacuation failure and full GC; pause vs application latency.
- Serial/Parallel GC overview; G1 vs generational ZGC vs Shenandoah (generational where supported); JDK 21 vs 25 and distribution-specific availability.
- Unified GC logs, JFR, heap sizing, pause targets, container CPU/memory limits; tune from measured allocation/live set and workload.

**Practical evidence:** Compare two suitable collectors under identical workload and limits; report allocation, pause distribution, throughput and p99 latency, not just averages.

### Module 3.03 — Execution engine, bytecode and classloading

**Outcome:** Understand performance behavior across interpretation, compilation and dynamic loading.

**Topics:**

- Class loading, linking (verification/preparation/resolution), initialization, loader delegation and class identity; JPMS and access boundaries.
- Bytecode, operand stack, method dispatch, invokedynamic, reflection; inspect javap output and Kotlin-generated bytecode.
- HotSpot tiered C1/C2 compilation, profiling, inlining, escape analysis, scalar replacement, OSR and deoptimization; code cache.
- Warm-up, compilation effects, startup versus steady state; CDS/AppCDS and native image/AOT trade-offs as specialist extensions.

**Practical evidence:** Compare bytecode and warm-up profiles of two implementations; explain an observed optimization or deoptimization without inferring behavior from source alone.

### Module 3.04 — Linux, containers and network diagnostics

**Outcome:** Correlate JVM symptoms with operating-system resource and network evidence.

**Topics:**

- Processes/threads, scheduler, run queue, CPU utilization vs saturation, context switches, syscalls and virtual memory/page faults.
- File descriptors, sockets, connection states, ephemeral ports, disk I/O, fsync and filesystem behavior.
- cgroups CPU quota/throttling and memory limits, OOM killer, container signals and JVM container awareness; CPU/memory requests and limits.
- Use top/ps, vmstat, iostat, ss, lsof, /proc, perf/eBPF overview; interpret time series and correlation carefully.

**Practical evidence:** Diagnose latency caused by CPU throttling, file-descriptor exhaustion or connection churn; produce OS/JVM evidence and targeted remediation.

### Module 3.05 — Database internals and SQL execution plans

**Outcome:** Read query plans, identify planner assumptions and improve queries without changing results.

**Topics:**

- EXPLAIN and EXPLAIN ANALYZE (actual rows/time/loops; execution side effects), scan/sort/aggregate nodes and buffer statistics.
- Nested-loop, hash and merge joins; cardinality estimation, statistics/histograms, skew, parameter sensitivity and planner cost.
- Composite index column order, selectivity, covering/index-only and partial indexes, functional indexes, sargability; index maintenance cost.
- MVCC visibility, WAL, vacuum/autovacuum, checkpoints, buffer pools, work memory, lock contention/deadlock diagnosis; partition pruning.

**Practical evidence:** Tune a slow multi-join query using representative data and before/after plans; verify result equivalence and measure read/write overhead.

### Module 3.06 — Persistence performance and connection pools

**Outcome:** Identify inefficient data access and size connection pools using evidence.

**Topics:**

- N+1 detection, fetch plans, joins vs batching, projections, pagination, query complexity and cartesian amplification.
- HikariCP sizing and metrics: active/pending/idle, acquisition timeout, max lifetime, leakage; align with database capacity and workload.
- Long transactions, lock contention, idle-in-transaction sessions, transaction scopes, batch writes, driver prepared statements.
- Database monitoring (pg_stat_activity, pg_locks, pg_stat_statements), pool starvation, replicas, slow-query logging and tracing.

**Practical evidence:** Eliminate N+1 and tune HikariCP under load; show query counts, latency and DB concurrency, and preserve transaction correctness.

### Module 3.07 — Profiling and production triage toolkit

**Outcome:** Collect the smallest useful evidence set and form testable diagnostic hypotheses.

**Topics:**

- JFR/JDK Mission Control, jcmd, thread dumps, blocked/waiting/runnable states; virtual thread diagnostic differences.
- async-profiler CPU, wall-clock, allocation and lock flame graphs; sampling bias, off-CPU profiling and profiler overhead.
- Heap dumps, dominator trees, retained vs shallow size, GC roots, leak suspicion; data sensitivity and safe/limited capture.
- NMT, GC logs, metrics, traces and logs; incident timeline, correlation vs causation, mitigation before deep analysis.

**Practical evidence:** Investigate an injected CPU, lock or memory bottleneck; submit profiler artifacts, competing hypotheses, root-cause evidence and a regression check.

### Module 3.08 — Benchmarking, load and performance methodology

**Outcome:** Design valid experiments and report latency, saturation and cost honestly.

**Topics:**

- JMH warm-up/forks/iterations, dead-code elimination, constant folding, state scopes, blackholes, GC and hardware variance.
- Load, stress, spike, soak and capacity tests; open vs closed workload models, coordinated omission and realistic workload/data distributions.
- Latency percentiles, tail latency, throughput, error rate, queueing and saturation; RED/USE methods, Little's Law, resource/cost efficiency.
- Baseline, hypothesis, single-variable change, controls, confidence/variance, reproducibility, test duration, regressions and performance budgets.

**Practical evidence:** Create a JMH microbenchmark and service load test; explain limitations, show distribution and saturation, and demonstrate an evidence-backed optimization.

## Pillar 4: Security Engineering & Secure Backend Design

Design defensible trust boundaries, protect identities and data, and verify security controls under adversarial conditions.

### Module 4.01 — Threat modelling and secure design

**Outcome:** Translate business risk into threat models, security requirements and verifiable controls.

**Topics:**

- Assets, adversaries, trust boundaries, data-flow diagrams, attack surface and abuse cases; STRIDE and risk prioritization.
- Least privilege, defence in depth, secure defaults, fail-closed decisions, separation of duties and zero trust.
- Threat/risk assessment, architecture security review, control placement, security acceptance criteria and assurance evidence.
- Secure coding lifecycle, vulnerability reporting, responsible disclosure; contextual remediation and residual risk.

**Practical evidence:** Threat-model a multi-tenant payments API; map threats to controls and testable security requirements, including abuse and failure paths.

### Module 4.02 — Authentication, federation and token security

**Outcome:** Select and implement identity flows appropriate to user and service trust boundaries.

**Topics:**

- Sessions vs token authentication; password storage, MFA/passkeys overview, account lifecycle and secure session management.
- OAuth 2.0 roles and grants, authorization code + PKCE, client credentials, OIDC discovery/login and federation; avoid deprecated/inappropriate flows.
- JWT signature and claims validation (issuer, audience, expiry, algorithm, key ID), JWKS rotation, access vs ID tokens, refresh/revocation and replay.
- Service identities, workload identity, delegation and token exchange concepts; CSRF, cookies and session fixation protections.

**Practical evidence:** Implement an OIDC resource server and client credentials flow; verify rejection of expired, tampered, wrong-issuer/audience and replay-risk cases.

### Module 4.03 — Authorization and tenant isolation

**Outcome:** Ensure every access decision is enforced at resource and action boundaries.

**Topics:**

- RBAC, ABAC, ReBAC, policy decision/enforcement points, deny-by-default, deny precedence and policy-as-code (OPA).
- Object/function/property-level authorization; least privilege, privilege escalation, delegated access and administrative boundaries.
- Multi-tenant identity binding, tenant-scoped IDs/queries, cache key isolation, field masking, filtering, export/deletion controls.
- Policy lifecycle, auditability, decision context, testing allow and deny matrices, fail-closed dependencies and policy rollout.

**Practical evidence:** Review a cross-tenant collision scenario; add authorization and tenant-scoped data access; prove isolation with negative and cross-tenant tests.

### Module 4.04 — Application, API and input security

**Outcome:** Prevent common vulnerabilities by design and verify controls against realistic misuse.

**Topics:**

- OWASP Top 10 and API Security Top 10 categories; injection (SQL/NoSQL/command), unsafe deserialization, path traversal, SSRF and unsafe redirects.
- Validation, canonicalization, output encoding, parameterization, safe serialization/file uploads and size limits; XML/XXE and parser hardening.
- CORS, CSRF, XSS where applicable, secure headers, cookie attributes; abuse controls, rate limits, enumeration and error information leakage.
- Secure defaults, sandboxing/isolation, dependency trust, sensitive logging redaction and attack observability.

**Practical evidence:** Review a vulnerable sample API, implement layered remediation and regression tests for injection, SSRF, broken authorization and resource exhaustion.

### Module 4.05 — Cryptography, key and secrets management

**Outcome:** Use vetted cryptographic APIs and manage secrets across their lifecycle.

**Topics:**

- Hashing vs encryption vs signatures/MACs; password KDFs and salts; secure randomness, AEAD, nonces and authenticated encryption.
- Asymmetric cryptography, certificate chains and PKI, TLS/mTLS, trust stores, certificate validation and rotation.
- Envelope encryption, KMS/HSM concepts, encryption at rest/in transit, key separation, rotation/revocation and backup/recovery.
- Secrets managers, short-lived credentials, access controls, secret scanning, audit and compromise response; avoid custom cryptography.

**Practical evidence:** Build a key rotation and envelope encryption exercise using a vetted library; test decrypt/verify failure, access boundaries and safe secret handling.

### Module 4.06 — Distributed and cloud-native security

**Outcome:** Secure service-to-service interactions and operational trust boundaries.

**Topics:**

- Zero-trust and service/workload identity, mTLS, service mesh security trade-offs, certificate lifecycle and mutual authorization.
- Cloud IAM roles/policies, least privilege, network segmentation, security groups/network policies, metadata-service protection.
- Container non-root/user namespaces, capability limits, immutable images, filesystem permissions, Kubernetes RBAC/admission and Pod Security.
- Isolation of admin/control/data planes, egress control, secure configuration, cloud shared responsibility, detection and incident containment.

**Practical evidence:** Harden a containerized service with network and identity policies; demonstrate denied unauthorized access and allowed legitimate calls.

### Module 4.07 — Software supply chain and secure delivery

**Outcome:** Establish trust in code, dependencies, builds and deployed artifacts.

**Topics:**

- Dependency resolution and pinning, transitive vulnerability review, package/repository trust, dependency confusion and malicious packages.
- SBOM (CycloneDX/SPDX), SCA, SAST/DAST, secret scanning and triage; relevance and false-positive handling.
- Artifact signing and provenance, reproducible builds, CI/CD least privilege, isolated runners, branch protections and approval gates.
- Container image scanning, patch and upgrade policy, dependency lifecycle, rollback, vulnerability disclosure and remediation SLAs.

**Practical evidence:** Generate an SBOM and scan a sample build, evaluate findings, apply a safe fix and verify signed/provenance-controlled promotion.

### Module 4.08 — Data security, privacy, audit and incident readiness

**Outcome:** Protect sensitive data throughout its lifecycle and demonstrate accountable access.

**Topics:**

- Classification/minimization, encryption, data masking/tokenization, retention/deletion, backups and export controls; residency and privacy-by-design.
- Data access auditing, append-only/tamper-evident audit design, correlation IDs, audit access and retention; log redaction and safe diagnostic capture.
- Security monitoring, account/service credential compromise, detection, incident response, evidence handling and restoration.
- Compliance mapping to applicable requirements without assuming one jurisdiction; control verification, access reviews, exceptions and accountability.

**Practical evidence:** Design a sensitive-data access/export policy with masked fields, audit trail and deletion/retention controls; exercise simulated credential compromise.

## Pillar 5: Java/Kotlin, Spring Framework & Persistence Internals

Engineer maintainable JVM applications whose framework abstractions, lifecycle and transactions behave predictably.

### Module 5.01 — Advanced Java and Kotlin application design

**Outcome:** Use language features and types to encode contracts, manage resources and maintain interoperability.

**Topics:**

- Java records, sealed types, pattern matching, generics/variance, collections/streams, Optional and exceptions; equality/hashCode and immutable design.
- Kotlin null-safety, platform types, data/sealed/value classes, variance/reified generics, inline functions, sequences and resource cleanup.
- Java-Kotlin interoperability (nullability, exceptions, overloads, collections, SAMs and bytecode), cancellation-safe exceptions and API design.
- JPMS/module boundaries, dependency/API binary compatibility, reflection limits and annotation processing/KSP; version and migration discipline.

**Practical evidence:** Model a validated domain state using Java and Kotlin; demonstrate nullability, equality and interoperability contracts with compatibility tests.

### Module 5.02 — Spring core, configuration and Boot internals

**Outcome:** Explain and troubleshoot how Spring assembles and starts an application.

**Topics:**

- IoC/DI, ApplicationContext, bean definitions/scopes, bean lifecycle, BeanFactory/BeanPostProcessor and dependency resolution.
- Classpath scanning, conditional beans, Spring Boot auto-configuration, configuration properties, profiles, environment precedence and validation.
- Lifecycle callbacks, lazy vs eager initialization, circular dependencies, event model, application startup and shutdown.
- ApplicationContext diagnostics, condition evaluation reports, test slices and configuration isolation; environment-specific secrets and config.

**Practical evidence:** Diagnose a bean wiring or auto-configuration failure from evidence; build validated config and demonstrate startup/shutdown behavior.

### Module 5.03 — Spring proxying, AOP and cross-cutting concerns

**Outcome:** Predict when framework interception occurs and avoid hidden boundary failures.

**Topics:**

- JDK dynamic proxies vs class-based/CGLIB proxies, interface vs class methods, Kotlin final classes/all-open plugin and proxy limitations.
- AOP pointcuts, advice ordering, self-invocation, proxy boundaries, reflection and annotations; programmatic or alternative interception approaches.
- Transactions, caching, async, retry and method security interception; interaction/order of aspects and exception propagation.
- Cross-cutting logging, tracing, validation and metrics; avoid side-effect-heavy aspects and proxy-dependent assumptions.

**Practical evidence:** Reproduce self-invocation bypass with transaction or caching behavior; redesign boundaries and prove interception with an integration test.

### Module 5.04 — Spring transaction management

**Outcome:** Specify transaction boundaries and recover safely from failures.

**Topics:**

- PlatformTransactionManager, resource binding, TransactionTemplate and @Transactional; propagation REQUIRED, REQUIRES_NEW, NESTED and other modes.
- Isolation, read-only hints, rollback rules, checked/unchecked exceptions, rollback-only, commit/flush timing and nested transaction trade-offs.
- Thread/context-bound transactions, @Async, reactive/coroutine transaction differences and why context does not implicitly cross all execution boundaries.
- Local vs distributed transactions, outbox integration, transactional events and post-commit side effects; timeouts and connection ownership.

**Practical evidence:** Reproduce a partial commit/rollback trap; implement explicit transaction boundaries and concurrent failure tests, including downstream effects.

### Module 5.05 — Hibernate/JPA persistence internals

**Outcome:** Explain persistence-context behavior and design predictable data access.

**Topics:**

- Entity identity, states (transient/managed/detached/removed), first-level cache, dirty checking, flush modes and write ordering.
- Mappings, cascades, orphan removal, optimistic @Version and pessimistic lock modes, ownership and relationship design.
- Lazy/eager loading, N+1, fetch joins, entity graphs, projections, batching, JDBC and second-level/query cache trade-offs.
- Transaction boundaries, detached entities, merging, equality/hashCode, OSIV risk, pagination and query performance; native SQL and JDBC alternatives.

**Practical evidence:** Fix a persistence bug involving stale entities, N+1 or cascading writes; compare emitted SQL and verify constraints and isolation.

### Module 5.06 — Web execution models and integration

**Outcome:** Choose an execution model compatible with workload and dependencies.

**Topics:**

- Servlet containers and Spring MVC request lifecycle, thread-per-request, filters/interceptors; virtual thread integration and limits.
- WebFlux/Reactor and Netty event loops, nonblocking I/O, blocking traps; Kotlin suspend handlers and bridging with blocking JPA/JDBC.
- HTTP clients (blocking/reactive), connection pools, retries/timeouts, serialization, validation and exception/problem responses.
- Request context, MDC, tracing, security context, streaming, cancellation, resource cleanup, graceful shutdown and testing.

**Practical evidence:** Implement the same endpoint using appropriate blocking and reactive/coroutine models; compare behavior under slow dependencies and verify context propagation.

### Module 5.07 — Spring Security internals and application boundaries

**Outcome:** Trace authentication and authorization through Spring's security model.

**Topics:**

- Security filter chain, request matchers/order, AuthenticationManager/providers, SecurityContext and resource server/client support.
- Session vs stateless security, JWT decoder validation, OAuth2/OIDC integration; CSRF and CORS configuration.
- Method-level security, policy integration, object-level and tenant-level enforcement; security-context propagation with executors/reactive/coroutines.
- Security exception handling, audit signals, test support and negative security tests; avoid over-broad matcher and actuator exposure.

**Practical evidence:** Trace a request through security filters and method authorization; test wrong tenant, expired token, unauthenticated and authorized paths.

### Module 5.08 — Resource lifecycle, integration and build engineering

**Outcome:** Manage a production codebase and all resources with deterministic lifecycle and safe upgrades.

**Topics:**

- Connection/executor/client pools, lifecycle phases, graceful shutdown, transactions in flight and resource cleanup; health/Actuator endpoints.
- Spring integration with Kafka/RabbitMQ, scheduling, batch processing, retry/ack boundaries and transactional message patterns.
- Gradle/Maven dependency management/BOMs, reproducible builds, multi-module structure, testing tasks, Java toolchains and Kotlin compiler targets.
- Version compatibility, migration strategy, configuration schema and feature flags; framework alternatives and selection criteria.

**Practical evidence:** Build a reproducible modular app with version-pinned dependencies, safe startup and draining; exercise an upgrade with compatibility checks.

## Pillar 6: Software Correctness, Testing & Independent Verification

Demonstrate correctness, even when code is AI-generated, with evidence that survives realistic failure conditions.

### Module 6.01 — Correctness by design and state modelling

**Outcome:** Define correctness before implementation and make invalid states difficult to represent.

**Topics:**

- Business and technical invariants, pre/postconditions, contracts, typed domain states and state machines/transitions.
- Safety vs liveness, atomicity boundaries, idempotency, determinism, exception semantics, integer/decimal/time correctness.
- Design by contract, immutable state and pure-function boundaries; concurrency and failure interaction in invariants.
- Traceability from requirements to acceptance tests and operational signals; distinguish proof, evidence and assumptions.

**Practical evidence:** Specify payment lifecycle states and monetary invariants; generate valid/invalid transition tests and prove duplicate payment prevention under retries.

### Module 6.02 — Test strategy and maintainable automation

**Outcome:** Select the right test boundary and design reliable, interpretable tests.

**Topics:**

- Unit, integration, component, architecture, contract, E2E and smoke tests; test pyramid/trade-offs and risk-based selection.
- JUnit 5, Kotlin test tools, assertions, fixtures, test doubles/mocks/fakes/stubs, dependency injection; avoid over-mocking implementation details.
- Testcontainers, isolated test data, database migrations, real broker integration and deterministic cleanup.
- Consumer-driven contracts and API/schema compatibility; CI execution, flaky tests, parallelism, test ownership and coverage limitations.

**Practical evidence:** Build a layered test strategy for a service; demonstrate that a missing invariant fails at the appropriate boundary and no external dependencies are assumed.

### Module 6.03 — Property-based, mutation and model-based testing

**Outcome:** Discover unanticipated counterexamples and quantify weaknesses in tests.

**Topics:**

- Property specifications, generators, seed/reproducibility, shrinking, edge cases; jqwik/Kotest property testing.
- Metamorphic relations, round-trip and state-transition properties; model-based test generation and simplified reference models.
- Mutation testing (PIT or equivalent), surviving mutants, meaningful assertions and coverage vs confidence.
- Golden/approval tests where appropriate, independent oracles and test data that do not merely replicate implementation assumptions.

**Practical evidence:** Create property tests for idempotency, ordering or money math; repair a discovered counterexample and use mutation testing to strengthen assertions.

### Module 6.04 — Concurrency and distributed failure testing

**Outcome:** Reproduce rare timing/failure interactions using controlled mechanisms.

**Topics:**

- Deterministic barriers/latches, virtual time, coroutine runTest/TestDispatcher, scheduling limitations and repeatable race reproduction.
- JCStress/Lincheck, stress tests and linearizability histories; visibility and interruption/cancellation scenarios.
- Testcontainers and controlled network/proxy faults, timeouts before/after effect, duplicates, reordering, delayed messages and partitions.
- Crash/restart, concurrent duplicates, stale state and recovery; assert business effects, liveness and bounded retries, not merely happy-path return codes.

**Practical evidence:** Create a race and timeout-before/after-effect test harness; preserve a failing seed/timeline, verify fix under restart and concurrent runs.

### Module 6.05 — Fault injection and chaos engineering

**Outcome:** Conduct safe resilience experiments with clear hypotheses and recovery criteria.

**Topics:**

- Steady-state hypothesis, blast radius, safety guardrails, scope, abort conditions and observability.
- Inject latency, errors, network disruption, resource exhaustion, pod failure and dependency outages in controlled environments.
- Recovery validation, failure detection, retry/circuit policies and degradation; distinguish resilience experiments from destructive testing.
- Game days, disaster exercises, chaos in staging first, findings/remediation and repeatable experiments; ethical/safety limits.

**Practical evidence:** Plan and run a bounded failure exercise; compare observed steady state/recovery against SLO and document blast radius and remediation.

### Module 6.06 — Performance and reliability verification

**Outcome:** Prove a performance or reliability claim with controlled data and realistic tests.

**Topics:**

- Performance acceptance criteria, workload shape, data volume, concurrency and traffic mix; load, stress, spike, soak and capacity tests.
- Service-level metrics, latency distributions, error and saturation thresholds; resource and cost constraints.
- Test environments, reproducibility, warm-up, coordinated omission, variance and regression gates; avoid comparing incomparable runs.
- Resilience/correctness under load, overload admission, queue drain, graceful shutdown and leak tests.

**Practical evidence:** Define a performance budget, run a test suite and demonstrate throughput/latency and correctness under saturation, with honest limitations.

### Module 6.07 — Formal reasoning and architecture verification

**Outcome:** Use models and automated rules to establish confidence in critical system properties.

**Topics:**

- Finite-state models, state exploration, temporal properties, safety/liveness, counterexamples and abstraction boundaries.
- Introductory TLA+/TLC or equivalent model checking for a distributed workflow; assumptions, fairness and state-space limits.
- Executable invariants, architecture fitness functions, dependency rules (ArchUnit), API and schema compatibility checks.
- Trace from model to implementation, refinement limitations, proof vs testing vs monitoring; decide when formal methods justify cost.

**Practical evidence:** Model a saga or idempotent worker, find a counterexample, adjust the model and add a corresponding implementation regression test.

### Module 6.08 — AI-assisted engineering, review and evidence

**Outcome:** Use AI as a tool while remaining independently accountable for design, code and production claims.

**Topics:**

- AI-assisted generation/review, prompt/context hygiene, privacy/IP and secrets; verify model outputs and version-sensitive API claims.
- Read diffs, trace data/control flow, check concurrency/security/transactions, challenge hallucinated assumptions and propose alternatives.
- Independent evidence: reproduction, source inspection, tests, profiles, logs and documentation; distinguish AI suggestion from verified fact.
- Engineering judgment, risk, limitations, change impact and communication; maintain provenance and disclose AI use as policy requires.

**Practical evidence:** Review an AI-generated PR with a subtle race or cross-tenant flaw; show independent reproduction, minimal fix, regression tests and evidence-based approval/rejection.

## Pillar 7: Software Architecture, System Design & Evolution

Make defensible architectural decisions that reflect domain needs, trade-offs, organization and long-term change.

### Module 7.01 — Domain-driven design and business modelling

**Outcome:** Identify domain boundaries and represent behavior in models that preserve business rules.

**Topics:**

- Strategic DDD, subdomains, core/supporting/generic domains, bounded contexts, ubiquitous language and context maps.
- Tactical DDD: entities, value objects, aggregates, aggregate boundaries, repositories, domain services and domain events.
- Invariants across aggregates, eventual consistency and workflows; anti-corruption layer, translation and integration boundaries.
- Event storming/use-case modelling, shared language, modelling alternatives and avoiding unnecessary complexity.

**Practical evidence:** Model a subscription or loan domain, justify aggregate and transaction boundaries and illustrate context interactions.

### Module 7.02 — Architectural styles, patterns and modularity

**Outcome:** Choose structural patterns based on coupling and operational needs, not fashion.

**Topics:**

- Layered, hexagonal/ports-and-adapters, clean architecture, modular monoliths, microservices and event-driven systems.
- Service boundaries, cohesion, dependency direction, information hiding, package/module structure and enforceable APIs.
- Data ownership, synchronous vs async integration, temporal/runtime coupling, contracts, shared libraries and distributed monolith risks.
- Design patterns at architectural boundaries; dependency inversion, composition, separation of concerns and pragmatic trade-offs.

**Practical evidence:** Refactor a tightly coupled service into enforceable modules; assess when microservice extraction is justified using concrete quality attributes.

### Module 7.03 — Architectural requirements and decision-making

**Outcome:** Connect architecture decisions to measurable requirements and communicate trade-offs.

**Topics:**

- Functional/non-functional requirements, quality attribute scenarios (latency, security, availability, modifiability, cost), constraints and assumptions.
- ADRs, decision records, alternatives, evidence, risks and reversibility; architecture evaluation and trade-off analysis.
- C4 context/container/component and sequence/deployment diagrams; communicate interfaces, flows, trust/failure boundaries.
- Stakeholder alignment, prioritization, technical debt, governance and architectural exceptions; review and revisit decisions.

**Practical evidence:** Produce a focused architecture review with quality-attribute scenarios, two viable alternatives, ADR, risk register and measurable acceptance criteria.

### Module 7.04 — End-to-end system design and capacity

**Outcome:** Translate workload and business requirements into a deployable, measurable design.

**Topics:**

- Requirements clarification, constraints, scale estimates, data growth, throughput/concurrency, latency budgets and capacity planning.
- API design, service decomposition, data models, indexes, caching, partitions, queues and background work; consistency and fault model.
- Failure handling, cross-region/tenant isolation, security, observability and operability; critical path and bottleneck identification.
- Evaluate alternatives, quantify assumptions and uncertainty; design for evolution, cost and testability; validate with prototypes.

**Practical evidence:** Design a tender-alert or payment platform including APIs, data model, capacity math, failure modes, security and operability; defend alternative choices.

### Module 7.05 — Evolutionary architecture and modernization

**Outcome:** Plan changes that preserve behavior and reduce migration risk.

**Topics:**

- Architectural fitness functions, dependency governance, contract testing, observability and detecting architectural drift.
- Incremental migration, Strangler Fig, branch by abstraction, parallel run, shadow reads, event/schema compatibility and data reconciliation.
- Modular monolith to services and consolidation alternatives; sequencing, reversible decisions, migration states and decommissioning.
- Legacy integration, anti-corruption layer, technical debt prioritization and rollout/rollback or roll-forward strategies.

**Practical evidence:** Create a multi-stage migration plan with compatibility and reconciliation tests, explicit exit criteria and decommissioning plan.

### Module 7.06 — Platform engineering, organizational design and ownership

**Outcome:** Balance common capabilities with team autonomy and operational responsibility.

**Topics:**

- Team boundaries and Conway's law, service ownership, on-call readiness, architecture governance and cross-team interfaces.
- Internal developer platforms, paved roads, service templates, self-service pipelines, observability, IAM and developer experience.
- Build vs buy vs reuse, vendor lock-in, integration contracts, operating model, data/service ownership and dependency lifecycle.
- Golden paths, platform product thinking, feedback/metrics, documentation, onboarding, reliability and cost allocation.

**Practical evidence:** Design shared platform capabilities for three teams; define ownership, interfaces, adoption measures, exceptions and build-versus-buy reasoning.

### Module 7.07 — Cost-aware, sustainable and risk-aware architecture

**Outcome:** Compare architecture using total cost, complexity, resilience and performance.

**Topics:**

- Capacity versus elasticity, compute/storage/network costs, cloud pricing model concepts, cost of replicas/retention, egress and overprovisioning.
- Unit economics, cost per request/tenant, utilization and performance efficiency; FinOps budgets, tagging and cost visibility.
- Operational complexity, reliability investments, RTO/RPO, risk likelihood/impact and cost of downtime; avoid unnecessary distribution.
- Baseline/forecast, trade-off table, sensitivity analysis, uncertainty, portability and lifecycle costs; sustainability through resource efficiency.

**Practical evidence:** Compare two deployment/data architectures using assumptions, cost model, reliability/security trade-offs and sensitivity to growth.

### Module 7.08 — Staff-level technical leadership and architectural assurance

**Outcome:** Guide technical decisions across teams and turn findings into standards and measurable improvements.

**Topics:**

- Technical strategy, roadmap, standards and guardrails; prioritize systemic risk, architecture debt and migration sequencing.
- Design review facilitation, clear written decision records, stakeholder communication, mentorship and challenging assumptions constructively.
- Evidence-based governance, exception handling, architecture reviews, operational readiness and security/privacy sign-off.
- Postmortem-driven investment, ownership and accountability; measure adoption/outcomes and revisit outdated decisions.

**Practical evidence:** Lead a mock architecture review; deliver decision summary, trade-off analysis, action owners, rollout/validation plan and unresolved risks.

## Pillar 8: Production Engineering, Cloud-Native Reliability & Operations

Operate systems responsibly through reliable deployment, observability, incident response and recovery.

### Module 8.01 — Observability and distributed telemetry

**Outcome:** Instrument services to diagnose behavior across process and network boundaries.

**Topics:**

- Logs (structured, correlated), metrics (counters/gauges/histograms) and traces; OpenTelemetry spans, baggage and context propagation.
- RED/USE methods, cardinality, sampling, exemplars, trace propagation with async/coroutines/messaging; privacy-safe telemetry.
- Dashboard design, useful signals, profiling linkage, dependency/service maps and business outcome metrics.
- Instrumentation SDK/agent/collector, export failure/overhead, retention and costs; alert-relevant telemetry and debugging blind spots.

**Practical evidence:** Instrument an API and asynchronous consumer end-to-end; use traces, metrics and logs together to find an injected bottleneck.

### Module 8.02 — SRE, SLIs, SLOs and actionable alerting

**Outcome:** Define reliability targets and operational response based on user impact.

**Topics:**

- SLIs, SLOs, SLAs, error budgets and measurement windows; availability, latency, correctness and freshness targets.
- Burn-rate alerts, multi-window/multi-burn-rate principles, symptom vs cause alerts, alert noise and threshold rationale.
- Service dashboards, dependency SLOs, operational priorities, error budget policy and release decisions.
- Toil, automation, runbooks, reliability review, capacity and alert ownership; avoid vanity metrics and unlimited alerting.

**Practical evidence:** Define meaningful SLOs and evaluate simulated error-budget consumption; configure alerts that separate transient spikes from sustained user impact.

### Module 8.03 — Cloud, containers and Kubernetes execution

**Outcome:** Explain workload scheduling and resource management under orchestrated infrastructure.

**Topics:**

- Container images, registries, networking, storage, CPU/memory requests/limits, cgroups, JVM ergonomics and security boundaries.
- Kubernetes pods, deployments/statefulsets, services, ingress/gateway, scheduling, affinity/anti-affinity and topology spread.
- Startup/readiness/liveness probes, HPA/VPA concepts, PDBs, node drain, rolling updates and failure recovery.
- ConfigMaps/secrets, persistent volumes, RBAC/network policy, troubleshooting events/logs; cloud IAM/network/storage fundamentals.

**Practical evidence:** Deploy a JVM service with appropriate limits and probes, induce a pod failure/throttling condition and diagnose behavior using platform evidence.

### Module 8.04 — Delivery, configuration and infrastructure engineering

**Outcome:** Make build and infrastructure changes reproducible, reviewable and safely promotable.

**Topics:**

- CI/CD stages, automated tests/artifacts, versioned dependency builds, immutable infrastructure and environment parity.
- Infrastructure as Code (Terraform or equivalent), plans/reviews, state handling, drift detection, immutable deployment and secrets management.
- GitOps/config-as-code, feature flags, progressive rollout, canaries/blue-green/rolling releases and automated rollback/roll-forward.
- Change approvals, provenance, configuration validation, environment isolation, migration sequencing and reproducible deployments.

**Practical evidence:** Build a pipeline with IaC and staged deployment; demonstrate that failed acceptance checks block rollout and verify safe recovery.

### Module 8.05 — Graceful shutdown and production change safety

**Outcome:** Preserve requests, messages and invariants through deployment, termination and incompatible versions.

**Topics:**

- Signal handling (SIGTERM/SIGKILL), readiness removal and endpoint propagation; connection draining, timeouts, termination grace periods.
- In-flight requests, worker queues, Kafka acknowledgements/rebalance, cancellation and idempotent recovery; shutdown ordering of resources.
- Mixed-version deployment, backwards compatibility, expand-and-contract schema changes, configuration evolution and flag cleanup.
- Preflight checks, smoke tests, migration rollback/roll-forward, rollback limits and data integrity checks; change/incident documentation.

**Practical evidence:** Exercise a rolling release during active requests and messages; demonstrate bounded drain, no lost business effects and mixed-version compatibility.

### Module 8.06 — Incident management and production diagnostics

**Outcome:** Mitigate incidents based on evidence, restore service and communicate responsibly.

**Topics:**

- Incident classification/severity, roles and command, triage, escalation, on-call handoff, timelines and stakeholder updates.
- Mitigation vs root cause, hypothesis-driven diagnosis, metrics/log/trace/profile correlation, rollback and safe experiments.
- Blameless postmortem, contributing factors, action items, owners and verification; avoid single-cause oversimplification.
- Runbooks/playbooks, incident tooling, evidence privacy, monitoring follow-up, operational learning and toil reduction.

**Practical evidence:** Run an incident simulation with incomplete/misleading signals; produce a timeline, mitigation, evidence-backed diagnosis and postmortem actions.

### Module 8.07 — Operational readiness, recovery and continuity

**Outcome:** Demonstrate that a service is supportable before release and recoverable after loss.

**Topics:**

- Operational readiness checklist: ownership, dependencies, SLOs, dashboards, alerts, runbooks, security, escalation and capacity.
- Backup and restore, point-in-time recovery, RPO/RTO, failover/failback, data reconciliation and recovery dependencies.
- Game days, dependency failure scenarios, recovery rehearsal, availability architecture, regional/zone failure and degraded operations.
- Release readiness, audit/retention, operational access controls, continuity communication and verification of corrective actions.

**Practical evidence:** Create a readiness review and run a database restore/failover rehearsal; record measured RTO/RPO, integrity checks and residual risks.

### Module 8.08 — Capstone: accountable production engineering

**Outcome:** Integrate architecture, implementation, diagnosis, security and verification into a defended production-readiness decision.

**Topics:**

- End-to-end design constraints, invariants, multi-tenant/security boundaries, data flows, resource budgets and deployment topology.
- Implement critical path with safe concurrency, database transactions, outbox/consumer idempotency and resilience; document trade-offs.
- Instrument, test, inject controlled failure, profile, tune and operate; verify performance, security and recovery independently.
- Defend architecture and evidence; document AI/tool use, unresolved risks, decisions, rollout and rollback; communicate to technical and business stakeholders.

**Practical evidence:** Deliver an integrated service, ADRs, source/test evidence, fault-injection and performance reports, threat model, SLO/runbook, deployment plan and oral defence.

