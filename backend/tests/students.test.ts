import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import app from '../src/app';
import { prisma } from '../src/config/prisma';
import bcrypt from 'bcryptjs';

const request = supertest(app);

const ADMIN = { email: 'admin-stud-test@example.com', password: 'Admin@12345' };
let adminToken = '';

beforeAll(async () => {
  await prisma.user.deleteMany({ where: { email: { startsWith: 'admin-stud-test' } } });
  await prisma.user.deleteMany({ where: { email: { startsWith: 'stud-test-' } } });

  const hash = await bcrypt.hash(ADMIN.password, 10);
  await prisma.user.create({
    data: { email: ADMIN.email, passwordHash: hash, role: 'ADMIN', isActive: true },
  });

  const res = await request.post('/api/auth/login').send(ADMIN);
  adminToken = res.body.data.accessToken;
});

afterAll(async () => {
  // Clean created students
  const emails = Array.from({ length: 10 }, (_, i) => `stud-test-${i}@example.com`);
  emails.push('stud-test-search@example.com', 'stud-test-update@example.com', 'stud-test-delete@example.com');
  const users = await prisma.user.findMany({ where: { email: { in: emails } } });
  const studentIds = await prisma.student.findMany({ where: { userId: { in: users.map(u => u.id) } } });
  await prisma.enrollment.deleteMany({ where: { studentId: { in: studentIds.map(s => s.id) } } });
  await prisma.student.deleteMany({ where: { userId: { in: users.map(u => u.id) } } });
  await prisma.user.deleteMany({ where: { email: { in: [...emails, ADMIN.email] } } });
  await prisma.$disconnect();
});

describe('POST /api/students', () => {
  it('creates a student', async () => {
    const res = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'stud-test-0@example.com', password: 'Pass@1234', fullName: 'Test Zero' });
    expect(res.status).toBe(201);
    expect(res.body.data.studentNumber).toMatch(/^STU-/);
    expect(res.body.data.user.email).toBe('stud-test-0@example.com');
  });

  it('rejects duplicate email', async () => {
    const res = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'stud-test-0@example.com', password: 'Pass@1234', fullName: 'Duplicate' });
    expect(res.status).toBe(409);
  });

  it('rejects missing fullName', async () => {
    const res = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'stud-test-bad@example.com', password: 'Pass@1234' });
    expect(res.status).toBe(400);
  });

  it('rejects short password', async () => {
    const res = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'stud-test-bad2@example.com', password: 'short', fullName: 'Bad Pass' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/students', () => {
  beforeAll(async () => {
    // Create a few more students for pagination and search
    for (let i = 1; i <= 3; i++) {
      await request
        .post('/api/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ email: `stud-test-${i}@example.com`, password: 'Pass@1234', fullName: `Test Student ${i}` });
    }
    await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'stud-test-search@example.com', password: 'Pass@1234', fullName: 'SearchableUnique' });
  });

  it('returns paginated list', async () => {
    const res = await request
      .get('/api/students?page=1&limit=2')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.pagination.limit).toBe(2);
    expect(res.body.pagination.total).toBeGreaterThanOrEqual(2);
  });

  it('filters by search term', async () => {
    const res = await request
      .get('/api/students?search=SearchableUnique')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].fullName).toBe('SearchableUnique');
  });

  it('returns 403 for a student role', async () => {
    // Login as the student we created
    const loginRes = await request.post('/api/auth/login').send({
      email: 'stud-test-0@example.com', password: 'Pass@1234',
    });
    const token = loginRes.body.data.accessToken;
    const res = await request.get('/api/students').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});

describe('GET /api/students/:id', () => {
  let studentId: string;
  beforeAll(async () => {
    const res = await request.get('/api/students?search=Test+Zero').set('Authorization', `Bearer ${adminToken}`);
    studentId = res.body.data[0]?.id;
  });

  it('returns a single student', async () => {
    const res = await request.get(`/api/students/${studentId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(studentId);
  });

  it('returns 404 for unknown id', async () => {
    const res = await request.get('/api/students/nonexistent_id').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/students/:id', () => {
  let studentId: string;
  beforeAll(async () => {
    const r = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'stud-test-update@example.com', password: 'Pass@1234', fullName: 'Before Update' });
    studentId = r.body.data.id;
  });

  it('updates the full name', async () => {
    const res = await request
      .patch(`/api/students/${studentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ fullName: 'After Update' });
    expect(res.status).toBe(200);
    expect(res.body.data.fullName).toBe('After Update');
  });

  it('can deactivate a student', async () => {
    const res = await request
      .patch(`/api/students/${studentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(res.status).toBe(200);
    expect(res.body.data.user.isActive).toBe(false);
  });
});

describe('DELETE /api/students/:id', () => {
  let studentId: string;
  beforeAll(async () => {
    const r = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'stud-test-delete@example.com', password: 'Pass@1234', fullName: 'To Delete' });
    studentId = r.body.data.id;
  });

  it('deletes a student and returns 204', async () => {
    const res = await request.delete(`/api/students/${studentId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });

  it('returns 404 after deletion', async () => {
    const res = await request.get(`/api/students/${studentId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});
