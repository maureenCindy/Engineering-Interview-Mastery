# M01-D05 — Current-revision technical and mapping pre-review

| Field | Value |
|---|---|
| Date | 2026-12-18 |
| Module | 1.01 — Java Memory Model and Safe Publication |
| Status | AI-assisted review preparation complete; human technical/editorial and mapping decisions blocked by open D04 |
| Historical decisions | D01 approved inventory r2; D02 snapshot 3e195ad; D03 snapshot f6fd703; D04 author evidence only |
| Starting remote snapshot | 3b848dd3da33f52b131eccacc0c0ac452bb28da1 |
| Decision | Draft corrections and review packet only; no canonical approval or pilot acceptance |

## 1. Delta review and exact review snapshot

Compare the accepted D02/D03 evidence with the current prompts, recall answers, mapped and nonmapped criteria, role probes, source scope and evidence mode. Revisions below are the review targets, not an approval record. Human reviewer must inspect the changes and record actual decisions; earlier acceptance cannot be inherited by new revisions.

| Card (P01-M01-) | Revision | SHA-256 of current JSON | Technical/editorial delta to inspect |
|---|---:|---|---|
| COMPARE-001 | 3 | `b4a3b83cacaff04bfdabeb427360746e4770706c4aa3e68490b4d074bf27fd1d` | One-shot flag and immutable payload constraints; core modes and fences preserved. Confirm the chosen matching release/acquire or volatile protocol; reset probe is a different problem. |
| CONCEPT-001 | 4 | `b5e4e65458ebc63400767868f6c8188259da36a6f6790c32502b00e706be6284` | Concrete initial count and language cases; lost update remains distinct from a plain-field data race. Sleep probe checks no new synchronization. |
| CONCEPT-002 | 5 | `73023135a83e203f96608e83df67de511a6aa0f01f38b2a39a40a39de80ba275` | D03 clarified initialization and JIT/CPU separation. D05 adds complete SC definition and explicit cycle argument; volatile variant and qualified CPU example retained. |
| CONCEPT-003 | 3 | `9cc98dac1c0ed782462f5de2848f0239d6a5f6fd22fbd2dd0e958c876f8351e5` | Explicit subsequent same-monitor acquisition and no intervening write; join/start chain and unrelated-monitor distinction remain valid under given assumptions. |
| CONCEPT-004 | 3 | `c62d86e70903201a23bf469a9fb4fb3476680154e324576ff02c11f02b0c1f03` | Cross-location ordering and CPU/JVM qualification made explicit; no promise of specific generated instruction or cross-architecture run. |
| DESIGN-001 | 3 | `46b0cbb16e8545ed55cdf139b1e59f54b54002c008624baaca946321c1ec3448` | New probe for one snapshot per request, hypothetical tests and cross-team/portfolio scope. Preserve publication, defensive copying and writer assumptions. |
| DIAGNOSE-001 | 4 | `cb62c13867b3f1943a241077f5185aeb9d117ee19829a65d156e8b2d66220913` | D03 added falsification and ownership/cost probes. D05 adds contrasting illustrative workload observations; no benchmark measured. Compare mitigations only under compatible semantics. |
| IMPLEMENT-001 | 3 | `9b67e4b3b308612e178b3ae6ce99b6f276f18113a7f69c559f09750b76b657a6` | Registration/callback boundary and Kotlin init made explicit. Post-construction safe handoff, not final fields alone, protects full initialized state. |
| IMPLEMENT-002 | 3 | `eabd1d24cd9dbc3160e20e8d0488e558822f90ea54eec9369c1a47679a72bbc4` | Positive debit and two-request workload; check numeric range, CAS retry and one invariant protocol. Fairness probe distinguishes starvation from correctness. |
| IMPLEMENT-003 | 3 | `c98b5cc35694e576eaffae71b42bc26518c23744a579e4f7f2aaffcc501705a0` | No-reset assumption and faulty snippet explicit; same-monitor inner check or class-loader-local holder; no claim of execution. |
| VERIFY-001 | 2 | `4ec05ce4c5163579d58bdf07950b735bb0712e28969cf86d4146651e555a6932` | Added concrete oracle, runtime gaps and risk-tiered assurance; hypothetical test plan does not demonstrate executed verification. Candidate must identify missing synchronization/assumptions. |
| VERIFY-002 | 4 | `c559674ecc7ff615b62cea630d81fe0f5cd3f010843ae3291d160a01c8e41912` | Explicit required practical artifacts and separate role probes. I06 or I09 according to chosen defect, not both; reference unchanged and no candidate execution claimed. |

Approved inventory r2 SHA-256: `cc6188fb72ffa7c5608531f9c7407b1dbd8918ffa3ad4aef57643eaecef89b5d`. Source clauses, objective IDs/revisions and mapping records unchanged. The frozen PDF, reference Java source and STAR guide are unchanged.

### Two draft corrections before calibration

- CONCEPT-002 r4 → r5: complete sequential-consistency definition and require the explicit cyclic-order contradiction. Source: [JLS 21 §17.4.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.3) and [JLS 25 §17.4.3](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.4.3).
- DIAGNOSE-001 r3 → r4: supply contrasting hypothetical observations rather than asking for diagnosis without evidence; require competing explanations, controls and falsifiable mitigation. Source: [Linux kernel false-sharing guidance](https://docs.kernel.org/kernel-hacking/false-sharing.html). Illustrative observations are not an actual JVM benchmark.
- Align the interviewer guide with both edits. All 12 targets require actual current-revision decisions; in particular the two new revisions require technical **and editorial** review. No changes to inventory, mapping IDs, scope, role labels or practical source.

## 2. Objective-to-indicator semantic pre-review

All rows are proposed matches, not human-approved mappings. The table is a review snapshot of canonical JSON, not an additional coverage ledger. J = Java 21 and 25; K = Kotlin/JVM; CPU = CPU-model-dependent; scope describes the assessment, not observed executions. All rows include Senior; rows on DESIGN-001, DIAGNOSE-001, VERIFY-001 and VERIFY-002 also map Staff/Principal as specified, with additional separate scope probes in the cards. The five practical objectives (005, 023–026) require candidate-produced evidence, not recital of the reference solution.

| Objective (LO-1.01-) / rev | Card (P01-M01-) / rev / indicator | Dimension | Scope | Proposed semantic fit / reviewer check |
|---|---|---|---|---|
| 001 r2 | CONCEPT-001 r4 / I01 | understand | J, K | Both language cases distinguish indivisible accesses from the interleaved read/add/write operation. |
| 002 r1 | DESIGN-001 r3 / I01 | design | J, K | Select a safe handoff for the refreshed snapshot, justify ordering and apply the JVM contract in both languages. |
| 003 r1 | CONCEPT-002 r5 / I01 | understand | J | Derive the cyclic SC impossibility and contrast the model-permitted racy outcome. |
| 004 r1 | DIAGNOSE-001 r4 / I01 | diagnose | J, CPU | Interpret independent locations and paired traffic/throughput changes, then propose controlled layout checks. |
| 005 r1 | VERIFY-002 r4 / I01 | diagnose | J | Require actual runnable controlled reproduction and an observed invariant failure, not a hypothesis. |
| 006 r1 | CONCEPT-001 r4 / I02 | understand | J, K | Identify conflicting unordered accesses to the same field in both plain-field cases. |
| 007 r2 | CONCEPT-002 r5 / I02 | understand | J | Require a permitted compiler/JIT transformation, qualified by the model rather than inferred machine instructions. |
| 008 r1 | CONCEPT-002 r5 / I03 | understand | J | Define total order, program order and read-from-latest-write; contrast correctly synchronized and racy programs. |
| 009 r1 | CONCEPT-003 r3 / I01 | understand | J, K | Draw the explicit write/unlock/lock/read chain and its visibility implication. |
| 010 r1 | CONCEPT-003 r3 / I02 | understand | J, K | Identify same-monitor exclusion and ordering, contrasting an unrelated monitor. |
| 011 r1 | CONCEPT-001 r4 / I03 | understand | J, K | State volatile synchronization semantics and distinguish a backing field from the compound update in both languages. |
| 012 r1 | IMPLEMENT-001 r3 / I01 | understand | J, K | Explain correct construction, final-field initialization and limits, including Kotlin val/backing-field distinctions. |
| 013 r1 | DESIGN-001 r3 / I02 | design | J, K | Design immutable reachable data or defensive copies in Java and Kotlin; distinguish read-only interfaces. |
| 014 r1 | IMPLEMENT-001 r3 / I02 | implement | J, K | Repair premature registration by placing safe handoff after full construction, including Kotlin init. |
| 015 r1 | IMPLEMENT-002 r3 / I01 | implement | J, K | Sketch invariant-preserving CAS retry/recheck or shared critical section and explain JVM applicability. |
| 016 r1 | IMPLEMENT-003 r3 / I01 | implement | J | Sketch corrected volatile DCL or holder, with publication and initialization constraints. |
| 017 r1 | COMPARE-001 r3 / I01 | design | J | Compare four access modes on the same one-shot flag and justify a valid handoff under stated constraints. |
| 018 r1 | COMPARE-001 r3 / I02 | understand | J | Explain full/acquire/release fence ordering separately from communication and observation. |
| 019 r1 | CONCEPT-004 r3 / I01 | understand | J, CPU | Describe per-location coherence and why it does not imply cross-location ordering. |
| 020 r1 | DIAGNOSE-001 r4 / I02 | diagnose | J, CPU | Contrast genuine hot-counter contention with adjacent independent fields; propose semantics-preserving mitigation and falsification. |
| 021 r1 | CONCEPT-004 r3 / I02 | understand | J, CPU | Distinguish CPU-specific ordering barriers from language-level happens-before. |
| 022 r1 | VERIFY-001 r2 / I01 | verify | J, CPU | Reject proof by one x86 run; establish a Java synchronization argument and separate empirical portability evidence. |
| 023 r1 | VERIFY-002 r4 / I02 | implement | J | Demonstrate correction preserving the selected invariant with matched before/after work. |
| 024 r1 | VERIFY-002 r4 / I03 | verify | J | Submit the selected synchronization diagram with start/join and relevant fix-specific edges. |
| 025 r2 | VERIFY-002 r4 / I04 | verify | J | Require actual unforced concurrent stress, variation, repetitions, controls, oracle, runtime and observed limits. |
| 026 r1 | VERIFY-002 r4 / I05 | verify | J | Explain why one passing schedule is not exhaustive proof and combine tests with model/invariant reasoning. |
| 027 r1 | CONCEPT-002 r5 / I05 | understand | J, CPU | Distinguish qualified store-buffer mechanism from model-permitted outcome and an actual hardware trace. |

## 3. Reproducible QA — 2026-12-18

- Bootstrap passed: frozen syllabus digest, 68 modules and 20 preserved prototype cards.
- Coverage validator passed structural checks: 27/27 provisionally mapped; 0/27 approved covered; 0/68 complete modules; full syllabus denominator not yet computable. All five dimensions represented: understand 13, design 3, implement 4, diagnose 3, verify 4. Four recall, seven hypothetical and one practical assessment. STAR companion non-counting.
- All 21 Python regression tests passed. Strict complete-baseline gate exits 1 as intended.
- Fresh candidate ZIP generated from the current 12 prompts; checked all manifest revisions/source hashes against JSON, extracted and ran starter: expected=1 observed=1. SHA-256 of that generated archive: `fbc4ec28f4562fa97a3be20c2ac49889fd56b5c12740b04749d4350cd4c5ee38`. Archive not committed; generate privately immediately before the trial and record exact digest. ZIP bytes may differ with compression version.
- D04 original author stress/negative-control data remain historical evidence for unchanged Java source, not learner data or a second run on the updated draft. JDK 25 and Kotlin runtime executions remain unverified; no actual architecture-comparison benchmark was performed.

## 4. Approval checklist and remaining dependencies

- [x] Prepare current technical/editorial delta and mapping review packet; address the two draft findings, preserve all draft statuses.
- [ ] D04: actual consenting representative learner or independent reviewer trial, anonymized observations including prior exposure, actual timing, scoring-anchor decisions, and limitations. No participant/date confirmed.
- [ ] Decide applicable JDK 25/Kotlin and alternative practical-path limitations explicitly; execute additional checks if required by reviewer.
- [ ] Human reviewer inspects all current card revisions and each semantic mapping, including source/technology scope, applicable dimensions, role probes and practical evidence. Record decisions for exact revisions, not just this report.
- [ ] Resolve any trial or review findings; if content changes, revise, regenerate and review affected items and recalibrate as needed.
- [ ] Record actual technical/editorial and mapping pass metadata only after gates are satisfied. Revalidate 27/27 approved coverage and module completeness; no overall 100% claim.
- [ ] M01-D06 acceptance report and reusable module template; explicit owner acceptance before M02.

**Next action:** product owner arranges D04 independent trial; the current packet is ready for human review in parallel. D05 approval remains blocked. No approval fields were promoted.

### Subsequent sequencing decision — 2026-12-19

The owner granted [conditional M01 development acceptance](../milestones/M01-validated-content-pilot.md#conditional-development-acceptance--2026-12-19). Earlier sequencing restrictions on starting M02 draft work are superseded by that decision; no D04 or D05 acceptance, runtime verification, or new coverage credit is implied. D04 actual evidence precedes D05 approval; full D04–D06 remains required before M02 acceptance/release and paid early access.
