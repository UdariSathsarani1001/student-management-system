import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    testTimeout: 30000,
    // Test files share one database — run them sequentially to avoid
    // unique-constraint races (e.g. concurrent studentNumber generation).
    fileParallelism: false,
    sequence: { concurrent: false },
  },
});
