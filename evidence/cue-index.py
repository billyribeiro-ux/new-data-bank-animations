"""Stream all URLs through a local verifier. Python 3.14+ and macOS."""
from compression import zstd
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import subprocess

def read(stem):
    return json.loads(Path("evidence", stem + ".json").read_bytes())

source = read("relay-links")
suffixes = [f"&cue={i}" for i in range(1, 101)]
assert len(set(suffixes)) == 100

def check(f):
    path = Path(f["path"])
    assert sha256(path.read_bytes()).hexdigest() == f["sha256"]
    with zstd.open(path, "rb") as stream, subprocess.Popen(
        [binary], stdin=subprocess.PIPE, stdout=subprocess.PIPE
    ) as proc:
        test = sha256() if f["lines"] <= 25000 else None
        while chunk := stream.read(1024 * 1024):
            if test:
                chunk += stream.readline()
                for url in chunk.splitlines():
                    test.update(b"".join(url + s.encode() + b"\n" for s in suffixes))
            proc.stdin.write(chunk)
        proc.stdin.close()
        count, length, digest = proc.stdout.read().decode().split()
        assert proc.wait() == 0
        assert int(count) == f["lines"] * 100
        assert int(length) == 100*f["rawBytes"] + f["lines"]*sum(map(len,suffixes))
        if test:
            assert test.hexdigest() == digest
        return dict(path=str(path), urls=int(count), bytes=int(length), sha256=digest)

with TemporaryDirectory() as directory:
    binary = Path(directory, "verify")
    subprocess.run(["clang", "-O3", "evidence/cue-stream.c", "-o", binary], check=True)
    with ThreadPoolExecutor(max_workers=8) as executor:
        files = []
        for row in executor.map(check, source["files"]):
            files.append(row)
            if len(files)%100 == 0 or len(files)<18:
                print(len(files), row["path"], row["urls"], flush=True)

assert len(set(r["path"] for r in files)) == len(files)
journeys = sum(r["urls"] for r in files if r["path"].endswith("/full.txt.zst"))
sections = sum(r["urls"] for r in files) - journeys
assert journeys == source["journeys"] * 100
assert sections == source["individual"] * 100
index = dict(baseline="6bb59533d161dc71c094eb3cf2827be9de44b7e7",
    format="Each source file is a Zstandard stream of relative URLs. Append each suffix to each line in order before the LF. SHA-256 covers the complete expanded UTF-8 stream including every LF. Expanded text was streamed, not kept on disk.",
    suffixes=suffixes, journeys=journeys, sections=sections,
    bytes=sum(r["bytes"] for r in files), files=files)
Path("evidence/cue-index.json").write_text(json.dumps(index,indent=2)+"\n")
print(journeys, sections, index["bytes"])
