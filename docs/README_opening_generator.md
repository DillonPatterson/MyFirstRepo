# Opening Generator

This project includes a plain-Python opening ingestion pipeline that asks Claude to gather and convert web-grounded opening material into Chess Companion authoring JSON files.

## Folder layout

```text
authoring/
  openings/
    manifest.json
    generated/
    sources/

scripts/
  generate_openings_from_web.py
  compile_openings_runtime.py
  validate_openings.py
  merge_openings.py
  prompt_template_web.txt
```

## Dependencies

Install the required packages:

```powershell
python -m pip install anthropic requests beautifulsoup4 python-chess
```

## API key setup

Primary editable location:

- File: `scripts/generate_openings_from_web.py`
- Constant: `ANTHROPIC_API_KEY = "sk-ant-api03-..."`

Behavior:

- If you replace that placeholder with your real key, the script uses it directly.
- If you leave the placeholder unchanged, the script falls back to the `ANTHROPIC_API_KEY` environment variable.

Example environment variable setup in PowerShell:

```powershell
$env:ANTHROPIC_API_KEY="your-real-key-here"
```

## Manifest

The manifest lives at `authoring/openings/manifest.json` and lists the opening systems to generate.

Each entry uses:

- `systemId`
- `name`
- `color`
- `priority`
- `targetLineCount`

## Generation

Generate all openings:

```powershell
python scripts/generate_openings_from_web.py
```

Generate one opening:

```powershell
python scripts/generate_openings_from_web.py --system-id sicilian_defense
```

Regenerate and overwrite existing files:

```powershell
python scripts/generate_openings_from_web.py --overwrite
```

Disable Anthropic web search and use only the local search/fetch grounding fallback:

```powershell
python scripts/generate_openings_from_web.py --no-web-search
```

Enable Anthropic web fetch beta in addition to web search:

```powershell
python scripts/generate_openings_from_web.py --enable-web-fetch
```

## Output locations

Generated authoring JSON:

- `authoring/openings/generated/{systemId}_source.json`

Source logs:

- `authoring/openings/sources/{systemId}_sources.json`

If generation failures occur, the script also writes:

- `authoring/openings/generation_failures.json`

## Validation

Validate all generated openings:

```powershell
python scripts/validate_openings.py
```

Validate a specific file or directory:

```powershell
python scripts/validate_openings.py authoring/openings/generated
```

Validation checks:

- required top-level keys
- line and move structure
- allowed enums for `color`, `priority`, `lineStrength`, and `tag`
- SAN playback legality using `python-chess` when installed

## Runtime compilation

The live app still uses `database.js` and `data/database.json`.

Separately, this repo now includes a compiler that turns generated authoring JSON into a stable runtime bundle for future app migration:

```powershell
python scripts/compile_openings_runtime.py
```

Default output folder:

- `data/openings/runtime/`

Bundle files:

- `manifest.json`
- `systems.json`
- `study_lines.json`
- `graph.json`
- `lookups.json`
- `build_report.json`

Runtime bundle purpose:

- `systems.json`: compact system metadata for menus and filtering
- `study_lines.json`: study-oriented line/step structure derived from authoring JSON
- `graph.json`: FEN-indexed graph for future `RepertoireTree` hydration
- `lookups.json`: system FEN lookup tables and root move indexes
- `build_report.json`: compiler diagnostics and input provenance

This runtime bundle does not replace the live app yet. It exists as a validated migration target alongside the legacy `database.js` path.

## Merging

Merge multiple generated files for one system:

```powershell
python scripts/merge_openings.py --system-id sicilian_defense --overwrite
```

Optional explicit input files:

```powershell
python scripts/merge_openings.py --system-id sicilian_defense --inputs `
  authoring/openings/generated/sicilian_defense_source.json `
  authoring/openings/generated/sicilian_defense_alt_source.json `
  --overwrite
```

Default merge outputs:

- `authoring/openings/generated/{systemId}_merged.json`
- `authoring/openings/sources/{systemId}_merged_sources.json`

## Web grounding behavior

The generator prefers Anthropic's official web search tool and can optionally use the Anthropic web fetch beta tool.

If tool access is unavailable in your Anthropic setup, the script falls back to:

1. DuckDuckGo HTML search
2. direct page fetch with `requests`
3. extracted page text included in the Claude prompt

This keeps the source log grounded and avoids unsupported memory-only generation.

## Important content rule

The prompt explicitly instructs Claude to:

- search for reputable sources
- only use supported lines
- avoid inventing unsupported branches
- note uncertainty instead of hallucinating
- prefer practical training lines

If source support is weak, the model should reduce scope instead of filling gaps from memory.
