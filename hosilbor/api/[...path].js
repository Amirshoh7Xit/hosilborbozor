// Vercel funksiyasi: butun API shu yerda. Baza: Upstash Redis.
const core = require('../core');
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const adminPass = process.env.ADMIN_PASSWORD;
const secret = process.env.SESSION_SECRET || (adminPass ? adminPass + ':hosilbor' : '');
if (url && token && adminPass && adminPass.length >= 8) core.setup({ adminPass, secret, store: require('../lib/store-redis')(url, token), poll: 8000 });

module.exports = async (req, res) => {
  if (!url || !token || !adminPass || adminPass.length < 8) {
    res.statusCode = 500; res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: "Vercel sozlamalari yetishmaydi: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN va ADMIN_PASSWORD (kamida 8 belgi) ni Environment Variables ga qo'shing" }));
  }
  const path = new URL(req.url, 'http://x').pathname;
  const r = await core.handle({ method: req.method, path, headers: req.headers, body: req.body, ip: String(req.headers['x-forwarded-for'] || '').split(',')[0], secure: true });
  if (r.cookies.length) res.setHeader('Set-Cookie', r.cookies);
  if (r.raw) { res.statusCode = r.code; res.setHeader('Content-Type', r.type); res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); return res.end(r.raw); }
  res.statusCode = r.code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(r.json));
};
