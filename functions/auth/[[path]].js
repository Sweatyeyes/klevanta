/* v513: прокси личного кабинета на klevanty.ru/auth/* → klevanta-auth Worker */
const UP = 'https://klevanta-auth.myshkevich.workers.dev';

export async function onRequest(context) {
  const req = context.request;
  const parts = context.params.path;
  const path = parts == null ? '' : Array.isArray(parts) ? parts.join('/') : String(parts);
  const src = new URL(req.url);
  const url = UP + '/' + path + src.search;
  const origin = req.headers.get('Origin') || '*';

  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  const headers = new Headers();
  const ct = req.headers.get('Content-Type');
  if (ct) headers.set('Content-Type', ct);
  const auth = req.headers.get('Authorization');
  if (auth) headers.set('Authorization', auth);

  const init = { method: req.method, headers };
  if (req.method !== 'GET' && req.method !== 'HEAD') init.body = await req.arrayBuffer();

  const r = await fetch(url, init);
  const out = new Headers(r.headers);
  out.set('Cache-Control', 'no-store');
  if (req.headers.get('Origin')) out.set('Access-Control-Allow-Origin', origin);
  return new Response(r.body, { status: r.status, headers: out });
}
