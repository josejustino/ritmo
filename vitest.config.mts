import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { config } from 'dotenv';
import path from 'node:path';
import nextEnv from '@next/env';

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

config({
  path: path.resolve(process.cwd(), '.env.development'),
  override: true,
});

const vitestConfig = defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    forceRerunTriggers: ['**/src/**'],
    fileParallelism: false,
    reporters: 'verbose',
    testTimeout: 60000,
    hookTimeout: 60000,
    env: {
      NODE_ENV: 'development',
    },
  },
  resolve: {
    tsconfigPaths: true,
  },
});

export default vitestConfig;
