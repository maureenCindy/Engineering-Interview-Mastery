# LEARNING-NOTES-SPEC-001 — Contextual engineering learning notes

| Field | Value |
|---|---|
| Status | Owner approved v0.1 direction/contract for implementation; actual content and schema review remain required |
| Date | 2026-12-19 |
| Owner | Zaratech |
| Baseline | SYLLABUS-001 v1.0 |
| Related | FLASHCARD-SPEC-001, COMPETENCY-001, COVERAGE-001 |
| Delivery | M02-D02 (including retrofitting 1.01 and 1.02); M03/M04 extension; M05-D01–D03 |

## 1. Purpose

**Teach engineering in context, not technology in isolation.** The product owner agreed to add brief notes and then clarified that an experienced backend engineer should know why a topic matters, whether it is already used indirectly, when to apply it (or not), and how it affects the applications they build and operate. Notes are first-class human learning content, not just a longer flashcard answer or a glossary.

A learner should be able to study without external prerequisites beyond those disclosed, attempt associated flashcards without the answer visible, consult relevant notes when stuck, and return to the same question. From a note, they should be able to launch associated practice. Notes provide the explanation; cards and practical exercises independently challenge recall, reasoning, design, implementation, diagnosis and verification. STAR remains for authentic experiences; hypothetical examples must be explicitly labelled.

## 2. Content unit and learning relevance

One note is a focused concept or coherent group of closely related objectives within a module. Aim for 3–8 minutes of reading (guidance, not a quota); split dense material, link prerequisites and put deeper material in referenced resources. Do not split merely to inflate counts. Use concise prose, short code, diagrams or decision tables where useful; prefer the most relevant example over multiple redundant examples. Longer reference labs remain separate.

Every note identifies applicable learning relevance labels:

| Label | Learner outcome |
|---|---|
| Understand | Explain behaviour of a runtime, library, database or protocol even when the engineer does not implement it directly. |
| Apply | Know when to choose a standard API/pattern or implement a mechanism, and what correctness conditions constrain that choice. |
| Diagnose | Recognize symptoms, inspect meaningful evidence, distinguish hypotheses and select safe mitigations. |

Multiple labels are allowed, with a brief rationale. These are **learning relevance** labels, not changes to the five assessment dimensions in COMPETENCY-001. No inferred competency from reading or consulting notes. Not every concept needs custom implementation, diagnostic instrumentation or three role-specific variants.

## 3. Required note template

| Section | Required learning outcome |
|---|---|
| Backend relevance | Why should a Senior/Staff/Principal backend engineer care? State whether knowledge is foundational, directly applicable or primarily diagnostic. |
| Where encountered | Identify concrete application/framework/runtime/data-system contexts, including indirect use. Distinguish portable guarantees from implementation/version-specific details. If examples are low-level or uncommon, say so rather than imply everyday use. |
| Concept and motivation | Explain the problem, mechanism, prerequisites and correctness boundary in plain language. |
| Decision guidance | When to use it (directly or through an existing abstraction), when not to, and alternatives with meaningful benefits, challenges and trade-offs. Include constraints, not blanket recommendations. |
| Realistic backend scenario | A small recognizable service, data, infrastructure or team scenario. Explain symptoms or requirements, a decision or incorrect approach, why it matters, and expected effects or limits. Fictional scenarios are labelled illustrative. |
| Example and verification | Use minimal code/configuration, a diagram, execution trace, or an explicit worked decision. Show failure/corrected outcome or comparison where useful. Explain how to independently check a material claim; link a reference lab if required. |
| Production implications | Explain practical failure modes, scalability boundaries, relevant diagnostics/evidence and safe operational responses. For purely conceptual topics, state which abstraction boundary or mistaken inference matters instead of inventing incidents. |
| Role consideration | Shared core for all levels; where relevant, add service/team decisions (Senior), cross-system/team judgement (Staff), portfolio standards/risk/adoption (Principal). If no broader scope naturally applies, explain that and point to a suitable integrated exercise. |
| Key takeaways | Concise memory cues that help the learner reason, not a list of canned answers. |
| Objective links, further practice and references | Exact objective revisions/scope, authoritative versioned references, related notes and relevant flashcards/practicals via derived links. State untested/unsupported environments honestly. |

Combine headings when useful in the rendered experience; required outcomes still need to be visible. A generic definition and list of benefits do not satisfy the scenario or decision requirements. A note explaining CAS, for example, should connect an atomic counter in a singleton service to concurrent callers, library abstractions, contention and separate application instances, rather than propose custom CAS loops as the default solution. Illustrative examples are not production recommendations without constraints. A backend developer must know when an existing metrics or coordination abstraction is a better fit.

## 4. Proposed canonical contract and contextual links

Use `notes/<pillar-directory>/<module-id>/<stable-id>.json` (or equivalent versioned structured record selected in schema review), with stable IDs `P01-M02-NOTE-001`. Store one canonical note per revision, preserving history in Git. Required metadata: schema version, ID/revision/lifecycle, baseline/module, title, reading-time estimate, relevance labels with rationale, section content, technology scope, objective links naming exact objective revision and applicable scope, primary references/version/check date, example/verification evidence and technical/editorial decisions. Use original prose, code/diagrams and synthetic examples; never store learner notes, personal STAR responses, private histories or employer secrets here.

A note-to-objective link states the actual relevant section(s) and taught scope, with current-revision semantic review. Teaching relationships are not assessment indicator mappings. Use one canonical link source; derive note-to-card and card-to-note views by matching current compatible objective revisions and overlapping taught/assessed scope, with human editorial review for relevance and sufficiency. A card spanning multiple objectives must have relevant notes for every mapped objective/scope; it may require multiple notes. Do not edit every flashcard to duplicate bidirectional links. Supplemental and non-counting practice use their own approved scope/relationships; do not grant baseline credit by association.

A release pins exact eligible note/card/objective revisions and relationships; validate same-release navigation and omit drafts, retired, revoked or stale content. A material change to a note, objective or assessment triggers targeted re-review of dependent relationships and any affected code/reference evidence. Retain legitimate historical attempt provenance; do not silently replace a learner's current question. The detailed machine-readable schema, validator and release manifest/link contracts require their own review before content can be counted.

## 5. Review and acceptance

A technical reviewer checks all material claims, applicability/alternatives, technology scope, examples, diagnostic evidence and limits. A separate recorded editorial decision checks readability, role relevance and whether a learner can answer these questions after reading, then attempt associated practice without the note:

1. Why does this matter to my work?
2. Where will I encounter it, including indirectly?
3. When should I choose it, and when should I choose something else?
4. What could fail in production, and what evidence would help me reason about it?
5. Can I answer a fresh related question and justify my decision rather than repeat the note?

Include relevant practical evidence and independently run every executable reference example in its claimed supported environment(s); record command, actual result, runtime and limitation. Clearly label pseudocode or illustrative fragments; use a runnable companion or compile/test harness for executable claims, and never imply an untested environment passed. Review versions and source dates; do not use unverified snippets or library details as proof. The existing assessment/practical requirements still apply.

Targets: 100% of approved in-scope atomic objectives taught across their required scope; 100% independently assessed under existing coverage rules; 100% of released assessed cards contextually linked; 100% released notes technically/editorially reviewed; 100% executable examples verified for claimed supported execution. Record provisional draft gaps apart from approved counts. These percentages describe defined curriculum content, not a learner's competence or universal interview coverage.

## 6. Delivery and learner experience

Sequence: inventory → note plan and draft → review teaching relevance → assessment authoring/retrofit → technical/editorial review and mapping → practical/calibration evidence → release QA. Draft activities may overlap within a small module batch under conditional M01 acceptance, but note gaps block a complete M02/M03 learning-product release. Resume by piloting a representative 1.01 note set and the 1.02 locks/CAS topics; link existing cards using current objectives; do not invalidate existing approvals merely by adding independent notes. Preserve and close M01 D04–D06; use a focused notes-first learner calibration in M02, including reading, independent attempt, contextual consultation, return and fresh transfer question. Capture only consented, non-sensitive findings.

MVP: browse/search notes within a module, read concise and accessible material, start related flashcards/practice and consult the relevant note without losing the active card, answer state or queue position. Offer an unaided attempt first; note consultation is study, not evidence of independent recall. No automatic review completion on reading. Provide the same navigation via stable references in the selected offline pack, with exact scope/limitations. No personal note editor, AI coach, video system, separate notes service or full editorial CMS is required.

Product owner accepted the contextual notes direction and subsequently approved the v0.1 specification to proceed on 2026-12-19. The module-local machine-readable schema and structural validator are implemented for review (see [schema contract](../../schemas/README.md)); note approvals, actual learner calibration, release-manifest contract, content-release and portal build decisions remain outstanding.
