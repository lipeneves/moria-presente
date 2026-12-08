// Cloudflare Pages Function: repassa /api/* para a API no Render.
// O PWA continua chamando /api/... no mesmo domínio (sem CORS), como no proxy.conf.json do ng serve.
// Variável de ambiente no projeto do Pages: API_URL (ex.: https://moria-presente-api.onrender.com)
export async function onRequest({ request, env }) {
  if (!env.API_URL) {
    return Response.json({ erro: 'API_URL não configurada no Cloudflare Pages.' }, { status: 500 });
  }

  const origem = new URL(request.url);
  const destino = new URL(origem.pathname.replace(/^\/api/, '') + origem.search, env.API_URL);

  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('cookie');
  // IP real do cliente para o limite de tentativas de login na API.
  const ipCliente = request.headers.get('cf-connecting-ip');
  if (ipCliente) headers.set('x-forwarded-for', ipCliente);

  return fetch(destino, {
    method: request.method,
    headers,
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
    redirect: 'manual',
  });
}
