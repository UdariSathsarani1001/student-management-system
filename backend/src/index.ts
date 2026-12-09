/**
 * Vercel serverless entry point.
 * Exports the Express app directly — Vercel wraps it, no app.listen() needed.
 * For local dev and Docker, server.ts is used instead (it calls app.listen).
 */
import './config/env'; // validate env vars on cold start
import app from './app';

export default app;
