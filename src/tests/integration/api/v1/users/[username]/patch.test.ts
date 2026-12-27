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

describe('PATCH /api/v1/users', () => {
  describe('Anonymous user', () => {
    test('With nonexistent "body"', async () => {
      const response = await fetch(
        'http://localhost:3000/api/v1/users/UsuarioInexistente',
        {
          method: 'PATCH',
        },
      );

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        action: 'Envie um JSON válido no corpo da requisição.',
        message: 'O corpo da requisição (JSON) está vazio ou malformado.',
        name: 'ValidationError',
        status_code: 400,
      });
    });

    test('With nonexistent "username"', async () => {
      const response = await fetch(
        'http://localhost:3000/api/v1/users/UsuarioInexistente',
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: 'UsuarioInexistente',
          }),
        },
      );

      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: 'NotFoundError',
        message: 'O username informado não foi encontrado no sistema.',
        action: 'Verifique se o username está digitado corretamente.',
        status_code: 404,
      });
    });

    test('With duplicated "username"', async () => {
      const user1Response = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'user1@ritmo.com.br',
          username: 'user1',
          password: 'senha123',
        }),
      });

      expect(user1Response.status).toBe(201);

      const user2Response = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'user2@ritmo.com.br',
          username: 'user2',
          password: 'senha123',
        }),
      });

      expect(user2Response.status).toBe(201);

      const response = await fetch('http://localhost:3000/api/v1/users/user2', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'user1',
        }),
      });

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: 'ValidationError',
        message: 'O username informado já está sendo utilizado.',
        action: 'Utilize outro username para realizar esta operação.',
        status_code: 400,
      });
    });

    test('With duplicated "email"', async () => {
      const user1Response = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'email1',
          email: 'email1@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(user1Response.status).toBe(201);

      const user2Response = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'email2',
          email: 'email2@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(user2Response.status).toBe(201);

      const response = await fetch(
        'http://localhost:3000/api/v1/users/email1',
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: 'email2@ritmo.com.br',
          }),
        },
      );

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: 'ValidationError',
        message: 'O email informado já está sendo utilizado.',
        action: 'Utilize outro email para realizar esta operação.',
        status_code: 400,
      });
    });

    test('With unique "username"', async () => {
      const user1Response = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'uniqueUser1',
          email: 'uniqueUser1@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(user1Response.status).toBe(201);

      const response = await fetch(
        'http://localhost:3000/api/v1/users/uniqueUser1',
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: 'uniqueUser2',
          }),
        },
      );

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: 'uniqueUser2',
        email: 'uniqueUser1@ritmo.com.br',
        password: responseBody.password,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      expect(responseBody.updated_at > responseBody.created_at).toBeTruthy();
    });

    test('With unique "email"', async () => {
      const user1Response = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'uniqueEmail1',
          email: 'uniqueEmail1@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(user1Response.status).toBe(201);

      const response = await fetch(
        'http://localhost:3000/api/v1/users/uniqueEmail1',
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: 'uniqueEmail2@ritmo.com.br',
          }),
        },
      );

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: 'uniqueEmail1',
        email: 'uniqueEmail2@ritmo.com.br',
        password: responseBody.password,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      expect(responseBody.updated_at > responseBody.created_at).toBeTruthy();
    });

    test('With new "password"', async () => {
      const user1Response = await fetch('http://localhost:3000/api/v1/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'newPassword1',
          email: 'newPassword1@ritmo.com.br',
          password: 'senha123',
        }),
      });

      expect(user1Response.status).toBe(201);

      const response = await fetch(
        'http://localhost:3000/api/v1/users/newPassword1',
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            password: 'newPassword2',
          }),
        },
      );

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: 'newPassword1',
        email: 'newPassword1@ritmo.com.br',
        password: responseBody.password,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      expect(responseBody.updated_at > responseBody.created_at).toBeTruthy();

      const userInDatabase = await findOneByUsername('newPassword1');
      const correctPasswordMatch = await compare(
        'newPassword2',
        userInDatabase.password as string,
      );

      const incorrectPasswordMatch = await compare(
        'newPassword1',
        userInDatabase.password as string,
      );

      expect(correctPasswordMatch).toBe(true);
      expect(incorrectPasswordMatch).toBe(false);
    });
  });
});
