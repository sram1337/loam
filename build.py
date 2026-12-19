"""Rebuild from an explicitly reviewed source manifest. Never pack a working consumer."""
import hashlib
import io
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parent
NAME = "loam-commander-1.3.3"
MANIFEST = "REVIEWED.sha256"
SKILL = ".apm/skills/loam-deck-building"
ROOT_FILES = {"LICENSE", "README.md", "apm.yml", "build.py", "test.mjs", "account.test.mjs", "rate-limit.test.mjs", "alignment.test.mjs", "coverage.mjs"}


def check(ok, message):
    if not ok:
        raise SystemExit(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def source_files(directory):
    for path in directory.iterdir():
        check(not path.is_symlink(), "Refusing linked input")
        if directory == ROOT:
            if path.name == ".git" and path.is_dir():
                continue
            if path.name in {".gitattributes", ".gitignore"}:
                check(path.is_file(), "Expected regular Git metadata file")
                continue
        if path.is_dir():
            yield from source_files(path)
        else:
            yield path


def verified_files():
    manifest = ROOT / MANIFEST
    check(manifest.is_file() and not manifest.is_symlink(), "Missing reviewed file list")
    raw = manifest.read_bytes()
    expected = {}
    for line in raw.decode("utf8").splitlines():
        sha, name = line.split("  ", 1)
        check(name not in expected and len(sha) == 64, "Malformed reviewed file list")
        expected[name] = sha
    files = {MANIFEST: raw}
    for path in source_files(ROOT):
        name = path.relative_to(ROOT).as_posix()
        if name == MANIFEST:
            continue
        check(path.is_file() and name in expected, "Unexpected input: " + name)
        check(name in ROOT_FILES or
              (name.startswith(".apm/") and path.suffix in {".md", ".ts", ".mjs"}) or
              name in {SKILL + "/LICENSE", SKILL + "/scripts/package.json",
                       SKILL + "/scripts/account/package.json",
                       SKILL + "/scripts/account/package-lock.json"}, "Unsupported input")
        check(not set(Path(name).parts).intersection({".loam", "data", "fixtures", "cache", "node_modules"}),
              "Refusing data or fixture input")
        check(path.stat().st_size <= 128 * 1024, "Oversized input")
        data = path.read_bytes()
        check(digest(data) == expected[name], "Unreviewed changes: " + name)
        files[name] = data
    check(set(files) == set(expected) | {MANIFEST} and ROOT_FILES <= files.keys(), "Incomplete source")
    # APM deploys the skill directory without the repository's root license.
    check(files.get(SKILL + "/LICENSE") == files["LICENSE"], "Missing or mismatched skill license")
    return files


def build(output):
    files = verified_files()
    check(output != ROOT and ROOT not in output.parents and not output.exists(), "Use a new directory outside the source")
    with tempfile.TemporaryDirectory(prefix="loam-build-") as tmp:
        stage = Path(tmp) / "loam-commander"
        dist = Path(tmp) / "dist"
        dist.mkdir()
        payload = {}
        for name, data in files.items():
            if name.startswith(".apm/"):
                member = name[5:].replace("prompts/loam.prompt.md", "commands/loam.md")
                payload[NAME + "/" + member] = data
            elif name != "apm.yml":
                continue
            path = stage / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        subprocess.run(["apm", "pack", "--offline", "--format", "claude-plugin", "--archive",
                        "--archive-format", "zip", "--output", str(dist)], cwd=stage, check=True)
        plugin = dist / (NAME + ".zip")
        with zipfile.ZipFile(plugin) as archive:
            allowed = set(payload) | {NAME + "/apm.lock.yaml", NAME + "/plugin.json"}
            check(sorted(archive.namelist()) == sorted(allowed), "Unexpected archive contents")
            for entry in archive.infolist():
                check(entry.file_size < 128 * 1024 and (entry.external_attr >> 16) & 0o170000 != 0o120000, "Bad ZIP entry")
                data = archive.read(entry)
                if entry.filename in payload:
                    check(payload[entry.filename] == data, "APM changed reviewed bytes")
                else:
                    check(b".loam/" not in data and b"cards.json" not in data, "Unexpected metadata")
                    if entry.filename == NAME + "/plugin.json":
                        check(json.loads(data).get("license") == "MIT", "Missing MIT plugin license")
        source = dist / (NAME + "-source.tar.gz")
        with tarfile.open(source, "w:gz") as archive:
            for name, data in sorted(files.items()):
                entry = tarfile.TarInfo("loam-commander/" + name)
                entry.size = len(data)
                entry.mode = 0o644
                archive.addfile(entry, io.BytesIO(data))
        with tarfile.open(source) as archive:
            check(len(archive.getmembers()) == len(files), "Unexpected source member count")
            for name, data in files.items():
                check(archive.extractfile("loam-commander/" + name).read() == data, "Source archive mismatch")
        output.mkdir(parents=True)
        checksums = []
        for path in [plugin, source]:
            shutil.copyfile(path, output / path.name)
            checksums.append(digest(path.read_bytes()) + "  " + path.name + "\n")
        sums = "".join(checksums)
        (output / "SHA256SUMS").write_bytes(sums.encode("ascii"))
        print(sums, end="")


if __name__ == "__main__":
    check(len(sys.argv) == 2, "Usage: python3 build.py NEW_OUTPUT_DIRECTORY")
    build(Path(sys.argv[1]).resolve())
