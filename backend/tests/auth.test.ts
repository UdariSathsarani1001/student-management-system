/**
 * Authentication API tests
 *
 * Run with:  npm run test  (uses vitest + supertest)
 *
 * Prerequisites: DATABASE_URL must point to a live test database.
 * These tests run against a real (or dockerised) PostgreSQL instance.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import app from '../src/app';
import { prisma } from '../src/config/prisma';

const request = supertest(app);

const TEST_ADMIN = {
  email: 'test-admin@example.com',
  password: 'Admin@12345',
};

const TEST_STUDENT = {
  email: 'test-student@example.com',
  password: 'Student@12345',
};

let adminToken = '';
let studentToken = '';
let studentId = '';

beforeAll(async () => {
  // Clean up any leftover test records
  await prisma.user.deleteMany({ where: { email: { in: [TEST_ADMIN.email, TEST_STUDENT.email] } } });

  // Seed admin
  const bcrypt = await import('bcryptjs');
  await prisma.user.create({
    data: {
      email: TEST_ADMIN.email,
      passwordHash: await bcrypt.hash(TEST_ADMIN.password, 10),
      role: 'ADMIN',
      isActive: true,
    },
  });
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { in: [TEST_ADMIN.email, TEST_STUDENT.email] } } });
  await prisma.$disconnect();
});

describe('POST /api/auth/login', () => {
  it('succeeds with valid admin credentials', async () => {
    const res = await request.post('/api/auth/login').send(TEST_ADMIN);
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.role).toBe('ADMIN');
    adminToken = res.body.data.accessToken;
  });

  it('rejects an incorrect password', async () => {
    const res = await request.post('/api/auth/login').send({ email: TEST_ADMIN.email, password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('rejects an unknown email', async () => {
    const res = await request.post('/api/auth/login').send({ email: 'nobody@example.com', password: 'x' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('returns current user when authenticated', async () => {
    const res = await request.get('/api/auth/me').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(TEST_ADMIN.email);
  });

  it('returns 401 without a token', async () => {
    const res = await request.get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Admin authorization', () => {
  it('admin can access dashboard', async () => {
    const res = await request.get('/api/admin/dashboard').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });

  it('creates a student account', async () => {
    const res = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: TEST_STUDENT.email, password: TEST_STUDENT.password, fullName: 'Test Student' });
    expect(res.status).toBe(201);
    studentId = res.body.data.id;
  });

  it('rejects duplicate enrollment email', async () => {
    const res = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: TEST_STUDENT.email, password: TEST_STUDENT.password, fullName: 'Duplicate' });
    expect(res.status).toBe(409);
  });
});

describe('Student authorization', () => {
  beforeAll(async () => {
    const res = await request.post('/api/auth/login').send(TEST_STUDENT);
    studentToken = res.body.data.accessToken;
  });

  it('student cannot access admin dashboard', async () => {
    const res = await request.get('/api/admin/dashboard').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('student cannot create another student', async () => {
    const res = await request
      .post('/api/students')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ email: 'new@example.com', password: 'password123', fullName: 'New' });
    expect(res.status).toBe(403);
  });

  it('student can read their own profile', async () => {
    const res = await request.get('/api/student/profile').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
  });

  it('student can read their own courses', async () => {
    const res = await request.get('/api/student/courses').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
  });
});

describe('Token refresh and logout', () => {
  it('POST /api/auth/refresh returns 401 without cookie', async () => {
    const res = await request.post('/api/auth/refresh');
    expect(res.status).toBe(401);
  });

  it('POST /api/auth/logout clears session', async () => {
    // Login to get a cookie
    const loginRes = await request.post('/api/auth/login').send(TEST_ADMIN);
    const cookie = loginRes.headers['set-cookie'];
    const logoutRes = await request.post('/api/auth/logout').set('Cookie', cookie);
    expect(logoutRes.status).toBe(200);
  });
});
