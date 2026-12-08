import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import app from '../src/app';
import { prisma } from '../src/config/prisma';
import bcrypt from 'bcryptjs';

const request = supertest(app);

const ADMIN    = { email: 'admin-enr-test@example.com', password: 'Admin@12345' };
const STUDENT1 = { email: 'enr-student-1@example.com',  password: 'Student@12345' };
const STUDENT2 = { email: 'enr-student-2@example.com',  password: 'Student@12345' };
const COURSE   = { courseCode: 'ENR-TEST-01', courseName: 'Enrollment Test Course' };

let adminToken    = '';
let student1Token = '';
let student1Id    = '';
let student2Id    = '';
let courseId      = '';
let enrollmentId  = '';

beforeAll(async () => {
  // Clean slate
  await prisma.course.deleteMany({ where: { courseCode: COURSE.courseCode } });
  for (const email of [ADMIN.email, STUDENT1.email, STUDENT2.email]) {
    const u = await prisma.user.findUnique({ where: { email } });
    if (u) {
      const s = await prisma.student.findUnique({ where: { userId: u.id } });
      if (s) await prisma.enrollment.deleteMany({ where: { studentId: s.id } });
      await prisma.student.deleteMany({ where: { userId: u.id } });
      await prisma.user.delete({ where: { id: u.id } });
    }
  }

  // Create admin
  const hash = await bcrypt.hash(ADMIN.password, 10);
  await prisma.user.create({ data: { email: ADMIN.email, passwordHash: hash, role: 'ADMIN', isActive: true } });
  const loginRes = await request.post('/api/auth/login').send(ADMIN);
  adminToken = loginRes.body.data.accessToken;

  // Create students via API
  const s1 = await request
    .post('/api/students')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ email: STUDENT1.email, password: STUDENT1.password, fullName: 'Enr Student One' });
  student1Id = s1.body.data.id;

  const s2 = await request
    .post('/api/students')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ email: STUDENT2.email, password: STUDENT2.password, fullName: 'Enr Student Two' });
  student2Id = s2.body.data.id;

  // Create course
  const c = await request
    .post('/api/courses')
    .set('Authorization', `Bearer ${adminToken}`)
    .send(COURSE);
  courseId = c.body.data.id;

  // Student 1 login token
  const s1Login = await request.post('/api/auth/login').send(STUDENT1);
  student1Token = s1Login.body.data.accessToken;
});

afterAll(async () => {
  await prisma.enrollment.deleteMany({ where: { courseId } });
  await prisma.course.deleteMany({ where: { courseCode: COURSE.courseCode } });
  for (const email of [ADMIN.email, STUDENT1.email, STUDENT2.email]) {
    const u = await prisma.user.findUnique({ where: { email } });
    if (u) {
      await prisma.student.deleteMany({ where: { userId: u.id } });
      await prisma.user.delete({ where: { id: u.id } });
    }
  }
  await prisma.$disconnect();
});

describe('POST /api/enrollments', () => {
  it('admin can enroll a student', async () => {
    const res = await request
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: student1Id, courseId });
    expect(res.status).toBe(201);
    enrollmentId = res.body.data.id;
    expect(enrollmentId).toBeTruthy();
  });

  it('rejects duplicate enrollment', async () => {
    const res = await request
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: student1Id, courseId });
    expect(res.status).toBe(409);
  });

  it('rejects enrollment for nonexistent student', async () => {
    const res = await request
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: 'nonexistent', courseId });
    expect(res.status).toBe(404);
  });

  it('rejects enrollment for nonexistent course', async () => {
    const res = await request
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: student1Id, courseId: 'nonexistent' });
    expect(res.status).toBe(404);
  });

  it('student cannot enroll another student', async () => {
    const res = await request
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ studentId: student2Id, courseId });
    expect(res.status).toBe(403);
  });
});

describe('GET /api/enrollments', () => {
  it('admin lists all enrollments', async () => {
    const res = await request
      .get('/api/enrollments')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.pagination).toBeDefined();
  });

  it('filters by studentId', async () => {
    const res = await request
      .get(`/api/enrollments?studentId=${student1Id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.every((e: { studentId: string }) => e.studentId === student1Id)).toBe(true);
  });
});

describe('Student portal — own courses', () => {
  it('student sees only their own courses', async () => {
    const res = await request
      .get('/api/student/courses')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(res.status).toBe(200);
    // Student 1 is enrolled in one course
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].course.courseCode).toBe(COURSE.courseCode);
  });
});

describe('DELETE /api/enrollments/:id', () => {
  it('admin removes an enrollment', async () => {
    const res = await request
      .delete(`/api/enrollments/${enrollmentId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });

  it('returns 404 after removal', async () => {
    const res = await request
      .delete(`/api/enrollments/${enrollmentId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});
