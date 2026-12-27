from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


class SkillGapRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    target_role: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
    current_skills: list[
        Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
    ] = Field(default_factory=list, max_length=40)
    experience_level: Literal["beginner", "intermediate", "advanced"]


class IndustryExpectation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=100)
    importance: Literal["critical", "high", "medium", "foundational"]
    reason: str = Field(min_length=1, max_length=500)


class MissingSkill(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=100)
    priority: Literal["high", "medium", "low"]
    reason: str = Field(min_length=1, max_length=500)


class PriorityArea(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=1, max_length=100)
    rationale: str = Field(min_length=1, max_length=500)


class LearningSuggestion(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1, max_length=600)
    project: str = Field(min_length=1, max_length=300)


class SkillGapAnalysis(BaseModel):
    model_config = ConfigDict(extra="forbid")

    summary: str = Field(min_length=1, max_length=800)
    industry_expectations: list[IndustryExpectation] = Field(min_length=1, max_length=8)
    missing_skills: list[MissingSkill] = Field(max_length=8)
    priority_areas: list[PriorityArea] = Field(min_length=1, max_length=5)
    learning_suggestions: list[LearningSuggestion] = Field(min_length=1, max_length=5)


class SkillGapResponse(BaseModel):
    analysis: SkillGapAnalysis
    provider: Literal["Sarvam AI"] = "Sarvam AI"
    model: str
    verification_note: str = (
        "AI-generated guidance based on general industry knowledge; "
        "not independently verified against live job postings."
    )
