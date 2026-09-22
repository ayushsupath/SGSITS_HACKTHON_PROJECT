from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_candidate, get_current_recruiter
from app.database import get_db
from app.models.candidate import Candidate
from app.models.user import User
from app.schemas.candidate import CandidateCreate, CandidateResponse, CandidateUpdate

router = APIRouter()


@router.post("/profile", response_model=CandidateResponse)
async def create_candidate_profile(
    payload: CandidateCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_candidate),
):
    existing_profile = db.query(Candidate).filter(Candidate.user_id == current_user.id).first()
    if existing_profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Profile already exists, use PATCH to update",
        )

    data = payload.model_dump()
    new_candidate = Candidate(user_id=current_user.id, **data)
    db.add(new_candidate)
    db.commit()
    db.refresh(new_candidate)
    return new_candidate


@router.get("/profile", response_model=CandidateResponse)
async def get_candidate_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_candidate),
):
    candidate = db.query(Candidate).filter(Candidate.user_id == current_user.id).first()
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate profile not found")
    return candidate


@router.patch("/profile", response_model=CandidateResponse)
async def update_candidate_profile(
    payload: CandidateUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_candidate),
):
    candidate = db.query(Candidate).filter(Candidate.user_id == current_user.id).first()
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate profile not found")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(candidate, key, value)

    db.commit()
    db.refresh(candidate)
    return candidate


@router.get("", response_model=list[CandidateResponse])
async def list_candidates(
    skill: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_recruiter),
):
    query = db.query(Candidate)

    if skill:
        query = query.filter(Candidate.skills.contains([skill]))

    return query.order_by(Candidate.created_at.desc()).all()


@router.get("/{candidate_id}", response_model=CandidateResponse)
async def get_candidate_by_id(
    candidate_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_recruiter),
):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
    return candidate
