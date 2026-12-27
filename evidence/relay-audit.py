"""Independent streaming audit. Requires Python 3.14 or later for zstd."""
from compression import zstd
from pathlib import Path
from hashlib import sha256
import json

def load(name):
    return json.loads(Path(f"evidence/{name}.json").read_bytes())

index = load("relay-links")
base = load("sections-physical")["physicalSectionIndex"]
inventory = load("sections")["results"]
lookup = {r["bank"]: (r, int(v["editions"]) // r["pages"]) for r, v in zip(base, inventory, strict=True)}
suffix = [f"{j}\n".encode() for j in range(1, 101)]
totals = {b: [0, 0] for b in lookup}
seen = set()
for file in index["files"]:
    path = Path(file["path"])
    assert path not in seen
    seen.add(path)
    assert sha256(path.read_bytes()).hexdigest() == file["sha256"]
    bank, part = path.parent.name, path.name.split(".")[0]
    source, step = lookup[bank]
    individual = part != "full"
    section = f"&section={int(part)}" if individual else ""
    pattern = f"/relay/?bank={bank}&edition=".encode()
    count = size = last = 0
    with zstd.open(path, "rb") as stream:
        while first := stream.readline():
            assert first.startswith(pattern)
            edition = int(first[len(pattern):].split(b"&", 1)[0])
            assert last < edition <= step * source["pages"]
            assert (edition - 1) % step == 0
            last = edition
            prefix = pattern + str(edition).encode() + section.encode() + b"&take="
            expected = prefix + prefix.join(suffix)
            assert first + stream.read(len(expected)-len(first)) == expected
            count += 100
            size += len(expected)
    assert (count, size) == (file["lines"], file["rawBytes"])
    totals[bank][individual] += count
for bank, (source, step) in lookup.items():
    assert totals[bank] == [source["pages"] * 100, source["sections"] * 100]
books = load("relay-books")
assert books["player"] == sha256(Path("static/relay/player.js").read_bytes()).hexdigest()
sources = {"vitrine": 0, "wildlight": 0}
full = single = 0
for entry in books["files"]:
    path = Path(entry["path"])
    raw = path.read_bytes()
    assert sha256(raw).hexdigest() == entry["sha256"]
    book = json.loads(zstd.decompress(raw))
    assert book["volume"] == entry["volume"]
    assert entry["first"] == sources[book["volume"]] + 1
    assert book["folios"] == [f"F{i:08}" for i in range(entry["first"], entry["last"]+1)]
    sources[book["volume"]] = entry["last"]
    pages = book["pages"]
    assert len(pages) == entry["size"] + 1
    assert len(pages["index.html"]) == 100
    for j, doc in enumerate(pages["index.html"], 1):
        assert f'data-take="{j}" data-chapter="0"' in doc
        assert doc.count("<section ") == entry["size"]
        for s in range(1, entry["size"]+1):
            page = pages[f"section-{s:02}.html"][j-1]
            assert f'data-folio="@folio@" data-take="{j}" data-chapter="{s}"' in page
            assert page.count("<section ") == 1
            assert f'<section id="s{s}">' in page
            assert page.split("<main>")[1].split("</main>")[0] in doc
            single += 1
        full += 1
assert full == books["fullTemplates"] and single == books["chapterTemplates"]
assert sum(sources.values()) == books["sources"]
report = dict(method="Python zstd stream comparison of every URL in order, every dictionary key and all chapter HTML templates against their journey. No browser render count inferred.", files=len(seen), links=sum(map(sum, totals.values())), byBank=totals, sourceKeys=sources, fullTemplates=full, chapterTemplates=single)
Path("evidence/relay-audit.json").write_text(json.dumps(report, indent=2)+"\n")
print(report["links"], full, single)
