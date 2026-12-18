# Module 1.01 — authentic STAR interview practice

Use these companion prompts after the technical deck. They are deliberately **not counted** in the syllabus objective denominator or approved mappings. The experiences and metrics must be your own; do not memorize a fictional story. If you lack an exact experience, use a related authentic one, disclose the difference, or answer the hypothetical technical card instead.

## Senior — Own a concurrency defect

**Prompt:** Tell me about a time you diagnosed a concurrency-related production or test failure.

- **Situation:** What service and invariant were affected? What was the symptom, impact, and evidence available at the time?
- **Task:** What were you personally accountable for, and what constraints mattered?
- **Action:** Which hypotheses did you rule out? How did you establish ordering, reproduce the failure, choose mitigation, and verify the fix?
- **Result:** What changed, how did you establish the result, and what was left unresolved?
- **Evidence/reflection:** Which non-confidential tests, traces or observations support your account? What would you change now?

**Follow-ups:** Why wasn't volatile alone enough? What alternatives did you consider? Which regression would have caught the defect before deployment? What did you personally do versus the team?

## Staff — Prevent a recurring class of defects across teams

**Prompt:** Tell me about a time you influenced multiple teams to adopt a safer shared-state, publication or verification practice.

Use STAR, then distinguish your own contribution, technical rationale, disagreements, rollout, effects on consumers, adoption evidence, and any exceptions or setbacks. Explain how the shared mechanism prevented a class of failures rather than merely fixing one service. If metrics were not collected, explain that and identify what you would measure.

**Follow-ups:** Who disagreed and why? What did you simplify? How did you protect compatibility, avoid regressions and preserve team autonomy?

## Principal — Set durable technical direction

**Prompt:** Describe an actual time you addressed an organization-level correctness, reliability or performance risk across a portfolio.

Use STAR to establish ambiguity, organizational scope, competing business priorities, ownership, technical decisions, investment choices, strategic alignment, adoption mechanisms, governance and sustained outcomes. The story need not specifically be a JMM incident; explicitly connect any transferable lessons to concurrency assurance.

**Follow-ups:** How did you prioritize risk versus cost? What evidence would make you revisit the standard? How did you build ownership and prevent the initiative from depending solely on you?

## Review guidance

Strong answers accurately explain the technical mechanism, identify personal contribution, acknowledge trade-offs and uncertainty, and provide evidence or honest limits for the result. Broader scope requires observable multi-team or portfolio influence; title and storytelling polish do not substitute. Red flags: fabricated numbers, unsupported impact claims, hidden trade-offs, blame shifting, release without verification, or treating test success as a correctness proof.

Use [COMPETENCY-001](../../../docs/framework/COMPETENCY-001.md) for role anchors and evidence modes. Keep personal answers and practice scores out of the shared repository.
