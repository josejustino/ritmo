import { query } from '@/infra/database';
import { InternalServerError } from '@/infra/errors';

export async function GET() {
  try {
    const updatedAt = new Date().toISOString();

    const databaseVersionResult = await query({ text: 'SHOW server_version;' });
    const databaseVersionValue = databaseVersionResult.rows[0].server_version;

    const databaseMaxConnectionsResult = await query({
      text: 'SHOW max_connections;',
    });
    const databaseMaxConnnectionsValue = databaseMaxConnectionsResult.rows[0]
      .max_connections as string;

    const databaseName = process.env.POSTGRES_DB;
    const databaseOpenedConnectionsResult = await query({
      text: 'SELECT count(*)::int FROM pg_stat_activity WHERE datname = $1;',
      values: [databaseName],
    });
    const databaseOpenedConnectionsValue =
      databaseOpenedConnectionsResult.rows[0].count;

    return Response.json({
      updated_at: updatedAt,
      dependencies: {
        database: {
          version: databaseVersionValue,
          max_connections: parseInt(databaseMaxConnnectionsValue, 10),
          opened_connections: databaseOpenedConnectionsValue,
        },
      },
    });
  } catch (error) {
    const publicErrorObject = new InternalServerError({
      cause: error,
    });

    return Response.json(publicErrorObject, {
      status: publicErrorObject.status_code,
    });
  }
}
