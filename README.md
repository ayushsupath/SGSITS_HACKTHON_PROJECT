# Candidate Matching Platform

A full-stack recruitment and candidate matching platform built with FastAPI, PostgreSQL, React, and Gemini AI. Recruiters can post jobs, browse candidates, review applications, and generate AI-powered candidate-to-job match analyses. Candidates can build structured profiles, browse open roles, apply, and track application status.

## Tech Stack

- **Backend:** Python, FastAPI, SQLAlchemy, PostgreSQL (`psycopg2-binary`), Pydantic Settings, JWT (`python-jose`), `passlib` + `bcrypt`, Google Gemini (`google-generativeai` using `gemini-1.5-flash`)
- **Frontend:** JavaScript, React 18, Vite, React Router DOM v7, Axios

## Repository Structure

```text
SGSITS_HACKTHON_PROJECT/
├── backend/
│   ├── app/
│   │   ├── core/          # Config, JWT security, auth dependencies, Gemini AI matcher
│   │   ├── models/        # SQLAlchemy models (User, Candidate, Job, Application)
│   │   ├── routers/       # FastAPI routers (/auth, /jobs, /candidates, /applications)
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   ├── database.py    # Database engine and session management
│   │   └── main.py        # FastAPI app setup, CORS, startup table creation, /health
│   ├── .env.example       # Environment variable template
│   ├── requirements.txt   # Python dependencies
│   └── seed.py            # Sample recruiters, candidates, and jobs seeder
└── frontend/
    ├── src/
    │   ├── api/           # Axios client with Bearer token interceptor
    │   ├── components/    # ProtectedRoute wrapper
    │   ├── context/       # AuthContext for session state
    │   ├── pages/         # Login, Register, Recruiter & Candidate dashboards
    │   ├── App.jsx        # Application routes
    │   └── main.jsx       # React entry point
    ├── package.json
    └── vite.config.js
```

## Quick Start

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Update .env with your PostgreSQL DATABASE_URL, JWT_SECRET_KEY, and GEMINI_API_KEY
uvicorn app.main:app --reload --port 8080
```

Optionally populate sample accounts and jobs after the tables are created:

```bash
python seed.py
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and sends API requests to `http://localhost:8080`.
