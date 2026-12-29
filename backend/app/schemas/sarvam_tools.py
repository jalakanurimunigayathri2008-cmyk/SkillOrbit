from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2500)]
LanguageCode = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=12)]


class TranslateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)]
    source_language_code: str = Field(default="auto", min_length=2, max_length=12)
    target_language_code: LanguageCode = "te-IN"
    mode: Literal["formal", "modern-colloquial", "classic-colloquial", "code-mixed"] = "modern-colloquial"


class SpeakRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: ShortText
    language_code: LanguageCode = "en-IN"
    speaker: str = Field(default="shubh_enhi_ads", min_length=2, max_length=80)
    pace: float = Field(default=1.0, ge=0.5, le=2.0)


class DecisionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=180)]
    description: Annotated[str, StringConstraints(strip_whitespace=True, min_length=5, max_length=3000)]
    required_skills: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]] = Field(default_factory=list, max_length=30)
    student_skills: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]] = Field(default_factory=list, max_length=40)
    target_roles: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]] = Field(default_factory=list, max_length=15)


class SemanticMatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    query: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=1000)]
    candidates: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=1500)]] = Field(min_length=1, max_length=30)
    top_k: int = Field(default=5, ge=1, le=10)



class FormalTranslateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]
    source_language_code: LanguageCode = "en-IN"
    target_language_code: LanguageCode = "te-IN"


class TransliterateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)]
    source_language_code: LanguageCode = "en-IN"
    target_language_code: LanguageCode = "te-IN"
    numerals_format: Literal["international", "native"] = "international"
    spoken_form: bool = False


class LanguageDetectRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)]


class CareerDecisionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    target_role: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
    current_skills: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]] = Field(default_factory=list, max_length=30)
    experience_level: Literal["beginner", "intermediate", "advanced"] = "beginner"
    interests: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]] = Field(default_factory=list, max_length=20)
    project_evidence: Annotated[str, StringConstraints(strip_whitespace=True, max_length=1200)] = ""
