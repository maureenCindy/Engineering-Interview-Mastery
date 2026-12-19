# MILESTONE-PLAN-001 — Product and project milestone plan

| Field | Value |
|---|---|
| Status | Approved by product owner |
| Version | 1.3 |
| Approval date | 2026-12-19 (conditional development decision); v1.1 subscription direction approved 2026-12-19; v1.0 approved 2026-12-18 |
| Owner | Zaratech |
| Product | Engineering Interview Mastery |
| Related | VISION-001 v1.3, PERSONAS-001 v1.0, PRODUCT-SPEC-001 v1.3, CONTENT-STRATEGY-001 v1.3 |
| Source baseline | SYLLABUS-001 v1.0 (frozen) |
| Delivery dates | Uncommitted — calibrate after M01 and M02 |

## 1. Purpose

Organize delivery into usable, independently verifiable product outcomes, not document counts or flashcard quotas. Use a content-first quality gate, then run content and subscription-platform delivery in parallel: establish a technically and editorially approved module; develop the first usable learning pack around one complete pillar while defining and, subject to a separate build decision, implementing the web portal. Target a scoped paid early-access release when both are ready; continue the reviewed curriculum and complementary tracks toward the full product.

The product owner approved the original structure on 2026-12-18 and agreed to the revised parallel subscription-platform direction on 2026-12-19. The owner subsequently accepted M01 conditionally for MVP development on 2026-12-19; D04–D06 remain open until evidence and approvals are recorded. Stable milestone IDs and content quality/release gates remain intact; only the development entry gate changes. Approval is for planning and scope direction; it does not mark technical reviews, future deliverables, market validation, licensing, architecture, hosting, pricing or launch complete.

**Sequencing update (2026-12-19):** [owner platform-first decision](decisions/DEC-2026-12-19-platform-first.md). Freeze further M02 authoring while M05 is prioritized through validation; use the existing 1.01 and partial 1.02 snapshot for isolated development testing. This does not change milestone deliverables, the D01 build approval requirement, or full content or paid-release gates.

## 2. Milestone register

| ID | Milestone | Status at adoption | Outcome / exit gate |
|---|---|---|---|
| [M00](milestones/M00-product-definition.md) | Product Definition | Complete | Four product documents approved by owner and recorded at v1.0. |
| [M01](milestones/M01-validated-content-pilot.md) | Validated Content Pilot | Conditionally accepted for development; full acceptance pending | Independently reviewed and accepted Module 1.01: approved source/denominator, assessments/mappings, practical evidence and role calibration, 100% approved pilot coverage. |
| [M02](milestones/M02-minimum-viable-learning-product.md) | Minimum Viable Learning Product | In progress (draft development authorized) | All eight Pillar 1 modules complete, contextual notes and assessments, practical/STAR/design/mock practice, study guide and validated scoped learning format, learner feedback and release decision. |
| [M03](milestones/M03-complete-technical-curriculum.md) | Complete Technical Curriculum | Planned | Seven independently reviewed pillar increments for remaining 60 baseline modules; all 68 complete, 100% approved baseline teaching and assessment coverage and contextual linkage, strict and semantic release gates. |
| [M04](milestones/M04-interview-preparation-programme.md) | Complete Interview Preparation Programme | Planned | Agreed supplemental tracks, integrated design/diagnostic/AI-review cases, role-specific mock interviews and validated portable exports; complete content release including M03. |
| [M05](milestones/M05-interactive-learning-platform.md) | Interactive Learning Platform MVP | Definition authorized; build decision required | Subscription-capable web portal and governed publishing; contextual notes reader and linked practice, learning, private records, billing/entitlements and operational MVP checks verified. May overlap M02 after conditional development acceptance. |
| [M06](milestones/M06-production-launch.md) | Production and Commercial Launch | Planned; go/no-go | Complete content + validated platform, licensing, business decision, operational/security/accessibility readiness and approved release. |

The table records the adoption snapshot. The individual milestone specifications are authoritative for their current status, evidence and acceptance checklists; the [roadmap](roadmap.md) is the working checklist and navigation view. Update linked records when a milestone decision changes, rather than inventing completion from a dashboard percentage.

## 3. Dependencies and workstreams

```
M00 complete → M01 conditionally accepted for development
                      |
          +-----------+-----------+
          v                       v
     M02 draft content       M05-D01 definition
          |                       |
          v                       v
     M03 baseline            M05 MVP (D01 build approval required)
          |                       |
          v                       |
     M04 programme               |
          +-----------+-----------+
                      v
                 M06 full launch

Independent early-access checkpoint:
Full M01 accepted (D04–D06) → M02 acceptance
M02 accepted + M05 MVP accepted + release go/no-go → M05-EA
M05-EA does not gate M03/M04 or M06.
```

- M01 has [conditional development acceptance](milestones/M01-validated-content-pilot.md#conditional-development-acceptance--2026-12-19). Authorize small, sequential M02 draft batches and M05-D01 definition, while completing D04–D06. No bulk generation, fake approvals, or release of draft content; material calibration findings require impact review and correction of dependent artifacts. Full M01 acceptance is mandatory before M02 acceptance/release.
- M02 is the first major usable content release. The owner approved contextual notes-first learning on 2026-12-19: all eight modules require notes, including retrofitting 1.01/1.02; M03/M04 extend the relevant scope. M05 includes contextual note reading and navigation without adding a separate milestone. Review note schema/validation, example evidence and actual learner calibration before claiming completion; existing M01 D04–D06 and all build/release gates remain unchanged. It requires review of all eight Pillar 1 modules, a one-pillar learning experience, appropriate licensed format and learner feedback. It does not require a hosted app; M05 is its parallel platform workstream. M02 content work and M03 progression need not wait for a platform investment or paid launch.
- M03 covers all remaining 60 baseline modules in sub-milestones M03.1–M03.7. M04 work may overlap after M02 and after approval of the relevant supplemental scope and mapping contracts; M04 cannot complete until M03 is accepted.
- M05 definition (D01) may start **after conditional M01 development acceptance**, concurrently with M02. Implementation requires a separately approved business case, architecture, cost, UX, identity/payment, privacy/security, accessibility and operating plan. Development may use synthetic fixtures or approved partial content, but publishing/acceptance requires eligible approved content and synthetic billing tests; real payment activation and external paid access remain gated. M05 need not await M02 completion to build or accept the MVP.
- M05-EA is the separate paid early-access go/no-go checkpoint (not a new numbered milestone): full M01 D04–D06, M02 and M05 MVP accepted, exact first-pillar scope/manifest, production and payment/entitlement readiness, pricing/terms and licensing/distribution approved, applicable obligations checked, support and actual release decision recorded. A no-go leaves paid access disabled and does not stop content work. M03/M04 may continue regardless of the early-access decision; M05-EA is not their dependency.
- M06 depends on complete M03/M04 programme and M05 platform acceptance plus renewed full-production launch QA and an explicit commercial decision. Earlier reviewed partial packs may be distributed only under a separate scope/licensing decision. Paid early access is not full launch and is not a prerequisite for M06 if the owner explicitly decides not to launch it.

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

These are planned module counts, not actual completions or an objective-coverage calculation. At original v1.0 adoption there were 0 accepted complete modules, one draft inventory and 26/26 provisionally mapped draft objectives. At v1.1, the first inventory is approved (27 objectives), the 27 mappings and 12 cards are still draft, 0 approved objectives are covered and 0 modules are complete; approved baseline coverage is Not yet computable. Count only approved current evidence under COVERAGE-001.

## 4. Relationship to approved product requirements

| PRODUCT-SPEC-001 stage | Execution milestone(s) | Interpretation |
|---|---|---|
| A — Calibrate pilot | M01 | Conditional entry to development only; all A gates, actual review/calibration and full pilot approval required before M02 acceptance. |
| B — Scoped content pack | M02 | All B obligations for the entire first pillar; reviewed scope, portable delivery, licensing and usability feedback. Subscription release is a separate checkpoint. |
| C — Complete curriculum release | M03 + M04 | M03 fulfills the baseline component. M04 completes separately validated supplemental tracks, integrated programme, mocks and format/release QA. Both required for stage C. |
| D — Subscription platform | M05 | All applicable D requirements, including subscription access/payment and publishing, plus separately approved implementation, privacy/security, accessibility and operational requirements. |
| Paid early access | M05-EA (after M02 and M05 MVP acceptance) | First-pillar release and actual commercial/production readiness go/no-go; not M03/M04 or M06 acceptance. |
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
- **Conditionally accepted for development:** explicit scope-limited owner decision authorizes specified downstream development despite named open items; not Complete, not release approval, not coverage credit. Revisit material findings and resolve open gates before release.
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
3. Owner granted conditional M01 development acceptance on 2026-12-19. Start Module 1.02 draft work and parallel M05-D01 product/architecture/business-case preparation. Keep actual D04–D06 review/calibration running; require full M01 acceptance before M02 acceptance/release.
4. Decide delivery format and licensing/distribution in time for M02 release; develop the scoped pack and gather feedback. Approve separate M05 implementation specifications before building; coordinate release ingestion against reviewed content. Target M05-EA only when M02/M05 and commercial launch gates are met. Plan M03/M04 sequencing independent of paid launch.

The plan does not grant card/mapping/Module 1.01 approval. The recorded owner decision authorizes only the specified M02 draft work and M05-D01 definition. M05 build requires D01 approval.
