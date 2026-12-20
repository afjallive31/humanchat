'use strict';
/*
 * HumanChat — no-login, no-ads anonymous chat.
 *
 * Single-file Node.js server (no framework, no build step).
 * Storage: Postgres via DATABASE_URL when provided (whole app state kept as
 * one JSONB document — fine for a small community site), otherwise a local
 * JSON file (DATA_FILE, default ./data.json) for testing.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const TURNSTILE_SITE_KEY = process.env.TURNSTILE_SITE_KEY || '';
const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET || '';
// Owner-only admin dashboard. If ADMIN_PASSWORD is unset/empty, every
// /api/admin/* endpoint is disabled (404) and nobody can sign in.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ADMIN_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours, sliding/rotating
const ADMIN_COOKIE = 'hc_admin';
const PUBLIC_DIR = path.join(__dirname, 'public');

const GENDERS = ['female', 'male', 'nonbinary', 'other'];
const WANTS = ['anyone', 'female', 'male', 'nonbinary', 'other'];
const MAX_MESSAGE_LEN = 1000;
const MAX_MESSAGES_PER_CHAT = 2000;
const CHALLENGE_TTL_MS = 5 * 60 * 1000;
const QUEUE_STALE_MS = 5 * 60 * 1000;
const UNSAVED_ENDED_TTL_MS = 30 * 60 * 1000;

// ---------------------------------------------------------------- state ----
let state = {
  identities: {},    // id -> {id, tokenHash, gender, wantGender, createdAt, lastSeen, blocked:[], currentConversationId}
  challenges: {},    // id -> {id, answer, expiresAt, attempts}
  queue: [],         // [{identityId, ts}]
  conversations: {}, // id -> {id, participants:[a,b], messages:[], saved, saveRequests:{}, codes:{id:{hash,plain}}, status, endedBy, createdAt, lastActivity, readAt:{}, typingAt:{}}
  reports: [],       // [{id, reporterId, reportedId, conversationId, reason, recentMessages, ts}]
};

let pgPool = null;
let saveTimer = null;
let saveChain = Promise.resolve();

async function loadState() {
  if (process.env.DATABASE_URL) {
    let pg;
    try { pg = require('pg'); } catch (e) {
      console.error('DATABASE_URL is set but the "pg" package is not installed. Run: npm install');
      process.exit(1);
    }
    const url = process.env.DATABASE_URL;
    const ssl = /sslmode=require/.test(url) || process.env.DATABASE_SSL === '1'
      ? { rejectUnauthorized: false } : undefined;
    pgPool = new pg.Pool({ connectionString: url, ssl, max: 5 });
    await pgPool.query(
      'CREATE TABLE IF NOT EXISTS humanchat_state (id INT PRIMARY KEY, data JSONB NOT NULL)'
    );
    const res = await pgPool.query('SELECT data FROM humanchat_state WHERE id = 1');
    if (res.rows.length && res.rows[0].data) state = Object.assign(state, res.rows[0].data);
    console.log('HumanChat: using Postgres storage (DATABASE_URL).');
  } else {
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      state = Object.assign(state, JSON.parse(raw));
      console.log('HumanChat: using local file storage at ' + DATA_FILE);
    } catch (e) {
      console.log('HumanChat: starting with empty local storage at ' + DATA_FILE);
    }
  }
}

async function writeSnapshot(snapshot) {
  if (pgPool) {
    await pgPool.query(
      'INSERT INTO humanchat_state (id, data) VALUES (1, $1::jsonb) ' +
      'ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data',
      [snapshot]
    );
  } else {
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, snapshot);
    fs.renameSync(tmp, DATA_FILE);
  }
}

function persist() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    const snapshot = JSON.stringify(state);
    saveChain = saveChain.then(() => writeSnapshot(snapshot)).catch((e) => {
      console.error('HumanChat: failed to persist state:', e.message);
    });
  }, 200);
}

// Flush pending writes before exit so a restart/deploy loses nothing.
let shuttingDown = false;
async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  try {
    await saveChain;
    await writeSnapshot(JSON.stringify(state));
  } catch (e) {
    console.error('HumanChat: final persist failed:', e.message);
  }
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// -------------------------------------------------------------- helpers ----
const now = () => Date.now();
const uid = () => crypto.randomBytes(12).toString('hex');
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

function newToken() { return crypto.randomBytes(32).toString('hex'); }

function newResumeCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no confusing 0/O/1/I/L
  const group = () => Array.from({ length: 4 },
    () => alphabet[crypto.randomInt(alphabet.length)]).join('');
  return 'HC-' + group() + '-' + group() + '-' + group();
}
const normalizeCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

function identityByToken(token) {
  if (!token) return null;
  const hash = sha256(token);
  for (const id of Object.keys(state.identities)) {
    const ident = state.identities[id];
    if (ident.tokenHash && crypto.timingSafeEqual(
      Buffer.from(ident.tokenHash), Buffer.from(hash))) return ident;
  }
  return null;
}

function partnerOf(conv, identityId) {
  const pid = conv.participants.find((p) => p !== identityId);
  return state.identities[pid] || { id: pid, gender: 'other', lastSeen: 0 };
}

function onlineCount() {
  const cutoff = now() - 90 * 1000;
  return Object.values(state.identities).filter((i) => i.lastSeen > cutoff).length;
}

// ------------------------------------------------------------ rate limit ---
const rateBuckets = new Map(); // key -> [timestamps]
function rateLimited(key, limit, windowMs) {
  const t = now();
  const arr = (rateBuckets.get(key) || []).filter((ts) => t - ts < windowMs);
  arr.push(t);
  rateBuckets.set(key, arr);
  if (rateBuckets.size > 10000) rateBuckets.clear();
  return arr.length > limit;
}

// ------------------------------------------------- message content rules ---
// Reels/short-video links may be shared. Phone numbers, email addresses and
// photos (image links / data URLs / image-hosting links) may not. There is
// deliberately no upload feature.
const IMAGE_HOST_RE = /(^|\.)(i\.imgur\.com|imgur\.com|imageshack\.com|postimg\.cc|i\.postimg\.cc|imgbb\.com|ibb\.co|imagebam\.com|pixhost\.to|files\.catbox\.moe|catbox\.moe|telegra\.ph|media\.discordapp\.net|cdn\.discordapp\.com|pbs\.twimg\.com|live\.staticflickr\.com|upload\.wikimedia\.org|fbcdn\.net|cdninstagram\.com|pinimg\.com)$/i;
const IMAGE_EXT_RE = /\.(jpe?g|png|gif|webp|bmp|svg|avif|heic|heif|tiff?|ico)(\?|#|$)/i;

function normalizeDigits(s) {
  // Bengali (০-৯) and Arabic-Indic digits -> ASCII, so "০১৭..." is caught too.
  return s.replace(/[০-৯٠-٩]/g, (d) => {
    const code = d.charCodeAt(0);
    return String(code >= 0x09E6 ? code - 0x09E6 : code - 0x0660);
  });
}

function extractUrls(text) {
  return text.match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi) || [];
}

// Returns an error string (Bengali + English) or null when the message is OK.
function messageContentError(text) {
  if (/data:image\//i.test(text) || /!\[[^\]]*\]\(/.test(text)) {
    return 'ছবি পাঠানো যাবে না। / Photos are not allowed.';
  }
  for (const raw of extractUrls(text)) {
    const clean = raw.replace(/[),.!?;:'"”’]+$/, '');
    let host = '';
    try { host = new URL(clean.startsWith('www.') ? 'https://' + clean : clean).hostname; } catch (e) { /* ignore */ }
    if (IMAGE_EXT_RE.test(clean) || IMAGE_HOST_RE.test(host)) {
      return 'ছবি পাঠানো যাবে না। / Photos are not allowed.';
    }
  }
  // Strip URLs before phone/email checks so reel IDs (long numbers in the
  // link) are never mistaken for a phone number.
  const noUrls = normalizeDigits(text.replace(/(?:https?:\/\/|www\.)[^\s<>"']+/gi, ' '));
  if (/[\w.+-]+@[\w-]+(\.[\w-]+)+/.test(noUrls) ||
      /\b[\w.+-]+\s*(?:\[at\]|\(at\)|\bat\b)\s*[\w-]+\s*(?:\[dot\]|\(dot\)|\bdot\b)\s*(?:com|net|org|info|io|co|bd|gmail)\b/i.test(noUrls)) {
    return 'ইমেইল ঠিকানা দেওয়া যাবে না। / Email addresses are not allowed.';
  }
  const candidates = noUrls.match(/\+?\(?\d[\d\s().-]{7,}\d/g) || [];
  for (const cand of candidates) {
    const digits = cand.replace(/\D/g, '');
    if (digits.length >= 9 && digits.length <= 15) {
      return 'ফোন নম্বর দেওয়া যাবে না। / Phone numbers are not allowed.';
    }
  }
  return null;
}

// ------------------------------------------------------------- admin -----
// Constant-time password check: compare SHA-256 digests so neither the
// length nor the content of the guess leaks through timing.
function adminPasswordOk(candidate) {
  if (!ADMIN_PASSWORD || typeof candidate !== 'string' || !candidate) return false;
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

// Signed session token: v1.<base64url payload>.<base64url HMAC-SHA256>.
// The signing key is derived from ADMIN_PASSWORD, so changing the password
// invalidates every outstanding admin session. Tokens expire after
// ADMIN_SESSION_TTL_MS and are rotated (re-issued with a fresh nonce and
// expiry) on every authenticated admin request.
function adminSigningKey() {
  return crypto.createHash('sha256').update('humanchat-admin-session:' + ADMIN_PASSWORD).digest();
}
function issueAdminToken() {
  const payload = { iat: now(), exp: now() + ADMIN_SESSION_TTL_MS, nonce: uid() };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', adminSigningKey()).update('v1.' + body).digest('base64url');
  return { token: 'v1.' + body + '.' + sig, expiresAt: payload.exp };
}
const revokedAdminNonces = new Set(); // in-memory; logout revokes that session
function adminTokenPayload(token) {
  try {
    return JSON.parse(Buffer.from(String(token).split('.')[1], 'base64url').toString('utf8'));
  } catch (e) { return null; }
}
function verifyAdminToken(token) {
  if (!ADMIN_PASSWORD || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return false;
  const expected = crypto.createHmac('sha256', adminSigningKey())
    .update('v1.' + parts[1]).digest();
  let given;
  try { given = Buffer.from(parts[2], 'base64url'); } catch (e) { return false; }
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return typeof payload.exp === 'number' && payload.exp > now() &&
      typeof payload.iat === 'number' && payload.iat <= now() + 60 * 1000 &&
      !revokedAdminNonces.has(payload.nonce);
  } catch (e) { return false; }
}
function adminTokenFromRequest(req) {
  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (bearer && bearer !== req.headers.authorization) return bearer;
  const cookie = req.headers.cookie || '';
  for (const part of cookie.split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0 && part.slice(0, eq).trim() === ADMIN_COOKIE) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return null;
}
function setAdminCookie(req, res, token) {
  const secure = req.socket.encrypted ||
    (TRUST_PROXY && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https');
  res.setHeader('Set-Cookie',
    ADMIN_COOKIE + '=' + encodeURIComponent(token) +
    '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + Math.floor(ADMIN_SESSION_TTL_MS / 1000) +
    (secure ? '; Secure' : ''));
}
function clearAdminCookie(res) {
  res.setHeader('Set-Cookie', ADMIN_COOKIE + '=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
}

function adminStats() {
  const conversations = Object.values(state.conversations);
  return {
    online: onlineCount(),
    waiting: state.queue.length,
    totalIdentities: Object.keys(state.identities).length,
    totalConversations: conversations.length,
    totalMessages: conversations.reduce((sum, c) => sum + c.messages.length, 0),
    savedChats: conversations.filter((c) => c.saved).length,
    reportsCount: state.reports.length,
  };
}

function adminConversationSummary(conv) {
  const participants = conv.participants.map((pid) => {
    const ident = state.identities[pid];
    return {
      id: pid,
      gender: ident ? ident.gender : 'other',
      wantGender: ident ? ident.wantGender : 'anyone',
      online: !!ident && now() - ident.lastSeen < 90 * 1000,
      lastSeen: ident ? ident.lastSeen : null,
      createdAt: ident ? ident.createdAt : null,
    };
  });
  return {
    id: conv.id,
    createdAt: conv.createdAt,
    lastActivity: conv.lastActivity,
    status: conv.status,
    saved: !!conv.saved,
    messageCount: conv.messages.length,
    participantGenders: participants.map((p) => p.gender),
    participants,
  };
}

// ---------------------------------------------------------- human check ----
function makeChallenge() {
  const a = crypto.randomInt(2, 12);
  const b = crypto.randomInt(2, 12);
  const ops = [
    { sym: '+', fn: (x, y) => x + y },
    { sym: '−', fn: (x, y) => x - y },
    { sym: '×', fn: (x, y) => x * y },
  ];
  const op = ops[crypto.randomInt(ops.length)];
  const id = uid();
  state.challenges[id] = { id, answer: op.fn(a, b), expiresAt: now() + CHALLENGE_TTL_MS, attempts: 0 };
  persist();
  return { challengeId: id, question: a + ' ' + op.sym + ' ' + b + ' = ?' };
}

async function verifyHuman(body, ip) {
  if (body.honeypot) return false; // hidden field only bots fill in
  if (TURNSTILE_SECRET && TURNSTILE_SITE_KEY) {
    if (!body.turnstileToken) return false;
    try {
      const form = new URLSearchParams({
        secret: TURNSTILE_SECRET, response: body.turnstileToken, remoteip: ip,
      });
      const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',
        { method: 'POST', body: form });
      const data = await res.json();
      return data.success === true;
    } catch (e) { return false; }
  }
  const ch = state.challenges[body.challengeId];
  if (!ch || ch.expiresAt < now()) return false;
  ch.attempts += 1;
  if (ch.attempts > 5) { delete state.challenges[ch.id]; persist(); return false; }
  const ok = Number(body.answer) === ch.answer;
  if (ok) delete state.challenges[ch.id];
  persist();
  return ok;
}

// -------------------------------------------------------------- matching ---
function compatible(a, b) {
  const wantOk = (x, y) => x.wantGender === 'anyone' || x.wantGender === y.gender;
  return wantOk(a, b) && wantOk(b, a);
}

function tryMatch(identity) {
  // Remove stale / invalid queue entries first.
  state.queue = state.queue.filter((q) => {
    const other = state.identities[q.identityId];
    return other && q.identityId !== identity.id && now() - q.ts < QUEUE_STALE_MS &&
      !other.currentConversationId;
  });
  for (let i = 0; i < state.queue.length; i++) {
    const other = state.identities[state.queue[i].identityId];
    if (!other) continue;
    if (identity.blocked.includes(other.id) || other.blocked.includes(identity.id)) continue;
    if (!compatible(identity, other)) continue;
    state.queue.splice(i, 1);
    state.queue = state.queue.filter((q) => q.identityId !== identity.id);
    const conv = {
      id: uid(),
      participants: [other.id, identity.id],
      messages: [],
      saved: false,
      saveRequests: {},
      codes: {},
      status: 'active',
      endedBy: null,
      createdAt: now(),
      lastActivity: now(),
      readAt: {},
      typingAt: {},
    };
    state.conversations[conv.id] = conv;
    other.currentConversationId = conv.id;
    identity.currentConversationId = conv.id;
    persist();
    return conv;
  }
  if (!state.queue.some((q) => q.identityId === identity.id)) {
    state.queue.push({ identityId: identity.id, ts: now() });
  }
  persist();
  return null;
}

function leaveQueue(identity) {
  state.queue = state.queue.filter((q) => q.identityId !== identity.id);
}

function endConversation(conv, byId) {
  if (conv.status === 'active') {
    conv.status = 'ended';
    conv.endedBy = byId;
    conv.endedAt = now();
  }
  const me = state.identities[byId];
  if (me && me.currentConversationId === conv.id) me.currentConversationId = null;
  persist();
}

// ------------------------------------------------------------ cleanup ------
setInterval(() => {
  const t = now();
  for (const id of Object.keys(state.challenges)) {
    if (state.challenges[id].expiresAt < t) delete state.challenges[id];
  }
  state.queue = state.queue.filter((q) => t - q.ts < QUEUE_STALE_MS);
  for (const id of Object.keys(state.conversations)) {
    const conv = state.conversations[id];
    if (!conv.saved && conv.status === 'ended' && t - (conv.endedAt || conv.lastActivity) > UNSAVED_ENDED_TTL_MS) {
      for (const pid of conv.participants) {
        const p = state.identities[pid];
        if (p && p.currentConversationId === id) p.currentConversationId = null;
      }
      delete state.conversations[id];
    }
  }
  // Drop identities inactive for 180 days that hold no saved chat.
  const savedOwners = new Set();
  Object.values(state.conversations).forEach((c) => {
    if (c.saved) c.participants.forEach((p) => savedOwners.add(p));
  });
  for (const id of Object.keys(state.identities)) {
    const ident = state.identities[id];
    if (t - ident.lastSeen > 180 * 24 * 3600 * 1000 && !savedOwners.has(id)) {
      delete state.identities[id];
    }
  }
  persist();
}, 60 * 1000).unref();

// --------------------------------------------------------- serialization ---
function publicConversation(conv, identity) {
  const partner = partnerOf(conv, identity.id);
  const myCode = conv.codes[identity.id];
  return {
    id: conv.id,
    status: conv.status,
    saved: conv.saved,
    endedByMe: conv.endedBy === identity.id,
    partnerLeft: conv.status === 'ended' && conv.endedBy !== identity.id,
    partner: {
      gender: partner.gender, // chosen by the partner; not verified
      online: now() - partner.lastSeen < 90 * 1000,
      typing: now() - (conv.typingAt[partner.id] || 0) < 4000,
    },
    iRequestedSave: !!conv.saveRequests[identity.id],
    partnerRequestedSave: !!conv.saveRequests[partner.id],
    myResumeCode: myCode && myCode.plain ? myCode.plain : null, // shown until acknowledged
    messages: conv.messages.map((m) => ({
      id: m.id, mine: m.senderId === identity.id, text: m.text, ts: m.ts,
    })),
    createdAt: conv.createdAt,
  };
}

function savedChatsFor(identity) {
  return Object.values(state.conversations)
    .filter((c) => c.saved && c.participants.includes(identity.id))
    .sort((a, b) => b.lastActivity - a.lastActivity)
    .map((c) => {
      const partner = partnerOf(c, identity.id);
      const last = c.messages[c.messages.length - 1];
      const readAt = c.readAt[identity.id] || 0;
      return {
        id: c.id,
        partnerGender: partner.gender,
        partnerOnline: now() - partner.lastSeen < 90 * 1000,
        lastMessage: last ? last.text.slice(0, 80) : '',
        lastActivity: c.lastActivity,
        unread: c.messages.filter((m) => m.senderId !== identity.id && m.ts > readAt).length,
      };
    });
}

function stateFor(identity) {
  identity.lastSeen = now();
  const conv = identity.currentConversationId
    ? state.conversations[identity.currentConversationId] : null;
  const waiting = state.queue.some((q) => q.identityId === identity.id);
  return {
    me: { gender: identity.gender, wantGender: identity.wantGender },
    status: conv ? 'chatting' : waiting ? 'waiting' : 'idle',
    conversation: conv ? publicConversation(conv, identity) : null,
    savedChats: savedChatsFor(identity),
    // Online/waiting counts are owner-only (admin dashboard); never public.
  };
}

// ---------------------------------------------------------------- http -----
const GZIP_MIN_BYTES = 512;
function acceptsGzip(req) {
  return /\bgzip\b/.test((req && req.headers['accept-encoding']) || '');
}

function sendJson(res, code, obj) {
  let body = Buffer.from(JSON.stringify(obj), 'utf8');
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    Vary: 'Accept-Encoding',
  };
  if (body.length >= GZIP_MIN_BYTES && acceptsGzip(res.req)) {
    body = zlib.gzipSync(body, { level: 6 });
    headers['Content-Encoding'] = 'gzip';
  }
  headers['Content-Length'] = body.length;
  res.writeHead(code, headers);
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 16 * 1024) { reject(new Error('too large')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch (e) { reject(new Error('bad json')); }
    });
    req.on('error', reject);
  });
}

function clientIp(req) {
  if (TRUST_PROXY && req.headers['x-forwarded-for']) {
    return String(req.headers['x-forwarded-for']).split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

const staticCache = new Map(); // full path -> {mtimeMs, size, etag, body, gzipBody}
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg']);

function serveStatic(req, res, pathname) {
  const file = pathname === '/' ? 'index.html'
    : pathname === '/admin' ? 'admin.html'
    : pathname.replace(/^\/+/, '');
  const full = path.join(PUBLIC_DIR, file);
  let stat;
  try { stat = fs.statSync(full); } catch (e) { stat = null; }
  if (!full.startsWith(PUBLIC_DIR) || !stat || stat.isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  let entry = staticCache.get(full);
  if (!entry || entry.mtimeMs !== stat.mtimeMs || entry.size !== stat.size) {
    const body = fs.readFileSync(full);
    entry = {
      mtimeMs: stat.mtimeMs,
      size: stat.size,
      etag: '"' + crypto.createHash('sha256').update(body).digest('hex').slice(0, 32) + '"',
      body,
      gzipBody: COMPRESSIBLE.has(path.extname(full)) && body.length >= GZIP_MIN_BYTES
        ? zlib.gzipSync(body, { level: 6 }) : null,
    };
    staticCache.set(full, entry);
  }
  const ext = path.extname(full);
  // HTML always revalidates so deploys show up at once; JS/CSS may be
  // reused briefly, then revalidated cheaply with the ETag (304).
  const cacheControl = ext === '.html'
    ? 'no-cache'
    : 'public, max-age=300, stale-while-revalidate=3600';
  const headers = {
    'Content-Type': (MIME[ext] || 'application/octet-stream') + '; charset=utf-8',
    'Cache-Control': cacheControl,
    ETag: entry.etag,
    'Last-Modified': new Date(entry.mtimeMs).toUTCString(),
    Vary: 'Accept-Encoding',
  };
  const ifNoneMatch = req.headers['if-none-match'];
  if (ifNoneMatch && ifNoneMatch.split(',').map((v) => v.trim()).includes(entry.etag)) {
    res.writeHead(304, headers);
    return res.end();
  }
  let body = entry.body;
  if (entry.gzipBody && acceptsGzip(req)) {
    body = entry.gzipBody;
    headers['Content-Encoding'] = 'gzip';
  }
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

async function handleApi(req, res, pathname) {
  const ip = clientIp(req);
  const auth = () => identityByToken((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));

  if (pathname === '/api/health') return sendJson(res, 200, { ok: true });
  if (pathname === '/api/config') {
    return sendJson(res, 200, { turnstileSiteKey: TURNSTILE_SITE_KEY || null });
  }
  if (pathname === '/api/stats') {
    // Online/waiting counts are private to the owner: see /api/admin/stats.
    return sendJson(res, 404, { error: 'Not found.' });
  }
  if (pathname === '/api/challenge' && req.method === 'POST') {
    if (rateLimited('challenge:' + ip, 30, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: 'Too many attempts. Please wait a few minutes.' });
    }
    return sendJson(res, 200, makeChallenge());
  }

  const body = req.method === 'POST' ? await readBody(req).catch(() => null) : {};
  if (body === null) return sendJson(res, 400, { error: 'Invalid request.' });

  // Owner-only admin API. Disabled entirely unless ADMIN_PASSWORD is set.
  if (pathname.startsWith('/api/admin/')) {
    if (!ADMIN_PASSWORD) return sendJson(res, 404, { error: 'Admin is not enabled.' });

    if (pathname === '/api/admin/login' && req.method === 'POST') {
      if (rateLimited('admin-login:' + ip, 5, 15 * 60 * 1000)) {
        return sendJson(res, 429, { error: 'Too many login attempts. Please wait 15 minutes.' });
      }
      if (!adminPasswordOk(body.password)) {
        return sendJson(res, 401, { error: 'Wrong password.' });
      }
      const session = issueAdminToken();
      setAdminCookie(req, res, session.token);
      return sendJson(res, 200, { ok: true, expiresAt: session.expiresAt });
    }

    if (pathname === '/api/admin/logout' && req.method === 'POST') {
      const token = adminTokenFromRequest(req);
      if (token && verifyAdminToken(token)) {
        const payload = adminTokenPayload(token);
        if (payload && payload.nonce) revokedAdminNonces.add(payload.nonce);
      }
      clearAdminCookie(res);
      return sendJson(res, 200, { ok: true });
    }

    if (!verifyAdminToken(adminTokenFromRequest(req))) {
      return sendJson(res, 401, { error: 'Admin login required.' });
    }
    // Rotate the session on every authenticated request (sliding expiry).
    setAdminCookie(req, res, issueAdminToken().token);

    if (pathname === '/api/admin/stats' && req.method === 'GET') {
      return sendJson(res, 200, adminStats());
    }
    if (pathname === '/api/admin/conversations' && req.method === 'GET') {
      const conversations = Object.values(state.conversations)
        .sort((a, b) => b.lastActivity - a.lastActivity)
        .map(adminConversationSummary);
      return sendJson(res, 200, { conversations });
    }
    const adminConvMatch = pathname.match(/^\/api\/admin\/conversations\/([a-f0-9]+)$/);
    if (adminConvMatch && req.method === 'GET') {
      const conv = state.conversations[adminConvMatch[1]];
      if (!conv) return sendJson(res, 404, { error: 'Chat not found.' });
      const summary = adminConversationSummary(conv);
      const genderOf = {};
      summary.participants.forEach((p) => { genderOf[p.id] = p.gender; });
      return sendJson(res, 200, {
        conversation: {
          ...summary,
          endedBy: conv.endedBy || null,
          messages: conv.messages.map((m) => ({
            id: m.id, senderId: m.senderId,
            senderGender: genderOf[m.senderId] || 'other',
            text: m.text, ts: m.ts,
          })),
        },
      });
    }
    if (pathname === '/api/admin/reports' && req.method === 'GET') {
      const reports = [...state.reports].sort((a, b) => b.ts - a.ts).map((r) => ({
        id: r.id, ts: r.ts, reason: r.reason, conversationId: r.conversationId,
        reporterId: r.reporterId, reportedId: r.reportedId,
        recentMessages: r.recentMessages || [],
      }));
      return sendJson(res, 200, { reportsCount: reports.length, reports });
    }
    return sendJson(res, 404, { error: 'Not found.' });
  }

  if (pathname === '/api/join' && req.method === 'POST') {
    if (rateLimited('join:' + ip, 20, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: 'Too many attempts. Please wait a few minutes.' });
    }
    if (body.adult !== true) return sendJson(res, 400, { error: 'You must confirm you are 18 or older.' });
    if (!GENDERS.includes(body.gender)) return sendJson(res, 400, { error: 'Please choose your gender.' });
    const wantGender = WANTS.includes(body.wantGender) ? body.wantGender : 'anyone';
    if (!(await verifyHuman(body, ip))) {
      return sendJson(res, 400, { error: 'Human check failed. Please try again.' });
    }
    let identity = auth();
    let token = null;
    if (!identity) {
      token = newToken();
      identity = {
        id: uid(), tokenHash: sha256(token), gender: body.gender, wantGender,
        createdAt: now(), lastSeen: now(), blocked: [], currentConversationId: null,
      };
      state.identities[identity.id] = identity;
    } else {
      identity.gender = body.gender;
      identity.wantGender = wantGender;
      identity.lastSeen = now();
    }
    persist();
    return sendJson(res, 200, { token, state: stateFor(identity) });
  }

  if (pathname === '/api/resume' && req.method === 'POST') {
    if (rateLimited('resume:' + ip, 10, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: 'Too many attempts. Please wait a few minutes.' });
    }
    if (body.adult !== true) return sendJson(res, 400, { error: 'You must confirm you are 18 or older.' });
    if (!(await verifyHuman(body, ip))) {
      return sendJson(res, 400, { error: 'Human check failed. Please try again.' });
    }
    const codeHash = sha256(normalizeCode(body.code));
    for (const conv of Object.values(state.conversations)) {
      if (!conv.saved) continue;
      for (const pid of conv.participants) {
        const entry = conv.codes[pid];
        if (entry && crypto.timingSafeEqual(Buffer.from(entry.hash), Buffer.from(codeHash))) {
          const identity = state.identities[pid];
          if (!identity) continue;
          const token = newToken(); // rotate: old device token stops working
          identity.tokenHash = sha256(token);
          identity.lastSeen = now();
          leaveQueue(identity);
          identity.currentConversationId = conv.id;
          if (conv.status === 'ended') { conv.status = 'active'; conv.endedBy = null; }
          conv.readAt[identity.id] = now();
          persist();
          return sendJson(res, 200, { token, state: stateFor(identity) });
        }
      }
    }
    return sendJson(res, 404, { error: 'That resume code was not found. Check it and try again.' });
  }

  // Everything below needs a valid identity token.
  const identity = auth();
  if (!identity) return sendJson(res, 401, { error: 'Session expired. Please join again.' });
  identity.lastSeen = now();

  if (pathname === '/api/state' && req.method === 'GET') {
    // A waiting user may have become matchable (e.g. partner just joined).
    if (!identity.currentConversationId &&
        state.queue.some((q) => q.identityId === identity.id)) {
      tryMatch(identity);
    }
    return sendJson(res, 200, stateFor(identity));
  }

  if (pathname === '/api/queue' && req.method === 'POST') {
    if (identity.currentConversationId) {
      const conv = state.conversations[identity.currentConversationId];
      if (conv && conv.status === 'active') return sendJson(res, 200, stateFor(identity));
      identity.currentConversationId = null;
    }
    tryMatch(identity);
    return sendJson(res, 200, stateFor(identity));
  }

  if (pathname === '/api/queue/leave' && req.method === 'POST') {
    leaveQueue(identity);
    persist();
    return sendJson(res, 200, stateFor(identity));
  }

  const convMatch = pathname.match(/^\/api\/conversations\/([a-f0-9]+)\/(messages|typing|save|save\/ack|code\/regenerate|leave|block|report|delete|open)$/);
  if (convMatch && req.method === 'POST') {
    const conv = state.conversations[convMatch[1]];
    const action = convMatch[2];
    if (!conv || !conv.participants.includes(identity.id)) {
      return sendJson(res, 404, { error: 'Chat not found.' });
    }
    const partner = partnerOf(conv, identity.id);

    if (action === 'open') {
      if (!conv.saved) return sendJson(res, 400, { error: 'Only saved chats can be reopened.' });
      leaveQueue(identity);
      identity.currentConversationId = conv.id;
      if (conv.status === 'ended') { conv.status = 'active'; conv.endedBy = null; }
      conv.readAt[identity.id] = now();
      persist();
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'messages') {
      if (conv.status !== 'active' && !conv.saved) {
        return sendJson(res, 400, { error: 'This chat has ended.' });
      }
      if (identity.blocked.includes(partner.id) || partner.blocked?.includes(identity.id)) {
        return sendJson(res, 403, { error: 'You cannot message this person.' });
      }
      if (rateLimited('msg:' + identity.id, 30, 60 * 1000)) {
        return sendJson(res, 429, { error: 'You are sending messages too fast. Slow down a little.' });
      }
      const text = String(body.text || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
      if (!text) return sendJson(res, 400, { error: 'Message is empty.' });
      if (text.length > MAX_MESSAGE_LEN) {
        return sendJson(res, 400, { error: 'Message is too long (max ' + MAX_MESSAGE_LEN + ' characters).' });
      }
      const contentError = messageContentError(text);
      if (contentError) return sendJson(res, 400, { error: contentError });
      if (conv.status === 'ended' && conv.saved) { conv.status = 'active'; conv.endedBy = null; }
      conv.messages.push({ id: uid(), senderId: identity.id, text, ts: now() });
      if (conv.messages.length > MAX_MESSAGES_PER_CHAT) {
        conv.messages = conv.messages.slice(-MAX_MESSAGES_PER_CHAT);
      }
      conv.lastActivity = now();
      conv.readAt[identity.id] = now();
      persist();
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'typing') {
      conv.typingAt[identity.id] = now();
      return sendJson(res, 200, { ok: true });
    }

    if (action === 'save') {
      if (conv.saved) return sendJson(res, 200, stateFor(identity));
      conv.saveRequests[identity.id] = true;
      if (conv.participants.every((p) => conv.saveRequests[p])) {
        conv.saved = true;
        for (const pid of conv.participants) {
          const code = newResumeCode();
          conv.codes[pid] = { hash: sha256(normalizeCode(code)), plain: code };
        }
      }
      persist();
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'save/ack') {
      if (conv.codes[identity.id]) delete conv.codes[identity.id].plain;
      persist();
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'code/regenerate') {
      if (!conv.saved) return sendJson(res, 400, { error: 'Chat is not saved.' });
      const code = newResumeCode();
      conv.codes[identity.id] = { hash: sha256(normalizeCode(code)), plain: code };
      persist();
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'leave') {
      endConversation(conv, identity.id);
      if (body.next === true) tryMatch(identity);
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'block') {
      if (!identity.blocked.includes(partner.id)) identity.blocked.push(partner.id);
      endConversation(conv, identity.id);
      persist();
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'report') {
      const reason = String(body.reason || '').slice(0, 500);
      state.reports.push({
        id: uid(), reporterId: identity.id, reportedId: partner.id,
        conversationId: conv.id, reason,
        recentMessages: conv.messages.slice(-10).map((m) => ({
          from: m.senderId === identity.id ? 'reporter' : 'reported',
          text: m.text, ts: m.ts,
        })),
        ts: now(),
      });
      if (state.reports.length > 1000) state.reports = state.reports.slice(-1000);
      if (body.block === true && !identity.blocked.includes(partner.id)) {
        identity.blocked.push(partner.id);
        endConversation(conv, identity.id);
      }
      persist();
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'delete') {
      if (!conv.saved) return sendJson(res, 400, { error: 'Only saved chats can be deleted here.' });
      for (const pid of conv.participants) {
        const p = state.identities[pid];
        if (p && p.currentConversationId === conv.id) p.currentConversationId = null;
      }
      delete state.conversations[conv.id];
      persist();
      return sendJson(res, 200, stateFor(identity));
    }
  }

  return sendJson(res, 404, { error: 'Not found.' });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; " +
    "frame-src https://challenges.cloudflare.com; style-src 'self'; img-src 'self' data:; connect-src 'self'");
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if (pathname.startsWith('/api/')) await handleApi(req, res, pathname);
    else if (req.method === 'GET' || req.method === 'HEAD') serveStatic(req, res, pathname);
    else { res.writeHead(405); res.end(); }
  } catch (e) {
    console.error('HumanChat error:', e);
    if (!res.headersSent) sendJson(res, 500, { error: 'Something went wrong. Please try again.' });
  }
});

loadState().then(() => {
  server.listen(PORT, () => console.log('HumanChat listening on port ' + PORT));
}).catch((e) => {
  console.error('HumanChat failed to start:', e);
  process.exit(1);
});
