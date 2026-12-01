export async function GET() {
  return Response.json(
    { chave: 'Ritmo: Aplicativo de produtividade e gestão de tempo.' },
    {
      status: 200,
    },
  );
}
