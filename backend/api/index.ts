/**
 * Vercel serverless entry point.
 *
 * Vercel treats every file in /api as a serverless function.
 * We export the Express app — Vercel's @vercel/node runtime wraps it.
 * app.listen() is NOT called here; the runtime handles that.
 *
 * On cold start we run `prisma migrate deploy` so the database schema
 * is always up to date without a manual step.
 */
import '../src/config/env'; // validate env vars first
import { execSync } from 'child_process';
import app from '../src/app';

// Run migrations on every cold start (idempotent — safe to run repeatedly)
try {
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    cwd: __dirname + '/..',   // backend root where prisma/ lives
  });
  console.log('✅  Migrations applied');
} catch (err) {
  console.error('⚠️  Migration failed (continuing):', err);
}

export default app;
