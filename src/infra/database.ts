import { Client, QueryResult } from 'pg';

type QueryObject = {
  text: string;
  values?: unknown[];
};

async function query(
  queryObject: QueryObject,
): Promise<QueryResult<Record<string, unknown>>> {
  let client: Client;

  try {
    client = await getNewClient();
    const result = await client.query(queryObject);
    return result;
  } catch (error) {
    console.error(error);
    throw error;
  } finally {
    await client?.end();
  }
}

async function getNewClient() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT ? Number(process.env.POSTGRES_PORT) : 5432,
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: process.env.NODE_ENV === 'development' ? false : true,
  });

  await client.connect();
  return client;
}

export { query, getNewClient };
