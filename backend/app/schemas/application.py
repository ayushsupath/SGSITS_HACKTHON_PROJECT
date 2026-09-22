from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator

from app.schemas.candidate import CandidateResponse
from app.schemas.job import JobResponse


class ApplicationCreate(BaseModel):
    job_id: int


class ApplicationStatusUpdate(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        allowed = {"applied", "shortlisted", "rejected"}
        if value not in allowed:
            raise ValueError("Status must be one of: applied, shortlisted, rejected")
        return value


class ApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    candidate_id: int
    job_id: int
    status: str
    match_percentage: float | None = None
    matching_skills: list[str] | None = None
    missing_skills: list[str] | None = None
    match_explanation: str | None = None
    applied_at: datetime


class ApplicationWithJobResponse(ApplicationResponse):
    job: JobResponse


class ApplicationWithCandidateResponse(ApplicationResponse):
    candidate: CandidateResponse
