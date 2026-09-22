from typing import Literal

from pydantic import BaseModel, EmailStr, field_validator


class UserRegister(BaseModel):
    email: EmailStr
    password: str
    role: Literal["recruiter", "candidate"]

    @field_validator("role")
    @classmethod
    def validate_role(cls, value: str) -> str:
        if value not in {"recruiter", "candidate"}:
            raise ValueError("Role must be 'recruiter' or 'candidate'")
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: int
