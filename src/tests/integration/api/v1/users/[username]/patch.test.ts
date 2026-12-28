import { version as uuidVersion } from 'uuid';
import {
  clearDatabase,
  createUser,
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

    test('With empty "username"', async () => {
      const createdUser = await createUser({
        username: 'emptyUsername',
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/users/${createdUser.username}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: '',
          }),
        },
      );

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: 'ValidationError',
        message: 'O username precisa ser informado.',
        action: 'O username não pode ser vazio ou nulo. Tente novamente.',
        status_code: 400,
      });
    });

    test('With empty "email"', async () => {
      const createdUser = await createUser({
        email: 'contato@ritmo.com.br',
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/users/${createdUser.username}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: '',
          }),
        },
      );

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: 'ValidationError',
        message: 'O email precisa ser informado.',
        action: 'O email não pode ser vazio ou nulo. Tente novamente.',
        status_code: 400,
      });
    });

    test('With empty "password"', async () => {
      const createdUser = await createUser({
        password: 'senha123',
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/users/${createdUser.username}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            password: '',
          }),
        },
      );

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: 'ValidationError',
        message: 'A senha precisa ser informada.',
        action: 'A senha não pode ser vazia ou nula. Tente novamente.',
        status_code: 400,
      });
    });

    test('With duplicated "username"', async () => {
      await createUser({
        username: 'user1',
      });

      await createUser({
        username: 'user2',
      });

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
      const createdUser1 = await createUser({
        email: 'email1@ritmo.com.br',
      });

      await createUser({
        email: 'email2@ritmo.com.br',
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/users/${createdUser1.username}`,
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
      const createdUser = await createUser({
        username: 'uniqueUser1',
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/users/${createdUser.username}`,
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
        email: responseBody.email,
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
      const createdUser = await createUser({
        email: 'uniqueEmail1@ritmo.com.br',
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/users/${createdUser.username}`,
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
        username: responseBody.username,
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
      const createdUser = await createUser({
        password: 'senha123',
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/users/${createdUser.username}`,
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
        username: responseBody.username,
        email: responseBody.email,
        password: responseBody.password,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      expect(responseBody.updated_at > responseBody.created_at).toBeTruthy();

      const userInDatabase = await findOneByUsername(createdUser.username);
      const correctPasswordMatch = await compare(
        'newPassword2',
        userInDatabase.password as string,
      );

      const incorrectPasswordMatch = await compare(
        createdUser.password,
        userInDatabase.password as string,
      );

      expect(correctPasswordMatch).toBe(true);
      expect(incorrectPasswordMatch).toBe(false);
    });
  });
});
