from __future__ import annotations

import argparse
import copy
import json
import sys
from pathlib import Path
from typing import Any

from validate_openings import validate_opening_payload


PROJECT_ROOT = Path(__file__).resolve().parent.parent
AUTHORING_ROOT = PROJECT_ROOT / "authoring" / "openings"
GENERATED_DIR = AUTHORING_ROOT / "generated"
SOURCES_DIR = AUTHORING_ROOT / "sources"

LINE_STRENGTH_ORDER = {
    "core": 5,
    "practical": 4,
    "sideline": 3,
    "dubious": 2,
    "trap-only": 1,
}


def load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2, ensure_ascii=False)
        handle.write("\n")


def dedupe_strings(items: list[str]) -> list[str]:
    seen: set[str] = set()
    deduped: list[str] = []
    for item in items:
        if not isinstance(item, str):
            continue
        normalized = item.strip()
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        deduped.append(normalized)
    return deduped


def line_key(line: dict[str, Any]) -> tuple[str, ...]:
    return tuple(str(move.get("san", "")).strip() for move in line.get("moves", []))


def move_comment_score(move: dict[str, Any]) -> int:
    return len(str(move.get("comment", "")).strip())


def line_score(line: dict[str, Any]) -> tuple[int, int, int]:
    strength = LINE_STRENGTH_ORDER.get(str(line.get("lineStrength", "")).strip(), 0)
    comments = sum(move_comment_score(move) for move in line.get("moves", []))
    notes = len(line.get("transpositionNotes", [])) + len(line.get("antiConfusionNotes", []))
    return (strength, comments, notes)


def merge_move_entries(base_move: dict[str, Any], candidate_move: dict[str, Any]) -> dict[str, Any]:
    merged = copy.deepcopy(base_move)
    if move_comment_score(candidate_move) > move_comment_score(base_move):
        merged["comment"] = candidate_move.get("comment", merged.get("comment", ""))
    if not merged.get("tag") and candidate_move.get("tag"):
        merged["tag"] = candidate_move["tag"]
    return merged


def merge_line_entries(base_line: dict[str, Any], candidate_line: dict[str, Any]) -> dict[str, Any]:
    preferred = copy.deepcopy(base_line)
    alternate = candidate_line
    if line_score(candidate_line) > line_score(base_line):
        preferred, alternate = copy.deepcopy(candidate_line), base_line

    for field in ("title", "badge", "trainingPurpose", "lineStrength"):
        if not preferred.get(field) and alternate.get(field):
            preferred[field] = alternate[field]

    if not isinstance(preferred.get("tier"), int) and isinstance(alternate.get("tier"), int):
        preferred["tier"] = alternate["tier"]
    elif isinstance(preferred.get("tier"), int) and isinstance(alternate.get("tier"), int):
        preferred["tier"] = min(preferred["tier"], alternate["tier"])

    preferred["transpositionNotes"] = dedupe_strings(
        list(preferred.get("transpositionNotes", [])) + list(alternate.get("transpositionNotes", []))
    )
    preferred["antiConfusionNotes"] = dedupe_strings(
        list(preferred.get("antiConfusionNotes", [])) + list(alternate.get("antiConfusionNotes", []))
    )

    merged_moves: list[dict[str, Any]] = []
    base_moves = preferred.get("moves", [])
    alt_moves = alternate.get("moves", [])
    for index, move in enumerate(base_moves):
        candidate_move = alt_moves[index] if index < len(alt_moves) else {}
        merged_moves.append(merge_move_entries(move, candidate_move))
    preferred["moves"] = merged_moves
    return preferred


def merge_source_logs(source_logs: list[dict[str, Any]], system_id: str, name: str) -> dict[str, Any]:
    merged_sources: list[dict[str, str]] = []
    seen_urls: set[str] = set()
    generation_notes: list[str] = []
    for source_log in source_logs:
        generation_notes.extend(source_log.get("generationNotes", []))
        for source in source_log.get("sources", []):
            if not isinstance(source, dict):
                continue
            url = str(source.get("url", "")).strip()
            if not url or url in seen_urls:
                continue
            seen_urls.add(url)
            merged_sources.append(
                {
                    "title": str(source.get("title", "")).strip() or url,
                    "url": url,
                    "type": str(source.get("type", "website")).strip() or "website",
                    "notes": str(source.get("notes", "")).strip(),
                }
            )
    return {
        "systemId": system_id,
        "name": name,
        "sources": merged_sources,
        "generationNotes": dedupe_strings(generation_notes),
    }


def merge_openings(openings: list[dict[str, Any]]) -> dict[str, Any]:
    merged = copy.deepcopy(openings[0])
    merged["lines"] = []
    keyed_lines: dict[tuple[str, ...], dict[str, Any]] = {}

    for opening in openings:
        for line in opening.get("lines", []):
            key = line_key(line)
            if not key:
                continue
            if key in keyed_lines:
                keyed_lines[key] = merge_line_entries(keyed_lines[key], line)
            else:
                keyed_lines[key] = copy.deepcopy(line)

    merged["lines"] = sorted(
        keyed_lines.values(),
        key=lambda line: (int(line.get("tier", 99)), -line_score(line)[0], line.get("title", "")),
    )
    return merged


def infer_input_files(system_id: str) -> list[Path]:
    pattern = f"{system_id}*.json"
    files = []
    for candidate in GENERATED_DIR.glob(pattern):
        if candidate.name.endswith("_merged.json"):
            continue
        files.append(candidate)
    return sorted(files)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Merge generated Chess Companion opening JSON files.")
    parser.add_argument("--system-id", required=True, help="System ID to merge.")
    parser.add_argument("--inputs", nargs="*", help="Optional explicit input JSON files.")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite merged output files.")
    parser.add_argument(
        "--output",
        help="Optional explicit merged opening output path. Defaults to authoring/openings/generated/{systemId}_merged.json",
    )
    parser.add_argument(
        "--source-output",
        help="Optional explicit merged source log output path. Defaults to authoring/openings/sources/{systemId}_merged_sources.json",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    input_files = [Path(path).resolve() for path in args.inputs] if args.inputs else infer_input_files(args.system_id)
    if len(input_files) < 1:
        print(f"No input files found for systemId '{args.system_id}'.")
        return 1

    output_path = Path(args.output).resolve() if args.output else GENERATED_DIR / f"{args.system_id}_merged.json"
    source_output_path = (
        Path(args.source_output).resolve()
        if args.source_output
        else SOURCES_DIR / f"{args.system_id}_merged_sources.json"
    )
    if not args.overwrite and (output_path.exists() or source_output_path.exists()):
        print("Merged output already exists. Use --overwrite to replace it.")
        return 1

    openings: list[dict[str, Any]] = []
    source_logs: list[dict[str, Any]] = []
    for input_path in input_files:
        payload = load_json(input_path)
        errors = validate_opening_payload(payload, source_path=str(input_path))
        if errors:
            print(f"Input file {input_path} is invalid:")
            for error in errors:
                print(f"  - {error}")
            return 1
        if payload.get("systemId") != args.system_id:
            print(f"Input file {input_path} has systemId '{payload.get('systemId')}', expected '{args.system_id}'.")
            return 1
        openings.append(payload)

        source_log_path = SOURCES_DIR / f"{input_path.stem.replace('_source', '')}_sources.json"
        if source_log_path.exists():
            source_logs.append(load_json(source_log_path))

    merged_opening = merge_openings(openings)
    merged_errors = validate_opening_payload(merged_opening, source_path=str(output_path))
    if merged_errors:
        print("Merged opening failed validation:")
        for error in merged_errors:
            print(f"  - {error}")
        return 1

    merged_source_log = merge_source_logs(
        source_logs,
        system_id=merged_opening["systemId"],
        name=merged_opening["name"],
    )

    write_json(output_path, merged_opening)
    write_json(source_output_path, merged_source_log)
    print(f"Merged opening written to {output_path}")
    print(f"Merged source log written to {source_output_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
