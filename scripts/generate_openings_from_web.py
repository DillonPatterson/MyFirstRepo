from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path
from string import Template
from typing import Any
from urllib.parse import parse_qs, unquote, urlparse

try:
    from anthropic import Anthropic
except ImportError:  # pragma: no cover - handled at runtime.
    Anthropic = None

try:
    import requests
except ImportError:  # pragma: no cover - handled at runtime.
    requests = None

try:
    from bs4 import BeautifulSoup
except ImportError:  # pragma: no cover - handled at runtime.
    BeautifulSoup = None

from validate_openings import validate_opening_payload


PROJECT_ROOT = Path(__file__).resolve().parent.parent
AUTHORING_ROOT = PROJECT_ROOT / "authoring" / "openings"
MANIFEST_PATH = AUTHORING_ROOT / "manifest.json"
GENERATED_DIR = AUTHORING_ROOT / "generated"
SOURCES_DIR = AUTHORING_ROOT / "sources"
FAILURE_LOG_PATH = AUTHORING_ROOT / "generation_failures.json"
PROMPT_TEMPLATE_PATH = PROJECT_ROOT / "scripts" / "prompt_template_web.txt"

ANTHROPIC_API_KEY = 
DEFAULT_MODEL = "claude-sonnet-4-5-20250929"
OVERWRITE_EXISTING = False
ENABLE_ANTHROPIC_WEB_SEARCH = True
ENABLE_ANTHROPIC_WEB_FETCH = False
MAX_RETRIES = 3
MAX_OUTPUT_TOKENS = 12000
MAX_FALLBACK_SEARCH_RESULTS = 10
MAX_FETCHED_SOURCES = 8
MAX_FETCH_CHARS_PER_SOURCE = 4500
MAX_GROUNDING_BUNDLE_CHARS = 26000
REQUEST_TIMEOUT_SECONDS = 45
RETRY_BACKOFF_SECONDS = 4.0
PLACEHOLDER_API_KEY = 
DUCKDUCKGO_HTML_SEARCH_URL = "https://duckduckgo.com/html/"
USER_AGENT = "ChessCompanionOpeningGenerator/1.0"

SYSTEM_PROMPT = (
    "You are a strict chess opening ingestion engine. "
    "Search or use provided source material, extract only supported opening lines, "
    "and return valid JSON only. Never invent unsupported moves, sources, or comments."
)


def require_dependency(name: str, dependency: Any) -> None:
    if dependency is None:
        print(
            f"Missing dependency '{name}'. Install it with: "
            "python -m pip install anthropic requests beautifulsoup4 python-chess"
        )
        raise SystemExit(2)


def normalize_whitespace(value: str) -> str:
    return " ".join(value.split())


def resolve_api_key() -> str:
    configured_key = ANTHROPIC_API_KEY.strip()
    env_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()

    if configured_key and configured_key != PLACEHOLDER_API_KEY:
        return configured_key
    if env_key:
        return env_key

    raise RuntimeError(
        "Anthropic API key not configured. Edit ANTHROPIC_API_KEY in "
        f"{Path(__file__).resolve()} or set the ANTHROPIC_API_KEY environment variable."
    )


def ensure_directories() -> None:
    GENERATED_DIR.mkdir(parents=True, exist_ok=True)
    SOURCES_DIR.mkdir(parents=True, exist_ok=True)


def load_manifest() -> list[dict[str, Any]]:
    with MANIFEST_PATH.open("r", encoding="utf-8") as handle:
        payload = json.load(handle)

    openings = payload.get("openings", payload) if isinstance(payload, dict) else payload
    if not isinstance(openings, list) or not openings:
        raise ValueError(f"{MANIFEST_PATH} must contain a non-empty 'openings' array.")

    required_fields = {"systemId", "name", "color", "priority", "targetLineCount"}
    validated: list[dict[str, Any]] = []
    for index, opening in enumerate(openings):
        if not isinstance(opening, dict):
            raise ValueError(f"manifest entry {index} must be an object.")
        missing = required_fields - set(opening.keys())
        if missing:
            raise ValueError(f"manifest entry {index} is missing keys: {sorted(missing)}")
        validated.append(opening)
    return validated


def load_prompt_template() -> Template:
    return Template(PROMPT_TEMPLATE_PATH.read_text(encoding="utf-8"))


def infer_source_type(url: str) -> str:
    lowered = url.lower()
    if "youtube.com" in lowered or "youtu.be" in lowered:
        return "video"
    if "lichess.org/study" in lowered:
        return "study"
    if any(token in lowered for token in ("365chess", "chessgames", "lichess.org/opening")):
        return "database"
    if any(token in lowered for token in ("blog", "news", "article")):
        return "article"
    if lowered.endswith(".html") or lowered.startswith("http"):
        return "website"
    return "other"


def decode_search_result_url(raw_url: str) -> str:
    if not raw_url:
        return ""
    if raw_url.startswith("//"):
        raw_url = "https:" + raw_url
    if "duckduckgo.com/l/" not in raw_url:
        return raw_url

    parsed = urlparse(raw_url)
    query = parse_qs(parsed.query)
    uddg = query.get("uddg")
    if uddg:
        return unquote(uddg[0])
    return raw_url


def search_duckduckgo(query: str, max_results: int) -> list[dict[str, str]]:
    require_dependency("requests", requests)
    require_dependency("beautifulsoup4", BeautifulSoup)

    response = requests.get(
        DUCKDUCKGO_HTML_SEARCH_URL,
        params={"q": query},
        headers={"User-Agent": USER_AGENT},
        timeout=REQUEST_TIMEOUT_SECONDS,
    )
    response.raise_for_status()

    soup = BeautifulSoup(response.text, "html.parser")
    results: list[dict[str, str]] = []
    for anchor in soup.select("a.result__a"):
        title = normalize_whitespace(anchor.get_text(" ", strip=True))
        url = decode_search_result_url(anchor.get("href", "").strip())
        if not title or not url.startswith("http"):
            continue
        results.append(
            {
                "title": title,
                "url": url,
                "type": infer_source_type(url),
                "notes": f"Found via DuckDuckGo query: {query}",
            }
        )
        if len(results) >= max_results:
            break
    return results


def fetch_page_excerpt(url: str) -> str:
    require_dependency("requests", requests)
    require_dependency("beautifulsoup4", BeautifulSoup)

    response = requests.get(url, headers={"User-Agent": USER_AGENT}, timeout=REQUEST_TIMEOUT_SECONDS)
    response.raise_for_status()
    content_type = response.headers.get("content-type", "").lower()
    if "text/html" not in content_type and "text/plain" not in content_type:
        return ""

    soup = BeautifulSoup(response.text, "html.parser")
    for tag in soup(["script", "style", "noscript", "svg"]):
        tag.decompose()
    text = normalize_whitespace(" ".join(soup.stripped_strings))
    return text[:MAX_FETCH_CHARS_PER_SOURCE]


def build_grounding_bundle(opening: dict[str, Any]) -> tuple[list[dict[str, str]], str]:
    search_queries = [
        f"{opening['name']} chess opening main line practical ideas",
        f"{opening['name']} chess opening theory lichess study",
        f"{opening['name']} chess opening chess.com wiki lines",
    ]

    discovered: list[dict[str, str]] = []
    seen_urls: set[str] = set()
    for query in search_queries:
        for result in search_duckduckgo(query, max_results=MAX_FALLBACK_SEARCH_RESULTS):
            if result["url"] in seen_urls:
                continue
            seen_urls.add(result["url"])
            discovered.append(result)
            if len(discovered) >= MAX_FETCHED_SOURCES:
                break
        if len(discovered) >= MAX_FETCHED_SOURCES:
            break

    bundled_sources: list[dict[str, str]] = []
    for source in discovered:
        excerpt = ""
        try:
            excerpt = fetch_page_excerpt(source["url"])
        except Exception as exc:
            source["notes"] = f"{source['notes']}; fetch failed: {exc}"
        bundled_source = dict(source)
        if excerpt:
            bundled_source["excerpt"] = excerpt
        bundled_sources.append(bundled_source)

    grounding_bundle = {
        "requestedOpening": opening,
        "fetchedSources": bundled_sources,
        "instructions": [
            "Use these fetched sources as grounding when tool-based web search or web fetch is unavailable.",
            "If sources conflict, prefer reputable explanatory sources over random forum posts.",
            "If source support is weak, reduce scope and say so in generationNotes.",
        ],
    }
    grounding_text = json.dumps(grounding_bundle, indent=2, ensure_ascii=False)
    return discovered, grounding_text[:MAX_GROUNDING_BUNDLE_CHARS]


def build_prompt(template: Template, opening: dict[str, Any], grounding_bundle: str) -> str:
    return template.substitute(
        system_id=opening["systemId"],
        name=opening["name"],
        color=opening["color"],
        priority=opening["priority"],
        target_line_count=str(opening["targetLineCount"]),
        grounding_bundle=grounding_bundle,
    )


def serialize_content_block(block: Any) -> dict[str, Any]:
    if hasattr(block, "model_dump"):
        return block.model_dump(exclude_none=True)
    if isinstance(block, dict):
        return block
    serialized: dict[str, Any] = {}
    for attribute in ("type", "text", "name", "id", "input", "content"):
        if hasattr(block, attribute):
            serialized[attribute] = getattr(block, attribute)
    return serialized


def extract_text_from_response(response: Any) -> str:
    chunks: list[str] = []
    for block in getattr(response, "content", []):
        block_type = getattr(block, "type", None) or (block.get("type") if isinstance(block, dict) else None)
        if block_type == "text":
            text = getattr(block, "text", None) if not isinstance(block, dict) else block.get("text")
            if text:
                chunks.append(text)
    return "\n".join(chunks).strip()


def extract_json_payload(raw_text: str) -> dict[str, Any]:
    raw_text = raw_text.strip()
    try:
        return json.loads(raw_text)
    except json.JSONDecodeError:
        start = raw_text.find("{")
        end = raw_text.rfind("}")
        if start == -1 or end == -1 or end <= start:
            raise
        return json.loads(raw_text[start : end + 1])


def create_client() -> Any:
    require_dependency("anthropic", Anthropic)
    return Anthropic(api_key=resolve_api_key())


def is_rate_limited_error(exc: Exception) -> bool:
    lowered = str(exc).lower()
    return "429" in lowered or "rate limit" in lowered or "rate_limit" in lowered


def create_message(client: Any, *, use_beta: bool, betas: list[str], **kwargs: Any) -> Any:
    if use_beta:
        return client.beta.messages.create(**kwargs, betas=betas)
    return client.messages.create(**kwargs)


def create_message_with_backoff(
    client: Any,
    *,
    use_beta: bool,
    betas: list[str],
    request_label: str,
    **kwargs: Any,
) -> Any:
    last_error: Exception | None = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            return create_message(client, use_beta=use_beta, betas=betas, **kwargs)
        except Exception as exc:
            last_error = exc
            if not is_rate_limited_error(exc) or attempt >= MAX_RETRIES:
                raise
            delay_seconds = RETRY_BACKOFF_SECONDS * attempt
            print(f"  {request_label} rate limited. Retrying in {delay_seconds:.1f}s...")
            time.sleep(delay_seconds)
    if last_error:
        raise last_error
    raise RuntimeError(f"{request_label} failed without returning a response.")


def build_tools(enable_web_search: bool, enable_web_fetch: bool) -> tuple[list[dict[str, Any]], list[str]]:
    tools: list[dict[str, Any]] = []
    betas: list[str] = []
    if enable_web_search:
        tools.append({"type": "web_search_20250305", "name": "web_search", "max_uses": 4})
    if enable_web_fetch:
        tools.append({"type": "web_fetch_20250910", "name": "web_fetch"})
        betas.append("web-fetch-2025-09-10")
    return tools, betas


def run_claude_request(
    client: Any,
    model: str,
    prompt: str,
    *,
    enable_web_search: bool,
    enable_web_fetch: bool,
) -> tuple[Any, bool]:
    tools, betas = build_tools(enable_web_search=enable_web_search, enable_web_fetch=enable_web_fetch)
    create_kwargs = {
        "model": model,
        "max_tokens": MAX_OUTPUT_TOKENS,
        "system": SYSTEM_PROMPT,
        "messages": [{"role": "user", "content": prompt}],
    }
    if tools:
        create_kwargs["tools"] = tools

    try:
        response = create_message_with_backoff(
            client,
            use_beta=bool(betas),
            betas=betas,
            request_label="Tool-enabled Claude request" if tools else "Claude request",
            **create_kwargs,
        )
        return response, bool(tools)
    except Exception as exc:
        if tools:
            print(f"  Tool-enabled Claude request failed, falling back to grounded prompt only: {exc}")
            fallback_response = create_message_with_backoff(
                client,
                use_beta=False,
                betas=[],
                request_label="Fallback Claude request",
                model=model,
                max_tokens=MAX_OUTPUT_TOKENS,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": prompt}],
            )
            return fallback_response, False
        raise


def continue_if_paused(
    client: Any,
    model: str,
    initial_response: Any,
    *,
    prompt: str,
    enable_web_search: bool,
    enable_web_fetch: bool,
) -> Any:
    response = initial_response
    if getattr(response, "stop_reason", None) != "pause_turn":
        return response

    tools, betas = build_tools(enable_web_search=enable_web_search, enable_web_fetch=enable_web_fetch)
    messages: list[dict[str, Any]] = [{"role": "user", "content": prompt}]
    for _ in range(3):
        messages.append(
            {
                "role": "assistant",
                "content": [serialize_content_block(block) for block in getattr(response, "content", [])],
            }
        )
        messages.append(
            {
                "role": "user",
                "content": "Continue the same task and return the complete JSON object only.",
            }
        )
        create_kwargs = {
            "model": model,
            "max_tokens": MAX_OUTPUT_TOKENS,
            "system": SYSTEM_PROMPT,
            "messages": messages,
        }
        if tools:
            create_kwargs["tools"] = tools
        response = create_message_with_backoff(
            client,
            use_beta=bool(betas),
            betas=betas,
            request_label="Paused-turn continuation",
            **create_kwargs,
        )
        if getattr(response, "stop_reason", None) != "pause_turn":
            return response
    return response


def dedupe_string_list(items: list[str]) -> list[str]:
    deduped: list[str] = []
    seen: set[str] = set()
    for item in items:
        if not isinstance(item, str):
            continue
        normalized = item.strip()
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        deduped.append(normalized)
    return deduped


def merge_sources(model_sources: list[dict[str, Any]], fetched_sources: list[dict[str, str]]) -> list[dict[str, str]]:
    if not isinstance(model_sources, list):
        model_sources = []
    if not isinstance(fetched_sources, list):
        fetched_sources = []
    merged: list[dict[str, str]] = []
    seen_urls: set[str] = set()
    for raw_source in list(model_sources or []) + list(fetched_sources or []):
        if not isinstance(raw_source, dict):
            continue
        url = str(raw_source.get("url", "")).strip()
        title = str(raw_source.get("title", "")).strip()
        if not url or url in seen_urls:
            continue
        seen_urls.add(url)
        merged.append(
            {
                "title": title or url,
                "url": url,
                "type": str(raw_source.get("type", infer_source_type(url))).strip() or infer_source_type(url),
                "notes": str(raw_source.get("notes", "")).strip(),
            }
        )
    return merged


def validate_combined_response(payload: dict[str, Any], opening: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any], list[str]]:
    errors: list[str] = []
    if not isinstance(payload, dict):
        return {}, {}, ["Claude response must be a JSON object."]

    opening_payload = payload.get("opening")
    source_log = payload.get("sourceLog")
    if not isinstance(opening_payload, dict):
        errors.append("Missing or invalid 'opening' object.")
    if not isinstance(source_log, dict):
        errors.append("Missing or invalid 'sourceLog' object.")
    if errors:
        return {}, {}, errors

    opening_payload["systemId"] = opening["systemId"]
    opening_payload["name"] = opening["name"]
    opening_payload["color"] = opening["color"]
    opening_payload["priority"] = opening["priority"]

    source_log["systemId"] = opening["systemId"]
    source_log["name"] = opening["name"]
    source_log.setdefault("sources", [])
    generation_notes = source_log.get("generationNotes", [])
    if not isinstance(generation_notes, list):
        generation_notes = [str(generation_notes)]
    source_log["generationNotes"] = dedupe_string_list(generation_notes)

    errors.extend(validate_opening_payload(opening_payload))

    sources = source_log.get("sources")
    if not isinstance(sources, list):
        errors.append("sourceLog.sources must be a list.")
    else:
        for index, source in enumerate(sources):
            if not isinstance(source, dict):
                errors.append(f"sourceLog.sources[{index}] must be an object.")
                continue
            for key in ("title", "url", "type", "notes"):
                if not isinstance(source.get(key), str):
                    errors.append(f"sourceLog.sources[{index}].{key} must be a string.")

    return opening_payload, source_log, errors


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2, ensure_ascii=False)
        handle.write("\n")


def save_failure_log(failures: list[dict[str, Any]]) -> None:
    if failures:
        write_json(FAILURE_LOG_PATH, failures)
    elif FAILURE_LOG_PATH.exists():
        FAILURE_LOG_PATH.unlink()


def generate_opening(
    client: Any,
    template: Template,
    opening: dict[str, Any],
    *,
    model: str,
    enable_web_search: bool,
    enable_web_fetch: bool,
) -> tuple[dict[str, Any], dict[str, Any]]:
    fetched_sources, grounding_bundle = build_grounding_bundle(opening)
    prompt = build_prompt(template, opening, grounding_bundle)
    validation_feedback = ""

    for attempt in range(1, MAX_RETRIES + 1):
        print(f"  Attempt {attempt}/{MAX_RETRIES}")
        attempt_prompt = prompt
        if validation_feedback:
            attempt_prompt += (
                "\n\nPrevious attempt failed validation. Fix these exact issues and regenerate the full JSON object only:\n"
                + validation_feedback
            )

        response, used_tools = run_claude_request(
            client,
            model,
            attempt_prompt,
            enable_web_search=enable_web_search,
            enable_web_fetch=enable_web_fetch,
        )
        response = continue_if_paused(
            client,
            model,
            response,
            prompt=attempt_prompt,
            enable_web_search=enable_web_search and used_tools,
            enable_web_fetch=enable_web_fetch and used_tools,
        )
        raw_text = extract_text_from_response(response)
        if not raw_text:
            validation_feedback = "Claude returned no text content."
            continue

        try:
            combined_payload = extract_json_payload(raw_text)
        except Exception as exc:
            validation_feedback = f"Response was not valid JSON: {exc}"
            continue

        opening_payload, source_log, errors = validate_combined_response(combined_payload, opening)
        source_log["sources"] = merge_sources(source_log.get("sources", []), fetched_sources)
        notes = list(source_log.get("generationNotes", []))
        notes.append("Anthropic web search tool used." if used_tools else "Used fallback grounded prompt without Anthropic web tools.")
        if fetched_sources:
            notes.append(f"Fetched {len(fetched_sources)} source page(s) locally for grounding and source logging.")
        source_log["generationNotes"] = dedupe_string_list(notes)

        if errors:
            validation_feedback = "\n".join(f"- {error}" for error in errors)
            continue
        return opening_payload, source_log

    raise RuntimeError(validation_feedback or "Generation failed after all retries.")


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate Chess Companion opening JSON files from web-grounded Claude prompts.")
    parser.add_argument("--system-id", help="Generate only the matching opening system.")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing generated files.")
    parser.add_argument("--model", default=DEFAULT_MODEL, help=f"Anthropic model to use. Default: {DEFAULT_MODEL}")
    parser.add_argument("--max-openings", type=int, help="Optional limit on the number of openings generated in this run.")
    parser.add_argument("--no-web-search", action="store_true", help="Disable Anthropic web search even if configured.")
    parser.add_argument("--enable-web-fetch", action="store_true", help="Enable Anthropic web fetch beta tool.")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    require_dependency("anthropic", Anthropic)
    require_dependency("requests", requests)
    require_dependency("beautifulsoup4", BeautifulSoup)

    ensure_directories()
    template = load_prompt_template()
    manifest = load_manifest()
    client = create_client()

    filtered_manifest = manifest
    if args.system_id:
        filtered_manifest = [item for item in manifest if item["systemId"] == args.system_id]
        if not filtered_manifest:
            print(f"No manifest entry found for systemId '{args.system_id}'.")
            return 1
    if args.max_openings is not None:
        filtered_manifest = filtered_manifest[: args.max_openings]

    overwrite = args.overwrite or OVERWRITE_EXISTING
    enable_web_search = ENABLE_ANTHROPIC_WEB_SEARCH and not args.no_web_search
    enable_web_fetch = ENABLE_ANTHROPIC_WEB_FETCH or args.enable_web_fetch

    failures: list[dict[str, Any]] = []
    for index, opening in enumerate(filtered_manifest, start=1):
        system_id = opening["systemId"]
        output_path = GENERATED_DIR / f"{system_id}_source.json"
        source_log_path = SOURCES_DIR / f"{system_id}_sources.json"

        print(f"[{index}/{len(filtered_manifest)}] {system_id} - {opening['name']}")
        if not overwrite and output_path.exists() and source_log_path.exists():
            print("  Skipping because output files already exist. Use --overwrite to regenerate.")
            continue

        try:
            opening_payload, source_log = generate_opening(
                client,
                template,
                opening,
                model=args.model,
                enable_web_search=enable_web_search,
                enable_web_fetch=enable_web_fetch,
            )
            write_json(output_path, opening_payload)
            write_json(source_log_path, source_log)
            print(f"  Saved {output_path.name} and {source_log_path.name}")
            time.sleep(1.0)
        except Exception as exc:
            failure = {"systemId": system_id, "name": opening["name"], "error": str(exc)}
            failures.append(failure)
            print(f"  FAILED: {exc}")

    save_failure_log(failures)
    if failures:
        print(f"\nGeneration finished with {len(failures)} failure(s). See {FAILURE_LOG_PATH}")
        return 1

    print("\nGeneration finished successfully.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
