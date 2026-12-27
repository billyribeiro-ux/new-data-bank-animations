"""Expand one chapter group (or full journeys) in cue-index.json order."""
import argparse
from compression import zstd
from hashlib import sha256
from itertools import islice
import json
from pathlib import Path
import sys

parser = argparse.ArgumentParser()
parser.add_argument("group", help="bank/full or bank/NN, e.g. fells/04")
parser.add_argument("--start", type=int, default=1, help="One-based within this group")
parser.add_argument("--limit", type=int, default=100)
parser.add_argument("--all", action="store_true", help="Write the whole group and check its digest")
args = parser.parse_args()
manifest = json.loads(Path("evidence/cue-index.json").read_bytes())
original = json.loads(Path("evidence/relay-links.json").read_bytes())
file = "evidence/relay-links/" + args.group + ".txt.zst"
entry = next((item for item in manifest["files"] if item["path"] == file), None)
if not entry:
    parser.error("Unknown group")
if not 1 <= args.start <= entry["urls"] or args.limit < 1:
    parser.error("Invalid range")
if args.all and args.start != 1:
    parser.error("--all starts at the first URL")
base = next(item for item in original["files"] if item["path"] == file)
if sha256(Path(file).read_bytes()).hexdigest() != base["sha256"]:
    raise ValueError("Source file changed")
suffixes = [s.encode() + b"\n" for s in manifest["suffixes"]]
length = entry["urls"] if args.all else min(args.limit, entry["urls"]-args.start+1)
first, skip = divmod(args.start-1, len(suffixes))
digest = sha256()
with zstd.open(file, "rb") as stream:
    for line in islice(stream, first, None):
        urls = suffixes[skip:skip+length]
        prefix = line.removesuffix(b"\n")
        chunk = prefix + prefix.join(urls)
        digest.update(chunk)
        sys.stdout.buffer.write(chunk)
        length -= len(urls)
        skip = 0
        if not length:
            break
if length or (args.all and digest.hexdigest() != entry["sha256"]):
    raise ValueError("Incomplete or changed cue stream")
