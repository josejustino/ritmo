import retry from 'async-retry';
import { faker } from '@faker-js/faker';
import { query } from '@/infra/database';
import { runMigrations } from '@/models/migrator';
import { create, UserInputValuesProps } from '@/models/user';

type UserObjectProps = Partial<UserInputValuesProps>;

async function waitForAllServices() {
  await waitForWebServer();

  async function waitForWebServer() {
    return retry(fetchStatusPage, { retries: 100, maxTimeout: 1000 });

    async function fetchStatusPage() {
      const response = await fetch('http://localhost:3000/api/v1/status');

      if (response.status !== 200) {
        throw Error();
      }
    }
  }
}

async function clearDatabase() {
  await query({ text: 'drop schema public cascade; create schema public' });
}

async function runPendingMigrations() {
  await runMigrations(false);
}

async function createUser(userObject: UserObjectProps = {}) {
  return await create({
    username:
      userObject?.username ||
      faker.internet.username().replaceAll(/[^a-zA-Z0-9]/g, ''),
    email: userObject?.email || faker.internet.email(),
    password: userObject?.password || 'validpassword',
  });
}

export { waitForAllServices, clearDatabase, runPendingMigrations, createUser };
