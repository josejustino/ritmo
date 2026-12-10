import { query } from '@/infra/database';
import { waitForAllServices } from '@/tests/orchestrator';

beforeAll(async () => {
  await waitForAllServices();
  await query({ text: 'drop schema public cascade; create schema public' });
});

describe('POST /api/v1/migrations', () => {
  describe('Anonymous user', () => {
    describe('Running pending migrations', () => {
      test('For the first time', async () => {
        const response = await fetch(
          'http://localhost:3000/api/v1/migrations',
          {
            method: 'POST',
          },
        );
        expect(response.status).toBe(201);

        const responseBody1 = await response.json();

        expect(Array.isArray(responseBody1)).toBeTruthy();
        expect(responseBody1).toHaveLength(1);
      });

      test('For the second time', async () => {
        const response = await fetch(
          'http://localhost:3000/api/v1/migrations',
          {
            method: 'POST',
          },
        );
        expect(response.status).toBe(201);

        const responseBody2 = await response.json();

        expect(Array.isArray(responseBody2)).toBeTruthy();
        expect(responseBody2).toHaveLength(0);
      });
    });
  });
});
