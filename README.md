# Student Management System

![CI](https://github.com/YOUR_USERNAME/student-management-system/actions/workflows/ci.yml/badge.svg)

A full-stack web application for managing students, courses and enrolments, built for the **YMBA FutureGen Candidate Technical Assessment**.

---

## Features

### Admin
- Secure login with JWT access + refresh tokens
- Dashboard with key statistics and recent activity
- Create, view, update and delete student accounts
- Search, filter and paginate student records
- Create, view, update and delete courses
- Enrol students in courses and remove enrolments
- Server-side role enforcement on every endpoint

### Student
- Secure login
- View and update own profile (name, phone, address)
- View enrolled courses

---

## Technology stack

| Area | Technology |
|------|-----------|
| Frontend | Next.js 14 App Router + TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL 16 |
| ORM | Prisma |
| Validation | Zod |
| Authentication | JWT access + refresh tokens, bcrypt |
| Rate limiting | express-rate-limit (10 failed logins / 15 min) |
| API docs | Swagger / OpenAPI (`swagger-jsdoc` + `swagger-ui-express`) |
| Containers | Docker + Docker Compose |
| CI | GitHub Actions |
| Testing | Vitest + Supertest |

---

## Architecture

```
Browser
  │
  ▼
Next.js (port 3000)
  │  HTTP / JSON
  ▼
Express API (port 4000)
  │  Prisma ORM
  ▼
PostgreSQL (port 5432)
```

The backend is the security boundary. Every permission is checked server-side.

### Frontend routes

| Route | Access | Page |
|-------|--------|------|
| `/login` | Public | Login form |
| `/admin` | Admin | Dashboard with statistics |
| `/admin/students` | Admin | Student list, search, pagination, CRUD modals |
| `/admin/courses` | Admin | Course list, search, pagination, CRUD modals |
| `/admin/enrollments` | Admin | Enrollment list and enroll/remove actions |
| `/student` | Student | Student dashboard |
| `/student/profile` | Student | View and edit own profile |
| `/student/courses` | Student | Enrolled course cards |

---

## Prerequisites

- **Docker Desktop** (recommended — runs everything)
- Or: **Node.js ≥ 18**, **npm ≥ 9**, and a **PostgreSQL** server
- **pgAdmin** (optional — inspect the database visually)

---

## Quick start with Docker Compose

```bash
# 1. Clone the repository
git clone <REPO_URL>
cd student-management-system

# 2. Create your .env file from the example
cp .env.example .env
# Edit .env and set strong secrets if needed (defaults work for local dev)

# 3. Start all services
docker compose up --build
```

On first startup the backend automatically:
1. Waits for the PostgreSQL health check to pass
2. Runs `prisma migrate deploy` (creates all tables)
3. Runs the seed (admin, 3 students, 3 courses, sample enrolments)
4. Starts the API server

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| Swagger UI | http://localhost:4000/api-docs |
| PostgreSQL | `localhost:5433` (user/password from `.env`) |

Data persists across restarts via the `postgres_data` named volume.

---

## Connecting pgAdmin

pgAdmin is a desktop client for inspecting the database — it is not the database itself. To inspect this system's data:

1. Open pgAdmin and add a new server:
   - **Name:** `Student Management Local`
   - **Host:** `localhost`
   - **Port:** `5433`
   - **Maintenance database:** `student_management`
   - **Username / password:** the `POSTGRES_USER` and `POSTGRES_PASSWORD` values from your `.env`
2. Browse to `Databases → student_management → Schemas → public → Tables` to see `users`, `students`, `courses`, `enrollments` and `refresh_tokens`.

> The Docker database is published on host port **5433** to avoid clashing with any locally installed PostgreSQL that already owns 5432. If your machine has nothing else on 5432, you can change the mapping in `docker-compose.yml` back to `5432:5432` and connect pgAdmin to port 5432.

---

## Running locally (without Docker)

### 1. Environment variables

```bash
cp .env.example .env
# Edit DATABASE_URL to point to the Dockerized PostgreSQL:
# DATABASE_URL=postgresql://app_user:yourpassword@127.0.0.1:5433/student_management
```

### 2. Backend

```bash
cd backend
npm install

# Run migrations and seed
npx prisma migrate dev
npx prisma db seed

# Start development server
npm run dev
```

### 3. Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

---

## Database migrations and seeding

```bash
# Generate Prisma client
npx prisma generate

# Apply the initial migration
npx prisma migrate deploy

# Seed the database (idempotent — safe to run repeatedly)
npx prisma db seed

# Browse data visually
npx prisma studio
```

The seed script is idempotent: it upserts courses and skips records that already exist, so it can run on every container start without duplicating data.

---

## Test credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | `Admin@12345` |
| Student | `alice@example.com` | `Student@12345` |
| Student | `bob@example.com` | `Student@12345` |
| Student | `carol@example.com` | `Student@12345` |

> These credentials are for local development only. Change them before deploying to any public environment.

---

## API documentation

- **Interactive Swagger UI:** `http://localhost:4000/api-docs`
- **OpenAPI JSON:** `http://localhost:4000/api-docs.json`
- **Markdown reference:** [`docs/API.md`](docs/API.md)

---

## Running backend tests

```bash
cd backend
npm run test
```

> Tests require a running PostgreSQL database (see `DATABASE_URL` in `.env`).

The test suite covers:
- Login success / wrong password / unknown email
- Token issuance, refresh and logout (cookie session revocation)
- Role authorization (student blocked from all admin endpoints)
- Student CRUD, validation failures, duplicate email rejection, search and pagination
- Course CRUD, automatic code uppercasing, duplicate code rejection
- Enrollments: create, duplicate rejection, missing student/course, per-student filtering, delete

---

## Continuous integration

GitHub Actions runs on every push and pull request (`.github/workflows/ci.yml`):

- **Backend job:** spins up a PostgreSQL 16 service container, installs dependencies, generates the Prisma client, applies migrations, type-checks, builds and runs the full test suite.
- **Frontend job:** installs dependencies, type-checks, lints and builds.

---

## Environment variables

See [`.env.example`](.env.example) for a full annotated list. Key variables:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens (min 32 chars) |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens (min 32 chars) |
| `ACCESS_TOKEN_TTL` | Access token lifetime (default `15m`) |
| `REFRESH_TOKEN_TTL` | Refresh token lifetime (default `7d`) |
| `FRONTEND_ORIGIN` | CORS allowed origin |
| `SEED_ADMIN_EMAIL` | Admin email created by the seed script |
| `SEED_ADMIN_PASSWORD` | Admin password created by the seed script |
| `NEXT_PUBLIC_API_URL` | API base URL used by the frontend |

---

## Security notes

- Passwords are stored as bcrypt hashes (cost 12). The original password is never stored or logged.
- Refresh tokens are stored as SHA-256 hashes and rotated on every use.
- Access tokens expire in 15 minutes; refresh tokens expire in 7 days.
- Refresh tokens are revoked on logout.
- JWT secrets are read from environment variables — never committed to Git.
- CORS is restricted to the frontend origin.
- Login and refresh endpoints are rate-limited to 10 failed attempts per IP per 15 minutes; all API routes have a general 300 requests/minute limit.
- All admin operations require the `ADMIN` role, enforced server-side by the `authorizeRoles` middleware.
- Student self-service endpoints derive the student identity from the authenticated token — a client-supplied student ID is never trusted.

---

## Git workflow

| Branch | Purpose |
|--------|---------|
| `master` | Stable, deployable code |
| `develop` | Integration of completed features |
| `feature/*` | One branch per feature, merged via PR |

Feature branches used in this project:
- `feature/database-schema` — Prisma schema, migration, strict-mode fixes
- `feature/auth` — JWT auth, refresh rotation, migration SQL, Docker seed
- `feature/student-portal` — student self-service and auth context profile
- `feature/api-documentation` — Swagger tags, schemas, examples
