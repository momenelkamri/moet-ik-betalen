// Kleine server om de app op deze computer te bekijken: node serve.js
// "/" komt uit docs/ (dit gaat online), "/test/" uit test/ (dit niet).
const http = require('http'), fs = require('fs'), path = require('path');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.gz': 'application/octet-stream',
};
http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { url = '/'; }
  const isTest = url.startsWith('/test/');
  const root = path.join(__dirname, isTest ? 'test' : 'docs');
  const file = path.join(root, isTest ? url.slice(6) : url.endsWith('/') ? url + 'index.html' : url);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.statusCode = 404;
    return res.end('Niet gevonden');
  }
  res.setHeader('content-type', TYPES[path.extname(file)] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
}).listen(4173, '127.0.0.1');
