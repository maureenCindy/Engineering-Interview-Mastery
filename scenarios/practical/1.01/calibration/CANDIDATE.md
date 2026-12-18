# Module 1.01 — Candidate pilot

This is a draft learning and usability trial, not a hiring decision or formal certification. Work in a private folder outside the shared repository. You may decline or stop at any time. Do not supply confidential employer code, data, logs or personal details.

## 1. Set up

- Use a local Java 21 or 25 environment that can launch source files (a full JDK is recommended), a terminal and any text editor. The java command must be on PATH. javac is optional for this source-file exercise; use it if you prefer explicit compilation. No dependency download, database, credentials or cloud service is required.
- Record Java version, OS/architecture and runtime available processors; if available, also record javac -version. If setup fails, record that as a setup issue; do not treat it as a failed technical response.
- The pack is prompt-only. Do not open the public repository's rich cards, rubric or reference solution until after your initial attempt. If you have seen them already, tell the reviewer; use the session as an informed walkthrough, not a blind candidate trial.
- For the initial spoken prompts, reason unaided. For the lab, ordinary language/API documentation and an editor are permitted; record substantive external help or use of AI in your private notes. In the independent first attempt do not ask AI for a solution. After the attempt, you may compare against references or ask for help and record what changed. This is learning, not surveillance.

## 2. Representative interview rehearsal

Use PROMPTS.md. For a short pilot, attempt CONCEPT-001, IMPLEMENT-002 and DESIGN-001, then one authentic prompt from STAR-PROMPTS.md at your relevant role. An interviewer will ask additional probes; if working alone as an informed reviewer, inspect the probe quality after your first attempt.

Suggested planning windows (not pass/fail limits): 2–4 minutes concept; 5–8 minutes repair; 10–15 minutes design including role probes; 5–8 minutes STAR. Record actual elapsed time, confusing wording and any help. You can use the other nine prompts for a longer practice session; this sampled rehearsal is not a full-deck assessment.

## 3. Practical task — P01-M01-VERIFY-002

Choose the lost-update path below or an equivalent unsafe-publication case. Use the actual card prompt in PROMPTS.md. Reserve an initial 45–60 minutes for coding, execution and explanation (excluding setup and debrief); stop and report timing even if unfinished. Extra time or reasonable accommodations are allowed.

The supplied CounterStarter.java is intentionally defective for concurrent increments; its sequential smoke check only establishes that your environment runs. You may change it or create your own example.

From the extracted folder:

    java -version
    java CounterStarter.java

1. Specify the shared-state invariant and the expected result for completed operations.
2. Implement a controlled concurrent counterexample. Use a repeatable interleaving or equivalent deterministic demonstration, not a delay that happens to reproduce once. Capture the actual failing observation with the relevant workload and oracle.
3. Repair the defect using a valid synchronization/atomicity or publication mechanism. Compare the original and repaired path under equivalent intended operations; avoid allowing the harness to hide the bug or introduce a deadlock.
4. Draw the happens-before argument for the repaired path, labeling program order and cross-thread edges. Explain why the mechanism preserves the invariant.
5. Implement and **execute a separate concurrent stress test** beyond the forced schedule on both paths. Vary workload (for example worker counts and repetitions); do not force per-update interleaving. Define the oracle, bound waits, expose worker errors and timeouts, and record actual observed outcomes. A successful buggy trial is not proof of safety; a timed-out or worker-failed trial is neither a valid pass nor a valid defect reproduction.
6. Explain what the tests establish and their limitations. If using unsafe publication, specify the alternate invariant and controlled counterexample, correction, ordering proof and unforced stress oracle; counter-specific arithmetic is not required.

## 4. Evidence to retain privately

- Card ID/revision (MANIFEST.json), selected path, runtime version/architecture and instructions to reproduce on your machine.
- Your original and repaired runnable code and actual execution commands/output, expected vs observed controlled and stress results.
- Stress workload, repetitions, controls, timeouts/errors (including zero if observed), fixed oracle, limitations and diagram.
- Actual setup, attempt and debrief time; prompts needing clarification; help/solution exposure and your suggested improvements.
- For authentic STAR, only your own real experience and non-confidential descriptions. If you have no relevant example, say so rather than invent one.

Do not commit any of this private work. Share only authorized, non-identifying calibration findings with the project owner; raw answers, logs with identifiers, individual ratings and contact details stay private. The independent trial is for improving the pack, not proving your hiring readiness.
