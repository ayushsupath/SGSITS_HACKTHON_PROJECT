# Backend — Candidate Matching Platform

FastAPI backend providing authentication, job management, candidate profiles, job applications, and Gemini AI match analysis backed by PostgreSQL and SQLAlchemy.

## Prerequisites

- Python 3.10+
- PostgreSQL running locally or remotely
- A Google Gemini API key (for `/applications/{application_id}/analyze`)

## Setup

1. Create and activate a virtual environment inside `backend/`:

   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Create `.env` from `.env.example` and configure your values:

   ```bash
   cp .env.example .env
   ```

   Environment variables read by `app/core/config.py`:

   - `DATABASE_URL` — PostgreSQL connection string (default: `postgresql://postgres:postgres@localhost:5432/candidate_matching`)
   - `JWT_SECRET_KEY` — Secret key used to sign JWT access tokens
   - `JWT_ALGORITHM` — JWT signing algorithm (default: `HS256`)
   - `JWT_EXPIRE_MINUTES` — Access token lifetime in minutes (default: `1440`)
   - `GEMINI_API_KEY` — API key for `google.generativeai` (`gemini-1.5-flash`)

## Running the Server

Start the FastAPI server on port `8080` (the port expected by `frontend/src/api/axiosConfig.js`):

```bash
uvicorn app.main:app --reload --port 8080
```

- Database tables (`users`, `candidates`, `jobs`, `applications`) are created automatically on startup via `Base.metadata.create_all(bind=engine)`.
- Health check endpoint: `GET http://localhost:8080/health`
- Interactive Swagger docs: `http://localhost:8080/docs`

## Seeding Sample Data

After the database tables exist, you can populate sample recruiter accounts, candidate profiles, and jobs:

```bash
python seed.py
```

Seeded accounts use password `password123`:
- Recruiters: `recruiter1@test.com`, `recruiter2@test.com`
- Candidates: `candidate1@test.com`, `candidate2@test.com`, `candidate3@test.com`
