# Architecture Overview

The Candidate Matching Platform is split into a Python/FastAPI backend (`backend/`) backed by PostgreSQL and a React/Vite single-page frontend (`frontend/`).

## High-Level Data Flow

```text
React SPA (http://localhost:5173)
  │  Axios (src/api/axiosConfig.js) + Bearer JWT from localStorage
  ▼
FastAPI Backend (http://localhost:8080)
  ├── /auth          -> User registration & login (JWT issued via python-jose)
  ├── /jobs          -> Job CRUD & filtering (public reads, recruiter writes)
  ├── /candidates    -> Candidate profiles (candidate self-service, recruiter lookup)
  ├── /applications  -> Apply, list, status updates, and AI match analysis
  │                       │
  │                       └── app/core/ai_matcher.py -> Gemini (gemini-1.5-flash)
  ▼
PostgreSQL (SQLAlchemy ORM in app/database.py & app/models/)
```

## Backend (`backend/app/`)

- **Entry Point (`main.py`):** Configures FastAPI (`title="Candidate Matching Platform"`), allows CORS from `http://localhost:5173`, registers the four routers (`/auth`, `/jobs`, `/candidates`, `/applications`), exposes `GET /health`, and creates database tables on startup via `Base.metadata.create_all(bind=engine)`.
- **Configuration (`core/config.py`):** Loads `DATABASE_URL`, `JWT_SECRET_KEY`, `JWT_ALGORITHM`, `JWT_EXPIRE_MINUTES`, and `GEMINI_API_KEY` from environment variables or `backend/.env` using `pydantic-settings`.
- **Authentication & Authorization (`core/security.py`, `core/dependencies.py`):**
  - Passwords are hashed and verified with `passlib` (`bcrypt`).
  - `create_access_token` and `decode_access_token` sign and validate HS256 JWTs carrying `sub` (`user.id`) and `role`.
  - Route dependencies `get_current_user`, `get_current_recruiter`, and `get_current_candidate` enforce role-based access control.
- **Database Models (`models/`):**
  - `User` (`users`): Stores `email`, `password_hash`, and `role` (`"recruiter"` or `"candidate"`). Has one optional `Candidate` profile and many `Job` postings.
  - `Candidate` (`candidates`): Linked 1:1 to `User` (`user_id` unique FK). Stores `name`, `contact_info`, `skills` (JSON), `education` (JSON), `experience` (JSON), and `resume_text`.
  - `Job` (`jobs`): Linked to `User` via `recruiter_id`. Stores `title`, `description`, `required_skills` (JSON), `min_experience`, `location`, `employment_type`, and `status` (`"open"` by default).
  - `Application` (`applications`): Links `Candidate` and `Job` with a unique constraint (`uq_candidate_job_application`). Stores `status` (`"applied"`, `"shortlisted"`, `"rejected"`) and cached AI analysis fields (`match_percentage`, `matching_skills`, `missing_skills`, `match_explanation`).
- **AI Matcher (`core/ai_matcher.py`):**
  - Triggered by recruiters via `POST /applications/{application_id}/analyze`.
  - Sends candidate skills/resume text and job title/description/required skills to `gemini-1.5-flash`, strips markdown code fences if present, parses the JSON response, and persists the results on the `Application` row. Returns a fallback payload with `match_percentage: 0` if the Gemini call or JSON parsing fails.

## Frontend (`frontend/src/`)

- **API Client (`api/axiosConfig.js`):** Configures an Axios instance targeting `http://localhost:8080` with a request interceptor that reads `token` from `localStorage` and sets `Authorization: Bearer <token>`.
- **Session State (`context/AuthContext.jsx`):** Persists `token`, `role`, `user_id`, and `email` in `localStorage` and exposes `{ user, login, logout, loading }` via `useAuth()`.
- **Routing (`App.jsx`, `components/ProtectedRoute.jsx`):**
  - Public routes: `/login`, `/register` (`/` redirects to `/login`).
  - Recruiter routes (`/recruiter/dashboard`, guarded by `allowedRole="recruiter"`): `JobList` (index), `JobCreate` (`jobs/new`), `JobApplications` (`jobs/:job_id/applications`), and `CandidateList` (`candidates`).
  - Candidate routes (`/candidate/dashboard`, guarded by `allowedRole="candidate"`): `JobBrowse` (index), `CandidateProfile` (`profile`), and `MyApplications` (`applications`).
