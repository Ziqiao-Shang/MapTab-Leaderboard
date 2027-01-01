"""Build the public Map + Tabular score snapshot from the manuscript CSVs."""
import argparse
import csv
import json
from pathlib import Path
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / "maptab-docs" / "_support" / "inputs"


def records(source, name):
    with (source / f"{name}.csv").open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            yield row["row"], row["column"], row["metric"], float(row["value"])


def count(percent, size):
    n = round(percent * size / 100)
    assert abs(n * 100 / size - percent) < 1e-7
    return n


def export(source, scene):
    routes, skyline, skills = {}, defaultdict(dict), defaultdict(dict)
    for model, col, metric, value in records(source, "T1"):
        if col == f"{scene}/image" and metric == "All_Acc":
            routes[model] = {"correct": count(value, 1600), "accuracy": value}
    for model, col, metric, value in records(source, "T3"):
        if col in (f"{scene}/original/3", f"{scene}/detour/3") and metric == "All_Acc":
            routes[model][col.split("/")[1]] = count(value, 720)
    for row in routes.values():
        row["infeasible"] = row["correct"] - row["original"] - row["detour"]
        assert 0 <= row["infeasible"] <= 160
    for key, col, metric, value in records(source, "A3"):
        domain, model = key.split("/")
        if domain == scene and col == "skyline/image":
            if metric == "Part_Acc":
                skyline[model]["partial"] = value
            elif metric == "All_Acc":
                skyline[model]["correct"] = count(value, 1600)
                skyline[model]["accuracy"] = value
    for model, col, metric, value in records(source, "T2"):
        domain, skill = col.split("/")
        if domain == scene and metric == "QA_Acc":
            skills[model][skill] = count(value, 320 if scene == "metromap" else 336)
    assert len(routes) == len(skills) == 12 and len(skyline) == 4
    assert all(set(row) == {"correct", "accuracy", "partial"} for row in skyline.values())
    assert all(set(row) == set("VP SL TU CA GT NR PP GR".split()) for row in skills.values())
    return {"constrained": routes, "skyline": skyline, "qa": skills}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inputs", type=Path, default=SOURCE, help="Directory with T1, T2, T3 and A3 CSVs")
    args = parser.parse_args()
    board = {scene: export(args.inputs, scene) for scene in ("metromap", "travelmap")}
    (ROOT / "assets/board.js").write_text("window.board = " + json.dumps(board, indent=2) + ";\n")
