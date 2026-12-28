// ORDER 413 Punkt 3 (Anders 2026-12-28) — separat config för harness-testerna
// som kör 20 frön × 6 veckor ekonomi-sweeps. Körs via `npm run test:harness`.
// Vanliga `npm test` exkluderar `**/testHarness/**` (se vitest.config.ts).
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Längre timeout (10 min) — harness kör multi-fröns ekonomi-balansverifiering.
    testTimeout: 600000,
    setupFiles: ['./src/test/testLanguage.ts'],
    include: ['src/**/testHarness/**/*.test.ts', 'src/**/testHarness/**/*.test.tsx']
  }
});
