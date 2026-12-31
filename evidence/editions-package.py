"""Stream the ZIP64 release so that the full CSV set never lives in memory."""
from pathlib import Path
import hashlib
import json
import os
import zipfile

batch = os.environ["EDITION_BATCH"]
root = Path(os.environ["EDITION_OUTPUT"])
dest = root / f"{batch}.zip"
stage = root / f"{batch}.zip.part"
names = ["index.html", "sites.csv", "START.txt"]
for folder in ("_app", batch, batch+"-art", "directories"):
    names.extend(str(p.relative_to(root)) for p in (root / folder).rglob("*") if p.is_file())
names.sort()
with zipfile.ZipFile(stage, "w", zipfile.ZIP_DEFLATED, compresslevel=2, allowZip64=True) as out:
    for key in names:
        out.write(root / key, key)
with zipfile.ZipFile(stage) as archive:
    assert archive.namelist() == names
    for key in names:
        assert archive.read(key) == (root / key).read_bytes(), key
stage.replace(dest)
with dest.open("rb") as src:
    digest = hashlib.sha256()
    while data := src.read(1024 * 1024):
        digest.update(data)
report = {"files": len(names), "bytes": dest.stat().st_size, "sha256": digest.hexdigest(),
          "method": "Every extracted ZIP64 member compared byte for byte against the build."}
Path(f"evidence/{batch}-package.json").write_text(json.dumps(report, indent=2) + "\n")
print(report)
