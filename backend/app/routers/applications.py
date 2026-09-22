from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.ai_matcher import get_match_analysis
from app.core.dependencies import get_current_candidate, get_current_recruiter
from app.database import get_db
from app.models.application import Application
from app.models.candidate import Candidate
from app.models.job import Job
from app.models.user import User
from app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationStatusUpdate,
    ApplicationWithCandidateResponse,
    ApplicationWithJobResponse,
)

router = APIRouter()


@router.post("", response_model=ApplicationResponse)
async def create_application(
    payload: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_candidate),
):
    job = db.query(Job).filter(Job.id == payload.job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    if job.status != "open":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This job is no longer accepting applications",
        )

    candidate = db.query(Candidate).filter(Candidate.user_id == current_user.id).first()
    if not candidate:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please create your profile before applying",
        )

    existing_application = (
        db.query(Application)
        .filter(Application.candidate_id == candidate.id, Application.job_id == job.id)
        .first()
    )
    if existing_application:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied to this job",
        )

    application = Application(
        candidate_id=candidate.id,
        job_id=job.id,
        status="applied",
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.get("/my", response_model=list[ApplicationWithJobResponse])
async def get_my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_candidate),
):
    candidate = db.query(Candidate).filter(Candidate.user_id == current_user.id).first()
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate profile not found")

    applications = db.query(Application).filter(Application.candidate_id == candidate.id).all()
    return [
        {
            **application.__dict__,
            "job": application.job,
        }
        for application in applications
    ]


@router.get("/job/{job_id}", response_model=list[ApplicationWithCandidateResponse])
async def get_job_applications(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_recruiter),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    if job.recruiter_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only view applications for your jobs")

    applications = db.query(Application).filter(Application.job_id == job_id).all()
    return [
        {
            **application.__dict__,
            "candidate": application.candidate,
        }
        for application in applications
    ]


@router.patch("/{application_id}/status", response_model=ApplicationResponse)
async def update_application_status(
    application_id: int,
    payload: ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_recruiter),
):
    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    job = db.query(Job).filter(Job.id == application.job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated job not found")
    if job.recruiter_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only update applications for your jobs")

    application.status = payload.status
    db.commit()
    db.refresh(application)
    return application


@router.post("/{application_id}/analyze", response_model=ApplicationResponse)
async def analyze_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_recruiter),
):
    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    job = db.query(Job).filter(Job.id == application.job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated job not found")
    if job.recruiter_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only analyze applications for your jobs")

    candidate = db.query(Candidate).filter(Candidate.id == application.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate profile not found")

    analysis = get_match_analysis(
        candidate_skills=candidate.skills or [],
        candidate_resume_text=candidate.resume_text or "",
        job_title=job.title,
        job_description=job.description,
        required_skills=job.required_skills or [],
    )

    application.match_percentage = analysis.get("match_percentage")
    application.matching_skills = analysis.get("matching_skills")
    application.missing_skills = analysis.get("missing_skills")
    application.match_explanation = analysis.get("explanation")

    db.commit()
    db.refresh(application)
    return application
