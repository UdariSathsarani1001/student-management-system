import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import app from '../src/app';
import { prisma } from '../src/config/prisma';
import bcrypt from 'bcryptjs';

const request = supertest(app);

const ADMIN = { email: 'admin-course-test@example.com', password: 'Admin@12345' };
let adminToken = '';

beforeAll(async () => {
  await prisma.user.deleteMany({ where: { email: ADMIN.email } });
  await prisma.course.deleteMany({ where: { courseCode: { startsWith: 'TEST-' } } });

  const hash = await bcrypt.hash(ADMIN.password, 10);
  await prisma.user.create({
    data: { email: ADMIN.email, passwordHash: hash, role: 'ADMIN', isActive: true },
  });
  const res = await request.post('/api/auth/login').send(ADMIN);
  adminToken = res.body.data.accessToken;
});

afterAll(async () => {
  await prisma.course.deleteMany({ where: { courseCode: { startsWith: 'TEST-' } } });
  await prisma.user.deleteMany({ where: { email: ADMIN.email } });
  await prisma.$disconnect();
});

describe('POST /api/courses', () => {
  it('creates a course', async () => {
    const res = await request
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ courseCode: 'TEST-001', courseName: 'Test Course', duration: '8 weeks' });
    expect(res.status).toBe(201);
    expect(res.body.data.courseCode).toBe('TEST-001');
  });

  it('uppercases courseCode automatically', async () => {
    const res = await request
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ courseCode: 'test-002', courseName: 'Lower Case Code' });
    expect(res.status).toBe(201);
    expect(res.body.data.courseCode).toBe('TEST-002');
  });

  it('rejects duplicate course code', async () => {
    const res = await request
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ courseCode: 'TEST-001', courseName: 'Duplicate' });
    expect(res.status).toBe(409);
  });

  it('rejects missing courseName', async () => {
    const res = await request
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ courseCode: 'TEST-003' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/courses', () => {
  it('returns paginated list', async () => {
    const res = await request
      .get('/api/courses?page=1&limit=5')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toBeDefined();
  });

  it('searches by name', async () => {
    const res = await request
      .get('/api/courses?search=Test+Course')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.some((c: { courseName: string }) => c.courseName === 'Test Course')).toBe(true);
  });
});

describe('PATCH /api/courses/:id', () => {
  let courseId: string;
  beforeAll(async () => {
    const res = await request.get('/api/courses?search=Test+Course').set('Authorization', `Bearer ${adminToken}`);
    courseId = res.body.data.find((c: { courseCode: string }) => c.courseCode === 'TEST-001')?.id;
  });

  it('updates course name', async () => {
    const res = await request
      .patch(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ courseName: 'Updated Course Name' });
    expect(res.status).toBe(200);
    expect(res.body.data.courseName).toBe('Updated Course Name');
  });
});

describe('DELETE /api/courses/:id', () => {
  let courseId: string;
  beforeAll(async () => {
    const r = await request
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ courseCode: 'TEST-DEL', courseName: 'Course To Delete' });
    courseId = r.body.data.id;
  });

  it('deletes a course with no enrollments', async () => {
    const res = await request.delete(`/api/courses/${courseId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });

  it('returns 404 for nonexistent course', async () => {
    const res = await request.delete('/api/courses/nonexistent').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});
