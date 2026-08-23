/**
 * SafeSpeak — Zero-Dependency Standalone HTTP & Real-Time Backend Server
 * server.js
 *
 * Native Node.js server for Real User Matching, Real-time Chat, and Gemini API Services.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Native zero-dependency .env loader
try {
  const envPath = path.join(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split(/\r?\n/).forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match && !line.startsWith('#')) {
        let key = match[1];
        let value = match[2] || '';
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
        process.env[key] = value.replace(/\\n/g, '\n');
      }
    });
  }
} catch (e) {
  console.warn('[Server] Could not parse .env file:', e.message);
}

const { translateMessage } = require('./services/translationService');
const { evaluateSafety } = require('./services/safetyService');
const { moderateContent } = require('./services/moderationService');
const { generateDemoReply } = require('./services/demoCompanionService');
const matchingService = require('./services/matching.service');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function parseJsonBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  // ── API ROUTES ──

  // 1. GET /api/match/events (Real-Time Anonymous Matching Queue)
  if (pathname === '/api/match/events' && req.method === 'GET') {
    const { uid, concern, language, need } = parsedUrl.query;
    if (!uid || !concern) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'uid and concern required' }));
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    });

    res.write(`event: ping\ndata: ${JSON.stringify({ time: Date.now() })}\n\n`);

    matchingService.joinQueue({ uid, concern, language, need }, res);

    req.on('close', () => {
      matchingService.removeFromQueue(uid);
    });
    return;
  }

  // 2. POST /api/match/cancel
  if (pathname === '/api/match/cancel' && req.method === 'POST') {
    const body = await parseJsonBody(req);
    if (body.uid) matchingService.removeFromQueue(body.uid);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: true }));
  }

  // 3. GET /api/chat/stream
  if (pathname === '/api/chat/stream' && req.method === 'GET') {
    const { roomId, uid } = parsedUrl.query;
    if (!roomId || !uid) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'roomId and uid required' }));
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    });

    res.write(`event: connected\ndata: ${JSON.stringify({ roomId, uid })}\n\n`);

    matchingService.registerRoomListener(roomId, uid, res);

    req.on('close', () => {
      matchingService.unregisterRoomListener(roomId, uid);
    });
    return;
  }

  // 4. POST /api/chat/send
  if (pathname === '/api/chat/send' && req.method === 'POST') {
    const body = await parseJsonBody(req);
    const { roomId, senderUid, text, lang } = body;
    if (!roomId || !senderUid || !text) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'roomId, senderUid, and text required' }));
    }

    const success = matchingService.sendMessageToRoom(roomId, senderUid, text, lang || 'en');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success }));
  }

  // 5. POST /api/demo/chat (SafeSpeak Demo Companion Service)
  if (pathname === '/api/demo/chat' && req.method === 'POST') {
    const body = await parseJsonBody(req);
    const { text, concern, language, need, history } = body;
    const result = await generateDemoReply(text, concern || 'other', language || 'en', need || 'listen', history || []);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(result));
  }

  // 6. POST /api/translate
  if (pathname === '/api/translate' && req.method === 'POST') {
    const body = await parseJsonBody(req);
    const { text, from, to } = body;
    const result = await translateMessage(text, from || 'en', to || 'en');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(result));
  }

  // 7. POST /api/safety
  if (pathname === '/api/safety' && req.method === 'POST') {
    const body = await parseJsonBody(req);
    const result = await evaluateSafety(body.text);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(result));
  }

  // 8. POST /api/moderate
  if (pathname === '/api/moderate' && req.method === 'POST') {
    const body = await parseJsonBody(req);
    const result = await moderateContent(body.text);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(result));
  }

  // ── STATIC FILE SERVING ──
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }

    const ext = path.extname(filePath);
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500);
        return res.end('Server Error');
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });
});

server.listen(PORT, () => {
  console.log(`\n🕊️ SafeSpeak Real-Time Server running on http://localhost:${PORT}`);
  console.log(`✨ Real User Matching primary + SafeSpeak Demo Companion fallback active.`);
  console.log(`Gemini API active: ${process.env.GEMINI_API_KEY ? 'YES (Live Gemini active)' : 'NO (Local fallback active)'}\n`);
});
