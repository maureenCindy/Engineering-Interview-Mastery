# Pilot review pack — Module 1.01

**Status:** Objective denominator approved (M01-D01 complete); M01-D02 technical findings accepted by product owner for reviewed snapshot; M01-D03 editorial findings accepted; M01-D04 open: author rehearsal and calibration kit ready; independent trial pending. D05 review preparation complete in parallel; actual approvals blocked by D04. Assessments and mappings remain draft. This is the first review-ready module, not a finished or approved syllabus release. The owner granted [conditional development acceptance on 2026-12-19](milestones/M01-validated-content-pilot.md#conditional-development-acceptance--2026-12-19): M02 draft work and M05-D01 definition can proceed while D04–D06 remain open.

## Evidence

- [Canonical objective inventory](../../coverage/inventories/1.01.json): 25 source clauses, 27 approved objectives (inventory rev 2); checked against the frozen syllabus PDF p. 4 and catalogue. The validator reconstructs catalogue wording from the ledger but does not independently extract and compare PDF page contents.
- [Rich pilot deck](../../cards/01-concurrency/1.01): 11 technical cards and one integrated practical assessment, with question, short answer, rubric, probes, red flags, sources, version/scope, review fields, and explicit indicator-level mappings.
- [Interviewer and self-review guide](../../cards/01-concurrency/1.01/INTERVIEWER-GUIDE.md): role-specific indicator and evidence anchors; proposed pacing pending calibration.
- [STAR companion](../../cards/01-concurrency/1.01/STAR-practice.md): personal experience prompts for Senior, Staff and Principal, non-counting.
- [Practical reference](../../scenarios/practical/1.01): reproducible JDK 21 lost-update exercise, fix, and happens-before diagram. 200 controlled rounds reproduced bug=1 and fix=2 on amd64; 60 additional unforced stress trials per path produced 59 buggy and zero corrected invariant failures, no errors/timeouts. JDK 25 and Kotlin runs are not claimed.
- [D04 calibration kit](../../scenarios/practical/1.01/calibration/REVIEWER.md): prompt-only pack generator, candidate starter, reviewer runbook and blank findings template. 21 Python tests and author-run negative controls pass; no human trial yet.
- [JSON schemas](../../schemas), [coverage validator](../../tools/validate_coverage.py), [tests](../../tests/test_coverage.py).

- [M01-D01 review evidence](reviews/M01-D01-source-and-coverage-review.md): source comparison and approved COVERAGE-001 v1.0 (reviewed v0.4 rules), compiler/CPU split, Kotlin scope correction, mandatory stress requirement, validator hardening. Product owner accepted and explicitly confirmed both human technical/editorial review decisions on 2026-12-18; M01-D01 closed. Approved denominator 27; 23/27 provisionally mapped (001 Kotlin scope, 007, 025 and 027 gaps); zero approved mappings (0/27 approved coverage).

- [M01-D02 technical pre-review](reviews/M01-D02-rich-assessment-technical-review.md): 12 assessments inspected; all four provisional gaps addressed, 27/27 provisionally mapped and zero approved covered. Product owner approved this technical review snapshot on 2026-12-18. Canonical current-revision review and approvals still required.

- [M01-D03 editorial pre-review](reviews/M01-D03-editorial-and-competency-review.md): all 12 card revisions refined, role-specific competency criteria and STAR evidence prompts. Mapped technical indicators and scopes unchanged; product owner accepted the editorial findings on 2026-12-18; targeted human technical delta review remains pending.

- [M01-D04 author rehearsal and calibration evidence](reviews/M01-D04-practical-and-learning-calibration.md): prepared isolated candidate kit; source-file setup correction, two normal reference runs and negative controls. Independent human trial and timebox/anchor decisions pending.

## Reproduce

```sh
python3 -m pip install -r requirements-dev.txt
python3 tools/validate_bootstrap.py
python3 -m unittest discover -s tests -v
python3 tools/validate_coverage.py
python3 tools/validate_coverage.py --json
java scenarios/practical/1.01/LostUpdate.java 200
java scenarios/practical/1.01/LostUpdate.java stress 5
python3 tools/prepare_pilot_trial.py --output /tmp/module-1.01-pilot.zip
python3 tools/rehearse_pilot_trial.py
```

The strict `--require-complete` command must fail until every baseline module qualifies. The ordinary validator succeeds with gaps if the records are structurally valid.

## Review checklist

- [x] Preserve PDF digest and module IDs; exact source ledger reconstruction against catalogue.
- [x] AI-assisted pre-review found and refined the denominator; all five dimensions represented in inventory.
- [x] Product-owner confirmed technical/editorial review of the coverage rules and inventory; current 27 objectives approved.
- [x] M01-D02 pre-review addressed four provisional mapping gaps on current objective revisions; exact scope × dimension mappings proposed and stress-test evidence supplied (27/27 provisional). Independent semantic review still required.
- [x] Candidate-facing technical answers use mechanism-specific formats; authentic STAR companion is separate.
- [x] Controlled lost-update reference run, separate bounded concurrent stress run and automated structural checks (17 regression tests).
- [x] Product owner accepted M01-D02 technical review findings of the reviewed snapshot on 2026-12-18. Recheck any revised cards before canonical approval.
- [x] M01-D03 AI-assisted editorial pre-review: 12 cards, role-specific follow-ups, authentic STAR, interviewer guide and all five dimensions; no actual candidate trial.
- [x] Product owner accepted D03 editorial findings and the reviewed snapshot on 2026-12-18.
- [ ] Targeted human technical delta review of D03 revisions remains pending (D05).
- [x] Prepare candidate and reviewer separation, practical review criteria and privacy-safe findings form; author rehearsal and negative controls completed.
- [ ] D04 OPEN: conduct actual independent human trial; record consented findings, timing and scoring-anchor calibration decisions.
- [x] D05 preparation: [current revision and mapping pre-review](reviews/M01-D05-current-revision-and-mapping-pre-review.md) of 12 assessments and 27 mappings; two draft corrections, fresh candidate pack smoke and 21 tests passed. Human technical/editorial and mapping decisions remain pending.
- [ ] Approve current card revisions and individual mappings after findings are resolved. Denominator already approved; set card/mapping review decisions to pass only with actual evidence; no automatic approval.
- [ ] Re-run the validator; approve this pilot before M02 acceptance/release or bulk authoring; module-sized draft work is separately authorized.

## Limitations

The structural validator does not establish semantic correctness, reviewer identity or candidate readiness. Scope tokens describe intended assessment, not evidence of all runtime executions. Inventory and objective records are approved; cards and mappings remain draft. Supplemental tracks and cross-module integrated assignments need their own schemas and approval gates; the current validator is for baseline module-local records. Export QA is not yet implemented. No 100% approved module or syllabus coverage claim is made.
