import { version as uuidVersion } from 'uuid';

import {
  clearDatabase,
  runPendingMigrations,
  waitForAllServices,
} from '@/tests/orchestrator';
import { findOneByUsername } from '@/models/user';
import { compare } from '@/models/password';

beforeAll(async () => {
  await waitForAllServices();
  await clearDatabase();
  await runPendingMigrations();
});

describe('POST /api/v1/users', () => {
  describe('Anonymous user', () => {
    test('With unique and valid data', async () => {
      const response = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Types': 'application/json',
        },
        body: JSON.stringify({
          username: 'josejustino',
          email: 'contato@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: 'josejustino',
        email: 'contato@ritmo.com.br',
        password: responseBody.password,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const userInDatabase = await findOneByUsername('josejustino');
      const correctPasswordMatch = await compare(
        'senha123',
        userInDatabase.password as string,
      );

      const incorrectPasswordMatch = await compare(
        'senhaErrada',
        userInDatabase.password as string,
      );

      expect(correctPasswordMatch).toBe(true);
      expect(incorrectPasswordMatch).toBe(false);
    });

    test('With duplicated "email"', async () => {
      const response1 = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Types': 'application/json',
        },
        body: JSON.stringify({
          username: 'emailduplicado1',
          email: 'duplicado@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(response1.status).toBe(201);

      const response2 = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Types': 'application/json',
        },
        body: JSON.stringify({
          username: 'emailduplicado2',
          email: 'Duplicado@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(response2.status).toBe(400);

      const response2Body = await response2.json();

      expect(response2Body).toEqual({
        name: 'ValidationError',
        message: 'O email informado já está sendo utilizado.',
        action: 'Utilize outro email para realizar esta operação.',
        status_code: 400,
      });
    });

    test('With duplicated "username"', async () => {
      const response1 = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Types': 'application/json',
        },
        body: JSON.stringify({
          username: 'usernameduplicado',
          email: 'usernameduplicado1@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(response1.status).toBe(201);

      const response2 = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Types': 'application/json',
        },
        body: JSON.stringify({
          username: 'usernameDuplicado',
          email: 'usernameduplicado2@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(response2.status).toBe(400);

      const response2Body = await response2.json();

      expect(response2Body).toEqual({
        name: 'ValidationError',
        message: 'O username informado já está sendo utilizado.',
        action: 'Utilize outro username para realizar esta operação.',
        status_code: 400,
      });
    });
  });
});
