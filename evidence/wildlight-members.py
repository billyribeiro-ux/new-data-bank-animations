"""Check the compressed chapter inventory using Python 3.14+ and system tar."""
from collections import Counter
from compression import zstd
from concurrent.futures import ThreadPoolExecutor
import tempfile
import hashlib
import json
from pathlib import Path
import subprocess
import zipfile

baseline = "b0a83e1b7929919dace259007ea9557cc3cc7c6b"
names = subprocess.check_output(["git", "ls-tree", "-r", "--name-only", baseline, "evidence"]).decode().splitlines()
totals = Counter()
for filename in names:
    if filename.endswith(".zip"):
        with zipfile.ZipFile(filename) as archive:
            for item in archive.namelist():
                if item.endswith(".html") and not item.endswith("/index.html"):
                    totals[filename.split("-")[0].split("/")[1]] += 1
assert sum(totals.values()) == 221964
books = json.loads(Path("evidence/wildlight-books.json").read_text())
expected = [b"index.html"] + [f"{j:02}.html".encode() for j in range(1, 43)]


def scan(row):
    data = Path(row["filename"]).read_bytes()
    assert hashlib.sha256(data).hexdigest() == row["sha256"]
    raw = zstd.decompress(data)
    assert len(raw) == row["rawBytes"]
    # Capture just the listing in a temporary file. This lets the subprocess
    # read the archive directly without alternating small pipe reads and writes.
    with tempfile.TemporaryFile() as listing:
        subprocess.run(["tar", "-tf", "-"], input=raw, stdout=listing, check=True)
        listing.seek(0)
        members = listing.read().splitlines()
    assert len(members) == 17201 and members[0] == b"player.js"
    for i in range(400):
        prefix = f"F{row['first'] + i:08}/".encode()
        assert members[1+i*43:1+(i+1)*43] == [prefix + name for name in expected]
    return hashlib.sha256(b"\n".join(members)).digest()


previous = sum(totals.values())
with ThreadPoolExecutor(4) as pool:
    hashes = []
    for i, value in enumerate(pool.map(scan, books["files"]), 1):
        hashes.append(value)
        if i % 120 == 0:
            print(i, "archives checked", flush=True)
assert len(set(hashes)) == len(hashes) == 1440
chapters = len(hashes) * 400 * 42
assert chapters == books["sections"]
report = dict(baseline=baseline, method="Read the baseline chapter ZIPs and exclude full index pages. Decompress every new tar using Python zstd. Compare the system tar listing to each expected path in order. Exclude new live embed and convenience ZIP copies from the growth calculation.", baselineChapterFiles=dict(totals), baselineCount=previous, verifiedTars=len(hashes), listingDigest=hashlib.sha256(b"".join(hashes)).hexdigest(), newChapters=chapters, total=previous+chapters, multiple=(previous+chapters)/previous)
Path("evidence/wildlight-members.json").write_text(json.dumps(report, indent=2)+"\n")
print(report)
