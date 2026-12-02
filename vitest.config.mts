import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const vitestConfig = defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    forceRerunTriggers: ['**/src/**'],
  },
  resolve: {
    tsconfigPaths: true,
  },
});

export default vitestConfig;
