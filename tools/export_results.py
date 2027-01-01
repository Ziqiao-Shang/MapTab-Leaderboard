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


def usage(source, scene, scores, board):
    # Count each completed usage record once, even when a job supplies eight QA metrics.
    stats = {}
    for key, table, col in (("constrained", "T1", scene + "/image"),
                            ("skyline", "A3", "skyline/image"), ("qa", "T2", None)):
        jobs = {}
        with (source / (table + ".csv")).open(encoding="utf-8") as file:
            for entry in csv.DictReader(file):
                if col and entry["column"] != col:
                    continue
                job = entry["jobs"]
                model, domain, _ = job.split("/")
                if domain == scene:
                    assert jobs.setdefault(model, job) == job
        assert set(jobs) == set(board[key])
        stats[key] = {}
        for model, job in jobs.items():
            values = json.loads((scores / (job + ".json")).read_text()).values()
            if key == "qa":
                expected = 2560 if scene == "metromap" else 2688
                hits = sum(board[key][model].values())
                metric = "QA_Acc"
            else:
                expected = 1600
                hits = board[key][model]["correct"]
                metric = "All_Acc"
            assert len(values) == expected and sum(v[metric] for v in values) == hits, job
            pairs = [(v.get("Avg_In_Tok"), v.get("Avg_Out_Tok")) for v in values]
            recorded = [(i, o) for i, o in pairs if i is not None and o is not None]
            assert recorded and all(i >= 0 and o >= 0 for i, o in recorded)
            avg_in, avg_out = (round(sum(tokens) / len(recorded)) for tokens in zip(*recorded))
            stats[key][model] = {"input": avg_in, "output": avg_out, "n": len(recorded)}
    return stats


def export(source, scene, scores):
    routes, skyline, skills = {}, defaultdict(dict), defaultdict(dict)
    for model, col, metric, value in records(source, "T1"):
        if col == f"{scene}/image" and metric == "All_Acc":
            routes[model] = {"correct": count(value, 1600), "accuracy": value}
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
    board = {"constrained": routes, "skyline": skyline, "qa": skills}
    board["usage"] = usage(source, scene, scores, board)
    return board


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inputs", type=Path, default=SOURCE, help="Directory with T1, T2 and A3 CSVs")
    parser.add_argument("--scores", type=Path, required=True, help="Verified per-trial score directory")
    args = parser.parse_args()
    board = {scene: export(args.inputs, scene, args.scores) for scene in ("metromap", "travelmap")}
    (ROOT / "assets/board.js").write_text("window.board = " + json.dumps(board, indent=2) + ";\n")
