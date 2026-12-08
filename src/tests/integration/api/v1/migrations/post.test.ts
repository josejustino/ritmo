import { query } from '@/infra/database';
import { waitForAllServices } from '@/tests/orchestrator';

beforeAll(async () => {
  await waitForAllServices();
  await query({ text: 'drop schema public cascade; create schema public' });
});

test('POST to /api/v1/migrations should return 200', async () => {
  const response1 = await fetch('http://localhost:3000/api/v1/migrations', {
    method: 'POST',
  });
  expect(response1.status).toBe(201);

  const responseBody1 = await response1.json();

  expect(Array.isArray(responseBody1)).toBeTruthy();
  expect(responseBody1).toHaveLength(1);

  const response2 = await fetch('http://localhost:3000/api/v1/migrations', {
    method: 'POST',
  });
  expect(response2.status).toBe(201);

  const responseBody2 = await response2.json();

  expect(Array.isArray(responseBody2)).toBeTruthy();
  expect(responseBody2).toHaveLength(0);
});
