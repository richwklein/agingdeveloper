/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config'

export default getViteConfig({
  test: {
    environment: 'node',
    setupFiles: './vitest.setup.ts',
    coverage: {
      include: ['src/**/*.{js,cjs,mjs,ts,astro}'],
      exclude: ['src/content.config.ts'],
      reporter: ['text', 'json-summary', 'json'],
      reportsDirectory: './coverage',
      reportOnFailure: true,
      thresholds: {
        lines: 84,
        statements: 83,
        functions: 78,
        branches: 88,
      },
    },
  },
})
