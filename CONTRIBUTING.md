# Contributing to Candidate Matching Platform

Thanks for considering contributing to this project! Here are a few guidelines to keep changes smooth and easy to review.

## Getting Started

1. Fork the repository on GitHub and clone your fork locally:

   ```bash
   git clone https://github.com/<your-username>/SGSITS_HACKTHON_PROJECT.git
   cd SGSITS_HACKTHON_PROJECT
   ```

2. Add the upstream repository so you can stay up to date with `master`:

   ```bash
   git remote add upstream https://github.com/ayushsupath/SGSITS_HACKTHON_PROJECT.git
   ```

3. Set up the environment you are working on:
   - **Backend:** Create a Python virtual environment in `backend/`, install `backend/requirements.txt`, copy `backend/.env.example` to `backend/.env`, and run `uvicorn app.main:app --reload --port 8080`.
   - **Frontend:** Run `npm install` inside `frontend/` and start the dev server with `npm run dev`.

## Making Changes

1. Create a focused branch from the latest `master`:

   ```bash
   git checkout master
   git pull upstream master
   git checkout -b <type>/<short-description>
   ```

2. Keep each pull request small, focused on a single concern, and free of unrelated formatting changes.
3. Never commit `.env` files, secrets, or API keys.

## Checks Before Opening a Pull Request

- **Frontend:** Run `npm run lint` and `npm run build` inside `frontend/` to confirm there are no ESLint or build errors.
- **Backend:** Verify modified Python files compile cleanly (`python -m py_compile ...`) and test affected endpoints via `/docs` or the frontend UI.

## Submitting a Pull Request

1. Push your branch to your fork and open a pull request targeting `master`.
2. Describe **what** changed and **why** in the pull request description.
