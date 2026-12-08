# Student Management System — API Reference

> **Interactive Swagger UI** is available at `http://localhost:4000/api-docs` when the backend is running.
> The OpenAPI JSON spec is served at `http://localhost:4000/api-docs.json`.

---

## Base URL

```
http://localhost:4000/api
```

## Authentication

All protected endpoints require a Bearer access token in the `Authorization` header:

```
Authorization: Bearer <accessToken>
```

Refresh tokens are stored in an `HttpOnly` cookie named `refreshToken`.

---

## Response envelope

**Success**
```json
{ "success": true, "data": <payload> }
```

**Paginated**
```json
{
  "success": true,
  "data": [...],
  "pagination": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
}
```

**Error**
```json
{ "success": false, "message": "Human-readable error" }
```

---

## Status codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 204 | No Content (delete success) |
| 400 | Bad Request — validation failed |
| 401 | Unauthorized — missing or invalid token |
| 403 | Forbidden — insufficient role |
| 404 | Not Found |
| 409 | Conflict — duplicate key |
| 500 | Internal Server Error |

---

## Auth endpoints

### POST `/auth/login`
Login and receive tokens.

**No auth required.**

**Body**
```json
{ "email": "admin@example.com", "password": "Admin@12345" }
```

**Success 200**
```json
{
  "success": true,
  "data": {
    "accessToken": "<JWT>",
    "user": { "id": "...", "email": "admin@example.com", "role": "ADMIN" }
  }
}
```
Refresh token is set as an `HttpOnly` cookie.

---

### POST `/auth/refresh`
Rotate refresh token and issue a new access token.

**No auth header required. Requires `refreshToken` cookie.**

**Success 200** — same shape as login.

---

### POST `/auth/logout`
Revoke the current refresh session.

**Success 200**
```json
{ "success": true, "data": { "message": "Logged out successfully" } }
```

---

### GET `/auth/me`
Return the currently authenticated user.

**Requires:** any authenticated user.

**Success 200**
```json
{
  "success": true,
  "data": {
    "id": "...", "email": "...", "role": "ADMIN", "isActive": true,
    "student": null
  }
}
```

---

## Admin dashboard

### GET `/admin/dashboard`
**Role:** ADMIN

**Success 200**
```json
{
  "success": true,
  "data": {
    "totalStudents": 3,
    "totalCourses": 3,
    "totalEnrollments": 2,
    "activeStudents": 3,
    "recentStudents": [...],
    "recentEnrollments": [...]
  }
}
```

---

## Student administration (Admin only)

### POST `/students`
Create a student and their login account.

**Body**
```json
{
  "email": "alice@example.com",
  "password": "Student@12345",
  "fullName": "Alice Johnson",
  "phone": "+1-555-0101",
  "address": "123 Main St",
  "dateOfBirth": "2000-04-15"
}
```
**Success 201** — full student object.

---

### GET `/students`
List students with search, filters and pagination.

**Query params**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | integer | 1 | Page number |
| limit | integer | 10 | Max 100 |
| search | string | | Matches name, email, student number |
| status | active \| inactive | | Filter by account status |

**Success 200** — paginated student list.

---

### GET `/students/:id`
Get one student by database ID.

**Success 200** — student object with nested user.
**404** if not found.

---

### PATCH `/students/:id`
Update student profile or account status.

**Body** (all fields optional)
```json
{
  "fullName": "Alice M. Johnson",
  "phone": "+1-555-9999",
  "address": "456 Oak Ave",
  "isActive": false
}
```
**Success 200** — updated student.

---

### DELETE `/students/:id`
Delete the student, their user account, and all their enrollments.

**Success 204** — no body.
**404** if not found.

---

## Course management (Admin only)

### POST `/courses`
```json
{ "courseCode": "CS101", "courseName": "Intro to CS", "description": "...", "duration": "12 weeks" }
```
**Success 201** — course object.
**409** if `courseCode` already exists.

---

### GET `/courses`
Paginated course list. Query params: `page`, `limit`, `search`.

---

### GET `/courses/:id`
Single course.

---

### PATCH `/courses/:id`
Update course fields (all optional).

---

### DELETE `/courses/:id`
Delete a course.
**409** if the course has active enrollments — remove enrollments first.

---

## Enrollments (Admin only)

### POST `/enrollments`
Enroll a student in a course.

```json
{ "studentId": "<student DB id>", "courseId": "<course DB id>" }
```
**201** on success.
**404** if student or course not found.
**409** if already enrolled.

---

### GET `/enrollments`
List all enrollments. Query params: `page`, `limit`, `studentId`, `courseId`.

---

### DELETE `/enrollments/:id`
Remove an enrollment. **204** on success.

---

## Student self-service (Student only)

### GET `/student/profile`
Return the logged-in student's own profile (derived from auth token — no client-supplied ID).

---

### PATCH `/student/profile`
Update allowed profile fields.

**Body** (all optional)
```json
{ "fullName": "...", "phone": "...", "address": "...", "dateOfBirth": "1999-06-01" }
```

---

### GET `/student/courses`
Return all courses the logged-in student is enrolled in.

---

## Security notes

- Passwords are hashed with bcrypt (cost 12). Plain passwords are never stored or returned.
- JWT access tokens expire in 15 minutes (configurable via `ACCESS_TOKEN_TTL`).
- Refresh tokens are rotated on every use and stored as SHA-256 hashes.
- Refresh tokens are revoked on logout.
- The backend enforces every permission check server-side regardless of frontend state.
