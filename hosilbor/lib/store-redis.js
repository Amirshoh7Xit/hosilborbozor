// Vercel uchun baza: Upstash Redis (REST orqali, paket kerak emas)
module.exports = function redisStore(url, token) {
  const call = async cmds => {
    const r = await fetch(url.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
    if (!r.ok) throw new Error('Redis ' + r.status);
    const out = await r.json();
    out.forEach(x => { if (x.error) throw new Error('Redis: ' + x.error); });
    return out.map(x => x.result);
  };
  return {
    async load() { const [v] = await call([['GET', 'hosilbor:db']]); return v ? JSON.parse(v) : null; },
    async save(json) { await call([['SET', 'hosilbor:db', json]]); },
    async touch(vid, rec) {
      const [p] = await call([['HGET', 'hosilbor:online', vid]]);
      const prev = p ? JSON.parse(p) : null;
      if (prev) rec.since = prev.since;
      await call([['HSET', 'hosilbor:online', vid, JSON.stringify(rec)]]);
      return prev;
    },
    async allOnline() {
      const [h] = await call([['HGETALL', 'hosilbor:online']]);
      const o = {}, dead = [];
      for (let i = 0; i < (h || []).length; i += 2) { const v = JSON.parse(h[i + 1]); if (Date.now() - v.seen > 120000) dead.push(h[i]); else o[h[i]] = v; }
      if (dead.length) await call([['HDEL', 'hosilbor:online', ...dead]]);
      return o;
    },
    async putImg(id, b64) { await call([['SET', 'hosilbor:img:' + id, b64]]); },
    async getImg(id) { const [v] = await call([['GET', 'hosilbor:img:' + id]]); return v ? Buffer.from(v, 'base64') : null; },
  };
};
