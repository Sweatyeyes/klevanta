/* v513: прокси флагов статистики на klevanty.ru — телефон не ходит на *.workers.dev */
const UP = 'https://klevanta-stats.myshkevich.workers.dev/flags';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

export async function onRequest(context) {
  const req = context.request;
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const init = { method: req.method, headers: {} };
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.headers['Content-Type'] = req.headers.get('Content-Type') || 'application/json';
    init.body = await req.text();
  }
  const r = await fetch(UP, init);
  const text = await r.text();
  return new Response(text, {
    status: r.status,
    headers: {
      ...CORS,
      'Content-Type': r.headers.get('Content-Type') || 'application/json; charset=utf-8',
    },
  });
}
