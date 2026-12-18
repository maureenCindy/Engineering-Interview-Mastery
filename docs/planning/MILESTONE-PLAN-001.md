# MILESTONE-PLAN-001 — Product and project milestone plan

| Field | Value |
|---|---|
| Status | Approved by product owner |
| Version | 1.0 |
| Approval date | 2026-12-18 |
| Owner | Zaratech |
| Product | Engineering Interview Mastery |
| Related | VISION-001 v1.0, PERSONAS-001 v1.0, PRODUCT-SPEC-001 v1.0, CONTENT-STRATEGY-001 v1.0 |
| Source baseline | SYLLABUS-001 v1.0 (frozen) |
| Delivery dates | Uncommitted — calibrate after M01 and M02 |

## 1. Purpose

Organize delivery into usable, independently verifiable product outcomes, not document counts or flashcard quotas. Use a content-first strategy: establish a technically and editorially approved module; release the first usable learning pack around one complete pillar; then scale the reviewed curriculum and complementary interview tracks. Develop an interactive platform only after the learning-pack evidence supports an explicit investment and implementation decision.

The product owner approved the four product documents and this proposed milestone structure on 2026-12-18. Approval is for planning and scope direction; it does not mark technical reviews, future milestone deliverables, market validation, licensing, hosting, pricing or launch complete.

## 2. Milestone register

| ID | Milestone | Status at adoption | Outcome / exit gate |
|---|---|---|---|
| [M00](milestones/M00-product-definition.md) | Product Definition | Complete | Four product documents approved by owner and recorded at v1.0. |
| [M01](milestones/M01-validated-content-pilot.md) | Validated Content Pilot | In progress | Independently reviewed and accepted Module 1.01: approved source/denominator, assessments/mappings, practical evidence and role calibration, 100% approved pilot coverage. |
| [M02](milestones/M02-minimum-viable-learning-product.md) | Minimum Viable Learning Product | Planned | All eight Pillar 1 modules complete, practical/STAR/design/mock practice, study guide and validated scoped learning format, learner feedback and release decision. |
| [M03](milestones/M03-complete-technical-curriculum.md) | Complete Technical Curriculum | Planned | Seven independently reviewed pillar increments for remaining 60 baseline modules; all 68 complete, 100% approved baseline objective coverage, strict and semantic release gates. |
| [M04](milestones/M04-interview-preparation-programme.md) | Complete Interview Preparation Programme | Planned | Agreed supplemental tracks, integrated design/diagnostic/AI-review cases, role-specific mock interviews and validated portable exports; complete content release including M03. |
| [M05](milestones/M05-interactive-learning-platform.md) | Interactive Learning Platform MVP | Planned; conditional investment | Consumes approved canonical releases; personalized learning/navigation, recall/review, STAR/labs/mock practice, evidence/progress and private records verified. |
| [M06](milestones/M06-production-launch.md) | Production and Commercial Launch | Planned; go/no-go | Complete content + validated platform, licensing, business decision, operational/security/accessibility readiness and approved release. |

The table records the adoption snapshot. The individual milestone specifications are authoritative for their current status, evidence and acceptance checklists; the [roadmap](roadmap.md) is the working checklist and navigation view. Update linked records when a milestone decision changes, rather than inventing completion from a dashboard percentage.

## 3. Dependencies and workstreams

```
M00 complete
  |
  v
M01 pilot accepted
  |
  v
M02 first learning pack accepted
  |                         |
  | content workstream      | platform opportunity (requires separate go/no-go)
  v                         v
M03 baseline completion    M05 interactive MVP
  |                         |
  v                         |
M04 complete programme      |
  |                         |
  +-----------+-------------+
              v
         M06 full launch
```

- M01 is the active gate. Do not bulk-author remaining modules before actual technical/editorial pilot acceptance.
- M02 is the first major, usable product release. It requires review of all eight Pillar 1 modules, a one-pillar learning experience, appropriate licensed format and learner feedback. It does not require a hosted app.
- M03 covers all remaining 60 baseline modules in sub-milestones M03.1–M03.7. M04 work may overlap after M02 and after approval of the relevant supplemental scope and mapping contracts; M04 cannot complete until M03 is accepted.
- M05 may proceed parallel to M03/M04 **after M02** if learner evidence supports it and the owner approves a separate platform specification, architecture, cost, privacy and operating plan. An MVP can display approved partial content with explicit release scope.
- M06 depends on complete programme and platform acceptance, plus an explicit launch decision. Earlier reviewed partial content packs may be distributed only under a separate approved scoped release/licensing decision. A later decision to defer platform/commercialization must revise this plan explicitly; it is not automatic.

### Baseline sub-milestone sequence

| Completion checkpoint | Included modules | Cumulative modules if accepted |
|---|---|---:|
| M01 | 1.01 | 1 |
| M02 | 1.02–1.08 (plus accepted 1.01) | 8 |
| M03.1 | 2.01–2.12 | 20 |
| M03.2 | 3.01–3.08 | 28 |
| M03.3 | 4.01–4.08 | 36 |
| M03.4 | 5.01–5.08 | 44 |
| M03.5 | 6.01–6.08 | 52 |
| M03.6 | 7.01–7.08 | 60 |
| M03.7 | 8.01–8.08 | 68 |

These are planned module counts, not actual completions or an objective-coverage calculation. At adoption there are 0 accepted complete modules, one draft inventory, 26/26 provisionally mapped draft objectives, and approved baseline coverage is Not yet computable. Count only approved current evidence under COVERAGE-001.

## 4. Relationship to approved product requirements

| PRODUCT-SPEC-001 stage | Execution milestone(s) | Interpretation |
|---|---|---|
| A — Calibrate pilot | M01 | All A gates, actual review and explicit pilot approval. |
| B — Scoped early access | M02 | All B obligations for the agreed partial pack; reviewed scope, useful delivery, licensing and usability feedback. |
| C — Complete curriculum release | M03 + M04 | M03 fulfills the baseline component. M04 completes separately validated supplemental tracks, integrated programme, mocks and format/release QA. Both required for stage C. |
| D — Interactive platform | M05 | All applicable D requirements plus separately approved implementation, privacy/security, accessibility and operational requirements. |
| Full launch | M06 | Content and platform gates plus product/commercial and operating decision; not implied by stages A/B or public repository access. |

The approved content strategy's wave plan supplies authoring and review sequencing. This plan supplies product-level dependencies and acceptance milestones. Neither replaces the governing syllabus, FLASHCARD-SPEC-001, COMPETENCY-001, COVERAGE-001 or the product requirements. Resolve any substantive conflict with an explicit owner-approved revision rather than silently dropping a requirement.

## 5. Milestone governance

| Layer | Responsibility |
|---|---|
| Product vision / personas | Why and for whom; assumptions and boundaries. |
| Product requirements | Required user-facing and content-governance outcomes, acceptance conditions, stage scope. |
| Content strategy / coverage | Objective/development workflow, lifecycle, evidence, source and assessment approval. |
| Milestone plan (this document) | Product outcomes, dependencies, status governance and release boundaries. |
| Individual milestone spec | Deliverables, scope, dependencies, required evidence, actionable definition of done and acceptance decision. |
| Implementation/task specs (as needed) | Small technical or content changes with stable task IDs, prerequisites, test/evidence and links to requirement/milestone deliverable; no required platform design until approved. |
| ADRs (as needed) | Explicit, traceable material architectural/technology decisions; do not imply decisions not taken. |
| Review and release evidence | Actual reviewer decisions, approved revisions, validation output and limitations; no private learner data in Git. |

Use small, focused, independently reviewable Git commits as required by [AGENTS.md](../../AGENTS.md). Plan milestone deliverables into reviewable module/task-sized work; link changes to relevant IDs. Technical/editorial reviewers review actual content/mappings and evidence; structural validators and an author cannot invent review approvals. Product owner accepts the milestone once all its required evidence and dependencies are satisfied.

### Status and acceptance

- **Planned:** defined outcome; dependencies or decisions may be outstanding.
- **In progress:** milestone work authorized by the dependency gate; unfinished acceptance criteria remain.
- **Review ready:** deliverable checklists complete enough for a decision; not accepted until actual evidence and decisions reviewed.
- **Complete:** required acceptance conditions satisfied and product owner records acceptance of exact scope/revision and date. Partial completion and deferred work never count as Complete unless the scope was explicitly revised, including requirements impact.
- **Blocked/deferred:** recorded dependency, unresolved material finding or owner decision prevents further progress; state reason/next decision.

A change to a milestone's scope, dependencies or exit criteria requires a versioned decision, impact check against approved product/coverage requirements and explicit owner approval. Routine completion checkboxes and evidence links may be updated without a scope change. Reopening an accepted milestone due to a material regression must be visible, including downstream release effect.

Acceptance record template (for each milestone):
- Milestone ID and specification revision; accepted scope, dependency status and Git revision/release.
- Deliverable evidence references and review/test results; approvals recorded in canonical records where required.
- Remaining non-blocking limits, unresolved blockers (if any), effect on downstream work.
- Product-owner decision (accepted / changes required / deferred), actor and date, next authorized work.

## 6. Scheduling and measures

Do not assign calendar dates, card quotas, numerical learning-improvement targets, prices or delivery staffing without the necessary evidence. During M01/M02 measure author/editor/technical review time, tests per meaningful practical, review cycles, defect resolution and representative learner usefulness. Estimate follow-on batches and prioritize using those observations. Report milestone outcome and approved coverage, with scope/version/denominator; never derive a completion percentage from number of cards.

Preserve separate measures of released content coverage, personal study progress and observable learner competency. The goal is a defensible preparation programme, not a guaranteed job offer or universal company interview bank.

## 7. Immediate next work

1. Review [M01](milestones/M01-validated-content-pilot.md) and execute the pilot technical/editorial and semantic mapping review against the [pilot review pack](PILOT-1.01-review.md).
2. Address material findings in focused changes, run reference practical and validation tests, conduct the defined calibration, and record actual approvals/evidence.
3. Obtain the product-owner pilot acceptance decision. Only then authorize M02 module 1.02 work, reusing the accepted content framework.
4. Decide delivery format and licensing/distribution in time for M02 release; develop scoped pack and gather feedback. Plan M03/M04 sequencing and consider M05 investment after M02.

The plan does not mark COVERAGE-001 or Module 1.01 approved, or initiate M02/M05 work by itself.
