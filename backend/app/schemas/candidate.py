from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class EducationItem(BaseModel):
    degree: str
    institution: str
    year: str


class ExperienceItem(BaseModel):
    title: str
    company: str
    years: str
    description: str | None = None


class CandidateCreate(BaseModel):
    name: str
    contact_info: str | None = None
    skills: list[str] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    experience: list[ExperienceItem] = Field(default_factory=list)
    resume_text: str | None = None


class CandidateUpdate(BaseModel):
    name: str | None = None
    contact_info: str | None = None
    skills: list[str] | None = None
    education: list[EducationItem] | None = None
    experience: list[ExperienceItem] | None = None
    resume_text: str | None = None


class CandidateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    contact_info: str | None = None
    skills: list[str] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    experience: list[ExperienceItem] = Field(default_factory=list)
    resume_text: str | None = None
    created_at: datetime
