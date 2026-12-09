import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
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

const app = express();

app.set("trust proxy", 1);

// ── CORS ─────────────────────────────────────────────────────────────────────
// FRONTEND_ORIGIN may be a comma-separated list.
// Always also allow localhost for local dev.
const rawOrigins = (env.FRONTEND_ORIGIN || 'http://localhost:3000');
const allowedOrigins = rawOrigins.split(',').map((o) => o.trim()).filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests (no Origin header)
      if (!origin) return callback(null, true);
      // Allow any explicitly listed origin
      if (allowedOrigins.some((o) => origin === o)) return callback(null, true);
      // Allow localhost on any port for local development
      if (/^https?:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
      // Allow any *.vercel.app subdomain (covers preview and production deployments)
      if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin)) return callback(null, true);
      console.warn(`CORS blocked origin: ${origin}`);
      callback(null, false);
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

// ── Swagger UI (CDN-based — works on Vercel serverless) ───────────────────────
// swagger-ui-express cannot serve its static assets in a serverless environment.
// Instead, serve a minimal HTML page that loads Swagger UI from unpkg CDN
// and feeds it the spec JSON inline — no static file serving required.
app.get('/api-docs', (_req, res) => {
  const spec = JSON.stringify(swaggerSpec);
  res.setHeader('Content-Type', 'text/html');
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Student Management System — API Docs</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function () {
      SwaggerUIBundle({
        spec: ${spec},
        dom_id: '#swagger-ui',
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
        layout: 'StandaloneLayout',
        deepLinking: true,
      });
    };
  </script>
</body>
</html>`);
});

// Keep /api-docs/ (trailing slash) pointing to the same page
app.get('/api-docs/', (_req, res) => res.redirect(301, '/api-docs'));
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
