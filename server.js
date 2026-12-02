'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = __dirname;
const CONTENT = path.join(ROOT, 'content');
const HOST = '0.0.0.0';
const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY = 8 * 1024 * 1024;
const ZIP_ROOT_FILES = ['index.html', 'README.md', 'LICENSE', 'COPYRIGHT.md', 'CONTRIBUTING.md', 'ARQUITETURA.md', 'package.json', 'iniciar-servidor.bat', 'iniciar-servidor.sh', '.gitignore'];
const ZIP_ROOT_DIRS = ['css', 'js', 'content', 'devmode', 'editors', 'tools'];
const ZIP_SKIP_DIRS = new Set(['_backup', 'node_modules', '.git', '.aistudio']);

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosDateTime(mtime) {
  const dt = mtime instanceof Date ? mtime : new Date();
  const year = Math.max(1980, dt.getFullYear()) - 1980;
  const dosTime = (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >> 1);
  const dosDate = (year << 9) | ((dt.getMonth() + 1) << 5) | dt.getDate();
  return { dosTime, dosDate };
}

function collectGameZipEntries(rootDir) {
  const entries = [];
  const pushFile = (absPath, relPosix) => {
    const resolved = path.resolve(absPath);
    if (!resolved.startsWith(rootDir + path.sep)) return;
    const st = fs.lstatSync(resolved);
    if (st.isSymbolicLink() || !st.isFile()) return;
    entries.push({ name: relPosix, data: fs.readFileSync(resolved), mtime: st.mtime });
  };
  const walkDir = (absDir, relPrefix) => {
    const resolvedDir = path.resolve(absDir);
    if (!resolvedDir.startsWith(rootDir + path.sep)) return;
    const items = fs.readdirSync(resolvedDir, { withFileTypes: true });
    for (const item of items) {
      if (item.isSymbolicLink()) continue;
      if (item.name === '.DS_Store' || item.name === 'Thumbs.db' || /\.tmp-\d+$/i.test(item.name) || /^\.env/i.test(item.name)) continue;
      const absChild = path.join(resolvedDir, item.name);
      const relChild = relPrefix + '/' + item.name;
      if (item.isDirectory()) {
        if (!ZIP_SKIP_DIRS.has(item.name)) walkDir(absChild, relChild);
      } else if (item.isFile()) {
        pushFile(absChild, relChild);
      }
    }
  };
  for (const f of ZIP_ROOT_FILES) {
    const abs = path.join(rootDir, f);
    if (fs.existsSync(abs)) pushFile(abs, f);
  }
  for (const d of ZIP_ROOT_DIRS) {
    const abs = path.join(rootDir, d);
    if (fs.existsSync(abs) && fs.lstatSync(abs).isDirectory()) walkDir(abs, d);
  }
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return entries;
}

function buildZip(entries) {
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const raw = entry.data;
    const deflated = raw.length > 0 ? zlib.deflateRawSync(raw, { level: 6 }) : raw;
    const useDeflate = deflated.length < raw.length;
    const payload = useDeflate ? deflated : raw;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(raw);
    const { dosTime, dosDate } = dosDateTime(entry.mtime);
    const mode = entry.name.endsWith('.sh') ? 0o100755 : 0o100644;

    const lfh = Buffer.allocUnsafe(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0x0800, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(dosTime, 10);
    lfh.writeUInt16LE(dosDate, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(payload.length, 18);
    lfh.writeUInt32LE(raw.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);
    localParts.push(lfh, nameBuf, payload);

    const cdfh = Buffer.allocUnsafe(46);
    cdfh.writeUInt32LE(0x02014b50, 0);
    cdfh.writeUInt16LE(0x0314, 4);
    cdfh.writeUInt16LE(20, 6);
    cdfh.writeUInt16LE(0x0800, 8);
    cdfh.writeUInt16LE(method, 10);
    cdfh.writeUInt16LE(dosTime, 12);
    cdfh.writeUInt16LE(dosDate, 14);
    cdfh.writeUInt32LE(crc, 16);
    cdfh.writeUInt32LE(payload.length, 20);
    cdfh.writeUInt32LE(raw.length, 24);
    cdfh.writeUInt16LE(nameBuf.length, 28);
    cdfh.writeUInt16LE(0, 30);
    cdfh.writeUInt16LE(0, 32);
    cdfh.writeUInt16LE(0, 34);
    cdfh.writeUInt16LE(0, 36);
    cdfh.writeUInt32LE((mode << 16) >>> 0, 38);
    cdfh.writeUInt32LE(offset >>> 0, 42);
    cdParts.push(cdfh, nameBuf);

    offset += lfh.length + nameBuf.length + payload.length;
  }

  const cdBuf = Buffer.concat(cdParts);
  const eocd = Buffer.allocUnsafe(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

const app = express();
app.disable('x-powered-by');

function inContent(rel) {
  if (typeof rel !== 'string' || !rel || rel.includes('\0')) return null;
  const resolved = path.resolve(CONTENT, rel);
  return resolved.startsWith(CONTENT + path.sep) && /\.(js|json|md)$/i.test(resolved)
    ? resolved
    : null;
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const forwardedHost = req.headers['x-forwarded-host'];
    const host = req.headers.host;
    return (
      originHost === forwardedHost ||
      originHost === host ||
      originHost === 'localhost:' + PORT ||
      originHost === '127.0.0.1:' + PORT
    );
  } catch {
    return false;
  }
}

app.get('/__api/ping', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, app: 'batalha-automatos' });
});

app.get('/__api/export-zip', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!sameOrigin(req)) {
    return res.status(403).json({ error: 'Pedido recusado (origem inválida).' });
  }
  try {
    const entries = collectGameZipEntries(ROOT);
    const zipBuf = buildZip(entries);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="batalha-automatos.zip"');
    res.setHeader('Content-Length', String(zipBuf.length));
    res.send(zipBuf);
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
});

app.get('/__api/read', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const file = inContent(req.query.path);
  if (!file) {
    return res.status(400).json({ error: 'Caminho inválido (somente content/, extensões .js, .json ou .md).' });
  }
  try {
    if (!fs.existsSync(file)) {
      return res.status(404).json({ error: 'Arquivo não encontrado.' });
    }
    res.type('text/plain; charset=utf-8').send(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
});

app.put('/__api/write', express.text({ type: '*/*', limit: MAX_BODY }), (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const file = inContent(req.query.path);
  if (!file) {
    return res.status(400).json({ error: 'Caminho inválido (somente content/, extensões .js, .json ou .md).' });
  }
  if (req.headers['x-batalha'] !== '1' || !sameOrigin(req)) {
    return res.status(403).json({ error: 'Pedido recusado (origem ou cabeçalho X-Batalha inválido).' });
  }
  try {
    const text = typeof req.body === 'string' ? req.body : '';
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + '.tmp-' + process.pid;
    fs.writeFileSync(tmp, text, 'utf8');
    fs.renameSync(tmp, file);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
});

app.post('/__api/remove', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const file = inContent(req.query.path);
  if (!file) {
    return res.status(400).json({ error: 'Caminho inválido (somente content/, extensões .js, .json ou .md).' });
  }
  if (req.headers['x-batalha'] !== '1' || !sameOrigin(req)) {
    return res.status(403).json({ error: 'Pedido recusado (origem ou cabeçalho X-Batalha inválido).' });
  }
  try {
    if (!fs.existsSync(file)) {
      return res.status(404).json({ error: 'Arquivo não encontrado.' });
    }
    fs.unlinkSync(file);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
});


// Prevent exposing server/package/dependency files via static serving
app.use((req, res, next) => {
  const cleanPath = req.path.toLowerCase();
  if (
    cleanPath === '/server.js' ||
    cleanPath === '/package.json' ||
    cleanPath === '/package-lock.json' ||
    cleanPath.startsWith('/node_modules/') ||
    cleanPath.startsWith('/tools/')
  ) {
    return res.status(404).send('Não encontrado.');
  }
  next();
});

app.use(
  express.static(ROOT, {
    dotfiles: 'ignore',
    setHeaders: res => {
      res.setHeader('Cache-Control', 'no-store');
    }
  })
);

app.listen(PORT, HOST, () => {
  console.log(`Batalha de Autômatos — servidor ativo em http://${HOST}:${PORT}`);
});