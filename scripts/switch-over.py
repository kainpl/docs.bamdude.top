"""The switch-over commit of the move to Starlight, made mechanically so it can be remade.

`dev` keeps getting MkDocs pages until the move is merged, so this commit is never rebased:
at merge time the commits before it are put on the newest `dev` and it is made again.

    git switch -c starlight-merge origin/dev
    git cherry-pick <the Starlight commits before this script's own, then this one>
    npm ci && python scripts/switch-over.py
    git commit   # the message of the earlier switch-over commit, trailer included

It converts docs/ once more, makes the result the source (src/content/docs/, public/),
keeps the generated nav by hand as src/sidebar.mjs, removes MkDocs and the one-time
migration tools (this script included), and stages everything. It does not commit. The
commit carries the trailer `Content-Dates: unchanged`, so page dates stay where they were.
"""

import json
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path.cwd()
assert (ROOT / "mkdocs.yml").exists(), "run from the docs worktree root, before the switch-over"


def run(*args: str) -> None:
    subprocess.run(list(args), check=True, shell=False)


def edit(rel: str, old: str, new: str, count: int = 1) -> None:
    path = ROOT / rel
    raw = path.read_bytes().decode("utf-8")
    crlf = "\r\n" in raw
    text = raw.replace("\r\n", "\n")
    assert text.count(old) == count, f"{rel}: expected {count}x {old!r}"
    text = text.replace(old, new)
    path.write_bytes((text.replace("\n", "\r\n") if crlf else text).encode("utf-8"))


# 1. The last conversion.
run("node", "scripts/convert-mkdocs.mjs")

# 2. The generated sidebar becomes the hand-kept one.
generated = ROOT / "src/sidebar.generated.mjs"
body = generated.read_text(encoding="utf-8").split("\n", 1)[1]
header = (
    "// The site's navigation. Each top-level entry is a section listed at the top of the\n"
    "// sidebar (starlight-sidebar-topics, see astro.config.mjs); `translations.uk` is the\n"
    "// entry's Ukrainian label. A new page goes here once, in both languages' terms.\n"
)
(ROOT / "src/sidebar.mjs").write_text(header + body, encoding="utf-8", newline="\n")
generated.unlink()
for rel, n in (("astro.config.mjs", 1), ("src/lib/pages.mjs", 2), ("src/lib/llms.mjs", 1)):
    edit(rel, "sidebar.generated.mjs", "sidebar.mjs", n)

# 3. MkDocs and the one-time migration tools go.
run(
    "git", "rm", "-r", "-q",
    "docs", "mkdocs.yml", "requirements.txt", "hooks", "overrides",
    "scripts/convert-mkdocs.mjs", "scripts/parity.mjs", "scripts/seo-parity.mjs",
    "scripts/switch-over.py",
)
shutil.rmtree(ROOT / "hooks", ignore_errors=True)
pkg_path = ROOT / "package.json"
pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
for name in ("convert", "parity", "seo-parity"):
    pkg["scripts"].pop(name)
pkg_path.write_text(json.dumps(pkg, indent=2) + "\n", encoding="utf-8", newline="\n")

# 4. .gitignore: no MkDocs output, no generated-content block.
edit(".gitignore", "# mkdocs build output\n/site/\n\n", "")
gi = ROOT / ".gitignore"
text = gi.read_bytes().decode("utf-8").replace("\r\n", "\n")
text = re.sub(r"\n# Pilot \(feature/starlight\).*\Z", "\n", text, flags=re.S)
gi.write_bytes(text.encode("utf-8"))

# 5. The Obico installer moved with the other downloads.
edit("tests/test_obico_ml.py", '"docs/assets/downloads/obico-ml.sh"', '"public/assets/downloads/obico-ml.sh"')

# 6. Stage.
run("git", "add", "src", "public", "astro.config.mjs", "package.json", ".gitignore", "tests")
print("staged; review `git status` and commit")
