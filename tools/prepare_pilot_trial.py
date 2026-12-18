"""Build a prompt-only Module 1.01 D04 rehearsal pack, not a release exporter."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
CARDS = ROOT / "cards/01-concurrency/1.01"
LAB = ROOT / "scenarios/practical/1.01/calibration"
EXPECTED = {
    "P01-M01-COMPARE-001", "P01-M01-CONCEPT-001", "P01-M01-CONCEPT-002",
    "P01-M01-CONCEPT-003", "P01-M01-CONCEPT-004", "P01-M01-DESIGN-001",
    "P01-M01-DIAGNOSE-001", "P01-M01-IMPLEMENT-001", "P01-M01-IMPLEMENT-002",
    "P01-M01-IMPLEMENT-003", "P01-M01-VERIFY-001", "P01-M01-VERIFY-002",
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def build_members():
    """Allowlist candidate content; never copy rich card JSON or assessor material."""
    cards = []
    for path in sorted(CARDS.glob("*.json")):
        raw = path.read_bytes()
        card = json.loads(raw)
        if card["module_id"] != "1.01" or card["id"] != path.stem:
            raise ValueError(f"Unexpected pilot card: {path.name}")
        cards.append((card, digest(raw)))
    ids = [c["id"] for c, _ in cards]
    if set(ids) != EXPECTED or len(ids) != len(EXPECTED):
        raise ValueError("Module 1.01 rehearsal scope changed; explicitly review the candidate pack")

    prompts = ["# Module 1.01 — Candidate prompts", "",
               "Draft pilot. Attempt the prompts before reviewing any answer materials.", ""]
    for card, _ in cards:
        prompts.extend([f"## {card['id']} — revision {card['revision']}", "",
                        card["prompt"], ""])

    star = ["# Authentic STAR rehearsal", "",
            "Choose one actual experience. Use Situation, Task, Action, Result, evidence and reflection. "
            "Do not invent a story or disclose confidential information.", ""]
    role = None
    found = []
    for line in (CARDS / "STAR-practice.md").read_text(encoding="utf-8").splitlines():
        if line.startswith("## "):
            role = line.split(" — ", 1)[0][3:]
        if line.startswith("**Prompt:**") and role in {"Senior", "Staff", "Principal"}:
            found.append(role)
            star.extend([f"## {role}", "", line.removeprefix("**Prompt:**").strip(), ""])
    if found != ["Senior", "Staff", "Principal"]:
        raise ValueError("STAR prompts changed; explicitly review the candidate pack")

    members = {
        "CANDIDATE.md": (LAB / "CANDIDATE.md").read_bytes(),
        "CounterStarter.java": (LAB / "CounterStarter.java").read_bytes(),
        "PROMPTS.md": "\n".join(prompts).encode("utf-8"),
        "STAR-PROMPTS.md": "\n".join(star).encode("utf-8"),
    }
    manifest = {
        "kind": "D04-candidate-pilot",
        "module_id": "1.01",
        "status": "draft-not-a-release",
        "cards": [{"id": c["id"], "revision": c["revision"], "source_sha256": sha}
                  for c, sha in cards],
        "files": {name: digest(data) for name, data in sorted(members.items())},
    }
    members["MANIFEST.json"] = (json.dumps(manifest, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    return members


def write_pack(output):
    # The repository is public; never create generated trial bundles inside it.
    output = Path(output).expanduser().resolve()
    if output == ROOT or ROOT in output.parents:
        raise ValueError("Choose an output ZIP outside the repository")
    if output.suffix.lower() != ".zip":
        raise ValueError("Output must end in .zip")
    members = build_members()
    with ZipFile(output, mode="x") as archive:  # refuse overwrite
        for name, data in sorted(members.items()):
            info = ZipInfo(name)  # stable timestamp and order
            info.compress_type = ZIP_DEFLATED
            info.external_attr = 0o600 << 16
            archive.writestr(info, data)
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, help="New ZIP path outside the repository")
    args = parser.parse_args()
    try:
        output = write_pack(args.output)
    except (OSError, ValueError, KeyError) as exc:
        parser.exit(1, f"Cannot prepare rehearsal pack: {exc}\n")
    print(f"Created prompt-only rehearsal pack: {output}")


if __name__ == "__main__":
    main()
