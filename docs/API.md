# API Documentation

Base URL (local development): `http://localhost:8080`

Interactive OpenAPI/Swagger UI is also available at `/docs`.

## Authentication

Protected endpoints require a JWT Bearer token in the `Authorization` header:

```text
Authorization: Bearer <access_token>
```

Tokens are returned by `POST /auth/register` and `POST /auth/login`.

---

## Health

### `GET /health`
- **Auth:** Public
- **Response (`200`):** `{"status": "ok"}`

---

## Auth (`/auth`)

### `POST /auth/register`
Register a new user account.
- **Auth:** Public
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "string",
    "role": "candidate" // "candidate" | "recruiter"
  }
  ```
- **Response (`200`):**
  ```json
  {
    "access_token": "string",
    "token_type": "bearer",
    "role": "candidate",
    "user_id": 1
  }
  ```
- **Errors:** `400` if email is already registered.

### `POST /auth/login`
Authenticate an existing user.
- **Auth:** Public
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "string"
  }
  ```
- **Response (`200`):** Same `Token` payload as `/auth/register`.
- **Errors:** `401` on invalid email or password.

---

## Jobs (`/jobs`)

### `POST /jobs`
Create a new job posting (defaults `status` to `"open"`).
- **Auth:** Recruiter (`get_current_recruiter`)
- **Request Body:**
  ```json
  {
    "title": "string",
    "description": "string",
    "required_skills": ["Python", "FastAPI"],
    "min_experience": 0,
    "location": "Remote",
    "employment_type": "Full-time"
  }
  ```
- **Response (`200`):** `JobResponse` (`id`, `title`, `description`, `required_skills`, `min_experience`, `location`, `employment_type`, `status`, `recruiter_id`, `created_at`).

### `GET /jobs`
List jobs ordered by `created_at` descending. Defaults to `status="open"` when `status` is omitted.
- **Auth:** Public
- **Query Parameters:**
  - `skill` (optional `string`): Filters jobs whose `required_skills` JSON array contains `skill`.
  - `min_experience` (optional `int`): Filters jobs with `min_experience <= <value>`.
  - `location` (optional `string`): Case-insensitive substring match on `location`.
  - `status` (optional `string`): Filters by job status (defaults to `"open"`).
- **Response (`200`):** `list[JobResponse]`

### `GET /jobs/{job_id}`
Fetch a single job by ID.
- **Auth:** Public
- **Response (`200`):** `JobResponse`
- **Errors:** `404` if job is not found.

### `PATCH /jobs/{job_id}`
Partially update a job owned by the current recruiter.
- **Auth:** Recruiter (owner only)
- **Request Body:** Any subset of `title`, `description`, `required_skills`, `min_experience`, `location`, `employment_type`, `status`.
- **Response (`200`):** `JobResponse`
- **Errors:** `403` if not the job's recruiter; `404` if job is not found.

### `DELETE /jobs/{job_id}`
Delete a job owned by the current recruiter.
- **Auth:** Recruiter (owner only)
- **Response (`204`):** No content
- **Errors:** `403` if not the job's recruiter; `404` if job is not found.

---

## Candidates (`/candidates`)

### `POST /candidates/profile`
Create a profile for the authenticated candidate.
- **Auth:** Candidate (`get_current_candidate`)
- **Request Body:**
  ```json
  {
    "name": "string",
    "contact_info": "string | null",
    "skills": ["string"],
    "education": [{"degree": "string", "institution": "string", "year": "string"}],
    "experience": [{"title": "string", "company": "string", "years": "string", "description": "string | null"}],
    "resume_text": "string | null"
  }
  ```
- **Response (`200`):** `CandidateResponse`
- **Errors:** `400` if profile already exists.

### `GET /candidates/profile`
Get the authenticated candidate's own profile.
- **Auth:** Candidate
- **Response (`200`):** `CandidateResponse`
- **Errors:** `404` if profile does not exist.

### `PATCH /candidates/profile`
Partially update the authenticated candidate's profile.
- **Auth:** Candidate
- **Request Body:** Any subset of `CandidateCreate` fields.
- **Response (`200`):** `CandidateResponse`
- **Errors:** `404` if profile does not exist.

### `GET /candidates`
List candidate profiles ordered by `created_at` descending.
- **Auth:** Recruiter
- **Query Parameters:**
  - `skill` (optional `string`): Filters candidates whose `skills` JSON array contains `skill`.
- **Response (`200`):** `list[CandidateResponse]`

### `GET /candidates/{candidate_id}`
Get a candidate profile by candidate ID.
- **Auth:** Recruiter
- **Response (`200`):** `CandidateResponse`
- **Errors:** `404` if candidate is not found.

---

## Applications (`/applications`)

### `POST /applications`
Apply to an open job as the authenticated candidate.
- **Auth:** Candidate
- **Request Body:** `{"job_id": 1}`
- **Response (`200`):** `ApplicationResponse`
- **Errors:** `404` if job not found; `400` if job is not open, candidate profile is missing, or candidate already applied.

### `GET /applications/my`
List all applications submitted by the authenticated candidate (with nested `job`).
- **Auth:** Candidate
- **Response (`200`):** `list[ApplicationWithJobResponse]`
- **Errors:** `404` if candidate profile is not found.

### `GET /applications/job/{job_id}`
List all applications for a specific job (with nested `candidate`).
- **Auth:** Recruiter (job owner only)
- **Response (`200`):** `list[ApplicationWithCandidateResponse]`
- **Errors:** `403` if not the job's recruiter; `404` if job not found.

### `PATCH /applications/{application_id}/status`
Update an application's status.
- **Auth:** Recruiter (job owner only)
- **Request Body:**
  ```json
  {
    "status": "shortlisted" // "applied" | "shortlisted" | "rejected"
  }
  ```
- **Response (`200`):** `ApplicationResponse`
- **Errors:** `403` if not the job's recruiter; `404` if application or job not found; `422` if status is invalid.

### `POST /applications/{application_id}/analyze`
Run Gemini AI match analysis (`gemini-1.5-flash`) for an application and persist `match_percentage`, `matching_skills`, `missing_skills`, and `match_explanation`.
- **Auth:** Recruiter (job owner only)
- **Response (`200`):** `ApplicationResponse`
- **Errors:** `403` if not the job's recruiter; `404` if application, job, or candidate is not found.
