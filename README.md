<div align="center">

# Candidate Matching Platform

**AI-powered recruitment & candidate-to-job matching platform built with FastAPI, PostgreSQL, React, and Google Gemini.**

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.141-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-SQLAlchemy_2.0-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Gemini AI](https://img.shields.io/badge/Gemini-1.5_Flash-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

[Quick Start](#-quick-start) • [Features](#-role-based-features) • [Architecture](#-how-it-works) • [API Docs](docs/API.md) • [Architecture Docs](docs/ARCHITECTURE.md)

</div>

---

## Overview

The **Candidate Matching Platform** connects recruiters and job seekers in a single full-stack workspace. Candidates maintain structured profiles (skills, education, experience, and resume text) and apply to open roles, while recruiters post jobs, filter talent, manage application statuses, and run **Gemini AI match analysis** to get a `0–100%` match score, matching/missing skills breakdown, and a concise explanation.

---

## Role-Based Features

| Capability | Candidate (`/candidate/dashboard`) | Recruiter (`/recruiter/dashboard`) |
| :--- | :--- | :--- |
| **Authentication** | Register & log in with JWT (`role: "candidate"`) | Register & log in with JWT (`role: "recruiter"`) |
| **Jobs** | Browse open jobs & filter by `skill` and `location` | Post new jobs, view own listings, and close open jobs |
| **Profiles** | Create & update profile (`skills`, `education`, `experience`, `resume_text`) | Browse candidate directory & filter candidates by `skill` |
| **Applications** | Apply to open jobs & track status (`applied`, `shortlisted`, `rejected`) | Review applicants per job & shortlist or reject candidates |
| **AI Matching** | View saved match score, matching/missing skills, and explanation | Trigger on-demand Gemini match analysis per application |

---

## How It Works

```mermaid
flowchart LR
    UI["React + Vite SPA<br/>(localhost:5173)"] -->|Axios + Bearer JWT| API["FastAPI Backend<br/>(localhost:8080)"]
    API -->|/auth, /jobs, /candidates, /applications| DB[("PostgreSQL<br/>SQLAlchemy ORM")]
    API -->|POST /applications/:id/analyze| AI["Google Gemini<br/>(gemini-1.5-flash)"]
    AI -->|match_percentage, matching_skills,<br/>missing_skills, explanation| DB
```

1. **Auth & Role Guards:** `POST /auth/register` and `POST /auth/login` issue HS256 JWT tokens (`python-jose` + `bcrypt`). On the frontend, `ProtectedRoute` enforces `candidate` vs `recruiter` dashboard access, and `axiosConfig.js` attaches `Authorization: Bearer <token>` to every request.
2. **AI Match Analysis:** When a recruiter clicks **Analyze Match** (`POST /applications/{application_id}/analyze`), `app/core/ai_matcher.py` sends the candidate's skills and `resume_text` along with the job's title, description, and `required_skills` to `gemini-1.5-flash`, parses the structured JSON response, and persists it on the `Application` record (with a safe fallback if the AI call fails).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic Settings, `python-jose`, `passlib` + `bcrypt`, `psycopg2-binary`, `google-generativeai` |
| **Frontend** | JavaScript (ES Modules), React 18, Vite 5, React Router DOM 7, Axios, ESLint 9 |
| **Database** | PostgreSQL (`users`, `candidates`, `jobs`, `applications` tables auto-created on startup) |

---

## Quick Start

### Prerequisites

- **Python 3.10+** and **PostgreSQL**
- **Node.js 18+** and **npm**
- A **Google Gemini API key** (for AI match analysis)

### 1. Start the Backend (`:8080`)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Fill in DATABASE_URL, JWT_SECRET_KEY, GEMINI_API_KEY
uvicorn app.main:app --reload --port 8080
```

> [!TIP]
> The frontend points to `http://localhost:8080` in `frontend/src/api/axiosConfig.js`, so keep `--port 8080` when running Uvicorn locally.

<details>
<summary>Optional: Seed sample recruiters, candidates, and jobs (<code>seed.py</code>)</summary>

Run this after starting the backend once (so tables are created):

```bash
cd backend
python seed.py
```

All seeded accounts use the password **`password123`**:
- **Recruiters:** `recruiter1@test.com`, `recruiter2@test.com`
- **Candidates:** `candidate1@test.com`, `candidate2@test.com`, `candidate3@test.com`

</details>

### 2. Start the Frontend (`:5173`)

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser, or inspect the interactive Swagger API docs at **`http://localhost:8080/docs`**.

---

## Configuration & Reference

<details>
<summary>Environment Variables (<code>backend/.env</code>)</summary>

| Variable | Description | Default in `config.py` |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/candidate_matching` |
| `JWT_SECRET_KEY` | Secret key used to sign JWT tokens | `change-me` |
| `JWT_ALGORITHM` | JWT signing algorithm | `HS256` |
| `JWT_EXPIRE_MINUTES` | Access token expiration in minutes | `1440` |
| `GEMINI_API_KEY` | Google Gemini API key | `your-key-here` |

</details>

<details>
<summary>Repository Structure</summary>

```text
SGSITS_HACKTHON_PROJECT/
├── backend/
│   ├── app/
│   │   ├── core/          # config.py, security.py, dependencies.py, ai_matcher.py
│   │   ├── models/        # SQLAlchemy models: User, Candidate, Job, Application
│   │   ├── routers/       # FastAPI routers: auth, jobs, candidates, applications
│   │   ├── schemas/       # Pydantic v2 request & response schemas
│   │   ├── database.py    # SQLAlchemy engine, SessionLocal, get_db
│   │   └── main.py        # FastAPI app, CORS, startup table creation, /health
│   ├── .env.example
│   ├── README.md
│   ├── requirements.txt
│   └── seed.py
├── frontend/
│   ├── src/
│   │   ├── api/           # axiosConfig.js (baseURL + JWT interceptor)
│   │   ├── components/    # ProtectedRoute.jsx
│   │   ├── context/       # AuthContext.jsx
│   │   ├── pages/         # Login, Register, Recruiter & Candidate pages
│   │   ├── App.jsx        # Router configuration
│   │   └── main.jsx       # React entry point
│   ├── index.html
│   ├── package.json
│   └── README.md
└── docs/
    ├── API.md             # Full endpoint & payload reference
    └── ARCHITECTURE.md    # System design & data flow
```

</details>

---

## Documentation

- **[API Reference](docs/API.md)** — Full endpoint list (`/health`, `/auth/*`, `/jobs/*`, `/candidates/*`, `/applications/*`), auth roles, query params, and payloads.
- **[Architecture Overview](docs/ARCHITECTURE.md)** — Backend modules, SQLAlchemy schema relationships, Gemini matcher flow, and frontend routing.
- **[Backend Setup](backend/README.md)** & **[Frontend Setup](frontend/README.md)** — Component-specific guides.
- **[Contributing Guide](CONTRIBUTING.md)** — Branching workflow and pre-PR checks.

## License

Licensed under the [MIT License](LICENSE).
