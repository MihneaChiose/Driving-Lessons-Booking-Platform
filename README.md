# Driving Lessons Booking Platform (DriveLink)

DriveLink is a web application for managing driving lessons and bookings. It brings students, driving instructors, and driving schools together in one platform.

## Features

- Account registration and login for students, instructors, and driving-school administrators.
- Role-based dashboards and access control.
- Driving-school and instructor management.
- Instructor availability and lesson booking workflows.
- SQLite-backed data storage.

See [`docs/`](docs/) for the product vision, user stories, scenarios, feature notes, and backlog.

## Tech stack

**Frontend:** Vue 3, TypeScript, Vue Router, Vite.

**Backend:** Node.js, Express, SQLite, JSON Web Tokens, bcrypt.

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` (the frontend's declared engine requirement).
- npm.

## Local setup

### 1. Configure the backend

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and replace `JWT_SECRET` with a long, random value. Keep `.env` local; do not commit it.

Install dependencies and start the API:

```bash
npm ci
npm run dev
```

The API listens on `http://localhost:5000` by default. Check `http://localhost:5000/api/health` to verify that it is running. The SQLite database is created locally as `backend/drivelink.db` when the backend opens it.

### 2. Configure the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Vite prints the local frontend URL in the terminal (typically `http://localhost:5173`). The frontend reads the backend URL from `VITE_API_BASE_URL`.

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` for the environment-file copy commands.

## Useful scripts

From `frontend/`:

- `npm run dev` — start the development server.
- `npm run build` — type-check and create a production build.
- `npm run lint` — run ESLint (the configured script also applies fixes).
- `npm run test:e2e` — run the Playwright end-to-end tests.

From `backend/`:

- `npm run dev` — start the API with Nodemon.

The backend's current `test` script is a placeholder; automated backend tests have not been configured yet.

## Repository notes

- Do not commit `node_modules/`, `.env` files, or local SQLite database files.
- No license is currently included. Add a license only after confirming that you have permission to license all code contributed to the project.
