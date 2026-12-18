# Module 1.01 — authentic STAR interview practice

Use these companion prompts after the technical deck. They are deliberately **not counted** in the syllabus objective denominator or approved mappings. The experiences and metrics must be your own; do not memorize a fictional story. If you lack an exact experience, use a related authentic one, disclose the difference, or answer the hypothetical technical card instead.

## Senior — Own a concurrency defect

**Prompt:** Tell me about a time you diagnosed a concurrency-related production or test failure.

- **Situation:** What service and invariant were affected? What was the symptom, impact, and evidence available at the time?
- **Task:** What were you personally accountable for, and what constraints mattered?
- **Action:** Which hypotheses did you rule out? How did you establish ordering, reproduce the failure, choose mitigation, and verify the fix?
- **Result:** What changed, how did you establish the result, and what was left unresolved?
- **Evidence/reflection:** Which non-confidential tests, traces or observations support your account? What would you change now?

**Follow-ups:** What guarantee was missing? If volatile was relevant, why was it insufficient on its own? What alternatives did you consider? Which regression might have caught the defect before deployment? What did you personally do versus the team?

## Staff — Prevent a recurring class of defects across teams

**Prompt:** Tell me about a time you influenced multiple teams to adopt a safer shared-state, publication or verification practice.

Use STAR, then distinguish your own contribution, technical rationale, disagreements, rollout, effects on consumers, adoption evidence, and any exceptions or setbacks. Explain how the shared mechanism was intended to prevent a class of failures rather than merely fixing one service; distinguish what was intended, adopted and actually observed. If metrics were not collected, explain that and identify what you would measure.

**Follow-ups:** Who disagreed and why? What did you simplify? How did you protect compatibility, avoid regressions and preserve team autonomy?

## Principal — Set durable technical direction

**Prompt:** Describe an actual time you addressed an organization-level correctness, reliability or performance risk across a portfolio.

Use STAR to establish ambiguity, organizational scope, competing business priorities, ownership, technical decisions, investment choices, strategic alignment, adoption mechanisms, governance and sustained outcomes. The story need not specifically be a JMM incident; explicitly connect any transferable lessons to concurrency assurance.

**Follow-ups:** How did you prioritize risk versus cost? What evidence would make you revisit the standard? How did you build ownership and prevent the initiative from depending solely on you?

## Role-specific evidence prompts and anchors (draft for calibration)

Use one actual experience at a time. Ask neutral questions before offering technical hints. If the candidate has no relevant real scenario, mark the behavioral observation Not observed and offer hypothetical practice separately. Do not grade an invented scenario as past work.

| STAR + evidence/reflection | Senior — service/team | Staff — multi-team/system | Principal — organization/portfolio |
|---|---|---|---|
| Situation | What failed, who was affected, and how was the symptom observed? | Which teams/dependencies were affected repeatedly and what were the competing constraints? | What was the portfolio risk, and what competing business priorities made action non-obvious? |
| Task | What did you personally own, including the invariant and service impact? | What cross-team decision or outcome were you responsible for, and who had authority? | What strategic responsibility did you have, including scope, alignment and resource trade-offs? |
| Action | How did you investigate, decide, mitigate and verify? | How did you resolve disagreement, design a reusable mechanism, migrate consumers and enable adoption? | How did you prioritize investment, set technical direction, establish governance and delegate durable ownership? |
| Result | What changed in the service, what was measured, and what remains uncertain? | What changed across teams, what adoption/effectiveness was observed, and who maintained it? | What changed in the portfolio, what sustained outcome was observed, and what triggers reassessment? |
| Evidence / reflection | Distinguish a reproducible test, observation and inference; what would you improve? | Identify actual adoption/incident evidence or explain its absence; what failed and what did you change? | Describe the decision record, outcome signals and exceptions, without disclosing restricted records; what would you reverse and why? |

Evidence prompts request descriptions or authorized, anonymized artifacts only. Comparable baselines, measurements, scope/ownership and timeframes should be honest; no numeric rungs or compulsory confidential evidence. For an unmeasured outcome ask what was actually observed and what evidence is missing. A result may be negative or inconclusive and still show good judgement/accountability. Use the appropriate technical card to investigate mechanism gaps independently, rather than grading stylistic fluency.

## Review guidance

Strong answers accurately explain the technical mechanism, identify personal contribution, acknowledge trade-offs and uncertainty, and provide evidence or honest limits for the result. Broader scope requires observable multi-team or portfolio influence; title and storytelling polish do not substitute. Red flags: fabricated numbers, unsupported impact claims, hidden trade-offs, blame shifting, release without verification, or treating test success as a correctness proof.

Use [COMPETENCY-001](../../../docs/framework/COMPETENCY-001.md) for role anchors and evidence modes. Keep personal answers and practice scores out of the shared repository.
