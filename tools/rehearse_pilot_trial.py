"""Author-only D04 smoke and failure-signalling checks; never a human trial."""
import hashlib
import json
import platform
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / "scenarios/practical/1.01/LostUpdate.java"


def run(label, args, cwd, *, timeout=40, expected=0, marker=None):
    start = time.monotonic()
    result = subprocess.run(
        args, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        text=True, timeout=timeout, check=False,
    )
    elapsed = time.monotonic() - start
    print(f"--- {label}: exit={result.returncode}, elapsed={elapsed:.2f}s ---", flush=True)
    print(result.stdout, flush=True)
    if result.returncode != expected or (marker and marker not in result.stdout):
        raise RuntimeError(f"{label}: expected exit {expected} and marker {marker!r}")


def rehearse():
    source = REFERENCE.read_text(encoding="utf-8")
    reference_digest = hashlib.sha256(REFERENCE.read_bytes()).hexdigest()
    print("Reference source SHA-256:", reference_digest, flush=True)
    with tempfile.TemporaryDirectory(prefix="d04-rehearsal-") as temporary:
        work = Path(temporary)
        pack = work / "pilot.zip"
        candidate = work / "candidate"
        assessor = work / "assessor"
        candidate.mkdir()
        assessor.mkdir()

        run("build prompt-only pack", ["python3", "tools/prepare_pilot_trial.py",
                                       "--output", str(pack)], ROOT)
        with ZipFile(pack) as archive:
            if archive.testzip() is not None:
                raise RuntimeError("Broken candidate archive")
            manifest = json.loads(archive.read("MANIFEST.json"))
            expected = {"CANDIDATE.md", "CounterStarter.java", "MANIFEST.json",
                        "PROMPTS.md", "STAR-PROMPTS.md"}
            if set(archive.namelist()) != expected or len(archive.namelist()) != len(expected):
                raise RuntimeError("Unexpected candidate-pack files")
            for name, sha in manifest["files"].items():
                if hashlib.sha256(archive.read(name)).hexdigest() != sha:
                    raise RuntimeError(f"Manifest mismatch: {name}")
            # Names have been restricted to the explicit allowlist above.
            archive.extractall(candidate)
            print("Candidate pack names:", ", ".join(archive.namelist()), flush=True)
        print("Candidate zip SHA-256:", hashlib.sha256(pack.read_bytes()).hexdigest(), flush=True)
        print("OS/arch:", platform.system(), platform.machine(), flush=True)
        run("Java version", ["java", "-version"], candidate)
        if shutil.which("javac"):
            run("javac version", ["javac", "-version"], candidate)
        else:
            print("javac executable unavailable; source-file launcher used", flush=True)
        run("candidate sequential smoke", ["java", "CounterStarter.java"], candidate,
            marker="expected=1 observed=1")

        shutil.copyfile(REFERENCE, assessor / "LostUpdate.java")
        run("reference controlled", ["java", "LostUpdate.java", "200"], assessor,
            marker="200 rounds: buggy=1, fixed=2 in every round")
        run("reference stress", ["java", "LostUpdate.java", "stress", "5"], assessor,
            marker="fixed-invariant-failures=0/30 errors=0 timeouts=0")
        run("invalid rounds", ["java", "LostUpdate.java", "0"], assessor,
            expected=1, marker="IllegalArgumentException")

        # Mutants are deliberate, isolated negative controls. Never edit the reference.
        mutants = [
            ("fixed oracle negative control",
             "synchronized void increment() { value++; }",
             "synchronized void increment() { }", "round 0: 1/0"),
            ("worker exception control",
             "if (fixed) counter.increment();",
             'if (fixed) throw new IllegalStateException("D04 injected worker failure");',
             "worker failed"),
            ("worker timeout control",
             "if (fixed) counter.increment();",
             "if (fixed) Thread.sleep(60_000);", "worker timeout"),
        ]
        for index, (label, original, replacement, marker) in enumerate(mutants):
            if source.count(original) != 1:
                raise RuntimeError(f"Reference changed; review mutation for {label}")
            isolated = work / f"mutant{index}"
            isolated.mkdir()
            (isolated / "LostUpdate.java").write_text(
                source.replace(original, replacement), encoding="utf-8"
            )
            run(label, ["java", "LostUpdate.java", "1"], isolated,
                timeout=35, expected=1, marker=marker)

    if hashlib.sha256(REFERENCE.read_bytes()).hexdigest() != reference_digest:
        raise RuntimeError("Reference source changed during rehearsal")
    print("AUTHOR REHEARSAL PASSED; not a human trial.", flush=True)


if __name__ == "__main__":
    rehearse()
