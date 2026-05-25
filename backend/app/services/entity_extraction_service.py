from __future__ import annotations

import re


ENTITY_PATTERNS: dict[str, list[re.Pattern[str]]] = {
    "steps": [
        re.compile(r"\b(\d{1,6})\s*(?:steps?|step)\b", re.IGNORECASE),
        re.compile(r"\bsteps?\s*(?:is|=|:)?\s*(\d{1,6})\b", re.IGNORECASE),
    ],
    "sleep": [
        re.compile(r"\b(\d{1,2}(?:\.\d+)?)\s*(?:hours?|hrs?|hr)\s*(?:of\s*)?sleep\b", re.IGNORECASE),
        re.compile(r"\bslept\s*(\d{1,2}(?:\.\d+)?)\s*(?:hours?|hrs?|hr)?\b", re.IGNORECASE),
        re.compile(r"\bsleep\s*(?:is|=|:)?\s*(\d{1,2}(?:\.\d+)?)\b", re.IGNORECASE),
    ],
    "calories": [
        re.compile(r"\b(\d{1,5}(?:\.\d+)?)\s*(?:k?cal|calories?)\b", re.IGNORECASE),
        re.compile(r"\bcalories?\s*(?:is|=|:)?\s*(\d{1,5}(?:\.\d+)?)\b", re.IGNORECASE),
    ],
    "mood": [
        re.compile(r"\bmood\s*(?:is|=|:)?\s*(\d(?:\.\d+)?)\b", re.IGNORECASE),
        re.compile(r"\bi\s*feel\s*(\d(?:\.\d+)?)\b", re.IGNORECASE),
    ],
}


def _cast_value(entity_name: str, raw_value: str) -> int | float:
    if entity_name in {"steps", "mood"}:
        return int(float(raw_value))
    return float(raw_value)


def _extract_first_match(text: str, entity_name: str) -> int | float | None:
    patterns = ENTITY_PATTERNS.get(entity_name, [])
    for pattern in patterns:
        match = pattern.search(text)
        if match:
            return _cast_value(entity_name, match.group(1))
    return None


def extract_health_entities(message: str) -> dict[str, int | float | None]:
    normalized_text = " ".join(message.strip().split())

    return {
        "steps": _extract_first_match(normalized_text, "steps"),
        "sleep": _extract_first_match(normalized_text, "sleep"),
        "calories": _extract_first_match(normalized_text, "calories"),
        "mood": _extract_first_match(normalized_text, "mood"),
    }
