/**
 * Vercel serverless entry point.
 *
 * Vercel treats every file in /api as a serverless function.
 * We re-export the Express app — Vercel's @vercel/node runtime wraps it
 * as a request handler automatically; app.listen() is not called.
 */
import '../src/config/env'; // validate env vars on cold start
import app from '../src/app';

export default app;
