import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    setupFiles: ['./src/__tests__/setup.ts'],
    // Run test files sequentially so integration tests sharing the test DB never conflict
    fileParallelism: false,
    testTimeout: 15000,
  },
});
