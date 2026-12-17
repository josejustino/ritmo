import { query } from '@/infra/database';
import { runMigrations } from '@/models/migrator';
import retry from 'async-retry';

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

export { waitForAllServices, clearDatabase, runPendingMigrations };
