// Kompyuterda ishlatiladigan baza: data/ papkasidagi fayllar
const fs = require('fs'), path = require('path');
module.exports = function fileStore(dir) {
  const IMG = path.join(dir, 'uploads'), FILE = path.join(dir, 'db.json');
  fs.mkdirSync(IMG, { recursive: true });
  const online = {};
  return {
    async load() { return fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : null; },
    async save(json) { fs.writeFileSync(FILE + '.tmp', json); fs.renameSync(FILE + '.tmp', FILE); },
    async touch(vid, rec) { const p = online[vid]; online[vid] = rec; if (p) rec.since = p.since; return p || null; },
    async allOnline() { return online; },
    async putImg(id, b64) { fs.writeFileSync(path.join(IMG, id + '.jpg'), Buffer.from(b64, 'base64')); },
    async getImg(id) { try { return fs.readFileSync(path.join(IMG, id + '.jpg')); } catch { return null; } },
  };
};
