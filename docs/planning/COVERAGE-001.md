# COVERAGE-001 — Coverage inventory and validation plan

| Field | Value |
|---|---|
| Status | v1.0 assessment rules approved; v1.1 notes direction accepted, technical contract/review pending |
| Owner approval date | 2026-12-18 |
| Version | 1.1 — note coverage addendum; v1.0 assessment rules preserved |
| Date | 2026-12-18 |
| Owner | Zaratech |
| Baseline | SYLLABUS-001 v1.0 |
| Related | FLASHCARD-SPEC-001 v1.0, COMPETENCY-001 v1.0, [LEARNING-NOTES-SPEC-001](../specifications/LEARNING-NOTES-SPEC-001.md) |

## 1. Scope and integrity

The frozen 43-page `curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf` is the authoritative baseline. The 68 modules are enumerated in `curriculum/syllabus-manifest.json`; the editable catalogue retains the detailed topics, outcomes and practical evidence. Verify the PDF digest, module IDs and source headings before using them. The pilot validator checks normalized clause text against the editable catalogue, not the actual PDF page. Before approving each inventory, compare extracted or read PDF text at its recorded page/module against the complete outcome, topic and practical ledger; document the comparison, including page and digest. Normalized comparisons aid traceability but do not replace review of material wording, alternatives or omissions. Never silently change the baseline or remove a source clause to achieve a higher coverage percentage.

| Pillar | Module range | Count |
|---|---|---:|
| Concurrency and asynchronous programming | 1.01–1.08 | 8 |
| Distributed systems, data and networking | 2.01–2.12 | 12 |
| JVM, SQL and performance | 3.01–3.08 | 8 |
| Security | 4.01–4.08 | 8 |
| Framework and persistence | 5.01–5.08 | 8 |
| Correctness and verification | 6.01–6.08 | 8 |
| Software architecture and evolution | 7.01–7.08 | 8 |
| Production engineering and reliability | 8.01–8.08 | 8 |
| **Total** | | **68** |

Coding/algorithms and behavioral/leadership (tracks 09/10), low-level design and integrated interview scenarios extend the syllabus. Inventory their learning objectives and coverage separately. Cross-pillar scenarios can satisfy baseline objectives only via explicit approved mappings. These measures do not imply complete employer-specific interview coverage.

## 2. Source-to-objective decomposition

1. Inventory every module outcome, topic clause and practical-evidence requirement in the baseline. Retain exact fragments and PDF page/module references; assign stable source-clause IDs within the module.
2. Decompose each clause into independently assessable learning objectives (LOs) with an observable verb, defined boundary and required competency dimensions. Split objectives if independent aspects could pass/fail separately; a disjunctive indicator for a conjunctive source requirement cannot satisfy both. Preserve an actual source alternative as an alternative rather than forcing every pathway. Related source clauses may map to one objective where the same evidence explicitly addresses both. Preserve alternative paths indicated by the syllabus (e.g. a practical exercise may choose one of two bugs).
3. Assign stable identifiers, e.g. `LO-1.01-001`. Do not recycle approved identifiers; split/replace through a recorded revision or retirement and remap all affected assessments. The illustrative IDs from v0.1 were not an approved inventory.
4. A technical/editorial review of decomposition must check for missing clauses, misleading subdivisions, silent exclusions, duplicated objectives, and the fit of each dimension. Record reviewer, revision, decision and rationale. Approve the inventory before claiming a denominator. If any in-scope source concept is missing, return it to draft. Out-of-scope decisions that change the baseline require explicit approval and a new baseline version; do not use discretionary exclusions to inflate coverage.
5. Use the reviewed objectives to author flashcards and exercises, rather than writing questions first and searching for superficial matching keywords.

The [Module 1.01 pilot inventory](objectives/LO-1.01.md) records the source decomposition and practical evidence. The canonical machine-readable inventory is `coverage/inventories/1.01.json`; the Markdown ledger is an explanatory snapshot. Keep the source clause and objective IDs stable.

## 3. Objective and assessment records

The pilot uses JSON Schema Draft 2020-12 under `schemas/`, with versioned JSON inventories in `coverage/inventories/` and one rich card per JSON file under the pillar directory. Card-local mapping records are canonical; the card's objective ID index is validated against them. Indicator IDs are local to a card revision. A mapped indicator must explicitly test that objective, not merely mention it. Practical exercises are rich cards with practical evidence mode and an accompanying reproducible artifact where appropriate. Superseded revisions remain in Git; on-disk records can retain retired revisions, but only the highest current revision of each stable ID may count.

Reviews record a technical and editorial decision, reviewer, date and rationale for the actual record revision. Draft records have null reviews or pending decisions; approval requires both passes. The pilot inventory records separate inventory review, plus objective-level review. Approval is a human editorial/technical decision, not a validator side effect. Do not copy approvals onto a changed revision. The validator reports provisional authored mappings separately from approved coverage and refuses a claimed complete release when any module is missing or incomplete. Scope keys are explicit version/technology or portability-boundary tokens; a mapping must use a subset of both the objective and artifact scope. Required dimensions and scope are checked as dimension × scope pairs, not independent unions that could mask a version-specific gap. Java-21 and Java-25 require evidence applicable to each documented version (primary specifications or appropriate tests/reasoning); no runtime execution claim for an untested version. Kotlin-JVM requires an explicit relevant Kotlin/JVM mechanism/example, not merely a Java answer relabeled Kotlin. CPU-model-dependent requires architecture-qualified reasoning or measurement, not universal testing of all CPUs. Record why a scope is relevant or not separately required; do not infer from a technology tag.

### Objective record

- Stable objective ID; revision; lifecycle status (draft/reviewed/approved/retired).
- Baseline and module ID (or separate supplemental track ID); source-clause IDs and exact source location (PDF page/module and editable catalogue).
- Atomic, assessable statement; required dimensions from COMPETENCY-001; applicable scope/technology/version qualifiers; dependencies if necessary.
- Review decision, rationale, reviewer and date; approved replacement/supersession if applicable.
- Assessment mapping references (or a derived view from the mapping records). Avoid multiple independently editable sources of the same mapping truth.

### Mapping record

A mapping links a specific objective revision to an assessment artifact revision (rich card, exercise or scenario); include the assessed dimension(s), applicable role level(s) where meaningful, exact expected indicator or follow-up criterion, relevant technology scope, editorial and technical review decisions, reviewer/date, and independent evidence/reference where required. A proposed draft mapping may target a known current draft/reviewed objective and artifact, but it never qualifies for approved coverage. An approved mapping is ineligible if its objective, inventory, artifact or mapping is unapproved, retired, superseded or invalid, or if its exact answer criteria fail to test the objective. A revision change invalidates its old mappings; retain history in Git and remove or explicitly revise stale active mappings rather than copying old approvals. Historical revisions retained in the active directory must not carry active approved mappings.

Use one canonical relationship source, validate bidirectional card/objective references or derive one view from the other. One card may cover many objectives when each is explicitly assessed. One objective may require several cards/exercises; prefer sufficient coverage to arbitrary card quotas. An integrated lab or scenario can supply a required dimension that is not well assessed by recall.

## 4. Coverage rules and reporting

### Source traceability

For each module, every in-scope source clause must map to at least one reviewed objective. Every objective must map back to a legitimate clause (supplemental objectives map to their own approved scope). The module outcome and practical evidence must be addressed, including all mandatory parts of a practical task. For a multi-part practical with dependent requirements, the reviewer checks a coherent evidence path: reproduce the selected defect, correct that same defect, demonstrate its ordering/invariant, run the required repeatable stress test, and explain limitations (Module 1.01). Selecting either syllabus-permitted bug is sufficient, but all mandatory parts apply to the same chosen path. A deterministic controlled interleaving can prove a counterexample and serve as a regression; it does not substitute for the explicitly required stress test. Require concurrent repeated work beyond a single forced schedule, documented workload/repetitions/oracle, bounded waits/error handling and honest observed results; no exhaustive-proof claim. A structural practical-artifact file check does not establish that the reference is runnable, correct or coherent. This establishes a meaningful denominator rather than a goalpost that changes with the questions.

### Approved learning-objective coverage

For an approved, in-scope objective to be **Covered**, it must have at least one current approved assessment mapping, and the union of its current approved mappings must address all of the objective's required dimensions and scope/technology qualifiers. The mapping's actual answer indicators must substantiate the objective; a card tag or term occurrence alone does not count. An unreviewed mapping, stale revision, draft/retired artifact, missing expected indicator or unresolved contradictory technical claim does not count.

**Approved objective coverage % = 100 × number of Covered objectives / total approved in-scope atomic objectives.**

Report the numerator, denominator, baseline revision, and status of denominator review together. A structurally invalid dataset is not a coverage result: disclose the errors, suppress derived coverage counts/percentages and release claims until valid. Diagnostic gaps may remain available for investigation. Use **Not yet computable** when the full relevant inventory is not reviewed or the denominator is zero/unestablished. Draft inventory counts and provisional gap counts may be displayed, labeled separately. Report a completed module's coverage only after that module's inventory is complete and reviewed; do not generalize a completed pilot to overall syllabus coverage.

### Dimension and role representation

Track understand/design/implement/diagnose/verify representation for each module from approved mappings. All five dimensions must be represented per module, or a documented, reviewer-approved cross-module/integrated assignment must provide the missing dimension under FLASHCARD-SPEC-001. Track each applicable Senior/Staff/Principal target and relevant role-level criteria separately; role tag representation in the validator is only structural (a human must inspect scope-specific prompts/indicators and evidence); do not require three near-identical concept cards for every technical detail. Assess broader Staff/Principal scope through suitable design, investigation and leadership scenarios, not by relabeling recall prompts. A role-readiness score and a coverage percentage are different concepts.

### Release dashboard

Report at least:

| Measure | Meaning |
|---|---|
| Source-clause traceability | Source clauses mapped to approved current objectives in an approved inventory / full source-clause inventory, by module. Draft traceability is a separate diagnostic. |
| Objective coverage | Approved Covered objectives / complete approved in-scope objective inventory. |
| Module completeness | Modules passing inventory, objective mappings, dimension representation and required practical-evidence gates / 68. |
| Review and gaps | Draft/reviewed/approved/retired counts, uncovered objective IDs, missing dimensions/scope, dangling/stale mappings, reviewer decisions. |
| Role and supplemental scope | Representation by role and supplemental track; separate totals and any remaining gaps. |

A baseline-wide 100% claim is permitted only when all 68 module inventories are complete and approved, every current in-scope objective is Covered, module-level gates pass, and no unresolved critical gaps or inconsistent mappings remain. A release readiness decision additionally checks the separate interview tracks and export QA; do not imply 100% supplemental coverage unless those inventories and mappings independently qualify.

### Learning-note coverage addendum (v1.1; requirements)

Use the **same** approved baseline objective denominator for teaching and assessment; never substitute one for the other. A taught objective has one or more current, approved notes whose reviewed teaching links collectively explain the objective across all required scope keys, including applicable practical guidance. A teaching link names the objective revision, note revision (enclosing record), relevant section(s), scope and actual technical/editorial decision. It supplies no indicator-level assessment or practical execution credit.

- **Approved teaching coverage** = 100 × taught objectives / complete approved in-scope objective inventory.
- **Approved assessment coverage** retains the existing Covered definition and dimension × scope requirements.
- **Contextual card linkage** = 100 × current eligible assessed cards with relevant eligible notes teaching every mapped objective/scope / all current eligible assessed cards in the release. Derive candidate links from exact objective revisions and overlapping scope; verify semantic relevance, usable note sections and same-release membership. A card with only partial note coverage does not qualify.
- **Note review and example evidence**: all released note revisions and teaching links require technical/editorial review; each executable reference example has actual documented runtime evidence for claimed supported environments. An untested example is a gap, not a pass. Explicitly marked pseudocode/illustrative fragments are not execution results.
- Report provisional authored note links/gaps separately. Suppress derived coverage metrics on invalid records; use Not yet computable for incomplete/unapproved denominator or absent eligible cards. Report unknown/draft and missing inventories truthfully; do not create objective exclusions for teaching convenience.

For M02 onward a complete learning module/pack requires both approved teaching and assessment coverage, contextual card linkage, note QA and all existing practical/role/format/approval gates. Old M01 assessment review decisions and denominator remain intact; retrofit notes for 1.01 under M02, without bypassing its pending D04–D06. M03 and supplemental scope extend the same learning requirement without changing the frozen baseline. The repository-snapshot validator now checks module-local notes, taught scope and contextual links; strict completeness additionally requires these gates. See [schema contract](../../schemas/README.md) and regression tests. The implementation is ready for review; same-release manifest membership, semantic relationship review, independent execution and final release eligibility remain separate open gates. No complete learning-product release claim before those gates pass. Human semantic review and actual evidence are indispensable.

## 5. Review workflow

1. **Freeze baseline:** verify manifest checksum and module inventory.
2. **Decompose:** produce source ledger and objective inventory. Technical/editorial reviewer checks every source clause, outcome and mandatory practical evidence; record approval.
3. **Author:** assign focused original cards and/or exercises, reference objective IDs, preserve version-sensitive scope; include prompt-specific indicators, alternate correct approaches, follow-ups, evidence and red flags.
4. **Technical review:** verify answer claims independently against primary documentation, tests, or sound explicit reasoning; record evidence and review revision. Technical correctness is not inferred from AI-generated text or popularity of a pattern.
5. **Editorial/competency review:** assess question clarity, whether indicators genuinely cover the objective, role calibration, evidence mode, scope and red flags. Indicate both review outcomes; a reviewer performing both roles records both decisions.
6. **Approve mappings:** only once objective and artifact are current and approved and the mapping has passed technical and editorial validation. Unresolved findings block approval; record accepted limitations explicitly.
7. **Validate and report:** run structural QA; inspect semantic mapping evidence; list any uncovered objectives and missing dimensions. Do not publish coverage percentages from draft mappings.
8. **Revalidate on change:** when the baseline, objective, card, source/technology version or rubric changes, invalidate affected approvals and require targeted re-review. Preserve prior revisions; do not silently count stale mappings.

## 6. Automation and release gates

The implemented module-local pilot validator and future extensions must detect missing/duplicate IDs, malformed records, uncovered source clauses, orphan/dangling references, target mismatch, missing version/technology scope or approval metadata, invalid lifecycle/revision references, insufficient mapped dimensions, missing practical evidence, and invalid coverage calculations. It should produce a human-readable report and machine-readable gap data, fail on invalid approved content, and prevent a declared complete release when any baseline gate fails.

The current pilot validator does not independently verify PDF page extraction, judge semantic indicator quality, establish reviewer identity/independence, run practical artifacts, or implement supplemental/cross-module mapping contracts. No automatic integrated credit until those contracts are implemented and reviewed. Structural validation is necessary, not sufficient to establish semantic correctness. A technical/editorial reviewer must inspect answer criteria and references/experiments. Exports preserve identifiers, prompt/answer semantics and material qualifiers; test representative exports for truncation, broken references and missing answer elements.

## 7. Delivery approach

- Start with Module 1.01. Agree on its complete source ledger and logical objective/mapping contracts, then implement the JSON schemas and basic validator.
- Author the full pilot module in a reviewable increment. Choose card count based on the approved objectives, all five competency dimensions, and appropriate role coverage; the 68 × 5 planning floor is not a proof or fixed number of unique cards.
- Review, verify and calibrate the pilot before generating the remaining modules. Iterate without altering approved identifiers or omitting source topics.
- Proceed pillar by pillar, using the validation report to determine the next underserved objectives. Complete supplemental tracks and cross-pillar scenario packs, then verify releases/exports.

## 8. Implementation boundary and review gate

The pilot plan was adopted for implementation; v0.4 contains the M01-D01 pre-review findings and clarifications. See [M01-D01 source and coverage review evidence](reviews/M01-D01-source-and-coverage-review.md). The product owner accepted COVERAGE-001 v0.4 and the revised 27-objective inventory on 2026-12-18. The same human product owner subsequently explicitly confirmed both technical and editorial review and approval on 2026-12-18. The v0.4 rules are promoted to approved v1.0 without substantive changes; Module 1.01 inventory revision 2 and its 27 current objective revisions carry actual review decisions in the canonical record. All assessment cards and mappings remain draft pending their own technical/editorial and practical review gates. No later module generation or release completeness claim should bypass the pilot review. The original 20 prototype cards remain illustrative and excluded from coverage.
