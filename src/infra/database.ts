import { Client, QueryResult, QueryResultRow } from 'pg';
import { ServiceError } from './errors';

type QueryObject = {
  text: string;
  values?: unknown[];
};

async function query<Row extends QueryResultRow>(
  queryObject: QueryObject,
): Promise<QueryResult<Row>> {
  let client: Client;

  try {
    client = await getNewClient();
    const result = await client.query<Row>(queryObject);
    return result;
  } catch (error) {
    const serviceErrorObject = new ServiceError({
      message: 'Erro na conexão com Banco ou na Query.',
      cause: error,
    });
    throw serviceErrorObject;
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
