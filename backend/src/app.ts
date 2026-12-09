import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { execSync } from 'child_process';
import path from 'path';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middleware/errorHandler';
import { authLimiter, generalLimiter } from './middleware/rateLimit';

import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import studentRoutes from './routes/student.routes';
import courseRoutes from './routes/course.routes';
import enrollmentRoutes from './routes/enrollment.routes';
import studentPortalRoutes from './routes/studentPortal.routes';

// ── Auto-migrate on cold start (Vercel serverless) ───────────────────────────
// execSync is used so the first request waits for the schema to be ready.
// prisma migrate deploy is idempotent — safe to run on every cold start.
let _migrated = false;
if (!_migrated) {
  try {
    execSync('npx prisma migrate deploy', {
      stdio: 'pipe',
      cwd: path.join(__dirname, '..'),
    });
    console.log('✅  Migrations applied');
  } catch (e) {
    // Migrations may already be applied — log and continue
    console.warn('⚠️  migrate deploy output:', String(e).slice(0, 300));
  }
  _migrated = true;
}

const app = express();

app.set("trust proxy", 1);

// ── CORS ─────────────────────────────────────────────────────────────────────
// FRONTEND_ORIGIN may be a comma-separated list, e.g.:
// "https://student-management-frontend-sigma-ten.vercel.app,http://localhost:3000"
const allowedOrigins = env.FRONTEND_ORIGIN.split(',').map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests (no origin) and listed origins
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin '${origin}' not allowed`));
      }
    },
    credentials: true,
  }),
);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── General rate limit (all API routes) ──────────────────────────────────────
app.use('/api', generalLimiter);

// ── Swagger UI ────────────────────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

// ── Routes ────────────────────────────────────────────────────────────────────
// Auth endpoints get a strict per-route limiter on login/refresh
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/student', studentPortalRoutes);

// ── Health check (accessible at both /health and /api/health) ─────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

export default app;
