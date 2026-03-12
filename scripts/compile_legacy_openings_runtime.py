from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

try:
    import chess
except ImportError:  # pragma: no cover - handled at runtime.
    chess = None


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB_PATH = PROJECT_ROOT / "data" / "database.json"
DEFAULT_OUTPUT_DIR = PROJECT_ROOT / "data" / "openings" / "migrations" / "first_batch"

BUNDLE_VERSION = 1
COMPILER_VERSION = "1.0.0"
DEFAULT_SYSTEM_IDS = [
    "vienna",
    "scotch",
    "italian",
    "queens_gambit",
    "jobava",
    "caro",
    "sicilian",
    "french",
    "scandi",
    "kid",
]
SYSTEM_ALIASES = {
    "caro_kann": "caro",
    "caro-kann": "caro",
    "scandinavian": "scandi",
    "kings_indian": "kid",
    "kings_indian": "kid",
    "kings-indian": "kid",
}
LINE_STRENGTH_WEIGHTS = {
    "core": 1.0,
    "practical": 0.9,
    "sideline": 0.7,
    "dubious": 0.45,
    "trap-only": 0.55,
}
TAG_PRIORITY = ["theory", "odd", "plan", "rule", "trap", "core"]


def require_dependency(name: str, dependency: Any) -> None:
    if dependency is None:
        print(f"Missing dependency '{name}'. Install it with: python -m pip install python-chess")
        raise SystemExit(2)


def load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2, ensure_ascii=False)
        handle.write("\n")


def normalize_fen(fen: str) -> str:
    return " ".join(str(fen).split(" ")[:4])


def normalize_san(san: str) -> str:
    return re.sub(r"[+#]", "", san or "")


def slugify(value: str) -> str:
    normalized = re.sub(r"[^a-z0-9]+", "_", value.lower()).strip("_")
    return normalized or "line"


def resolve_system_id(system_id: str) -> str:
    return SYSTEM_ALIASES.get(system_id, system_id)


def infer_line_strength(title: str, badge: str) -> str:
    probe = f"{title} {badge}".lower()
    if any(token in probe for token in ("dubious", "meme")):
        return "dubious"
    if any(token in probe for token in ("trap", "chaos", "violent", "explosive", "gambit")):
        return "trap-only"
    if any(token in probe for token in ("core", "elite", "main", "mainline", "accepted")):
        return "core"
    if any(token in probe for token in ("rare", "offbeat", "odd", "unusual", "symmetrical", "mirror")):
        return "sideline"
    return "practical"


def infer_tier(line_strength: str, badge: str) -> int:
    badge_probe = badge.lower()
    if line_strength == "core":
        return 1
    if "core" in badge_probe or "elite" in badge_probe:
        return 1
    if line_strength == "practical":
        return 2
    return 3


def create_empty_node(fen: str) -> dict[str, Any]:
    return {
        "fen": fen,
        "moves": [],
        "annotations": [],
        "systemIds": set(),
    }


def merge_move(node: dict[str, Any], move: dict[str, Any]) -> None:
    existing = next((entry for entry in node["moves"] if entry["san"] == move["san"]), None)
    if existing:
        existing["weight"] = max(existing["weight"], move["weight"])
        existing["sources"].append(move["source"])
        return
    node["moves"].append(
        {
            "san": move["san"],
            "toFen": move["toFen"],
            "weight": move["weight"],
            "sources": [move["source"]],
        }
    )


def merge_annotation(node: dict[str, Any], annotation: dict[str, Any]) -> None:
    existing = next(
        (
            entry
            for entry in node["annotations"]
            if entry["note"] == annotation["note"] and entry["tag"] == annotation["tag"]
        ),
        None,
    )
    if existing:
        existing["sources"].append(annotation["source"])
        return
    node["annotations"].append(
        {
            "note": annotation["note"],
            "tag": annotation["tag"],
            "arrows": annotation.get("arrows", []),
            "sources": [annotation["source"]],
            "lineTitle": annotation["lineTitle"],
        }
    )


def line_weight(line_strength: str) -> float:
    return LINE_STRENGTH_WEIGHTS.get(line_strength, 0.8)


def annotation_sort_key(annotation: dict[str, Any]) -> int:
    tag = str(annotation.get("tag", "theory"))
    try:
        return TAG_PRIORITY.index(tag)
    except ValueError:
        return -1


def compile_bundle(db: dict[str, Any], system_ids: list[str]) -> tuple[dict[str, Any], dict[str, Any], dict[str, Any], dict[str, Any], dict[str, Any], dict[str, Any]]:
    require_dependency("python-chess", chess)

    systems: dict[str, Any] = {}
    study_lines: dict[str, Any] = {}
    graph_index: dict[str, dict[str, Any]] = {}
    lookups = {
        "systemFenIndex": {},
        "systemRootMoves": {},
        "fenToSystems": {},
    }
    stats = {
        "systemsProcessed": 0,
        "linesProcessed": 0,
        "stepsProcessed": 0,
        "nodesCreated": 0,
        "transpositionsHit": 0,
        "errors": [],
    }
    schema_mismatches: list[str] = []
    build_report = {
        "bundleVersion": BUNDLE_VERSION,
        "compilerVersion": COMPILER_VERSION,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourceKind": "legacy_database_compilation",
        "schemaMismatches": schema_mismatches,
        "systems": [],
    }

    def upsert_node(fen: str) -> dict[str, Any]:
        if fen not in graph_index:
            graph_index[fen] = create_empty_node(fen)
            stats["nodesCreated"] += 1
        else:
            stats["transpositionsHit"] += 1
        return graph_index[fen]

    for requested_id in system_ids:
        system_id = resolve_system_id(requested_id)
        system = db.get(system_id)
        if not system:
            schema_mismatches.append(f"System '{requested_id}' resolved to '{system_id}' but was not found in database.json.")
            continue

        if requested_id != system_id:
            schema_mismatches.append(f"Requested id '{requested_id}' maps to legacy runtime id '{system_id}'.")

        stats["systemsProcessed"] += 1
        normalized_lines: list[dict[str, Any]] = []
        system_line_ids: list[str] = []
        system_root_moves: list[str] = []
        system_fen_index: dict[str, list[dict[str, Any]]] = {}

        for line_index, line in enumerate(system.get("lines", [])):
            legacy_steps = line.get("m", [])
            if not legacy_steps:
                schema_mismatches.append(f"{system_id} line {line_index} has no legacy move list.")
                continue

            stats["linesProcessed"] += 1
            title = line.get("title") or line.get("n") or f"Line {line_index + 1}"
            badge = line.get("badge") or "Line"
            line_strength = infer_line_strength(title, badge)
            tier = infer_tier(line_strength, badge)
            line_id = f"{system_id}__{line_index + 1:02d}__{slugify(title)}"
            system_line_ids.append(line_id)

            board = chess.Board()
            root_fen = normalize_fen(board.fen())
            root_node = upsert_node(root_fen)
            root_node["systemIds"].add(system_id)

            start_step = legacy_steps[0] if legacy_steps and legacy_steps[0][0] == "Start" else None
            training_purpose = ""
            root_tag = "theory"
            root_arrows: list[Any] = []
            if start_step:
                training_purpose = str(start_step[1] or "").strip() if len(start_step) > 1 else ""
                root_tag = str(start_step[2] or "theory") if len(start_step) > 2 else "theory"
                root_arrows = list(start_step[3] or []) if len(start_step) > 3 else []
                if training_purpose:
                    merge_annotation(
                        root_node,
                        {
                            "note": training_purpose,
                            "tag": root_tag,
                            "arrows": root_arrows,
                            "source": {
                                "systemId": system_id,
                                "lineIndex": line_index,
                                "lineId": line_id,
                                "stepIndex": 0,
                            },
                            "lineTitle": title,
                        },
                    )
            else:
                training_purpose = ""
                root_tag = "theory"
                root_arrows = []
                schema_mismatches.append(f"{system_id} line {line_index} is missing a Start sentinel; compiled with empty training purpose.")

            compiled_moves: list[dict[str, Any]] = []
            for step_index, step in enumerate(legacy_steps[1:], start=1):
                if not step or not step[0]:
                    continue

                san = str(step[0]).strip()
                comment = str(step[1] or "") if len(step) > 1 else ""
                tag = str(step[2] or "theory") if len(step) > 2 else "theory"
                arrows = list(step[3] or []) if len(step) > 3 else []
                parent_fen = normalize_fen(board.fen())

                try:
                    board.push_san(san)
                except Exception as exc:
                    error = f"{system_id} line {line_index} step {step_index} ('{san}') failed SAN compile: {exc}"
                    stats["errors"].append(error)
                    raise RuntimeError(error) from exc

                stats["stepsProcessed"] += 1
                child_fen = normalize_fen(board.fen())
                parent_node = upsert_node(parent_fen)
                child_node = upsert_node(child_fen)
                parent_node["systemIds"].add(system_id)
                child_node["systemIds"].add(system_id)

                move_source = {
                    "systemId": system_id,
                    "lineIndex": line_index,
                    "lineId": line_id,
                    "stepIndex": step_index,
                    "tag": tag,
                }
                merge_move(
                    parent_node,
                    {
                        "san": san,
                        "toFen": child_fen,
                        "weight": line_weight(line_strength),
                        "source": move_source,
                    },
                )
                if comment.strip():
                    merge_annotation(
                        child_node,
                        {
                            "note": comment.strip(),
                            "tag": tag,
                            "arrows": arrows,
                            "source": move_source,
                            "lineTitle": title,
                        },
                    )

                if step_index == 1:
                    root_move = normalize_san(san)
                    if root_move not in system_root_moves:
                        system_root_moves.append(root_move)

                system_fen_index.setdefault(child_fen, []).append(
                    {
                        "lineIndex": line_index,
                        "lineId": line_id,
                        "step": step_index,
                    }
                )
                compiled_moves.append(
                    {
                        "san": san,
                        "comment": comment,
                        "tag": tag,
                        "arrows": arrows,
                    }
                )

            normalized_lines.append(
                {
                    "lineId": line_id,
                    "title": title,
                    "badge": badge,
                    "tier": tier,
                    "lineStrength": line_strength,
                    "trainingPurpose": training_purpose,
                    "rootTag": root_tag,
                    "rootArrows": root_arrows,
                    "moves": compiled_moves,
                    "transpositionNotes": [],
                    "antiConfusionNotes": [],
                    "legacyLineIndex": line_index,
                    "legacyEv": list(line.get("ev", [])),
                }
            )

        systems[system_id] = {
            "systemId": system_id,
            "name": system.get("name", system_id),
            "color": system.get("color", "white"),
            "priority": "medium",
            "accent": system.get("accent"),
            "lineCount": len(normalized_lines),
            "lineIds": system_line_ids,
            "sourceKind": "compiled-legacy",
        }
        study_lines[system_id] = {
            "systemId": system_id,
            "name": system.get("name", system_id),
            "color": system.get("color", "white"),
            "priority": "medium",
            "accent": system.get("accent"),
            "lines": normalized_lines,
        }
        lookups["systemFenIndex"][system_id] = system_fen_index
        lookups["systemRootMoves"][system_id] = system_root_moves
        build_report["systems"].append(
            {
                "requestedId": requested_id,
                "systemId": system_id,
                "name": system.get("name", system_id),
                "lineCount": len(normalized_lines),
            }
        )

    serialized_nodes: list[dict[str, Any]] = []
    for fen in sorted(graph_index.keys()):
        node = graph_index[fen]
        annotations = sorted(node["annotations"], key=annotation_sort_key, reverse=True)
        serialized_node = {
            "fen": fen,
            "moves": sorted(node["moves"], key=lambda entry: (entry["san"], entry["toFen"])),
            "annotations": annotations,
            "systemIds": sorted(node["systemIds"]),
        }
        serialized_nodes.append(serialized_node)
        lookups["fenToSystems"][fen] = serialized_node["systemIds"]

    graph = {
        "nodes": serialized_nodes,
        "stats": {**stats, "totalNodes": len(serialized_nodes)},
    }
    manifest = {
        "bundleVersion": BUNDLE_VERSION,
        "compilerVersion": COMPILER_VERSION,
        "generatedAt": build_report["generatedAt"],
        "sourceKind": "legacy_database_compilation",
        "summary": {
            "systemCount": len(systems),
            "lineCount": sum(system["lineCount"] for system in systems.values()),
            "nodeCount": len(serialized_nodes),
            "stepCount": stats["stepsProcessed"],
        },
        "files": {
            "systems": "systems.json",
            "studyLines": "study_lines.json",
            "graph": "graph.json",
            "lookups": "lookups.json",
            "buildReport": "build_report.json",
        },
        "systemIds": sorted(systems.keys()),
    }
    return manifest, systems, study_lines, graph, lookups, build_report


def merge_serialized_graphs(target_graph: dict[str, Any], incoming_graph: dict[str, Any]) -> None:
    node_map = {node["fen"]: node for node in target_graph["nodes"]}
    for incoming_node in incoming_graph.get("nodes", []):
        target_node = node_map.get(incoming_node["fen"])
        if not target_node:
            cloned = json.loads(json.dumps(incoming_node))
            target_graph["nodes"].append(cloned)
            node_map[cloned["fen"]] = cloned
            continue

        target_node["systemIds"] = sorted(set(target_node.get("systemIds", [])) | set(incoming_node.get("systemIds", [])))

        for move in incoming_node.get("moves", []):
            existing_move = next((entry for entry in target_node["moves"] if entry["san"] == move["san"] and entry["toFen"] == move["toFen"]), None)
            if existing_move:
                existing_move["weight"] = max(existing_move["weight"], move["weight"])
                existing_move["sources"].extend(move.get("sources", []))
            else:
                target_node["moves"].append(json.loads(json.dumps(move)))

        for annotation in incoming_node.get("annotations", []):
            existing_annotation = next(
                (
                    entry
                    for entry in target_node["annotations"]
                    if entry["note"] == annotation["note"] and entry["tag"] == annotation["tag"]
                ),
                None,
            )
            if existing_annotation:
                existing_annotation["sources"].extend(annotation.get("sources", []))
            else:
                target_node["annotations"].append(json.loads(json.dumps(annotation)))

    stats = target_graph["stats"]
    incoming_stats = incoming_graph.get("stats", {})
    for key in ("systemsProcessed", "linesProcessed", "stepsProcessed", "nodesCreated", "transpositionsHit"):
        stats[key] = stats.get(key, 0) + incoming_stats.get(key, 0)
    stats.setdefault("errors", []).extend(incoming_stats.get("errors", []))
    target_graph["nodes"] = sorted(target_graph["nodes"], key=lambda node: node["fen"])
    stats["totalNodes"] = len(target_graph["nodes"])


def merge_lookup_payloads(target: dict[str, Any], incoming: dict[str, Any]) -> None:
    for key in ("systemFenIndex", "systemRootMoves", "fenToSystems"):
        target.setdefault(key, {})
        target[key].update(incoming.get(key, {}))


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Compile a selected legacy database.js subset into the new runtime bundle format.")
    parser.add_argument("--db", default=str(DEFAULT_DB_PATH), help="Path to data/database.json")
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR), help="Output directory for the runtime bundle")
    parser.add_argument("--systems", nargs="*", default=DEFAULT_SYSTEM_IDS, help="System ids to include")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    db_path = Path(args.db).resolve()
    output_dir = Path(args.output_dir).resolve()
    db = load_json(db_path)

    systems: dict[str, Any] = {}
    study_lines: dict[str, Any] = {}
    graph = {
        "nodes": [],
        "stats": {
            "systemsProcessed": 0,
            "linesProcessed": 0,
            "stepsProcessed": 0,
            "nodesCreated": 0,
            "transpositionsHit": 0,
            "errors": [],
            "totalNodes": 0,
        },
    }
    lookups = {
        "systemFenIndex": {},
        "systemRootMoves": {},
        "fenToSystems": {},
    }
    build_report = {
        "bundleVersion": BUNDLE_VERSION,
        "compilerVersion": COMPILER_VERSION,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourceKind": "legacy_database_compilation",
        "schemaMismatches": [],
        "systems": [],
        "database": str(db_path.relative_to(PROJECT_ROOT)),
        "outputDir": str(output_dir.relative_to(PROJECT_ROOT)),
        "fallbackSystems": [],
    }

    for requested_id in args.systems:
        resolved_id = resolve_system_id(requested_id)
        system = db.get(resolved_id)
        if not system:
            build_report["schemaMismatches"].append(f"Requested id '{requested_id}' could not be resolved in database.json.")
            build_report["fallbackSystems"].append({"requestedId": requested_id, "resolvedId": resolved_id, "reason": "missing in legacy database"})
            continue

        try:
            sub_manifest, sub_systems, sub_study_lines, sub_graph, sub_lookups, sub_report = compile_bundle(
                {resolved_id: system},
                [requested_id],
            )
        except Exception as exc:
            build_report["schemaMismatches"].append(f"{requested_id}: failed legacy compilation and will remain on fallback ({exc})")
            build_report["fallbackSystems"].append({"requestedId": requested_id, "resolvedId": resolved_id, "reason": str(exc)})
            continue

        systems.update(sub_systems)
        study_lines.update(sub_study_lines)
        merge_serialized_graphs(graph, sub_graph)
        merge_lookup_payloads(lookups, sub_lookups)
        build_report["systems"].extend(sub_report.get("systems", []))
        build_report["schemaMismatches"].extend(sub_report.get("schemaMismatches", []))

    manifest = {
        "bundleVersion": BUNDLE_VERSION,
        "compilerVersion": COMPILER_VERSION,
        "generatedAt": build_report["generatedAt"],
        "sourceKind": "legacy_database_compilation",
        "summary": {
            "systemCount": len(systems),
            "lineCount": sum(system["lineCount"] for system in systems.values()),
            "nodeCount": len(graph["nodes"]),
            "stepCount": graph["stats"]["stepsProcessed"],
        },
        "files": {
            "systems": "systems.json",
            "studyLines": "study_lines.json",
            "graph": "graph.json",
            "lookups": "lookups.json",
            "buildReport": "build_report.json",
        },
        "systemIds": sorted(systems.keys()),
        "input": {
            "database": str(db_path.relative_to(PROJECT_ROOT)),
            "systems": args.systems,
        },
        "output": {"bundleDir": str(output_dir.relative_to(PROJECT_ROOT))},
    }

    write_json(output_dir / "manifest.json", manifest)
    write_json(output_dir / "systems.json", systems)
    write_json(output_dir / "study_lines.json", study_lines)
    write_json(output_dir / "graph.json", graph)
    write_json(output_dir / "lookups.json", lookups)
    write_json(output_dir / "build_report.json", build_report)

    print(f"Compiled legacy runtime bundle written to {output_dir}")
    print(f"  Systems: {manifest['summary']['systemCount']}")
    print(f"  Lines:   {manifest['summary']['lineCount']}")
    print(f"  Nodes:   {manifest['summary']['nodeCount']}")
    print(f"  Steps:   {manifest['summary']['stepCount']}")
    if build_report["schemaMismatches"]:
        print("  Schema mismatches noted:")
        for mismatch in build_report["schemaMismatches"]:
            print(f"    - {mismatch}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
