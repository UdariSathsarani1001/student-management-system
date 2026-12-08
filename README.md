# Student Management System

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
| Database | PostgreSQL |
| ORM | Prisma |
| Validation | Zod |
| Authentication | JWT access + refresh tokens, bcrypt |
| API docs | Swagger / OpenAPI (`swagger-jsdoc` + `swagger-ui-express`) |
| Containers | Docker + Docker Compose |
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

---

## Prerequisites

- **Docker Desktop** (recommended — runs everything)
- Or: **Node.js ≥ 18**, **npm ≥ 9**, and a **PostgreSQL** server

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

After the build:

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| Swagger UI | http://localhost:4000/api-docs |

---

## Running locally (without Docker)

### 1. Environment variables

```bash
cp .env.example .env
# Edit DATABASE_URL to point to your local PostgreSQL:
# DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/student_management
```

### 2. Backend

```bash
cd backend
npm install

# Run migrations and seed
npx prisma migrate dev --name init
npx prisma db seed

# Start development server
npm run dev
```

### 3. Frontend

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

# Create / apply migrations
npx prisma migrate dev --name init

# Seed the database
npx prisma db seed

# Browse data visually
npx prisma studio
```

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

The test suite covers login, invalid credentials, role authorization, student creation, duplicate prevention, token refresh and logout.

> Tests require a running PostgreSQL database (see `DATABASE_URL` in `.env`).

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

---

## Security notes

- Passwords are stored as bcrypt hashes (cost 12). The original password is never stored or logged.
- Refresh tokens are stored as SHA-256 hashes and rotated on every use.
- Access tokens expire in 15 minutes; refresh tokens expire in 7 days.
- Refresh tokens are revoked on logout.
- JWT secrets are read from environment variables — never committed to Git.
- CORS is restricted to the frontend origin.
- All admin operations require the `ADMIN` role, enforced server-side by the `authorizeRoles` middleware.

---

## Git workflow

| Branch | Purpose |
|--------|---------|
| `main` | Stable, deployable code |
| `develop` | Integration of completed features |
| `feature/*` | One branch per feature, merged via PR |

Feature branches used in this project:
- `feature/project-setup`
- `feature/database-schema`
- `feature/auth`
- `feature/admin-dashboard`
- `feature/student-management`
- `feature/course-management`
- `feature/enrollments`
- `feature/student-portal`
- `feature/api-documentation`
- `feature/docker`
