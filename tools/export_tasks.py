"""Build the explorer index and lazy table files from all public question splits."""
import argparse
import csv
import io
import json
from pathlib import Path
import sys

import pyarrow.parquet as pq

ASSETS = Path(__file__).resolve().parents[1] / "assets"
SUFFIXES = {"3": "C", "skyline": "S", "sp": "P", "msp": "M", "spv": "V", "time": "T"}


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def build(data, code):
    sys.path.insert(0, str(code.resolve()))
    from maptab_engine.prompt_rules import public_vertex_csv, question_text

    maps = json.loads((ASSETS / "tasks.js").read_text().split("=", 1)[1].strip().rstrip(";"))["maps"]
    ids = {"/".join(pair): i for i, pair in enumerate(maps)}
    assert len(ids) == len(maps) == 328
    directory = ASSETS / "samples"
    directory.mkdir(exist_ok=True)
    tables = [{} for _ in maps]
    rows, seen = [], set()
    for domain in ("metromap", "travelmap"):
        templates = json.loads((code / domain / "prompts" / "prompts_index.json").read_text())
        for split in ("planning", "qa", "weighted", "paired"):
            source = pq.ParquetFile(data / split / (domain + ".parquet"))
            for batch in source.iter_batches(128):
                for row in batch.to_pylist():
                    i, q = ids[row["map_id"]], row["query_id"]
                    assert q not in seen
                    seen.add(q)
                    rec = json.loads(row["record_json"])
                    key = "Q" if split == "qa" else SUFFIXES[q.split("-")[-1]]
                    inputs = templates[rec["task"]]["modality"].split("_") if key == "Q" else ["image"]
                    if key != "Q" and rec.get("vertex_tab"):
                        inputs.append("vertex")
                    refs = []
                    for field in ("vertex", "edge"):
                        if field not in inputs:
                            refs.append(-1)
                            continue
                        raw = row[field + "_csv"]
                        assert raw
                        if field == "vertex":
                            raw = public_vertex_csv(raw)
                        refs.append(tables[i].setdefault(raw, len(tables[i])))
                    value = rec.get("weights") or rec.get("budget")
                    rows.append([i, key, q, question_text(rec), value, *refs, int("image" in inputs)])
    assert len(rows) == 24448 and all(tables)
    for i, files in enumerate(tables):
        values = [list(csv.reader(io.StringIO(raw))) for raw in files]
        (directory / f"{i}.js").write_text(f"window.sampleTables[{i}]=" + compact(values) + ";\n")
    (ASSETS / "tasks.js").write_text("window.catalog=" + compact(dict(maps=maps, rows=rows)) + ";\n")
    print(len(rows), "questions on", len(maps), "maps")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--data", type=Path, required=True, help="Parquet data directory")
    p.add_argument("--code", type=Path, required=True, help="MapTab-C code checkout")
    args = p.parse_args()
    build(args.data, args.code)
