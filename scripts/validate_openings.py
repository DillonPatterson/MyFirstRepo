from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Iterable

try:
    import chess
except ImportError:  # pragma: no cover - handled at runtime.
    chess = None


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_GENERATED_DIR = PROJECT_ROOT / "authoring" / "openings" / "generated"

ALLOWED_COLORS = {"white", "black"}
ALLOWED_PRIORITIES = {"high", "medium", "low"}
ALLOWED_LINE_STRENGTHS = {"core", "practical", "sideline", "dubious", "trap-only"}
ALLOWED_TAGS = {"theory", "plan", "rule", "trap", "core", "concept", "key"}
TOP_LEVEL_REQUIRED_KEYS = {"systemId", "name", "color", "priority", "lines"}
LINE_REQUIRED_KEYS = {
    "title",
    "badge",
    "tier",
    "lineStrength",
    "trainingPurpose",
    "moves",
    "transpositionNotes",
    "antiConfusionNotes",
}
MOVE_REQUIRED_KEYS = {"san", "comment", "tag"}


def load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def _is_non_empty_string(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def _validate_string_list(values: Any, label: str, errors: list[str]) -> None:
    if not isinstance(values, list):
        errors.append(f"{label} must be a list.")
        return
    for index, item in enumerate(values):
        if not _is_non_empty_string(item):
            errors.append(f"{label}[{index}] must be a non-empty string.")


def validate_opening_payload(payload: Any, source_path: str | None = None) -> list[str]:
    prefix = f"{source_path}: " if source_path else ""
    errors: list[str] = []

    if not isinstance(payload, dict):
        return [f"{prefix}Opening payload must be a JSON object."]

    missing_top_level = sorted(TOP_LEVEL_REQUIRED_KEYS - set(payload.keys()))
    if missing_top_level:
        errors.append(f"{prefix}Missing top-level keys: {', '.join(missing_top_level)}.")

    if not _is_non_empty_string(payload.get("systemId")):
        errors.append(f"{prefix}systemId must be a non-empty string.")
    if not _is_non_empty_string(payload.get("name")):
        errors.append(f"{prefix}name must be a non-empty string.")

    color = payload.get("color")
    if color not in ALLOWED_COLORS:
        errors.append(f"{prefix}color must be one of {sorted(ALLOWED_COLORS)}.")

    priority = payload.get("priority")
    if priority not in ALLOWED_PRIORITIES:
        errors.append(f"{prefix}priority must be one of {sorted(ALLOWED_PRIORITIES)}.")

    lines = payload.get("lines")
    if not isinstance(lines, list):
        errors.append(f"{prefix}lines must be a list.")
        return errors

    if not lines:
        errors.append(f"{prefix}lines must contain at least one line.")
        return errors

    for line_index, line in enumerate(lines):
        line_prefix = f"{prefix}lines[{line_index}]"
        if not isinstance(line, dict):
            errors.append(f"{line_prefix} must be an object.")
            continue

        missing_line_keys = sorted(LINE_REQUIRED_KEYS - set(line.keys()))
        if missing_line_keys:
            errors.append(f"{line_prefix} is missing keys: {', '.join(missing_line_keys)}.")

        for key in ("title", "badge", "trainingPurpose"):
            if not _is_non_empty_string(line.get(key)):
                errors.append(f"{line_prefix}.{key} must be a non-empty string.")

        tier = line.get("tier")
        if not isinstance(tier, int) or tier < 1:
            errors.append(f"{line_prefix}.tier must be an integer >= 1.")

        line_strength = line.get("lineStrength")
        if line_strength not in ALLOWED_LINE_STRENGTHS:
            errors.append(
                f"{line_prefix}.lineStrength must be one of {sorted(ALLOWED_LINE_STRENGTHS)}."
            )

        _validate_string_list(line.get("transpositionNotes"), f"{line_prefix}.transpositionNotes", errors)
        _validate_string_list(line.get("antiConfusionNotes"), f"{line_prefix}.antiConfusionNotes", errors)

        moves = line.get("moves")
        if not isinstance(moves, list):
            errors.append(f"{line_prefix}.moves must be a list.")
            continue
        if not moves:
            errors.append(f"{line_prefix}.moves must contain at least one move.")
            continue

        board = chess.Board() if chess is not None else None
        for move_index, move in enumerate(moves):
            move_prefix = f"{line_prefix}.moves[{move_index}]"
            if not isinstance(move, dict):
                errors.append(f"{move_prefix} must be an object.")
                continue

            missing_move_keys = sorted(MOVE_REQUIRED_KEYS - set(move.keys()))
            if missing_move_keys:
                errors.append(f"{move_prefix} is missing keys: {', '.join(missing_move_keys)}.")

            san = move.get("san")
            comment = move.get("comment")
            tag = move.get("tag")

            if not _is_non_empty_string(san):
                errors.append(f"{move_prefix}.san must be a non-empty string.")
            if not isinstance(comment, str):
                errors.append(f"{move_prefix}.comment must be a string.")
            if tag not in ALLOWED_TAGS:
                errors.append(f"{move_prefix}.tag must be one of {sorted(ALLOWED_TAGS)}.")

            if board is not None and _is_non_empty_string(san):
                try:
                    board.push_san(san.strip())
                except Exception as exc:  # pragma: no cover - depends on generated data.
                    errors.append(f"{move_prefix}.san '{san}' is illegal or invalid: {exc}.")

    return errors


def _iter_target_files(paths: list[str]) -> Iterable[Path]:
    if paths:
        for raw_path in paths:
            candidate = Path(raw_path).expanduser().resolve()
            if candidate.is_dir():
                yield from sorted(candidate.glob("*.json"))
            else:
                yield candidate
        return

    yield from sorted(DEFAULT_GENERATED_DIR.glob("*.json"))


def validate_file(path: Path) -> list[str]:
    try:
        payload = load_json(path)
    except FileNotFoundError:
        return [f"{path}: file not found."]
    except json.JSONDecodeError as exc:
        return [f"{path}: invalid JSON: {exc}."]

    return validate_opening_payload(payload, source_path=str(path))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate generated Chess Companion opening JSON files.")
    parser.add_argument(
        "paths",
        nargs="*",
        help="Optional files or directories to validate. Defaults to authoring/openings/generated/*.json",
    )
    args = parser.parse_args(argv)

    files = list(_iter_target_files(args.paths))
    if not files:
        print(f"No opening files found in {DEFAULT_GENERATED_DIR}")
        return 0

    total_errors = 0
    for file_path in files:
        file_errors = validate_file(file_path)
        if file_errors:
            total_errors += len(file_errors)
            print(f"[INVALID] {file_path}")
            for message in file_errors:
                print(f"  - {message}")
        else:
            print(f"[OK] {file_path}")

    if total_errors:
        print(f"\nValidation failed with {total_errors} error(s) across {len(files)} file(s).")
        return 1

    print(f"\nValidation passed for {len(files)} file(s).")
    if chess is None:
        print("Warning: python-chess is not installed, so SAN legality checks were skipped.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
