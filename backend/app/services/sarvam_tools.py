import base64
import logging
from io import BytesIO
from typing import Any

import httpx
from sarvamai import SarvamAI
from sarvamai.core.api_error import ApiError

from app.config import settings

logger = logging.getLogger(__name__)
SARVAM_BASE_URL = "https://api.sarvam.ai"
REQUEST_TIMEOUT = 60.0


class SarvamNotConfiguredError(Exception):
    pass


class SarvamProviderError(Exception):
    def __init__(self, status_code: int | None = None) -> None:
        self.status_code = status_code


def _api_key() -> str:
    if not settings.sarvam_api_key:
        raise SarvamNotConfiguredError
    return settings.sarvam_api_key


def _headers() -> dict[str, str]:
    return {"api-subscription-key": _api_key()}


def _post_json(path: str, payload: dict[str, Any]) -> dict[str, Any]:
    try:
        response = httpx.post(
            f"{SARVAM_BASE_URL}{path}",
            headers={**_headers(), "Content-Type": "application/json"},
            json=payload,
            timeout=REQUEST_TIMEOUT,
        )
        response.raise_for_status()
        data = response.json()
        if not isinstance(data, dict):
            raise SarvamProviderError
        return data
    except httpx.HTTPStatusError as exc:
        logger.warning("Sarvam endpoint %s returned HTTP %s.", path, exc.response.status_code)
        raise SarvamProviderError(exc.response.status_code) from exc
    except (httpx.HTTPError, ValueError) as exc:
        logger.warning("Sarvam endpoint %s failed (%s).", path, type(exc).__name__)
        raise SarvamProviderError from exc


def transcribe_audio(
    filename: str,
    content: bytes,
    content_type: str,
    *,
    language_code: str,
    mode: str,
) -> dict[str, Any]:
    try:
        response = httpx.post(
            f"{SARVAM_BASE_URL}/speech-to-text",
            headers=_headers(),
            files={"file": (filename, content, content_type)},
            data={"model": "saaras:v4", "language_code": language_code, "mode": mode},
            timeout=REQUEST_TIMEOUT,
        )
        response.raise_for_status()
        data = response.json()
        if not isinstance(data, dict) or not data.get("transcript"):
            raise SarvamProviderError
        return {"model": "saaras:v4", **data}
    except httpx.HTTPStatusError as exc:
        logger.warning("Sarvam speech-to-text returned HTTP %s.", exc.response.status_code)
        raise SarvamProviderError(exc.response.status_code) from exc
    except (httpx.HTTPError, ValueError) as exc:
        logger.warning("Sarvam speech-to-text failed (%s).", type(exc).__name__)
        raise SarvamProviderError from exc


def synthesize_speech(
    text: str,
    *,
    language_code: str,
    speaker: str,
    pace: float,
) -> dict[str, Any]:
    result = _post_json(
        "/text-to-speech",
        {
            "text": text,
            "language_code": language_code,
            "model": "bulbul:v4-flash",
            "speaker": speaker,
            "pace": pace,
            "output_audio_codec": "wav",
        },
    )
    audios = result.get("audios")
    if not isinstance(audios, list) or not audios or not isinstance(audios[0], str):
        raise SarvamProviderError
    return {
        "model": "bulbul:v4-flash",
        "request_id": result.get("request_id"),
        "audio_base64": audios[0],
        "audio_format": "wav",
    }


def translate_text(
    text: str,
    *,
    source_language_code: str,
    target_language_code: str,
    mode: str,
) -> dict[str, Any]:
    result = _post_json(
        "/translate",
        {
            "input": text,
            "source_language_code": source_language_code,
            "target_language_code": target_language_code,
            "model": "mayura:v1",
            "mode": mode,
        },
    )
    translated = result.get("translated_text")
    if not isinstance(translated, str) or not translated.strip():
        raise SarvamProviderError
    return {"model": "mayura:v1", **result}


def start_document_parse(
    filename: str,
    content: bytes,
    content_type: str,
    *,
    language: str,
) -> dict[str, Any]:
    _api_key()
    client = SarvamAI(api_subscription_key=settings.sarvam_api_key, timeout=REQUEST_TIMEOUT)
    try:
        job = client.doc_ai.parse(
            file=[(filename, BytesIO(content), content_type)],
            language=language,
            output_format="md",
        )
        job_id = getattr(job, "job_id", None)
        if not job_id:
            raise SarvamProviderError
        return {"job_id": job_id, "status": getattr(job, "status", "accepted"), "model": "sarvam-vision"}
    except ApiError as exc:
        logger.warning("Sarvam Document AI submission returned HTTP %s.", exc.status_code)
        raise SarvamProviderError(exc.status_code) from exc
    except SarvamProviderError:
        raise
    except Exception as exc:
        logger.warning("Sarvam Document AI submission failed (%s).", type(exc).__name__)
        raise SarvamProviderError from exc


def get_document_parse_status(job_id: str) -> dict[str, Any]:
    _api_key()
    client = SarvamAI(api_subscription_key=settings.sarvam_api_key, timeout=REQUEST_TIMEOUT)
    try:
        status = client.doc_ai.get_status(job_id=job_id)
        state_value = getattr(status, "status", "unknown")
        state = getattr(state_value, "value", state_value)
        result: dict[str, Any] = {"job_id": job_id, "status": state, "model": "sarvam-vision"}
        if state in {"completed", "partially_completed"}:
            parsed = client.doc_ai.get_results(job_id=job_id)
            result["result"] = getattr(parsed, "result", None)
        return result
    except ApiError as exc:
        logger.warning("Sarvam Document AI status returned HTTP %s.", exc.status_code)
        raise SarvamProviderError(exc.status_code) from exc
    except Exception as exc:
        logger.warning("Sarvam Document AI status failed (%s).", type(exc).__name__)
        raise SarvamProviderError from exc


def decide_opportunity(payload: dict[str, Any]) -> dict[str, Any]:
    state = {
        "opportunity": {
            "title": payload["title"],
            "description": payload["description"],
            "required_skills": payload["required_skills"],
        },
        "student_profile": {
            "skills": payload["student_skills"],
            "target_roles": payload["target_roles"],
        },
    }
    questions = {
        "category": {
            "type": "choice",
            "instructions": "Which category best describes this student opportunity?",
            "criteria": {
                "internship": "A structured work experience or internship",
                "hackathon": "A hackathon, buildathon or project competition",
                "scholarship": "A scholarship, fellowship or financial award",
                "course": "A course, bootcamp or learning programme",
                "competition": "A coding contest or academic competition",
                "other": "Does not fit the other categories",
            },
        },
        "skill_fit": {
            "type": "score",
            "instructions": "Estimate how well this opportunity's required skills align with the student's listed skills and target roles.",
            "criteria": ["very low", "low", "moderate", "high", "very high"],
        },
    }
    result = _post_json("/v2/systemone", {"model": "clef", "state": state, "questions": questions})
    return {"model": "clef", **result}


def _cosine_similarity(left: list[float], right: list[float]) -> float:
    # EmbeddingGemma vectors are unit-normalized; dot product is cosine similarity.
    return max(-1.0, min(1.0, sum(a * b for a, b in zip(left, right))))


def semantic_match(query: str, candidates: list[str], top_k: int) -> dict[str, Any]:
    texts = [f"task: search result | query: {query}"] + [f"title: none | text: {item}" for item in candidates]
    result = _post_json(
        "/v2/embeddings",
        {"model": "embeddinggemma-2", "input": texts, "encoding_format": "float"},
    )
    items = result.get("data")
    if not isinstance(items, list) or len(items) != len(texts):
        raise SarvamProviderError
    try:
        vectors = [item["embedding"] for item in items]
        if any(not isinstance(vector, list) or len(vector) != 768 for vector in vectors):
            raise ValueError("Unexpected embedding dimensions")
        if any(not isinstance(value, (int, float)) for vector in vectors for value in vector):
            raise ValueError("Embedding contains a non-numeric value")
        query_vector = vectors[0]
        ranked = [
            {
                "index": index,
                "text": candidate,
                "similarity": round(_cosine_similarity(query_vector, vectors[index + 1]), 4),
            }
            for index, candidate in enumerate(candidates)
        ]
    except (KeyError, IndexError, TypeError, ValueError) as exc:
        raise SarvamProviderError from exc
    ranked.sort(key=lambda item: item["similarity"], reverse=True)
    return {"model": "embeddinggemma-2", "matches": ranked[:top_k]}
