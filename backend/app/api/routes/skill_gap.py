from fastapi import APIRouter, HTTPException

from app.schemas.skill_gap import SkillGapRequest, SkillGapResponse
from app.services.skill_gap import (
    SarvamConnectionError,
    SarvamNotConfiguredError,
    SarvamResponseError,
    analyze_with_sarvam,
)

router = APIRouter(prefix="/skill-gap", tags=["skill-gap"])


@router.post("/analyze", response_model=SkillGapResponse)
def analyze_skill_gap(profile: SkillGapRequest) -> SkillGapResponse:
    try:
        analysis, model = analyze_with_sarvam(profile)
    except SarvamNotConfiguredError as exc:
        raise HTTPException(
            status_code=503,
            detail="Sarvam AI is not configured. Set SARVAM_API_KEY in backend/.env.",
        ) from exc
    except SarvamConnectionError as exc:
        raise HTTPException(
            status_code=503,
            detail="Could not connect to Sarvam AI. Check the backend network and try again.",
        ) from exc
    except SarvamResponseError as exc:
        if exc.status_code in (401, 403):
            detail = "Sarvam rejected the API key or model access. Check backend configuration."
        elif exc.status_code == 402:
            detail = "Sarvam reports that the account has insufficient credits."
        elif exc.status_code == 429:
            detail = "Sarvam is rate-limiting requests. Wait a moment and try again."
        elif exc.status_code is not None:
            detail = f"Sarvam could not complete the analysis (HTTP {exc.status_code})."
        else:
            detail = "Sarvam returned an invalid or incomplete analysis. Please retry."
        raise HTTPException(status_code=502, detail=detail) from exc

    return SkillGapResponse(analysis=analysis, model=model)
