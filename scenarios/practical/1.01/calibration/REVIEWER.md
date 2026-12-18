# M01-D04 — Independent pilot trial runbook

**Status:** Draft calibration protocol. Run with a consenting representative engineer or an independent human reviewer. Author smoke tests are not the required independent trial. The goal is calibration of the material, not a job-level decision.

## 1. Preparation and consent

- Pin the trial to Git revision and card revisions; use the candidate ZIP's MANIFEST.json to match each card and source digest to the intended review snapshot. Keep the manifest with private session notes.
- Use a local setup with Python 3 for package generation and Java 21 or 25 capable of launching source files. Repo root:

      python3 tools/validate_bootstrap.py
      python3 tools/validate_coverage.py
      python3 -m unittest discover -s tests -v
      python3 tools/prepare_pilot_trial.py --output /tmp/module-1.01-pilot.zip

  Select a new output filename outside the repository. Copy **only the candidate ZIP** to the participant's private work directory. Do not give the participant the repository/answers during the first attempt. For Windows use an existing writable path outside the checkout. The generator is intentionally module-local; this is not the M04 export pipeline, a secured assessment delivery service or a content release.
- Explain purpose, expected effort, voluntary participation, no employment decision, permitted tooling, solution exposure and data boundaries. Ask for affirmative consent to participate and separately to share anonymized usability findings. If declined, do not conduct/record the trial. No requirement to provide a name, employer or personal STAR story to Git. Keep any local notes private. The reviewer may review the consent/feedback privately; the public report only records authorized non-identifying findings.
- Classify session: **blind candidate rehearsal** (reference/answers unseen), **informed independent reviewer walkthrough** (exposure known), or **author rehearsal** (not qualifying). A reviewer walkthrough can calibrate clarity, evidence interpretation and pacing; it cannot establish blind-candidate difficulty. Explicitly record exposure and mode.
- Start with setup outside the attempt time; ensure candidate can extract the pack and execute its supplied smoke check. Capture Java version, architecture, compiler/source-file launcher availability and setup issues. Do not fail a candidate because of environment mismatch.

## 2. Session flow (proposed time budgets)

Use the [interviewer and self-review guide](../../../../cards/01-concurrency/1.01/INTERVIEWER-GUIDE.md) and canonical JSON cards; use card revision and prompt from the candidate pack. The prompt-only pack includes the complete 12-card bank; this independent trial may sample the specified four tasks plus integrated practical. A focused sample calibrates the workflow, not all 27 objectives or overall role readiness.

| Segment | Proposed window | What to observe |
|---|---|---|
| Setup / consent | 5–10 min outside attempt | Extraction, startup smoke check, clarity, accessibility, runtime. Record actual setup separately. |
| Concept CONCEPT-001 r4 | 2–4 min | Clear initial question, visibility/atomicity/ordering, Java and Kotlin/JVM elicitation, neutral follow-up. |
| Repair IMPLEMENT-002 r3 | 5–8 min | Invariant and failure sequence, alternate fix, oracle, fair prompts. |
| Design DESIGN-001 r3 | 10–15 min | Service baseline; if appropriate distinct Staff and Principal escalations. Record actual scope elicited, not inferred outcomes. |
| STAR (one relevant role) | 5–8 min | Authentic story prompt, evidence and reflection without forcing confidential details or inventing metrics. If absent use Not observed and optionally a hypothetical technical prompt. |
| VERIFY-002 r4 practical | 45–60 min plus optional extension | Selected defect, controlled reproduction, repair, ordering diagram, executed unforced stress, result and limits. |
| Debrief | 10–15 min, outside attempt | Ask which requirements were ambiguous, when hints were needed, what evidence was hard to capture and whether the rubric distinguished evidence well. |

These are planning hypotheses, not cutoffs or measured candidate timings. Record actual elapsed minutes and paused/assisted time; if unfinished, record where work stopped and why. Never force a participant to continue. Offer an accessible format and reasonable time adjustment if requested; do not infer capability from speed. A single informed review cannot validate a global timebox. Review all untried cards separately if the trial is sampled.

## 3. Evidence review — practical

The controlling assessment is VERIFY-002 r4. Use the path actually chosen. Do not read only the output count; inspect source, execution commands and bounded error handling. The reference lab is available to reviewers at [README.md](../README.md) and can be run locally with the two documented commands. A valid alternate correction need not mirror the reference. The reference does not establish candidate performance. Run the separate author-only negative-control rehearsal with python3 tools/rehearse_pilot_trial.py from the repository root; it checks the bounded error handling in temporary reference copies, not the independent learner trial.

| Indicator | Observable evidence required | Discriminating finding / gap |
|---|---|---|
| I01 (diagnose) | Candidate states invariant, runs a controlled failing counterexample with actual observation and workload. Lost update: all completed increments represented; e.g. two promised, one observed. Unsafe publication: explicit expected initialized state and observable premature-publication defect. | Merely writing racy code or running once with sleeps is insufficient; worker/harness errors are not defect evidence. |
| I02 (implement) | Candidate repairs the same invariant; matched before/after workload, valid synchronization boundary or atomic update/safe handoff. | Reject separately safe operations that do not protect composite invariant, hidden writer paths, or barriers moved into mutually exclusive code. Accept valid alternative mechanism with proof. |
| I03 (verify) | Diagram connecting program order and correct synchronization edges, plus thread completion / relevant observation edges; explanation of assumptions. | A diagram of wall-clock order alone is not a happens-before proof. On alternate path use the correct edge for its mechanism. |
| I04 (verify) | Executed stress run beyond forced schedule with meaningful variation, repeated unforced interleavings, matched original/fixed workloads, clear oracle and actual observations, runtime/architecture, errors/timeouts/limits. | A repeated forced interleaving is not a stress workload. No observed bug in stress is possible and is not a proof or automatic failure if controlled counterexample and corrected oracle substantiate claims. Incorrect fixed result, missing oracle, timeout or hidden error is a gap. |
| I05 (verify) | Explains what executions establish, independently reasons about correctness, names untested schedules/runtime/hardware and limitations. | Repeated passing runs are not a general proof. |
| I06 OR I09 (follow-up) | Elicit lost-update-specific atomicity reasoning (I06) OR unsafe-publication ordering (I09), depending on path. | Do not require both alternatives. |
| I07 / I08 (scope extension) | Staff: multi-team reusable checks and ownership; Principal: risk-tiered assurance, resource trade-offs, exception governance and outcomes to measure. | Hypothetical policy reasoning is not actual organizational adoption evidence. Core practical gaps cannot be offset by leadership polish. |

For each applicable indicator privately distinguish observed independently, observed after neutral clarification, demonstrated with substantial help, gap, not observed. If practical evidence is absent, do not infer it from an explanation. Use COMPETENCY-001 ordinal ratings per applicable dimension, not indicator counts or a new numerical scoring scheme. If technical correctness is in question, record actual issue and seek technical re-review. For safety/correctness issues, do not infer a pass from a plausible answer. Do not run untrusted candidate code on a sensitive host; use an isolated local environment without credentials, private data or network access as appropriate. Re-run original/fixed commands only with explicit permission and a bounded process timeout. If execution is not feasible, mark the observation as not independently reproduced.

## 4. Calibration and acceptance gate

Use [TRIAL-FINDINGS-TEMPLATE.md](TRIAL-FINDINGS-TEMPLATE.md) privately during the session, then share only the consented anonymized summary with the project owner. Record:
- actual participant type, consent and exposure, exact reviewed revision, runtime, completed/skipped segments and time windows (including any accessibility adjustments without personal details);
- concrete prompt/pack/setup/rubric issues and anonymized impact, actual time measurements or unknown; separate candidate understanding from ambiguous task design;
- evidence that the independent reviewer inspected the controlled and stress oracles, repair, happens-before argument and timeout/error behavior; candidate-run evidence if a learner actually executed it;
- calibration decisions: retain or adjust audience, timing, wording, evidence anchors, tool policy and alternatives. Explain rationale; unresolved problems remain open, not auto-approved.
- JDK runtime scope: independently attempt JDK 25 if available; otherwise explicitly record untested JDK 25 and Kotlin, and the human reviewer's decision on the limitation. Kotlin is language-scope review for applicable cards, not required for this Java lab. No claim based on absent execution.

D04 can be accepted only after an actual independent trial/walkthrough with authorized findings, review of the practical criteria and reference/alternative evidence, explicit timing/anchor decisions and resolution or owner-approved non-blocking limitations. A product owner's approval of this runbook or an author-only run is not completion. If material amendments change card content, increment revisions and target technical/editorial re-review at D05. If the participant is unavailable, retain D04 as pending. D05 preparation may proceed in parallel, but do not approve current cards/mappings, accept the pilot or advance to M02 solely because packaging or validator tests pass.
