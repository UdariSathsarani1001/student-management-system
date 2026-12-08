/**
 * Test environment setup.
 * Sets required env vars before any module imports so env.ts validation passes.
 */
process.env.DATABASE_URL       = process.env.DATABASE_URL       ?? 'postgresql://test:test@localhost:5432/test';
process.env.JWT_ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET  ?? 'test_access_secret_at_least_32_characters_long';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET ?? 'test_refresh_secret_at_least_32_characters_long';
process.env.ACCESS_TOKEN_TTL   = '15m';
process.env.REFRESH_TOKEN_TTL  = '7d';
process.env.FRONTEND_ORIGIN    = 'http://localhost:3000';
process.env.COOKIE_SECURE      = 'false';
process.env.PORT               = '4000';
