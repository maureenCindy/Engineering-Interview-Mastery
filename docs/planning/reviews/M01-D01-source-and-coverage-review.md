# M01-D01 — Coverage rules and source denominator review

| Field | Value |
|---|---|
| Date | 2026-12-18 |
| Status | Complete — human technical/editorial approval and product-owner acceptance recorded |
| Technical/editorial decision date | 2026-12-18 |
| Reviewer (both roles) | Zaratech product owner (human reviewer) |
| Owner approval date | 2026-12-18 |
| Scope | Reviewed COVERAGE-001 v0.4 rules (promoted to approved v1.0 without substantive changes), Module 1.01 source ledger / canonical inventory revision 2 |
| Source | SYLLABUS-001 v1.0, PDF p. 4 |
| Source SHA-256 | `6256d98a78125064b939d3b6b8d9fb90c581da74d93b384c278eac74051c878b` |

## 1. Decision summary

The revised coverage rules and 27-objective denominator were recommended for human review by the AI-assisted pre-review and subsequently accepted by the product owner. The source inventory retains the entire 25-clause ledger, including the outcome and all five elements of the mandatory practical. Every clause is represented by an assessable objective; the change to 27 is **not a new syllabus topic**. One conjunctive clause was decomposed more precisely. All five dimensions are represented in the intended inventory. No assessed card, mapping, inventory or technical/editorial decision is approved by this pre-review.

The AI assistant participated in original authoring and performed this pre-review. This is not an independent human review or approval; the required reviewer(s) must inspect this report, source and current records and make their actual decisions. The product owner explicitly approved the documents and then confirmed both technical and editorial review and approval on 2026-12-18. That human confirmation, not the AI pre-review, authorizes the canonical review records and closes M01-D01. M01-D02–D06 and M02 are not accepted.

## 2. Source comparison

Bootstrap passed: frozen PDF digest, byte count, 68 module IDs and preserved 20-card prototype. Extracted actual PDF page 4 with Poppler and examined the distinct Module 1.01 text before Module 1.02. Compared the outcome, topic text and practical evidence against the canonical inventory in exact source order, normalizing whitespace, punctuation and case for the automated comparison; also checked the explicit meaning of the alternative and required parts. All three groups matched the catalogue and PDF (1 outcome + 19 topic clauses + 5 practical clauses = 25).

Reproduce from repository root with Python and optional local Poppler (`pdftotext`):

```sh
python3 tools/validate_bootstrap.py
pdftotext -f 4 -l 4 -layout curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf -
python3 - <<'PY'
import json, re, subprocess
from pathlib import Path
from tools.validate_coverage import normalized
i = json.loads(Path("coverage/inventories/1.01.json").read_text())
pdf = subprocess.check_output(
    ["pdftotext", "-f", "4", "-l", "4", "-layout",
     "curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf", "-"],
    text=True,
)
assert i["pdf_page"] == 4 and i["module_id"] == "1.01"
section = pdf.split("MODULE 1.01", 1)[1].split("MODULE 1.02", 1)[0]
m = re.search(r"Outcome:(.*?)\n\s{3}Visibility versus atomicity(.*?)Practical evidence:(.*)", section, re.S)
assert m
for kind, source in zip(("outcome", "topic", "practical"),
                        (m[1], "Visibility versus atomicity" + m[2], m[3])):
    ledger = [c["text"] for c in i["source_clauses"] if c["kind"] == kind]
    assert normalized(" ".join(ledger)) == normalized(source), kind
    print("MATCH", kind, len(ledger), "clauses")
PY
python3 tools/validate_coverage.py
```

Observed: MATCH outcome 1 clauses; MATCH topic 19 clauses; MATCH practical 5 clauses. This script is explicitly a pilot source cross-check, not a general PDF parser or replacement for human source review.

## 3. Per-clause decomposition check

All objective suffixes below refer to `LO-1.01-NNN`. See the [canonical inventory](../../../coverage/inventories/1.01.json) for full exact statements, dimensions, scope, revisions and source fragments. This table is pre-review reasoning, not the canonical mapping and not an approval.

| Clause | Objectives | Rationale / observable boundary |
|---|---|---|
| O1 | 001, 002, 009, 024 | Distinguish visibility from atomicity; justify safe publication; build cross-thread ordering; verify corrected practical using a diagram. |
| T1.1 | 001 rev 2 | Independently explain visibility versus indivisibility in Java and the relevant Kotlin/JVM shared-state example. |
| T1.2 | 006 | Identify conflicting accesses with missing happens-before; distinguish logical race in a compound operation. |
| T1.3 | 003 | Evaluate permitted observations in a given concurrent program, rather than speculate about execution trace. |
| T1.4 | 007 rev 2, 027 | Separate compiler/JIT transformations and CPU memory-system behavior; a candidate can understand one but not the other. Both required, not either/or. |
| T1.5 | 008, 009 | Sequential consistency/correct synchronization relationship versus construction of a particular happens-before proof. |
| T2.1 | 010, 011 | Monitor same-lock semantics distinct from volatile ordering and compound atomicity. |
| T2.2 | 012 | Final-field initialization and construction constraints, not deep immutability of arbitrary later state. |
| T2.3 | 002 | Select and justify a mechanism for publication under a stated invariant and writer/read constraints. |
| T2.4 | 013 | Design immutable shared state with ownership/copying boundaries, not merely a final or read-only reference. |
| T2.5 | 014 | Identify and repair the premature constructor/init escape; require a proper publication boundary. |
| T3.1 | 015 | Choose an atomic RMW or synchronization boundary for a compound invariant; separate atomic calls are insufficient. |
| T3.2 | 016 | Repair or inspect double-checked locking and justify visibility and uniqueness; scope to Java implementation. |
| T3.3 | 017 | Compare plain/opaque/acquire-release/volatile modes against explicit synchronization requirements. |
| T3.4 | 018 | Explain Java memory fence ordering limits; a fence is not by itself a correct communication protocol. |
| T4.1 | 019 | Explain coherence and limits for shared memory; avoid conflating it with global ordering or JMM. |
| T4.2 | 004 | Diagnose false sharing using layout, observation and controlled comparison; do not assume hardware details. |
| T4.3 | 020 | Distinguish genuine contention from false sharing; choose mitigation based on evidence for the workload. |
| T4.4 | 021 | Hardware barriers and architecture-qualified ordering; no universal instruction mapping. |
| T4.5 | 022 | Verify portability against language/API guarantees, not a test on one CPU. |
| P1 | 005 | Reproduce one chosen allowed defect; unsafe publication OR lost update. |
| P2 | 023 | Correct that same defect while preserving its stated invariant. |
| P3 | 024 | Submit and explain the corrected example's happens-before diagram. |
| P4 | 025 rev 2 | Execute reproducible concurrent stress beyond a single forced schedule; controls, runtime, work, repetitions, oracle, errors, observed outcomes and limits. Controlled reproduction complements stress instead of replacing it. |
| P5 | 026 | Explain why one passing run is insufficient; use independent correctness reasoning and adverse testing. |

## 4. Scope and dimension review

| Dimension | Draft objectives |
|---|---:|
| Understand | 13 |
| Design | 3 |
| Implement | 4 |
| Diagnose | 3 |
| Verify | 4 |
| **Total** | **27** |

Every objective has explicit Java-21 and Java-25 scope (27 each). Kotlin-JVM is explicit on 10 shared-mechanism objectives (001, 002, 006, 009, 010, 011, 012, 013, 014, 015); require relevant Kotlin/JVM examples and qualifiers when reviewing mappings. Other objectives focus on JLS/API/runtime/hardware analysis or the chosen Java practical; a separate Kotlin language example is not mandated for every Java-specific mechanism in this JMM module. Java interop and transferable concepts do not imply Kotlin runtime execution. CPU-model-dependent applies to six objectives (004, 019–022, 027) and means reason/measure with hardware-specific qualifications, not that all CPU models must be physically tested. The compiler objective 007 is Java-spec/implementation qualified but does not itself require hardware evidence. Objective 003 concerns observable outcomes; 007/027 explain distinct implementation possibilities without identifying an actual executed transformation from a single result.

Role anchors remain those of COMPETENCY-001: fundamental mechanism shared across roles; Senior service reasoning, Staff multi-team, Principal durable organizational judgement assessed through appropriate scope-specific prompts, not mere role tags. Review exact role criteria, dimensions and evidence modes at D02/D03. Practical P1–P5 must be assessed coherently on the same chosen bug/correction. The current reference controlled-interleaving run is not an independent JDK 25 or Kotlin result and has not yet satisfied P4.

Primary references checked on 2026-12-18 for the intended boundaries (not a completed card correctness review):

- Java SE [21 JLS Chapter 17](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html) and [25 JLS Chapter 17](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html), particularly §§17.4.3–17.4.5 and 17.5: allowed observations, synchronization, correctly synchronized programs and final-field semantics.
- [Java 21 VarHandle API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/VarHandle.html) and [Java 25 VarHandle API](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/invoke/VarHandle.html): access modes and fences.
- [Kotlin/JVM Volatile API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent/-volatile/): volatile backing-field scope and compound accessor limitation. Verify applicable Kotlin version in card review.
- [Linux kernel documentation on false sharing](https://docs.kernel.org/kernel-hacking/false-sharing.html): architecture-dependent diagnostic examples. This does not establish particular JVM object layout.

## 5. Findings and corrective action

| Finding | Impact | Action / disposition |
|---|---|---|
| D01-F01 — T1.4 compiler and CPU jointly tested with an either/or indicator | A learner could answer only one and satisfy old combined objective. | Split 007 rev 2 and new 027 rev 1 while retaining the same source clause. Remove obsolete draft mapping from CONCEPT-002 rev 2. Both objectives now explicit draft gaps; author/review independent criteria in D02. |
| D01-F02 — Kotlin visibility/atomicity scope absent on 001 | Kotlin prompt existed but objective required Java only; completeness over Kotlin could be overstated. | 001 rev 2 adds Kotlin-JVM. CONCEPT-001 rev 2 remaps its still-proposed Java subset only; Kotlin indicator/evidence pending D02. |
| D01-F03 — P4 stress requirement weakened to stress OR controlled interleaving | Reference repeats one forced schedule; cannot claim a concurrent stress workload. | 025 rev 2 requires repeatable concurrent stress beyond a single forced schedule. Remove obsolete mapping from VERIFY-002 rev 2 rather than granting credit. Keep correct reproduction/fix/diagram/limits draft mappings. D02–D04 must author and execute the stress task, review workload, evidence and untested-version limits before credit. |
| D01-F04 — Coverage-rule ambiguity over draft versus approved mappings, PDF verification, scope, role tags and coherent practical path | Later reviews could over-credit tags, mixed practical examples or untested versions. | COVERAGE-001 v0.4 clarifies eligibility, dimension × scope evidence, actual PDF source review, integrated path requirement, structural limitations and fail-closed reports. Owner accepted the revision and subsequently confirmed technical/editorial approval; the identical rules are approved as v1.0. |
| D01-F05 — Invalid mappings could pollute per-module counts; wrong module on an approved mapping could crash; absolute practical paths could pass | Invalid dataset might show misleading derived metrics or terminate without report. | Validator skips invalid artifacts/mappings, handles absent inventory safely, rejects absolute paths and suppresses derived counts when any structural errors exist. Four additional regression tests cover these findings. No structural test establishes semantic adequacy or practical validity. |

No removed source clauses, no retired objective IDs, no changes to syllabus bytes or technical model answers. Three draft cards were revised solely to invalidate outdated mappings and maintain traceability. Subsequent D02/D03 technical/editorial review must examine all 12, revise/add assessments as needed, and resolve the explicit gap list; no obsolete mapping receives credit.

## 6. Pre-review validation snapshot (before human acceptance)

- Bootstrap and coverage validator pass; 17/17 regression tests pass locally.
- `--require-complete` returns exit 1 because the complete baseline is not ready (expected).
- Inventory revision 2: 25 source clauses, 27 draft objectives; 12 draft assessments; 23/27 objectives structurally provisionally mapped. **Four provisional gaps:** 001 Kotlin-JVM only, 007, 025 and 027. Zero approved mappings. Approved pilot and baseline coverage are **Not yet computable**.
- No independent human review, objective approval, candidate trial or new reference runtime evidence claimed in this pre-review. Mark 0 complete modules. These counts are a snapshot, generated from current records, and not a release.

## 7. Human decisions and M01-D01 closure

- [x] Product owner accepted COVERAGE-001 v0.4 and inventory revision 2 (27 objectives) on 2026-12-18 in response to the review report. Approval applies to the revised plan and denominator scope, not to card/mapping coverage; separate human review confirmation was subsequently received.
- [x] Technical decision: **Pass**, confirmed by the human Zaratech product owner on 2026-12-18 for the reviewed coverage rules, source ledger and inventory revision 2 / current objective revisions. Basis: explicit confirmation of technical review and approval following presentation of this review evidence.
- [x] Editorial decision: **Pass**, confirmed by the same human Zaratech product owner on 2026-12-18 for the same reviewed scope and revisions. Basis: explicit confirmation of editorial review and approval following presentation of this review evidence. One human filled both roles, as permitted by COVERAGE-001; no third-party or separate-person review claimed.
- [x] Recorded actual human approval in inventory revision 2 and all 27 current objective records without altering approved statements or mapping revisions. Re-ran bootstrap, coverage validator and all 17 regression tests. Module 1.01 approved denominator **27**, covered **0**, approved objective coverage **0/27 (0%)**; all cards/maps remain draft, 23/27 provisionally mapped and four gaps still explicit. Syllabus-wide percentage remains Not yet computable; 0 complete modules.

**Acceptance decision: M01-D01 complete on 2026-12-18.** Do not infer that the user reviewed all cards, mapping criteria, practical stress execution, version-specific runtime evidence or role calibration. These remain M01-D02–D05 work; an explicit M01 acceptance is still required before M02. If further review uncovers an omission, revise affected objective/mapping records through the approved change and re-review rules.

## 8. Governing records

- [Coverage rules](../COVERAGE-001.md)
- [Pilot objective ledger](../objectives/LO-1.01.md)
- [Pilot review pack](../PILOT-1.01-review.md)
- [M01 milestone specification](../milestones/M01-validated-content-pilot.md)
