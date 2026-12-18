# Module 1.01 — Interviewer and self-review guide

**Status:** Draft, M01-D03 editorial calibration proposal with D05 preparation corrections. Uses approved COMPETENCY-001 v1.0 and FLASHCARD-SPEC-001 v1.0. Does not record actual learner performance, a timed trial or independent approval.

## 1. How to run an assessment

1. Candidate sees the prompt only. Record the stable card ID and revision. Ask for a spoken explanation, diagram, pseudocode or practical artifact as the prompt requires; do not expose the answer, indicators or reference implementation before the initial attempt.
2. Ask the relevant non-leading follow-ups below. Reveal the technical answer and rubric for learning only after the attempt. A candidate who takes a valid alternate approach should be asked to establish the same observable contract, not forced to recite the reference wording.
3. Record which core indicators were actually observed and the evidence mode. A criterion not elicited is **Not observed**, not a failed response. Prompt for an omitted condition neutrally before judging it; distinguish a correct answer given independently from one supplied only after substantial coaching.
4. Record a rating **per applicable dimension** under COMPETENCY-001, not a total score. Use Not applicable for dimensions the prompt cannot assess. Separate a candidate's statement about a test from a test actually run. A credible STAR self-report is not independently corroborated production evidence.
5. Escalate scope only where a card has explicit Staff/Principal criteria. If the baseline correctness gap is material, identify it; stronger strategy or delivery fluency cannot compensate. Review gaps and suggest the next learning action. Keep all personal answers, scoring, practice progress and employer details outside this public Git repository.

## 2. Card-level interview sequence

Identifiers below share prefix P01-M01-. Core indicators are the initial answer criteria for the relevant objective(s). The follow-up column lists additional probes; an interviewer may ask a neutral clarifier to elicit a core criterion. "Core" does not mean every ancillary illustration is mandatory if an equivalent concrete explanation demonstrates the objective.

| Card (current draft rev) | Evidence mode and core criteria | Follow-up / discrimination |
|---|---|---|
| CONCEPT-001 r4 | Recall, understand: I01–I03; both Java and Kotlin/JVM cases. | I04: sleep workaround; do not credit atomicity merely because volatile is present. |
| CONCEPT-002 r5 | Recall, understand: I01, I02, I03, I05; show SC contradiction and read-from ordering, both compiler and hardware mechanisms independently. | I04: volatile variant; a particular machine instruction or CPU trace is neither required nor proven. |
| CONCEPT-003 r3 | Recall/diagram, understand: I01–I02; same vs unrelated monitor and Kotlin/JVM. | I03: join/start alternative; accept sound transitive proof. |
| CONCEPT-004 r3 | Recall, understand: I01–I02; coherence vs ordering and architecture-dependent barriers. | I03: portability; distinguish language guarantees from implementation choices. |
| COMPARE-001 r3 | Hypothetical, design I01 / understand I02; compare all modes, justify one-shot protocol and fence constraints. | I03: reset/reuse; accept volatile or matching release/acquire, not opaque alone under stated protocol. |
| IMPLEMENT-001 r3 | Hypothetical repair, understand I01 / implement I02; sequence construction, registration and documented publication, Java/Kotlin. | I03: concurrent registry; sketch rather than requiring one factory syntax. |
| IMPLEMENT-002 r3 | Hypothetical repair, implement I01; show interleaving, corrected invariant and race oracle. | I02: fairness/contention; either correct CAS retry/recheck or shared-lock protocol. |
| IMPLEMENT-003 r3 | Hypothetical repair, implement I01; volatile DCL or class initialization. | I02: second check; hypothetical proof is not an executed implementation. |
| DESIGN-001 r3 | Hypothetical, design I01, I02, I05; one-version-per-request/immutable snapshot with oracle. | I03 Staff / I04 Principal; permit lock or reference-based handoff where assumptions hold. Class initialization alone applies only to fixed initialization, not refreshes. |
| DIAGNOSE-001 r4 | Hypothetical, diagnose I01, I02, I05; interpret supplied hypothetical A/B observations, independent evidence, matched control, alternative causes and a falsification check. | I03 Staff / I04 Principal; supplied evidence is explicitly illustrative; measurement proposal is not observed profile evidence. |
| VERIFY-001 r2 | Hypothetical, verify I01, I03; independent reasoning, oracle, targeted tests and limits. | I02 Staff / I04 Principal; a plausible verification plan does not prove deployment correctness. |
| VERIFY-002 r4 | Practical, diagnose I01 / implement I02 / verify I03–I05; runnable candidate artifact and actual before/after and stress results. | I06 lost-update or I09 unsafe-publication alternative (choose one); I07 Staff / I08 Principal. Policy follow-ups are hypothetical; practical criteria require actual execution. |

For the two alternatives in VERIFY-002, use the candidate's selected invariant; do not demand a lost-update-specific explanation of a valid unsafe-publication example. If an interviewer's available runtime or evidence is limited, mark the affected observation as such rather than inferring a pass. See [reference lab](../../../scenarios/practical/1.01/README.md) for reproducible example after the initial attempt.

## 3. Illustrative assessment anchors, not candidate responses

These examples illustrate the distinction between different strengths of evidence. They are not official hiring criteria or a scored trial.

| Dimension | Gap / Developing example | Advanced evidence (if Senior scope not yet observed) | Senior-scope evidence |
|---|---|---|---|
| Understand | Claims volatile makes ++ indivisible. | Correctly explains the two-worker Java lost update and volatile ordering; scope beyond the defined Java example not yet demonstrated. | Explains the interleaving, conflict, volatile ordering and Kotlin/JVM scope independently. |
| Design | Reuses mutable configuration or publishes it before construction completes. | Designs a safe immutable snapshot in a simple case, with basic checks; service-level ownership, refresh lifecycle and trade-offs not yet observed. | Establishes snapshot contract, safe publication, ownership, consistent read and a relevant invariant check. |
| Implement | Checks and updates balance separately despite using atomic methods. | Writes a valid CAS retry/recheck for the specified isolated counter; service integration and competing writer contracts remain unobserved. | Produces a correct retry/recheck or shared lock, states numeric/writer preconditions and explains the racing-debit oracle. |
| Diagnose | Declares false sharing from a throughput graph alone. | Proposes a matched separation experiment and layout evidence in a simple case; evidence-led service diagnosis under other plausible causes not yet observed. | Proposes matching controls, independent layout/traffic evidence, alternate causes and falsification criteria. |
| Verify | Claims repeated passing runs prove correctness. | Designs a bounded stress test with explicit oracle for a defined example; independent service-level assurance, platform limits and adverse-case evidence remain unobserved. | Explains a correctness argument and provides an oracle and meaningful adverse checks; for practical prompts, shows actual bounded executions and limits. |

Missing mandatory correctness criteria (for example a CAS loop without a fresh recheck, a test without an oracle, or mutable nested snapshot data) are gaps, not sufficient Advanced evidence. A spoken hypothetical response can establish reasoning at a relevant scope but not a completed real-world implementation or deployment. If the prompt assesses recall only, record understand evidence; do not infer service delivery, implementation or organization leadership. If evidence is insufficient to distinguish Developing from Not observed, document the uncertainty instead of manufacturing precision.

## 4. Same scenario, different scope

Use this as a rehearsal guide for DESIGN-001 (immutable routing snapshot), with the same technical baseline at every role:

| Level | Observable hypothetical response | Insufficient on its own |
|---|---|---|
| Senior | Designs one service's snapshot invariant, publication mechanism, mutation boundary, tests and rollback implications. | Reciting “use volatile” without a contract. |
| Staff | Handles multiple incompatible consumers/owners; weighs contract vs shared library, negotiates migration, compatibility, rollback and outcome evidence. | Naming a pattern or saying all teams should follow it. |
| Principal | Prioritizes different portfolio risks and investments, sets proportionate standards, exception ownership and review triggers, proposes meaningful outcome measures and future adjustments. | Saying “make it company policy” or claiming unsupported savings. |

The same escalation applies to DIAGNOSE-001 (matched investigation → cross-library methodology → portfolio performance policy) and VERIFY-001/002 (service oracle and verification → shared regression/adoption → risk-tiered assurance, resource allocation and governance). Staff or Principal observations require the explicit scope-specific probes, not just the mapped technical indicator. Foundation indicators tagged for multiple target roles remain the same technical baseline; role tags are not a separate coverage proof.

## 5. Authentic STAR companion

Use [STAR-practice.md](STAR-practice.md) for actual past experience only. Ask for personal contribution, action and result, technical evidence and reflection. The companion is non-counting for technical coverage. Hypothetical role scenarios can be used if no actual story exists; record them as hypothetical, not invented experience. Treat absent measurement as uncertainty, and never require private employer records.

## 6. Draft session pacing (to test in M01-D04)

These are initial planning hypotheses, not validated time limits or pass/fail criteria. Use 2–4 minutes for a concept explanation, 5–8 for an implementation/compare sketch, 10–15 for a role scenario including probes, and 5–8 for one STAR story. The integrated practical is a separate candidate-led session; propose 45–60 minutes plus review/debrief, with flexibility for setup/accessibility. Retest pacing, missing cues and evidence evaluation with a real consenting learner or independent reviewer at D04; no trial has yet been performed. Do not simulate learner feedback and report it as observed.

A representative short rehearsal may sample one concept, one repair, one role scenario and one STAR story; this is not a complete technical interview loop or coverage test. Full module study requires all 12 assessments and the practical evidence. The separate full mock interview programme is M04.
