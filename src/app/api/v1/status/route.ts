import { query } from '@/infra/database';

export async function GET() {
  const result = await query({ text: 'SELECT 1 + 1 as sum;' });
  console.log(result.rows);
  return Response.json(
    { chave: 'Ritmo: Aplicativo de produtividade e gestão de tempo.' },
    {
      status: 200,
    },
  );
}
