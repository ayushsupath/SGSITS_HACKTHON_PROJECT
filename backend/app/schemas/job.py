from datetime import datetime

from pydantic import BaseModel, ConfigDict


class JobCreate(BaseModel):
    title: str
    description: str
    required_skills: list[str]
    min_experience: int = 0
    location: str | None = None
    employment_type: str


class JobUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    required_skills: list[str] | None = None
    min_experience: int | None = None
    location: str | None = None
    employment_type: str | None = None
    status: str | None = None


class JobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    required_skills: list[str]
    min_experience: int
    location: str | None = None
    employment_type: str
    status: str
    recruiter_id: int
    created_at: datetime
