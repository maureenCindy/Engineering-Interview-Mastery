# M01-D04 — Practical and learning workflow calibration

| Field | Value |
|---|---|
| Date | 2026-12-18 |
| Dependency | M01-D03 editorial findings accepted by product owner for snapshot f6fd703 |
| Module | 1.01 — Java Memory Model and Safe Publication |
| Status | Open — author rehearsal and calibration kit complete; independent human trial and calibration decision pending |
| Scope | 12 current draft assessment prompts, STAR companion, VERIFY-002 r4 reference and practical trial procedure |
| Decision | Prepared for an actual consenting learner or independent reviewer. D04 not complete until that trial and decisions are recorded. |

## 1. Candidate and reviewer separation

The public repository contains reference answers and scoring criteria. Directly giving a cold candidate the entire repository undermines first-attempt evidence. The module-specific packaging helper creates a prompt-only private ZIP outside the checkout. It is not an approved release/export or secure assessment platform. The five allowlisted members are:
- candidate instructions and evidence checklist;
- deliberately defective Java starter with sequential environment smoke only;
- all 12 canonical prompts with exact card IDs/revisions;
- three authentic role-specific STAR prompts, without answer/reviewer guidance;
- manifest with card revision/source SHA-256 and payload file digests.

The [candidate instructions](../../../scenarios/practical/1.01/calibration/CANDIDATE.md), [reviewer runbook](../../../scenarios/practical/1.01/calibration/REVIEWER.md) and [blank findings template](../../../scenarios/practical/1.01/calibration/TRIAL-FINDINGS-TEMPLATE.md) distinguish first attempt from answer-supported practice, actual code execution from reasoning, and authentic STAR from hypothetical. No participant submissions or personal history are committed. Keep trial materials private and only share consented anonymized product usability findings. An informed independent reviewer may review the public material; record prior exposure and do not represent that session as a blind candidate trial.

## 2. Practical and evidence calibration design

The practical card and reference Java code are unchanged since D03 and D02 respectively. The reviewer runbook makes the task and oracle assessable:
- controlled demonstration of one defect (lost update or equivalent unsafe publication), actual failing invariant and observation;
- equivalent repaired workload and synchronization mechanism, happens-before argument compatible with the selected mechanism;
- executed concurrent stress beyond the forced schedule; workload variation, repetitions, matching controls, oracle after completed operations, actual outcomes, surfaced worker errors, bounded waits and remaining limits;
- I01–I05 core evidence, I06 or I09 depending on chosen path, I07 and I08 scope-specific hypothetical Staff/Principal probes.

A successful buggy stress trial is a possible outcome, not proof of correctness. A timeout or harness error is not a successful reproduction nor a passing result. An unexecuted test proposal is not treated as run evidence. The same-monitor reference and diagram remain the default lost-update example; an equivalent alternative with its own invariant, proof and oracle is permitted. No actual unsafe-publication alternate implementation or candidate run was performed in this rehearsal.

The proposed human session samples one concept, one repair, one design with applicable role probes, one authentic STAR prompt and the integrated practical. Broader study still uses all 12 cards; no claim that the sample establishes competency across the entire module. Draft planning windows remain 2–4 min concept, 5–8 repair, 10–15 design, 5–8 STAR, 45–60 practical plus setup/debrief and flexibility. They are not pass/fail limits or measured candidate duration. Review observed times and anchor discrimination at the independent trial, and record actual adjustments or why evidence is insufficient.

## 3. Actual author rehearsal — 2026-12-18

Environment: Linux x86_64; OpenJDK 21.0.13.1 amd64, OpenJDK 64-Bit Server VM, nine JVM-visible processors, default JVM options; source-file launcher with jdk.compiler available. The standalone javac executable was absent. Initial rehearsal caught that the draft setup instructions incorrectly made javac mandatory; candidate setup now requires a working source-file launcher (full JDK recommended) and javac is optional. Candidate starter ran successfully in a fresh extracted directory after this correction.

Two author-run process rehearsals (first corrected prototype harness and then the committed reproducible helper) built the isolated candidate bundle, verified the archive/payload hashes and executed the starter and separate reference. The exact reference Java source has SHA-256 c3763a40becd3587b00b5152ad31d83335197d0a066a2c2284378621c641091b, unchanged from D02. The candidate ZIP hash in both rehearsals was d3c144322f54b6d4de802924aa645d163c001c5218c893e111f5386c4d4d66fd (the generated bytes are not stored in Git; compression versions can differ across environments).

| Actual observed check | First corrected rehearsal | Committed helper run |
|---|---|---|
| Prompt-only pack / verified manifest | Passed | Passed |
| Candidate sequential smoke | expected=1 observed=1 | expected=1 observed=1 |
| Controlled lost-update regression | 200/200 buggy=1, fixed=2 | 200/200 buggy=1, fixed=2 |
| Unforced stress | 29/30 buggy oracle failures; 0/30 fixed failures | 30/30 buggy oracle failures; 0/30 fixed failures |
| Errors/timeouts on normal stress | 0/0 | 0/0 |
| Invalid argument | exit 1 | exit 1 |
| Incorrect fixed counter (isolated no-op mutation) | exit 1, round 0: 1/0 | exit 1, round 0: 1/0 |
| Injected worker exception (isolated mutation) | exit 1, worker failed | exit 1, worker failed |
| Injected worker delay beyond reference deadline (isolated mutation) | exit 1, worker timeout; 20.40 s process | exit 1, worker timeout; 20.43 s process |

Normal stress matrix: 2/4/8 workers × 10,000/50,000 increments per worker × five repetitions per path; 30 trials per path per rehearsal. Combined D04 author runs: 59/60 buggy invariant failures; 0/60 fixed failures. Counts vary by schedule. These are **additional** D04 observations, not a replacement for the D02 recorded run or independent learner evidence. All negative controls used temporary copies; the original reference code was not changed.

Latest actual run (reproducible helper, no personal data):

```text
Reference source SHA-256: c3763a40becd3587b00b5152ad31d83335197d0a066a2c2284378621c641091b
Candidate pack names: CANDIDATE.md, CounterStarter.java, MANIFEST.json, PROMPTS.md, STAR-PROMPTS.md
Candidate zip SHA-256: d3c144322f54b6d4de802924aa645d163c001c5218c893e111f5386c4d4d66fd
OS/arch: Linux x86_64
openjdk version "21.0.13.1" 2026-11-17
javac executable unavailable; source-file launcher used
Sequential smoke check: expected=1 observed=1
--- reference controlled: exit=0, elapsed=0.51s ---
Controlled: 200 rounds: buggy=1, fixed=2 in every round
--- reference stress: exit=0, elapsed=0.66s ---
Stress: workers=2 iterations/worker=10000 rounds=5 expected=20000 buggy-range=15702..18972 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=2 iterations/worker=50000 rounds=5 expected=100000 buggy-range=77386..91154 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=4 iterations/worker=10000 rounds=5 expected=40000 buggy-range=29958..35762 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=4 iterations/worker=50000 rounds=5 expected=200000 buggy-range=115858..125662 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=8 iterations/worker=10000 rounds=5 expected=80000 buggy-range=53532..66059 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress: workers=8 iterations/worker=50000 rounds=5 expected=400000 buggy-range=183957..300646 buggy-invariant-failures=5/5 fixed-invariant-failures=0/5 errors=0 timeouts=0
Stress summary: buggy-invariant-failures=30/30 fixed-invariant-failures=0/30 errors=0 timeouts=0
--- invalid rounds: exit=1, elapsed=0.38s ---
Exception in thread "main" java.lang.IllegalArgumentException: Usage: LostUpdate [controlled-rounds 1..10000] | stress [rounds 1..100]
--- fixed oracle negative control: exit=1, elapsed=0.39s ---
Exception in thread "main" java.lang.AssertionError: round 0: 1/0
--- worker exception control: exit=1, elapsed=0.33s ---
Exception in thread "main" java.lang.AssertionError: worker failed
Caused by: java.lang.IllegalStateException: D04 injected worker failure
--- worker timeout control: exit=1, elapsed=20.43s ---
Exception in thread "main" java.lang.AssertionError: worker timeout: worker-0
AUTHOR REHEARSAL PASSED; not a human trial.
```

Reproduce:

```sh
python3 tools/prepare_pilot_trial.py --output /tmp/module-1.01-pilot.zip
python3 tools/rehearse_pilot_trial.py
python3 tools/validate_bootstrap.py
python3 tools/validate_coverage.py
python3 -m unittest discover -s tests -v
```

The rehearsal helper needs no remote service; it creates temporary folders and intentionally triggers the reference 20-second join deadline (overall execution roughly 20-plus seconds on this machine). These elapsed process durations are not learner times. Use a fresh output ZIP path for manual packaging. The four new regression tests verify allowlisted contents/hash manifest, exact prompt-only extraction, omission of full answers and indicators, reproducible packaging/no overwrite and rejection of inside-repository archives. 21 total Python tests pass; strict baseline gate rejects incomplete curriculum as intended.

## 4. Calibration decision register

| ID | Finding | Disposition |
|---|---|---|
| D04-01 | Cold attempt could accidentally expose answers from rich JSON and reference lab. | Separate allowlisted prompt-only pack, independent assessor runbook; packaging checks passed. Public source remains accessible; this is not a secure exam. |
| D04-02 | Draft setup assumed javac CLI; tested workspace lacked it despite functioning source launcher. | Clarify prerequisites and verify starter from extracted folder. Corrected author smoke passed. |
| D04-03 | Reference result handling should discriminate bad oracle, worker failure and timed-out worker. | All isolated negative controls rejected as designed; no permanent reference modification. |
| D04-04 | Candidate difficulty, actual timebox, task clarity, role-probe and rubric consistency cannot be inferred from author run. | **Pending independent trial.** Retain proposed timing as hypothesis, not measured calibration. |
| D04-05 | Java 25 and Kotlin execution not available in author environment; ARM not tested. | Pending human limitation decision / additional JDK 25 reproduction. No runtime claim for these environments. Kotlin practical execution is not mandated by the Java-only practical scope. |
| D04-06 | Actual consented/anonymized findings, calibration decisions and independent evidence have not been supplied. | **Pending.** Do not mark D04 complete or proceed to D05 approval until actual evidence exists. |

## 5. Independent trial required

The owner or a consenting representative engineer/independent reviewer must execute the [trial runbook](../../../scenarios/practical/1.01/calibration/REVIEWER.md) and supply an authorized anonymized summary of observed workflow, actual timings (or unknown), errors/ambiguities, rubric discrimination, environment and resulting retain/change/retest decisions. The blank template is not evidence. If the owner has already reviewed answers, an informed independent walkthrough is valid but must not claim blind learner difficulty. If a material finding requires revised prompts or rubrics, increment affected revisions and re-review before approving them. The actual trial and decision are not yet performed; author checks and product owner approval of preparation do not substitute for them.

No changes to frozen PDF, inventory, card revisions or mappings. 27/27 provisional objective mapping; 0/27 approved covered; 0/68 complete modules; full syllabus denominator not yet computable. Targeted technical delta review of D03 and canonical approval remain pending for D05. No M02 authoring before M01 acceptance.


## 6. Open-item decision — 2026-12-18

The product owner asked to mark the independent trial open and proceed to the next work. Keep D04 open instead of closing or waiving it. Start D05 **preparation** in parallel only (technical-delta/mapping audit, proposed corrections and review materials). The actual trial, calibration decision and applicable runtime-limitation decision remain acceptance blockers for D05 approval, D06 and M02. The trial owner is the product owner; a participant or independent reviewer/date has not been confirmed. Regenerate the candidate pack if draft assessments change, and record the exact snapshot actually trialed. Existing D04 author results describe the original tested snapshot, not future changed content.

### D05 preparation update

The [D05 pre-review](M01-D05-current-revision-and-mapping-pre-review.md) corrected CONCEPT-002 (now r5) and DIAGNOSE-001 (now r4). The original archive digest and author observations above refer to the earlier snapshot. A freshly generated pack verified all 12 current card hashes/revisions and starter smoke; regenerate it privately before the actual trial and record that trial’s manifest/digest. D04 remains open.

### Subsequent sequencing decision — 2026-12-19

The owner granted [conditional M01 development acceptance](../milestones/M01-validated-content-pilot.md#conditional-development-acceptance--2026-12-19). Earlier sequencing restrictions on starting M02 draft work are superseded by that decision; no D04 or D05 acceptance, runtime verification, or new coverage credit is implied. D04 actual evidence precedes D05 approval; full D04–D06 remains required before M02 acceptance/release and paid early access.
