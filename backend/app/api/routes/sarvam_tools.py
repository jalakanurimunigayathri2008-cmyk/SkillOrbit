from typing import Literal

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.schemas.sarvam_tools import (CareerDecisionRequest, DecisionRequest, FormalTranslateRequest, LanguageDetectRequest, SemanticMatchRequest, SpeakRequest, TransliterateRequest, TranslateRequest)
from app.services import sarvam_tools as service

router = APIRouter(prefix="/sarvam", tags=["sarvam-integrations"])
MAX_UPLOAD_BYTES = 10 * 1024 * 1024
ALLOWED_AUDIO = {"audio/wav", "audio/mpeg", "audio/mp4", "audio/aac", "audio/flac", "audio/ogg", "audio/webm", "audio/x-wav", "audio/mp4a-latm", "audio/amr"}
ALLOWED_DOCUMENTS = {"application/pdf", "image/png", "image/jpeg", "image/tiff"}


def _provider_http_error(exc: Exception) -> HTTPException:
    status = getattr(exc, "status_code", None)
    if status in (401, 403):
        detail = "Sarvam rejected the API key or model access. Check backend configuration."
    elif status == 402:
        detail = "Sarvam reports that the account has insufficient credits."
    elif status == 429:
        detail = "Sarvam is rate-limiting requests. Please retry later."
    elif status in (400, 422):
        detail = "Sarvam rejected the request. Check the input format and model limits."
    elif status is not None:
        detail = f"Sarvam could not complete the request (HTTP {status})."
    else:
        detail = "Could not connect to Sarvam or parse its response. Please retry."
    return HTTPException(status_code=502, detail=detail)


def _check_upload(upload: UploadFile, allowed: set[str]) -> bytes:
    if upload.content_type not in allowed:
        raise HTTPException(status_code=415, detail="Unsupported file type.")
    content = upload.file.read(MAX_UPLOAD_BYTES + 1)
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds the 10 MB upload limit.")
    return content


@router.post("/speech-to-text")
def speech_to_text(
    file: UploadFile = File(...),
    language_code: str = Form("unknown"),
    mode: Literal["transcribe", "translate", "verbatim", "translit", "codemix"] = Form("transcribe"),
):
    content = _check_upload(file, ALLOWED_AUDIO)
    try:
        return service.transcribe_audio(
            file.filename or "voice-note",
            content,
            file.content_type or "application/octet-stream",
            language_code=language_code,
            mode=mode,
        )
    except (service.SarvamNotConfiguredError, service.SarvamProviderError) as exc:
        if isinstance(exc, service.SarvamNotConfiguredError):
            raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend/.env.") from exc
        raise _provider_http_error(exc) from exc


@router.post("/text-to-speech")
def text_to_speech(payload: SpeakRequest):
    try:
        return service.synthesize_speech(
            payload.text,
            language_code=payload.language_code,
            speaker=payload.speaker,
            pace=payload.pace,
        )
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend/.env.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc


@router.post("/translate")
def translate(payload: TranslateRequest):
    try:
        return service.translate_text(
            payload.text,
            source_language_code=payload.source_language_code,
            target_language_code=payload.target_language_code,
            mode=payload.mode,
        )
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend/.env.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc


@router.post("/documents/parse")
def parse_document(
    file: UploadFile = File(...),
    language: str = Form("en-IN"),
):
    content = _check_upload(file, ALLOWED_DOCUMENTS)
    try:
        return service.start_document_parse(
            file.filename or "student-document",
            content,
            file.content_type or "application/pdf",
            language=language,
        )
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend/.env.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc


@router.get("/documents/{job_id}")
def document_parse_status(job_id: str):
    if len(job_id) > 160 or not job_id.strip():
        raise HTTPException(status_code=422, detail="Invalid document job ID.")
    try:
        return service.get_document_parse_status(job_id)
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend/.env.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc


@router.post("/opportunities/evaluate")
def evaluate_opportunity(payload: DecisionRequest):
    try:
        return service.decide_opportunity(payload.model_dump())
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend/.env.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc


@router.post("/matching/semantic")
def match_semantically(payload: SemanticMatchRequest):
    try:
        return service.semantic_match(payload.query, payload.candidates, payload.top_k)
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend/.env.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc



@router.post("/translate/formal")
def translate_formally(payload: FormalTranslateRequest):
    try:
        return service.translate_formally(
            payload.text,
            source_language_code=payload.source_language_code,
            target_language_code=payload.target_language_code,
        )
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend environment variables.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc


@router.post("/transliterate")
def transliterate(payload: TransliterateRequest):
    try:
        return service.transliterate_text(
            payload.text,
            source_language_code=payload.source_language_code,
            target_language_code=payload.target_language_code,
            numerals_format=payload.numerals_format,
            spoken_form=payload.spoken_form,
        )
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend environment variables.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc


@router.post("/language/detect")
def detect_language(payload: LanguageDetectRequest):
    try:
        return service.identify_text_language(payload.text)
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend environment variables.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc


@router.post("/career/decision")
def career_decision(payload: CareerDecisionRequest):
    try:
        return service.assess_career_profile(payload.model_dump())
    except service.SarvamNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail="Set SARVAM_API_KEY in backend environment variables.") from exc
    except service.SarvamProviderError as exc:
        raise _provider_http_error(exc) from exc
