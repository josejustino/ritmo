import { Client, QueryResult } from 'pg';

type QueryObject = {
  text: string;
  values?: unknown[];
};

async function query(
  queryObject: QueryObject,
): Promise<QueryResult<Record<string, unknown>>> {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT ? Number(process.env.POSTGRES_PORT) : 5432,
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
  });

  await client.connect();
  const result = await client.query(queryObject);

  client.end();

  return result;
}

export { query };
