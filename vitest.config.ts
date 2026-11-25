import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // mobile/ has its own toolchain; only the shared engine and plain helpers are tested here
    include: ['engine/**/*.test.ts', 'components/**/*.test.ts'],
  },
});
