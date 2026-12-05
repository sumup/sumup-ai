#!/usr/bin/env python3
"""Build a Microsoft 365 Copilot Cowork app package from a Git checkout."""

import argparse
from collections import Counter
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parent.parent
PLUGIN = ROOT / "providers/copilot/plugin"
CODEX_FILES = {
    Path("agents/openai.yaml"),
    Path("assets/large-logo.png"),
    Path("assets/small-logo.svg"),
}
SDK_DOCS = {
    "dotnet": "dotnet",
    "go": "go",
    "java": "java",
    "nodejs": "javascript",
    "php": "php",
    "python": "python",
    "rust": "rust",
}


def skill_files():
    # Keep bundled files tied to the tracked canonical sources. Cowork caps
    # each skill at 20 companion files, so use online server SDK guides.
    tracked = subprocess.check_output(
        ["git", "ls-files", "-z", "--deduplicate", "--", "skills"], cwd=ROOT
    ).split(b"\0")
    sdk_files = {Path(f"skills/sumup/references/{sdk}/README.md") for sdk in SDK_DOCS}
    paths = [Path(os.fsdecode(name)) for name in tracked if name]
    files = [
        path for path in paths
        if Path(*path.parts[2:]) not in CODEX_FILES and path not in sdk_files
    ]
    companions = Counter(
        path.parts[1] for path in files if Path(*path.parts[2:]) != Path("SKILL.md")
    )
    for skill, count in companions.items():
        if count > 20:
            raise ValueError(f"{skill}: Cowork allows 20 companion files, found {count}")
    return files


def write_skill_file(archive, path):
    source = ROOT / path
    if path.parts[:2] == ("skills", "sumup") and path.suffix == ".md":
        text = source.read_text(encoding="utf-8")
        for sdk, docs in SDK_DOCS.items():
            guide = f"https://developer.sumup.com/tools/sdks/{docs}/index.md"
            text = text.replace(f"]({sdk}/README.md)", f"]({guide})")
            text = text.replace(f"`references/{sdk}/README.md`", f"<{guide}>")
        archive.writestr(path.as_posix(), text)
    else:
        archive.write(source, path.as_posix())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Destination ZIP path")
    output = parser.parse_args().output.absolute()

    files = skill_files()
    manifest = json.loads((PLUGIN / "manifest.json").read_text(encoding="utf-8"))
    with TemporaryDirectory(dir=output.parent) as temporary:
        package = Path(temporary) / "sumup-copilot.zip"
        with ZipFile(package, "w", compression=ZIP_DEFLATED) as archive:
            for name in ("manifest.json", *manifest["icons"].values()):
                source = (PLUGIN / name).resolve()
                archive.write(source, source.relative_to(PLUGIN).as_posix())
            for path in files:
                write_skill_file(archive, path)
        package.replace(output)

    print(f"Built {output}")


if __name__ == "__main__":
    main()
