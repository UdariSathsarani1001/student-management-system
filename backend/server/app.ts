/**
 * Vercel serverless entry point.
 *
 * Lives in /server/ (not /api/) so Vercel doesn't intercept paths under /api/*.
 * vercel.json routes ALL requests here via the functions + rewrites config.
 *
 * On first cold start, runs `prisma migrate deploy` (idempotent).
 */
import '../src/config/env';
import { execSync } from 'child_process';
import appExpress from '../src/app';

let migrated = false;

if (!migrated) {
  try {
    execSync('npx prisma migrate deploy', {
      stdio: 'pipe',
      cwd: __dirname + '/..',
    });
    console.log('✅  Migrations applied');
  } catch (err) {
    console.error('⚠️  Migration step (may already be applied):', String(err).slice(0, 200));
  }
  migrated = true;
}

export default appExpress;
