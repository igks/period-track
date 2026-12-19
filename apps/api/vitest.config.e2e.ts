import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    passWithNoTests: true,
    hookTimeout: 120000,
    testTimeout: 30000,
    fileParallelism: false,
  },
});