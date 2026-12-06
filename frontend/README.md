# Frontend — Candidate Matching Platform

React + Vite single-page application for candidates and recruiters.

## Prerequisites

- Node.js 18+ and npm
- Backend API running at `http://localhost:8080` (configured in `src/api/axiosConfig.js`)

## Setup

```bash
npm install
```

## Available Scripts

- `npm run dev` — Start the Vite development server (default `http://localhost:5173`)
- `npm run build` — Build the production bundle into `dist/`
- `npm run lint` — Run ESLint across the project
- `npm run preview` — Preview the production build locally

## Application Routes

- `/login` and `/register` — Authentication for candidates and recruiters
- `/candidate/dashboard` — Job browsing, candidate profile management, and application tracking
- `/recruiter/dashboard` — Job posting, job management, candidate directory, and application review with AI match analysis
