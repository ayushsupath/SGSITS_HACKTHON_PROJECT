from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models import application, candidate, job, user
from app.routers.applications import router as applications_router
from app.routers.auth import router as auth_router
from app.routers.candidates import router as candidates_router
from app.routers.jobs import router as jobs_router

app = FastAPI(title="Candidate Matching Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(jobs_router, prefix="/jobs", tags=["jobs"])
app.include_router(candidates_router, prefix="/candidates", tags=["candidates"])
app.include_router(applications_router, prefix="/applications", tags=["applications"])


@app.on_event("startup")
async def startup_event():
    Base.metadata.create_all(bind=engine)


@app.get("/health")
async def health_check():
    return {"status": "ok"}
