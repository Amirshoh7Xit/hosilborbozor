// Kompyuterda ishlatish uchun: node server.js  (Vercel'da bu fayl kerak emas, u api/ dan foydalanadi)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const core = require('./core');
const PORT = Number(process.env.PORT) || 5173;
const PUB = path.join(__dirname, 'public'), DATA = path.join(__dirname, 'data');
fs.mkdirSync(DATA, { recursive: true });
const ADMIN_FILE = path.join(DATA, 'admin-parol.txt');
if (!fs.existsSync(ADMIN_FILE)) fs.writeFileSync(ADMIN_FILE, crypto.randomBytes(9).toString('base64url') + '\n');
const ADMIN_PASS = fs.readFileSync(ADMIN_FILE, 'utf8').trim();
if (ADMIN_PASS.length < 8) { console.error("data/admin-parol.txt ichidagi parol kamida 8 belgi bo'lsin."); process.exit(1); }
const SECRET_FILE = path.join(DATA, 'secret.txt');
if (!fs.existsSync(SECRET_FILE)) fs.writeFileSync(SECRET_FILE, crypto.randomBytes(32).toString('hex'));
core.setup({ adminPass: ADMIN_PASS, secret: fs.readFileSync(SECRET_FILE, 'utf8').trim(), store: require('./lib/store-file')(DATA), poll: 3000 });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2' };
function sendFile(res, rel) {
  const file = path.resolve(PUB, '.' + rel);
  if (!file.startsWith(PUB + path.sep)) { res.writeHead(404); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Topilmadi'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    res.end(buf);
  });
}
http.createServer((req, res) => {
  let url; try { url = new URL(req.url, 'http://x'); } catch { res.writeHead(400); return res.end(); }
  if (req.method === 'GET' && !url.pathname.startsWith('/api/')) return sendFile(res, url.pathname === '/' ? '/index.html' : url.pathname);
  let body = '', big = false;
  req.on('data', c => { body += c; if (body.length > 1e6) { big = true; req.destroy(); } });
  req.on('end', async () => {
    if (big) return;
    let data = {};
    try { data = JSON.parse(body || '{}') || {}; } catch { res.writeHead(400); return res.end('{"error":"So\'rovda xato"}'); }
    const r = await core.handle({ method: req.method, path: url.pathname, headers: req.headers, body: data, ip: req.socket.remoteAddress, secure: false });
    if (r.cookies.length) res.setHeader('Set-Cookie', r.cookies);
    if (r.raw) { res.writeHead(r.code, { 'Content-Type': r.type, 'Cache-Control': 'public, max-age=31536000, immutable' }); return res.end(r.raw); }
    res.writeHead(r.code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(r.json));
  });
}).on('error', e => {
  if (e.code === 'EADDRINUSE') console.error(`\n  ${PORT}-port band. Eski serverni to'xtating (o'sha terminalda Ctrl + C) va qayta urinib ko'ring.\n`);
  else console.error(e);
  process.exit(1);
}).listen(PORT, () => {
  console.log('\n  Hosilbor ishga tushdi');
  console.log('  Kompyuterda:  http://localhost:' + PORT);
  Object.values(os.networkInterfaces()).flat().filter(n => n && n.family === 'IPv4' && !n.internal)
    .forEach(n => console.log('  Telefonda (shu Wi-Fi):  http://' + n.address + ':' + PORT));
  console.log('\n  Admin login:  admin');
  console.log('  Admin parol:  ' + ADMIN_PASS + '   (data/admin-parol.txt)\n');
});
