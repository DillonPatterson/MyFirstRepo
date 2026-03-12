from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

try:
    import chess
except ImportError:  # pragma: no cover - handled at runtime.
    chess = None

from validate_openings import validate_opening_payload


PROJECT_ROOT = Path(__file__).resolve().parent.parent
AUTHORING_ROOT = PROJECT_ROOT / "authoring" / "openings"
DEFAULT_INPUT_DIR = AUTHORING_ROOT / "generated"
DEFAULT_SOURCE_DIR = AUTHORING_ROOT / "sources"
DEFAULT_OUTPUT_DIR = PROJECT_ROOT / "data" / "openings" / "runtime"

BUNDLE_VERSION = 1
COMPILER_VERSION = "1.0.0"
LINE_STRENGTH_WEIGHTS = {
    "core": 1.0,
    "practical": 0.9,
    "sideline": 0.7,
    "dubious": 0.45,
    "trap-only": 0.55,
}
ROOT_TAG_BY_LINE_STRENGTH = {
    "core": "core",
    "practical": "plan",
    "sideline": "theory",
    "dubious": "theory",
    "trap-only": "trap",
}
TAG_PRIORITY = ["theory", "plan", "rule", "concept", "key", "trap", "core"]


@dataclass
class SourceInput:
    opening_path: Path
    source_log_path: Path | None
    payload: dict[str, Any]
    source_log: dict[str, Any] | None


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


def slugify(value: str) -> str:
    normalized = re.sub(r"[^a-z0-9]+", "_", value.lower()).strip("_")
    return normalized or "line"


def normalize_fen(fen: str) -> str:
    return " ".join(str(fen).split(" ")[:4])


def normalize_san(san: str) -> str:
    return re.sub(r"[+#]", "", san or "")


def line_weight(line_strength: str) -> float:
    return LINE_STRENGTH_WEIGHTS.get(line_strength, 0.8)


def root_tag(line_strength: str) -> str:
    return ROOT_TAG_BY_LINE_STRENGTH.get(line_strength, "theory")


def annotation_sort_key(annotation: dict[str, Any]) -> int:
    tag = str(annotation.get("tag", "theory"))
    try:
        return TAG_PRIORITY.index(tag)
    except ValueError:
        return -1


def load_source_inputs(input_dir: Path, source_dir: Path) -> tuple[list[SourceInput], list[str]]:
    inputs: list[SourceInput] = []
    errors: list[str] = []

    for opening_path in sorted(input_dir.glob("*.json")):
        try:
            payload = load_json(opening_path)
        except Exception as exc:
            errors.append(f"{opening_path}: failed to load JSON: {exc}")
            continue

        payload_errors = validate_opening_payload(payload, source_path=str(opening_path))
        if payload_errors:
            errors.extend(payload_errors)
            continue

        stem = opening_path.stem
        system_id = payload["systemId"]
        source_name = f"{stem.replace('_source', '')}_sources.json"
        source_log_path = source_dir / source_name
        source_log = None
        if source_log_path.exists():
            try:
                source_log = load_json(source_log_path)
            except Exception as exc:
                errors.append(f"{source_log_path}: failed to load source log: {exc}")
                continue

        inputs.append(
            SourceInput(
                opening_path=opening_path,
                source_log_path=source_log_path if source_log_path.exists() else None,
                payload=payload,
                source_log=source_log,
            )
        )

    inputs.sort(key=lambda item: (item.payload["color"], item.payload["priority"], item.payload["name"].lower()))
    return inputs, errors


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


def compile_runtime_bundle(inputs: list[SourceInput]) -> tuple[dict[str, Any], dict[str, Any], dict[str, Any], dict[str, Any], dict[str, Any]]:
    require_dependency("python-chess", chess)

    systems: dict[str, dict[str, Any]] = {}
    study_lines: dict[str, dict[str, Any]] = {}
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
    build_report = {
        "bundleVersion": BUNDLE_VERSION,
        "compilerVersion": COMPILER_VERSION,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "inputCount": len(inputs),
        "systems": [],
        "warnings": [],
    }

    def upsert_node(fen: str) -> dict[str, Any]:
        if fen not in graph_index:
            graph_index[fen] = create_empty_node(fen)
            stats["nodesCreated"] += 1
        else:
            stats["transpositionsHit"] += 1
        return graph_index[fen]

    for source_input in inputs:
        payload = source_input.payload
        system_id = payload["systemId"]
        lines = payload["lines"]
        source_entries = []
        generation_notes = []
        if isinstance(source_input.source_log, dict):
            source_entries = source_input.source_log.get("sources", []) or []
            generation_notes = source_input.source_log.get("generationNotes", []) or []

        system_line_ids: list[str] = []
        system_root_moves: list[str] = []
        system_fen_index: dict[str, list[dict[str, Any]]] = {}
        normalized_lines: list[dict[str, Any]] = []
        stats["systemsProcessed"] += 1

        for line_index, line in enumerate(lines):
            stats["linesProcessed"] += 1
            line_id = f"{system_id}__{line_index + 1:02d}__{slugify(line['title'])}"
            system_line_ids.append(line_id)
            board = chess.Board()
            root_fen = normalize_fen(board.fen())
            root_node = upsert_node(root_fen)
            root_node["systemIds"].add(system_id)

            training_purpose = line["trainingPurpose"].strip()
            if training_purpose:
                merge_annotation(
                    root_node,
                    {
                        "note": training_purpose,
                        "tag": root_tag(line["lineStrength"]),
                        "arrows": [],
                        "source": {
                            "systemId": system_id,
                            "lineIndex": line_index,
                            "lineId": line_id,
                            "stepIndex": 0,
                        },
                        "lineTitle": line["title"],
                    },
                )

            compiled_moves: list[dict[str, Any]] = []
            for move_index, move in enumerate(line["moves"]):
                san = move["san"].strip()
                parent_fen = normalize_fen(board.fen())
                try:
                    board.push_san(san)
                except Exception as exc:  # pragma: no cover - validated earlier, but fail safe here.
                    error = (
                        f"{system_id} line {line_index} move {move_index} ('{san}') "
                        f"failed during compilation: {exc}"
                    )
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
                    "stepIndex": move_index + 1,
                    "tag": move["tag"],
                }
                merge_move(
                    parent_node,
                    {
                        "san": san,
                        "toFen": child_fen,
                        "weight": line_weight(line["lineStrength"]),
                        "source": move_source,
                    },
                )

                if move["comment"].strip():
                    merge_annotation(
                        child_node,
                        {
                            "note": move["comment"].strip(),
                            "tag": move["tag"],
                            "arrows": [],
                            "source": move_source,
                            "lineTitle": line["title"],
                        },
                    )

                if move_index == 0:
                    root_move = normalize_san(san)
                    if root_move not in system_root_moves:
                        system_root_moves.append(root_move)

                system_fen_index.setdefault(child_fen, []).append(
                    {
                        "lineIndex": line_index,
                        "lineId": line_id,
                        "step": move_index + 1,
                    }
                )

                compiled_moves.append(
                    {
                        "san": san,
                        "comment": move["comment"],
                        "tag": move["tag"],
                        "arrows": [],
                    }
                )

            normalized_lines.append(
                {
                    "lineId": line_id,
                    "title": line["title"],
                    "badge": line["badge"],
                    "tier": line["tier"],
                    "lineStrength": line["lineStrength"],
                    "trainingPurpose": line["trainingPurpose"],
                    "rootTag": root_tag(line["lineStrength"]),
                    "rootArrows": [],
                    "moves": compiled_moves,
                    "transpositionNotes": list(line["transpositionNotes"]),
                    "antiConfusionNotes": list(line["antiConfusionNotes"]),
                }
            )

        systems[system_id] = {
            "systemId": system_id,
            "name": payload["name"],
            "color": payload["color"],
            "priority": payload["priority"],
            "accent": None,
            "lineCount": len(normalized_lines),
            "lineIds": system_line_ids,
            "sourceCount": len(source_entries),
            "sourceLogFile": source_input.source_log_path.name if source_input.source_log_path else None,
            "generatedFrom": source_input.opening_path.name,
            "generationNotes": generation_notes,
        }
        study_lines[system_id] = {
            "systemId": system_id,
            "name": payload["name"],
            "color": payload["color"],
            "priority": payload["priority"],
            "lines": normalized_lines,
        }
        lookups["systemFenIndex"][system_id] = system_fen_index
        lookups["systemRootMoves"][system_id] = system_root_moves
        build_report["systems"].append(
            {
                "systemId": system_id,
                "name": payload["name"],
                "inputFile": source_input.opening_path.name,
                "sourceLogFile": source_input.source_log_path.name if source_input.source_log_path else None,
                "lineCount": len(normalized_lines),
                "sourceCount": len(source_entries),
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
        "input": {
            "sourceDir": str(DEFAULT_INPUT_DIR.relative_to(PROJECT_ROOT)),
            "sourceLogDir": str(DEFAULT_SOURCE_DIR.relative_to(PROJECT_ROOT)),
        },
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

    return manifest, systems, study_lines, graph, {**lookups, "buildReport": build_report}


def write_bundle(
    output_dir: Path,
    manifest: dict[str, Any],
    systems: dict[str, Any],
    study_lines: dict[str, Any],
    graph: dict[str, Any],
    lookups_with_report: dict[str, Any],
) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    build_report = lookups_with_report.pop("buildReport")
    write_json(output_dir / "manifest.json", manifest)
    write_json(output_dir / "systems.json", systems)
    write_json(output_dir / "study_lines.json", study_lines)
    write_json(output_dir / "graph.json", graph)
    write_json(output_dir / "lookups.json", lookups_with_report)
    write_json(output_dir / "build_report.json", build_report)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Compile generated opening authoring JSON into a runtime opening bundle.")
    parser.add_argument("--input-dir", default=str(DEFAULT_INPUT_DIR), help="Directory containing generated opening JSON files.")
    parser.add_argument("--source-dir", default=str(DEFAULT_SOURCE_DIR), help="Directory containing opening source logs.")
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR), help="Directory to write the compiled runtime bundle.")
    parser.add_argument("--fail-on-empty", action="store_true", help="Fail if no valid input files are found.")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    input_dir = Path(args.input_dir).resolve()
    source_dir = Path(args.source_dir).resolve()
    output_dir = Path(args.output_dir).resolve()

    if not input_dir.exists():
        print(f"Input directory does not exist: {input_dir}")
        return 1

    inputs, errors = load_source_inputs(input_dir, source_dir)
    if errors:
        print("Compilation aborted because one or more inputs failed validation:")
        for error in errors:
            print(f"  - {error}")
        return 1

    if not inputs and args.fail_on_empty:
        print(f"No valid input files found in {input_dir}")
        return 1

    manifest, systems, study_lines, graph, lookups_with_report = compile_runtime_bundle(inputs)
    manifest["input"] = {
        "sourceDir": str(input_dir.relative_to(PROJECT_ROOT)),
        "sourceLogDir": str(source_dir.relative_to(PROJECT_ROOT)),
    }
    manifest["output"] = {
        "bundleDir": str(output_dir.relative_to(PROJECT_ROOT)),
    }
    build_report = lookups_with_report.get("buildReport", {})
    if isinstance(build_report, dict):
        build_report["inputDir"] = str(input_dir.relative_to(PROJECT_ROOT))
        build_report["sourceDir"] = str(source_dir.relative_to(PROJECT_ROOT))
        build_report["outputDir"] = str(output_dir.relative_to(PROJECT_ROOT))
    write_bundle(output_dir, manifest, systems, study_lines, graph, lookups_with_report)

    print(f"Compiled runtime bundle written to {output_dir}")
    print(f"  Systems: {manifest['summary']['systemCount']}")
    print(f"  Lines:   {manifest['summary']['lineCount']}")
    print(f"  Nodes:   {manifest['summary']['nodeCount']}")
    print(f"  Steps:   {manifest['summary']['stepCount']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
