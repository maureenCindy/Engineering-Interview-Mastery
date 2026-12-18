# Machine-readable pilot contract (1.0)

- `inventory.schema.json` defines module source clauses and revisioned atomic objectives.
- `card.schema.json` defines one rich card or practical exercise per file; embedded mappings are the single relationship record. The card's `objective_ids` index must match its mappings.
- Each mapping names the exact current objective revision, dimension(s), scope keys, role(s) and indicator IDs. The enclosing card fixes the artifact revision. The mapping's editorial and technical decisions must both pass to count.
- Null reviews and draft/reviewed/retired records never count as approved. Review decisions must refer to the actual revision. Retain history in Git; don't reuse identifiers. Scope keys are explicit tokens (e.g. Java-21, Java-25, CPU-model-dependent); they are not inferred from prose.
- Practical mappings require practical evidence mode and a repository-relative existing artifact. Absolute paths and paths outside the repository are rejected. The candidate's own results, personal stories and review history are not stored in this repository.
- Supplemental tracks and cross-module integrated assignments require additional reviewed scope/registry contracts; this schema intentionally implements the baseline-module pilot only. Until supported they cannot receive automatic release credit.
- JSON Schema checks structure; the coverage validator checks links, lifecycle, completeness, and pairwise scope × dimension coverage. Invalid datasets suppress derived approved and provisional coverage counts, retaining diagnostic gaps and errors. Human review determines correctness, coherent integrated practical evidence and semantic adequacy; source PDF comparison is separately required.

Install the validator dependency with `python3 -m pip install -r requirements-dev.txt`.
