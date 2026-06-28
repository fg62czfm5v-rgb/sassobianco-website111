const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const ROOT = __dirname;
const DB_PATH = path.join(ROOT, 'bookings.json');
let bookings = [];
let sseClients = [];

function loadBookings() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    bookings = JSON.parse(data);
  } catch(e) { bookings = []; }
}

function saveBookings() {
  fs.writeFileSync(DB_PATH, JSON.stringify(bookings, null, 2));
}

function broadcast() {
  const data = JSON.stringify(bookings);
  sseClients.forEach(res => {
    res.write(`data: ${data}\n\n`);
  });
}

function getMime(ext) {
  const map = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
  };
  return map[ext] || 'application/octet-stream';
}

loadBookings();

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsed.pathname;

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // SSE endpoint for real-time updates
  if (pathname === '/api/events' && method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    });
    res.write(`data: ${JSON.stringify(bookings)}\n\n`);
    sseClients.push(res);
    req.on('close', () => {
      sseClients = sseClients.filter(c => c !== res);
    });
    return;
  }

  // Handle HEAD requests (used by initFirebase health check)
  if (pathname === '/api/bookings' && method === 'HEAD') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API: GET /api/bookings
  if (pathname === '/api/bookings' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(bookings));
    return;
  }

  // API: POST /api/bookings
  if (pathname === '/api/bookings' && method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const booking = JSON.parse(body);
        booking.id = Date.now();
        booking.created = new Date().toLocaleString('sq-AL');
        bookings.push(booking);
        saveBookings();
        broadcast();
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(booking));
      } catch(e) {
        res.writeHead(400); res.end('Invalid JSON');
      }
    });
    return;
  }

  // API: DELETE /api/bookings/:id
  const delMatch = pathname.match(/^\/api\/bookings\/(\d+)$/);
  if (delMatch && method === 'DELETE') {
    const id = parseInt(delMatch[1]);
    bookings = bookings.filter(b => b.id !== id);
    saveBookings();
    broadcast();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  // Serve static files
  let filePath = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': getMime(ext) });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Staff panel at http://localhost:${PORT}/staff.html`);
  console.log(`Admin at http://localhost:${PORT}/admin-foto.html`);
});
