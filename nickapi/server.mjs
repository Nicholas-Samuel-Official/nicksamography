import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || process.env.SYNC_PORT || 4000);
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const ALLOWED_ORIGINS = new Set([
  'https://nicksamography.vercel.app',
  'https://nicksamographyadmin.vercel.app',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  ...(process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
    : []),
]);

function isOriginAllowed(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/.test(origin);
}

function getCorsHeaders(req) {
  const origin = req.headers.origin;
  const allowOrigin = isOriginAllowed(origin)
    ? origin
    : 'https://nicksamography.vercel.app';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    Vary: 'Origin',
  };
}

function getPublicBaseUrl(req) {
  if (process.env.PUBLIC_API_URL) {
    return process.env.PUBLIC_API_URL.replace(/\/+$/, '');
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(protoHeader)
    ? protoHeader[0]
    : (protoHeader || 'http').split(',')[0].trim();
  const host = req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function normalizeStoredUrls(store, publicBase) {
  const fixUrl = (u) =>
    typeof u === 'string'
      ? u.replace(/^https?:\/\/(localhost|127\.0\.0\.1):\d+/, publicBase)
      : u;
  return {
    folders: (store.folders || []).map((f) => ({ ...f, coverImage: fixUrl(f.coverImage) })),
    photos: (store.photos || []).map((p) => ({ ...p, imageUrl: fixUrl(p.imageUrl) })),
    filmReel: (store.filmReel || []).map((r) => ({ ...r, src: fixUrl(r.src) })),
  };
}

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'nick';
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'maxverstappen33';
const RESET_RECIPIENT_EMAIL = process.env.ADMIN_EMAIL || 'nicholassamuel2006@gmail.com';
const TOKEN_SECRET = process.env.AUTH_SECRET || 'nicksamography-studio-secret-2026';

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, key] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return keyBuf.length === derived.length && crypto.timingSafeEqual(keyBuf, derived);
}

function signToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ username, iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  if (sig !== expected) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (decoded.exp && Date.now() > decoded.exp) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAdmin(req, res) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const user = verifyToken(token);
  if (!user) {
    sendJson(req, res, 401, { error: 'Unauthorized — admin login required' });
    return null;
  }
  return user;
}

async function sendResetEmail(code) {
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'Nick Samography Studio <onboarding@resend.dev>',
        to: [RESET_RECIPIENT_EMAIL],
        subject: 'Nick Samography Admin — Password Reset Code',
        text: `Your admin password reset code is: ${code}\n\nThis code expires in 15 minutes.`,
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Email delivery failed: ${errText}`);
    }
    return { delivered: true };
  }
  console.log(`[Password Reset] Code for ${RESET_RECIPIENT_EMAIL}: ${code}`);
  return { delivered: false };
}

const DEFAULT_FILM_REEL = [
  { id: 'reel-1', src: '/images/reel/verstappen-1.jpg', alt: 'Max Verstappen Red Bull Racing' },
  { id: 'reel-2', src: '/images/reel/reel-madras-circuit.jpg', alt: 'Madras International Circuit' },
  { id: 'reel-3', src: '/images/reel/reel-dj-praj.jpg', alt: 'DJ Praj Live' },
  { id: 'reel-4', src: '/images/reel/reel-squirrel.jpg', alt: 'Wildlife Squirrel' },
  { id: 'reel-5', src: '/images/reel/verstappen-2.jpg', alt: 'Max Verstappen Dutch GP' },
  { id: 'reel-6', src: 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?q=80&w=1400&auto=format&fit=crop', alt: 'Silver Arrow Motorsport' },
  { id: 'reel-7', src: '/images/reel/reel-wrecked-car.jpg', alt: 'Automotive Wreckage' },
  { id: 'reel-8', src: 'https://images.unsplash.com/photo-1484406566174-9da000fda645?q=80&w=1400&auto=format&fit=crop', alt: 'Highland Wildlife' },
  { id: 'reel-9', src: '/images/reel/reel-bird.jpg', alt: 'Wildlife Bird' },
  { id: 'reel-10', src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1400&auto=format&fit=crop', alt: 'Alpine Peaks' },
  { id: 'reel-11', src: '/images/reel/verstappen-3.jpg', alt: 'Max Verstappen Pit Lane' },
  { id: 'reel-12', src: '/images/reel/reel-crowd.jpg', alt: 'Crowd Street Frame' },
  { id: 'reel-13', src: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1400&auto=format&fit=crop', alt: 'Shinjuku Street' },
  { id: 'reel-14', src: '/images/reel/verstappen-4.jpg', alt: 'Max Verstappen Red Bull 2019' },
  { id: 'reel-15', src: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1400&auto=format&fit=crop', alt: 'Alpine Automotive Pass' },
];

const INITIAL_STORE = {
  filmReel: DEFAULT_FILM_REEL,
  folders: [
    {
      id: 'LANDSCAPES',
      name: 'LANDSCAPES',
      coverImage:
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1800&auto=format&fit=crop',
    },
    {
      id: 'PORTRAITS',
      name: 'PORTRAITS',
      coverImage:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1800&auto=format&fit=crop',
    },
    {
      id: 'STREET',
      name: 'STREET',
      coverImage:
        'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1800&auto=format&fit=crop',
    },
    {
      id: 'WILDLIFE',
      name: 'WILDLIFE',
      coverImage:
        'https://images.unsplash.com/photo-1484406566174-9da000fda645?q=80&w=1800&auto=format&fit=crop',
    },
    {
      id: 'ARCHITECTURE',
      name: 'ARCHITECTURE',
      coverImage:
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1800&auto=format&fit=crop',
    },
    {
      id: 'AUTOMOTIVE',
      name: 'AUTOMOTIVE',
      coverImage:
        'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1800&auto=format&fit=crop',
    },
  ],
  photos: [
    {
      id: 'land-01',
      title: 'Himalayan Silence',
      category: 'LANDSCAPES',
      year: '2025',
      location: 'Karakoram Range, Northern Peaks',
      imageUrl:
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'landscape',
      featured: true,
      featuredOrder: 1,
      exif: {
        camera: 'Sony A1',
        lens: 'FE 70-200mm f/2.8 GM OSS II',
        focalLength: '135mm',
        aperture: 'f/8.0',
        shutterSpeed: '1/320s',
        iso: '100',
      },
    },
    {
      id: 'land-02',
      title: 'Echoes of the Fjord',
      category: 'LANDSCAPES',
      year: '2025',
      location: 'Lofoten Islands, Norway',
      imageUrl:
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'portrait',
      featured: false,
      exif: {
        camera: 'Sony A1',
        lens: 'FE 24-70mm f/2.8 GM II',
        focalLength: '35mm',
        aperture: 'f/5.6',
        shutterSpeed: '1/250s',
        iso: '160',
      },
    },
    {
      id: 'port-01',
      title: 'Gaze into the Void',
      category: 'PORTRAITS',
      year: '2025',
      location: 'Berlin Studio IV',
      imageUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'portrait',
      featured: true,
      featuredOrder: 2,
      exif: {
        camera: 'Sony A1',
        lens: 'FE 85mm f/1.4 GM',
        focalLength: '85mm',
        aperture: 'f/1.8',
        shutterSpeed: '1/160s',
        iso: '100',
      },
    },
    {
      id: 'port-02',
      title: 'Monochrome Serenade',
      category: 'PORTRAITS',
      year: '2025',
      location: 'Paris, France',
      imageUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'portrait',
      featured: false,
      exif: {
        camera: 'Leica M11 Monochrom',
        lens: 'Noctilux-M 50mm f/0.95 ASPH',
        focalLength: '50mm',
        aperture: 'f/1.2',
        shutterSpeed: '1/1000s',
        iso: '64',
      },
    },
    {
      id: 'street-01',
      title: 'Golden Canyon Solitude',
      category: 'STREET',
      year: '2025',
      location: 'Manhattan 5th Avenue, NYC',
      imageUrl:
        'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'portrait',
      featured: true,
      featuredOrder: 3,
      exif: {
        camera: 'Sony A1',
        lens: 'FE 35mm f/1.4 GM',
        focalLength: '35mm',
        aperture: 'f/2.8',
        shutterSpeed: '1/1250s',
        iso: '100',
      },
    },
    {
      id: 'street-02',
      title: 'Rain Reflections in Shinjuku',
      category: 'STREET',
      year: '2025',
      location: 'Shinjuku, Tokyo',
      imageUrl:
        'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'landscape',
      featured: false,
      exif: {
        camera: 'Fujifilm X-T5',
        lens: 'XF 23mm f/1.4 R LM WR',
        focalLength: '23mm',
        aperture: 'f/2.0',
        shutterSpeed: '1/160s',
        iso: '640',
      },
    },
    {
      id: 'wild-01',
      title: 'The Monarch of Glencoe',
      category: 'WILDLIFE',
      year: '2025',
      location: 'Scottish Highlands',
      imageUrl:
        'https://images.unsplash.com/photo-1484406566174-9da000fda645?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'portrait',
      featured: true,
      featuredOrder: 4,
      exif: {
        camera: 'Sony A1',
        lens: 'FE 300mm f/2.8 GM OSS',
        focalLength: '300mm',
        aperture: 'f/2.8',
        shutterSpeed: '1/2000s',
        iso: '320',
      },
    },
    {
      id: 'wild-02',
      title: 'Silent Flight',
      category: 'WILDLIFE',
      year: '2025',
      location: 'Nordic Taiga Forest',
      imageUrl:
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'landscape',
      featured: false,
      exif: {
        camera: 'Sony A1',
        lens: 'FE 600mm f/4 GM OSS',
        focalLength: '600mm',
        aperture: 'f/4.0',
        shutterSpeed: '1/3200s',
        iso: '500',
      },
    },
    {
      id: 'arch-01',
      title: 'Monolith in Carbon',
      category: 'ARCHITECTURE',
      year: '2025',
      location: 'Copenhagen Financial District',
      imageUrl:
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'portrait',
      featured: true,
      featuredOrder: 5,
      exif: {
        camera: 'Hasselblad X2D 100C',
        lens: 'XCD 21mm f/4',
        focalLength: '21mm',
        aperture: 'f/8.0',
        shutterSpeed: '1/500s',
        iso: '64',
      },
    },
    {
      id: 'arch-02',
      title: 'Curves of Concrete',
      category: 'ARCHITECTURE',
      year: '2025',
      location: 'Valencia City of Arts',
      imageUrl:
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'landscape',
      featured: false,
      exif: {
        camera: 'Sony A7R V',
        lens: 'FE 16-35mm f/2.8 GM II',
        focalLength: '18mm',
        aperture: 'f/9.0',
        shutterSpeed: '1/400s',
        iso: '100',
      },
    },
    {
      id: 'auto-01',
      title: 'Apex Predator in Matte Black',
      category: 'AUTOMOTIVE',
      year: '2025',
      location: 'Furka Pass, Swiss Alps',
      imageUrl:
        'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'landscape',
      featured: true,
      featuredOrder: 6,
      exif: {
        camera: 'Sony A1',
        lens: 'FE 300mm f/2.8 GM OSS',
        focalLength: '300mm',
        aperture: 'f/2.8',
        shutterSpeed: '1/1600s',
        iso: '100',
      },
    },
    {
      id: 'auto-02',
      title: 'Silver Arrow Velocity',
      category: 'AUTOMOTIVE',
      year: '2025',
      location: 'Nürburgring Nordschleife',
      imageUrl:
        'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?q=80&w=1800&auto=format&fit=crop',
      aspectRatio: 'landscape',
      featured: false,
      exif: {
        camera: 'Sony A1',
        lens: 'FE 70-200mm f/2.8 GM OSS II',
        focalLength: '105mm',
        aperture: 'f/4.0',
        shutterSpeed: '1/80s',
        iso: '50',
      },
    },
  ],
  inquiries: [],
};

function readStore() {
  if (!fs.existsSync(STORE_PATH)) {
    const seeded = {
      ...structuredClone(INITIAL_STORE),
      adminAuth: {
        username: ADMIN_USERNAME,
        passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
        resetCode: null,
        resetExpiresAt: 0,
      },
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(seeded, null, 2));
    return seeded;
  }
  const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  if (!Array.isArray(parsed.filmReel)) {
    parsed.filmReel = structuredClone(DEFAULT_FILM_REEL);
  }
  if (!parsed.adminAuth || !parsed.adminAuth.passwordHash) {
    parsed.adminAuth = {
      username: ADMIN_USERNAME,
      passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
      resetCode: null,
      resetExpiresAt: 0,
    };
  }
  return parsed;
}

function writeStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

// SSE clients for instant real-time sync between nickadmin and nickfrontend
const sseClients = new Set();

function broadcast(eventName, payload) {
  const message = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    res.write(message);
  }
}

function sendJson(req, res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    ...getCorsHeaders(req),
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const MAX_BYTES = 30 * 1024 * 1024;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const MIME_MAP = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

const server = http.createServer(async (req, res) => {
  const publicBase = getPublicBaseUrl(req);
  const url = new URL(req.url || '/', publicBase);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, getCorsHeaders(req));
    res.end();
    return;
  }

  // Serve uploaded files (GET & HEAD)
  if ((req.method === 'GET' || req.method === 'HEAD') && pathname.startsWith('/uploads/')) {
    const safeName = path.basename(pathname);
    const filePath = path.join(UPLOADS_DIR, safeName);
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, getCorsHeaders(req));
      res.end('Not found');
      return;
    }
    const ext = path.extname(safeName).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
      ...getCorsHeaders(req),
      'Cache-Control': 'public, max-age=31536000',
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  // SSE stream
  if (req.method === 'GET' && pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      ...getCorsHeaders(req),
    });
    res.write('event: connected\ndata: {"ok":true}\n\n');
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  try {
    // Health / Root info
    if (req.method === 'GET' && pathname === '/') {
      sendJson(req, res, 200, {
        ok: true,
        service: 'Nicksamography Sync API',
        adminUi: process.env.ADMIN_URL || 'https://nicksamographyadmin.vercel.app',
        portfolioUi: process.env.FRONTEND_URL || 'https://nicksamography.vercel.app',
        endpoints: ['/api/portfolio', '/api/inquiries', '/api/upload', '/api/events'],
      });
      return;
    }

    // ADMIN AUTH ROUTES
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const { username = '', password = '' } = await readBody(req);
      const store = readStore();
      const validUser =
        username.trim().toLowerCase() === store.adminAuth.username.toLowerCase();
      const validPass = verifyPassword(password, store.adminAuth.passwordHash);
      if (!validUser || !validPass) {
        sendJson(req, res, 401, { error: 'Invalid username or password' });
        return;
      }
      const token = signToken(store.adminAuth.username);
      sendJson(req, res, 200, { token, username: store.adminAuth.username });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/auth/me') {
      const user = requireAdmin(req, res);
      if (!user) return;
      sendJson(req, res, 200, { username: user.username });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/auth/forgot-password') {
      const store = readStore();
      const code = String(crypto.randomInt(100000, 999999));
      store.adminAuth.resetCode = code;
      store.adminAuth.resetExpiresAt = Date.now() + 15 * 60 * 1000;
      writeStore(store);

      const emailResult = await sendResetEmail(code);
      sendJson(req, res, 200, {
        ok: true,
        email: RESET_RECIPIENT_EMAIL,
        delivered: emailResult.delivered,
        message: emailResult.delivered
          ? `Reset code sent to ${RESET_RECIPIENT_EMAIL}`
          : `Reset code generated for ${RESET_RECIPIENT_EMAIL} (configure RESEND_API_KEY on Render to deliver via email).`,
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/auth/reset-password') {
      const { code = '', newPassword = '' } = await readBody(req);
      const store = readStore();
      if (
        !store.adminAuth.resetCode ||
        String(code).trim() !== store.adminAuth.resetCode ||
        Date.now() > (store.adminAuth.resetExpiresAt || 0)
      ) {
        sendJson(req, res, 400, { error: 'Invalid or expired reset code' });
        return;
      }
      if (typeof newPassword !== 'string' || newPassword.length < 6) {
        sendJson(req, res, 400, { error: 'Password must be at least 6 characters' });
        return;
      }
      store.adminAuth.passwordHash = hashPassword(newPassword);
      store.adminAuth.resetCode = null;
      store.adminAuth.resetExpiresAt = 0;
      writeStore(store);
      sendJson(req, res, 200, { ok: true, message: 'Password updated successfully' });
      return;
    }

    // GET portfolio (folders + photos + filmReel) — public for nickfrontend
    if (req.method === 'GET' && pathname === '/api/portfolio') {
      const store = readStore();
      sendJson(req, res, 200, normalizeStoredUrls(store, publicBase));
      return;
    }

    // PUT / PATCH 35mm film reel selection (Admin protected)
    if ((req.method === 'PUT' || req.method === 'PATCH') && pathname === '/api/film-reel') {
      if (!requireAdmin(req, res)) return;
      const body = await readBody(req);
      const store = readStore();
      if (Array.isArray(body.filmReel)) {
        store.filmReel = body.filmReel;
      }
      writeStore(store);
      const normalized = normalizeStoredUrls(store, publicBase);
      broadcast('portfolio-updated', normalized);
      sendJson(req, res, 200, { filmReel: normalized.filmReel });
      return;
    }

    // POST upload image file (Admin protected)
    if (req.method === 'POST' && pathname === '/api/upload') {
      if (!requireAdmin(req, res)) return;
      const { fileName = 'photo.jpg', dataBase64 } = await readBody(req);
      if (!dataBase64 || typeof dataBase64 !== 'string') {
        sendJson(req, res, 400, { error: 'Missing dataBase64' });
        return;
      }
      const base64Part = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
      const ext = path.extname(fileName).toLowerCase() || '.jpg';
      const cleanExt = MIME_MAP[ext] ? ext : '.jpg';
      const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${cleanExt}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, uniqueName), Buffer.from(base64Part, 'base64'));
      sendJson(req, res, 201, { imageUrl: `${publicBase}/uploads/${uniqueName}` });
      return;
    }

    // POST create new folder/category (Admin protected)
    if (req.method === 'POST' && pathname === '/api/folders') {
      if (!requireAdmin(req, res)) return;
      const body = await readBody(req);
      const rawName = String(body.name || '').trim();
      if (!rawName) {
        sendJson(req, res, 400, { error: 'Folder name is required' });
        return;
      }
      const id = rawName
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
      if (!id) {
        sendJson(req, res, 400, { error: 'Invalid folder name' });
        return;
      }
      const store = readStore();
      if (store.folders.some((f) => f.id === id)) {
        sendJson(req, res, 409, { error: 'A folder with this name already exists' });
        return;
      }
      const newFolder = {
        id,
        name: rawName,
        coverImage:
          body.coverImage ||
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1600&auto=format&fit=crop',
      };
      store.folders.push(newFolder);
      writeStore(store);
      broadcast('portfolio-updated', normalizeStoredUrls(store, publicBase));
      sendJson(req, res, 201, newFolder);
      return;
    }

    // PATCH folder thumbnail (Admin protected)
    if (req.method === 'PATCH' && pathname.startsWith('/api/folders/')) {
      if (!requireAdmin(req, res)) return;
      const folderId = decodeURIComponent(pathname.replace('/api/folders/', ''));
      const body = await readBody(req);
      const store = readStore();
      const folder = store.folders.find((f) => f.id === folderId);
      if (!folder) {
        sendJson(req, res, 404, { error: 'Folder not found' });
        return;
      }
      if (body.coverImage) {
        folder.coverImage = body.coverImage;
      }
      writeStore(store);
      broadcast('portfolio-updated', normalizeStoredUrls(store, publicBase));
      sendJson(req, res, 200, folder);
      return;
    }

    // POST new photo (Admin protected)
    if (req.method === 'POST' && pathname === '/api/photos') {
      if (!requireAdmin(req, res)) return;
      const body = await readBody(req);
      const store = readStore();
      const newPhoto = {
        id: `photo-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        title: body.title || 'Untitled Frame',
        category: body.category || 'LANDSCAPES',
        year: body.year || String(new Date().getFullYear()),
        location: body.location || 'Chennai, India',
        imageUrl: body.imageUrl,
        aspectRatio: body.aspectRatio || 'landscape',
        featured: Boolean(body.featured),
        featuredOrder: body.featured ? store.photos.filter((p) => p.featured).length + 1 : undefined,
        description: body.description || '',
        exif: {
          camera: body.exif?.camera || 'Sony A1',
          lens: body.exif?.lens || 'FE 50mm f/1.2 GM',
          focalLength: body.exif?.focalLength || '50mm',
          aperture: body.exif?.aperture || 'f/2.8',
          shutterSpeed: body.exif?.shutterSpeed || '1/500s',
          iso: body.exif?.iso || '100',
        },
      };
      store.photos.unshift(newPhoto);
      writeStore(store);
      broadcast('portfolio-updated', normalizeStoredUrls(store, publicBase));
      sendJson(req, res, 201, newPhoto);
      return;
    }

    // PATCH existing photo (Admin protected)
    if (req.method === 'PATCH' && pathname.startsWith('/api/photos/')) {
      if (!requireAdmin(req, res)) return;
      const photoId = decodeURIComponent(pathname.replace('/api/photos/', ''));
      const body = await readBody(req);
      const store = readStore();
      const photo = store.photos.find((p) => p.id === photoId);
      if (!photo) {
        sendJson(req, res, 404, { error: 'Photo not found' });
        return;
      }
      if (typeof body.title === 'string') photo.title = body.title;
      if (typeof body.category === 'string') photo.category = body.category;
      if (typeof body.location === 'string') photo.location = body.location;
      if (typeof body.year === 'string') photo.year = body.year;
      if (typeof body.aspectRatio === 'string') photo.aspectRatio = body.aspectRatio;
      if (typeof body.featured === 'boolean') {
        photo.featured = body.featured;
        photo.featuredOrder = body.featured ? body.featuredOrder ?? 99 : undefined;
      }
      if (typeof body.featuredOrder === 'number') {
        photo.featuredOrder = body.featuredOrder;
      }
      if (body.exif) {
        photo.exif = { ...photo.exif, ...body.exif };
      }
      writeStore(store);
      broadcast('portfolio-updated', normalizeStoredUrls(store, publicBase));
      sendJson(req, res, 200, photo);
      return;
    }

    // DELETE photo (Admin protected)
    if (req.method === 'DELETE' && pathname.startsWith('/api/photos/')) {
      if (!requireAdmin(req, res)) return;
      const photoId = decodeURIComponent(pathname.replace('/api/photos/', ''));
      const store = readStore();
      store.photos = store.photos.filter((p) => p.id !== photoId);
      writeStore(store);
      broadcast('portfolio-updated', normalizeStoredUrls(store, publicBase));
      sendJson(req, res, 200, { ok: true });
      return;
    }

    // GET inquiries (Admin protected)
    if (req.method === 'GET' && pathname === '/api/inquiries') {
      if (!requireAdmin(req, res)) return;
      const store = readStore();
      sendJson(req, res, 200, { inquiries: store.inquiries });
      return;
    }

    // POST new inquiry (from nickfrontend BookingSection / ContactSection)
    if (req.method === 'POST' && pathname === '/api/inquiries') {
      const body = await readBody(req);
      const store = readStore();
      const inquiry = {
        id: `inq-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        source: body.source || 'Booking',
        clientName: body.clientName || 'Anonymous Client',
        contactInfo: body.contactInfo || '',
        service: body.service || 'Portrait Photography',
        preferredDate: body.preferredDate || '',
        location: body.location || '',
        budget: body.budget || '',
        projectDescription: body.projectDescription || '',
        status: 'NEW',
        createdAt: new Date().toISOString(),
      };
      store.inquiries.unshift(inquiry);
      writeStore(store);
      broadcast('inquiry-added', inquiry);
      sendJson(req, res, 201, inquiry);
      return;
    }

    // PATCH inquiry status (Admin protected)
    if (req.method === 'PATCH' && pathname.startsWith('/api/inquiries/')) {
      if (!requireAdmin(req, res)) return;
      const inqId = decodeURIComponent(pathname.replace('/api/inquiries/', ''));
      const body = await readBody(req);
      const store = readStore();
      const inq = store.inquiries.find((i) => i.id === inqId);
      if (!inq) {
        sendJson(req, res, 404, { error: 'Inquiry not found' });
        return;
      }
      if (body.status) inq.status = body.status;
      writeStore(store);
      broadcast('inquiry-updated', inq);
      sendJson(req, res, 200, inq);
      return;
    }

    sendJson(req, res, 404, { error: 'Route not found' });
  } catch (err) {
    sendJson(req, res, 500, { error: err instanceof Error ? err.message : 'Server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Nicksamography Sync API listening on http://0.0.0.0:${PORT}`);
});
