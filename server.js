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
// Owner visitor-check: GET /api/owner-check returns aggregate counts only
// (online/waiting/lifetime totals/last message time) for the owner's
// notifier. Disabled (404) unless OWNER_CHECK_TOKEN is set; the caller
// must present it via the x-owner-token header or ?token= query.
const OWNER_CHECK_TOKEN = process.env.OWNER_CHECK_TOKEN || '';
const ADMIN_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours, sliding/rotating
const ADMIN_COOKIE = 'hc_admin';
const PUBLIC_DIR = path.join(__dirname, 'public');

const GENDERS = ['female', 'male', 'nonbinary', 'other'];
const MAX_MESSAGE_LEN = 1000;
const MAX_MESSAGES_PER_CHAT = 2000;
const LOBBY_MAX_MESSAGES = 200; // stored lobby history cap
const LOBBY_SHOW_MESSAGES = 30; // recent lobby messages sent to clients
// Retention (owner's decision, stated on home/privacy/terms):
// chats are deleted when you leave, UNLESS both partners agree to
// save the chat — then it is kept on the site for only 2 days, in
// both partners' Saved friends list, and auto-deleted after that.
// A reported chat snapshot is kept for safety review. Block /
// report+block / auto-ban delete even a saved chat. An unsaved
// abandoned chat unused for a day is removed too; lifetime counters
// are counts only, no content. Lobby messages auto-expire after a day.
const CHAT_IDLE_TTL_MS = 24 * 60 * 60 * 1000; // abandoned unsaved chat: 1 day
const SAVED_CHAT_TTL_MS = 2 * 24 * 60 * 60 * 1000; // mutual save: 2 days only
const SAVE_REQUEST_TTL_MS = 10 * 60 * 1000; // partner must accept within 10 min
const LOBBY_MESSAGE_TTL_MS = 24 * 60 * 60 * 1000; // lobby: 1 day
const CHALLENGE_TTL_MS = 10 * 60 * 1000; // signed challenges stay valid 10 minutes
const AUTO_WAIT_TTL_MS = 30 * 60 * 1000; // Start with nobody online: auto-connect wait
// Auto-ban: reports from this many DISTINCT partners temporarily ban an
// identity from starting chats / messaging.
const REPORT_BAN_THRESHOLD = 3;
const REPORT_BAN_MS = 24 * 60 * 60 * 1000; // 24 hours

// Every user-facing error is bilingual (বাংলা + English); the client
// shows it as-is, so Bengali users are never stuck with English-only text.
const ERR = {
  notFound: 'পাওয়া যায়নি। / Not found.',
  tooMany: 'অনেকবার চেষ্টা করা হয়েছে। কয়েক মিনিট অপেক্ষা করুন। / Too many attempts. Please wait a few minutes.',
  invalid: 'ভুল অনুরোধ। আবার চেষ্টা করুন। / Invalid request.',
  adminDisabled: 'অ্যাডমিন চালু নেই। / Admin is not enabled.',
  adminTooMany: 'অনেকবার লগিনের চেষ্টা করা হয়েছে। ১৫ মিনিট অপেক্ষা করুন। / Too many login attempts. Please wait 15 minutes.',
  wrongPassword: 'ভুল পাসওয়ার্ড। / Wrong password.',
  adminLoginRequired: 'অ্যাডমিন লগিন দরকার। / Admin login required.',
  chatNotFound: 'চ্যাট পাওয়া যায়নি। / Chat not found.',
  needAdult: 'অনুগ্রহ করে নিশ্চিত করুন আপনার বয়স ১৮ বছর বা তার বেশি। / You must confirm you are 18 or older.',
  pickGender: 'অনুগ্রহ করে আপনার জেন্ডার বেছে নিন। / Please choose your gender.',
  humanFailed: 'মানুষ-যাচাই মেলেনি। নতুন প্রশ্নের উত্তর দিন। / Human check failed. Please answer the new question.',
  humanCheckRequired: 'নিরাপত্তার জন্য আবার প্রমাণ করুন আপনি মানুষ। / For safety, please prove you are human again.',
  sessionExpired: 'সেশন শেষ হয়ে গেছে। আবার যোগ দিন। / Session expired. Please join again.',
  chatEnded: 'এই চ্যাট শেষ হয়ে গেছে। / This chat has ended.',
  cannotMessage: 'এই ব্যক্তিকে ম্যাসেজ পাঠানো যাবে না। / You cannot message this person.',
  tooFast: 'খুব দ্রুত ম্যাসেজ পাঠাচ্ছেন। একটু ধীরে পাঠান। / You are sending messages too fast. Slow down a little.',
  emptyMessage: 'ম্যাসেজ খালি। কিছু লিখুন। / Message is empty.',
  serverError: 'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন। / Something went wrong. Please try again.',
  tooLong: (max) => 'ম্যাসেজটা বেশি লম্বা (সর্বোচ্চ ' + max + ' অক্ষর)। / Message is too long (max ' + max + ' characters).',
  lobbyChatting: 'প্রাইভেট চ্যাট চলার সময় লবিতে ম্যাসেজ পাঠানো যাবে না। / You cannot message the lobby during a private chat.',
  saveNotRequested: 'সেভের কোনো অনুরোধ নেই। / There is no save request to answer.',
  saveExpired: 'সেভের অনুরোধের সময় শেষ হয়ে গেছে। / The save request has expired.',
  invalidReaction: 'এই রিএকশন দেওয়া যাবে না। / That reaction is not allowed.',
  messageNotFound: 'ম্যাসেজ পাওয়া যায়নি। / Message not found.',
  banned: (identity) => {
    const hours = Math.max(1, Math.ceil(((identity && identity.bannedUntil) - Date.now()) / 3600000));
    return 'অনেক রিপোর্ট পাওয়ায় আপনি সাময়িকভাবে ব্যান হয়েছেন। প্রায় ' + hours +
      ' ঘণ্টা পরে আবার চেষ্টা করুন। / You are temporarily banned after repeated reports. ' +
      'Please try again in about ' + hours + (hours === 1 ? ' hour.' : ' hours.');
  },
};

// ---------------------------------------------------------------- state ----
let state = {
  identities: {},    // id -> {id, tokenHash, gender, wantGender, countryCode, countryName, createdAt, lastSeen, blocked:[], currentConversationId}
  challengeSecret: null, // generated once, persisted; signs human-check challenges
  queue: [],         // legacy matching queue, cleared on startup (no matching anymore)
  conversations: {}, // id -> {id, participants:[a,b], messages:[], status, endedBy, createdAt, lastActivity, readAt:{}, typingAt:{}, saved, savedAt, savedUntil, saveRequest:{by,at,expiresAt}, saveOutcome} — deleted on leave unless both agreed to save (2 days)
  reports: [],       // [{id, reporterId, reportedId, conversationId, reason, recentMessages, ts}]
  lobby: [],         // public waiting-room messages [{id, senderId, gender, countryCode, countryName, text, ts}]
  entrySessions: {}, // sha256(entryToken) -> {identityId, issuedAt}; one per page visit, issued only after that visit's human check
  lifetime: null,    // persistent all-time counters, see ensureLifetime()
};

let pgPool = null;
let saveTimer = null;
let saveChain = Promise.resolve();
let storageMode = 'file'; // 'postgres' when DATABASE_URL is in use (see /api/health)
// Lifetime counters also live in their OWN store (Postgres table
// humanchat_lifetime, or this sidecar file in local-file mode), separate
// from the whole-state document. Every load and every write merges them
// with max(), so a stale/empty instance — e.g. the old container during
// a redeploy, or a fresh instance that loaded no state row — can never
// overwrite the owner's all-time totals with lower (or zero) values.
const LIFETIME_FILE = process.env.LIFETIME_FILE || DATA_FILE + '.lifetime.json';
const LIFETIME_TOTAL_FIELDS = [
  'totalMessagesEver', 'totalUsersEver', 'totalChatsEver', 'totalReportsEver',
];
const LIFETIME_DAILY_KINDS = ['messages', 'users', 'chats', 'reports'];
function emptyLifetime() {
  return {
    totalMessagesEver: 0, totalUsersEver: 0, totalChatsEver: 0,
    totalReportsEver: 0, daily: {},
  };
}
// Raise target's counters to at least source's (never lower). Returns
// true when target changed. Tolerates missing/garbage source data.
function mergeLifetimeMax(target, source) {
  if (!target || typeof target !== 'object') return false;
  if (!source || typeof source !== 'object') return false;
  let changed = false;
  for (const field of LIFETIME_TOTAL_FIELDS) {
    const v = Number(source[field]);
    if (Number.isFinite(v) && v > (Number(target[field]) || 0)) {
      target[field] = Math.floor(v); changed = true;
    }
  }
  if (!target.daily || typeof target.daily !== 'object') target.daily = {};
  const srcDaily = source.daily && typeof source.daily === 'object' ? source.daily : {};
  for (const [date, day] of Object.entries(srcDaily)) {
    if (!day || typeof day !== 'object') continue;
    if (!target.daily[date]) target.daily[date] = { messages: 0, users: 0, chats: 0, reports: 0 };
    for (const kind of LIFETIME_DAILY_KINDS) {
      const v = Number(day[kind]);
      if (Number.isFinite(v) && v > (Number(target.daily[date][kind]) || 0)) {
        target.daily[date][kind] = Math.floor(v); changed = true;
      }
    }
  }
  return changed;
}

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
    await pgPool.query(
      'CREATE TABLE IF NOT EXISTS humanchat_lifetime (id INT PRIMARY KEY, data JSONB NOT NULL)'
    );
    const res = await pgPool.query('SELECT data FROM humanchat_state WHERE id = 1');
    if (res.rows.length && res.rows[0].data) state = Object.assign(state, res.rows[0].data);
    // Counters survive even if the state row is missing/reset: merge the
    // dedicated lifetime row in with max() before anything can persist.
    const ltRes = await pgPool.query('SELECT data FROM humanchat_lifetime WHERE id = 1');
    if (ltRes.rows.length && ltRes.rows[0].data) {
      if (!state.lifetime || typeof state.lifetime !== 'object') state.lifetime = emptyLifetime();
      mergeLifetimeMax(state.lifetime, ltRes.rows[0].data);
    }
    storageMode = 'postgres';
    console.log('HumanChat: using Postgres storage (DATABASE_URL).');
  } else {
    if (process.env.NODE_ENV === 'production' ||
        process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_PROJECT_ID ||
        process.env.RENDER) {
      console.error('HumanChat WARNING: DATABASE_URL is not set in a hosted ' +
        'environment — state is in an ephemeral local file and WILL reset ' +
        'to zero on every redeploy. Set DATABASE_URL to Postgres.');
    }
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      state = Object.assign(state, JSON.parse(raw));
      console.log('HumanChat: using local file storage at ' + DATA_FILE);
    } catch (e) {
      console.log('HumanChat: starting with empty local storage at ' + DATA_FILE);
    }
    try {
      const savedLifetime = JSON.parse(fs.readFileSync(LIFETIME_FILE, 'utf8'));
      if (!state.lifetime || typeof state.lifetime !== 'object') state.lifetime = emptyLifetime();
      mergeLifetimeMax(state.lifetime, savedLifetime);
    } catch (e) { /* no sidecar yet */ }
  }
}

async function writeSnapshot(snapshot) {
  const snap = JSON.parse(snapshot);
  if (!snap.lifetime || typeof snap.lifetime !== 'object') snap.lifetime = emptyLifetime();
  if (pgPool) {
    // One transaction, row locks: read the counters already stored
    // (dedicated table + inside the state row), max-merge them into
    // this snapshot and into memory, then write both rows. A stale or
    // empty instance therefore cannot lower the totals, and it catches
    // up to the stored maximum instead of clobbering it.
    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');
      const ltRes = await client.query(
        'SELECT data FROM humanchat_lifetime WHERE id = 1 FOR UPDATE');
      const stRes = await client.query(
        'SELECT data FROM humanchat_state WHERE id = 1 FOR UPDATE');
      if (ltRes.rows.length) mergeLifetimeMax(snap.lifetime, ltRes.rows[0].data);
      if (stRes.rows.length && stRes.rows[0].data) {
        mergeLifetimeMax(snap.lifetime, stRes.rows[0].data.lifetime);
      }
      if (!state.lifetime || typeof state.lifetime !== 'object') state.lifetime = emptyLifetime();
      mergeLifetimeMax(state.lifetime, snap.lifetime);
      mergeLifetimeMax(snap.lifetime, state.lifetime);
      await client.query(
        'INSERT INTO humanchat_lifetime (id, data) VALUES (1, $1::jsonb) ' +
        'ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data',
        [JSON.stringify(snap.lifetime)]
      );
      await client.query(
        'INSERT INTO humanchat_state (id, data) VALUES (1, $1::jsonb) ' +
        'ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data',
        [JSON.stringify(snap)]
      );
      await client.query('COMMIT');
    } catch (e) {
      try { await client.query('ROLLBACK'); } catch (e2) { /* ignore */ }
      throw e;
    } finally {
      client.release();
    }
  } else {
    // Same max-merge for local files: counters already on disk (sidecar
    // or inside the data file) win over a lower in-memory snapshot.
    for (const file of [LIFETIME_FILE, DATA_FILE]) {
      try {
        const existing = JSON.parse(fs.readFileSync(file, 'utf8'));
        mergeLifetimeMax(snap.lifetime, file === LIFETIME_FILE ? existing : existing.lifetime);
      } catch (e) { /* not written yet */ }
    }
    if (!state.lifetime || typeof state.lifetime !== 'object') state.lifetime = emptyLifetime();
    mergeLifetimeMax(state.lifetime, snap.lifetime);
    mergeLifetimeMax(snap.lifetime, state.lifetime);
    const ltTmp = LIFETIME_FILE + '.tmp';
    fs.writeFileSync(ltTmp, JSON.stringify(snap.lifetime));
    fs.renameSync(ltTmp, LIFETIME_FILE);
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(snap));
    fs.renameSync(tmp, DATA_FILE);
  }
}

// Persistence is coalesced: real changes mark the state dirty and a single
// snapshot is written at most once per second, no matter how many requests
// arrive in between. Polling/typing/lastSeen never call persist() at all,
// so an idle or waiting user causes zero database writes.
let stateDirty = false;
function persist() {
  stateDirty = true;
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    if (!stateDirty) return;
    stateDirty = false;
    const snapshot = JSON.stringify(state);
    saveChain = saveChain.then(() => writeSnapshot(snapshot)).catch((e) => {
      console.error('HumanChat: failed to persist state:', e.message);
      stateDirty = true; // retry shortly, not only on the next change
      const retry = setTimeout(persist, 10000);
      if (retry.unref) retry.unref();
    });
  }, 1000);
  if (saveTimer.unref) saveTimer.unref();
}

// Flush pending writes before exit so a restart/deploy loses nothing.
let shuttingDown = false;
async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  const hadPendingTimer = !!saveTimer;
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  try {
    await saveChain;
    // Only flush when this instance actually has unsaved changes.
    // During a redeploy the OLD instance gets SIGTERM after the new one
    // may already be serving; unconditionally writing its snapshot
    // would overwrite newer data (and lower the lifetime counters).
    if (stateDirty || hadPendingTimer) {
      stateDirty = false;
      await writeSnapshot(JSON.stringify(state));
    }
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


// tokenHash -> identity id, so auth on every poll is O(1) instead of
// scanning (and timing-safe comparing) every identity ever created.
const tokenIndex = new Map();
function rebuildTokenIndex() {
  tokenIndex.clear();
  for (const ident of Object.values(state.identities)) {
    if (ident.tokenHash) tokenIndex.set(ident.tokenHash, ident.id);
  }
}
function setIdentityToken(identity, token) {
  if (identity.tokenHash) tokenIndex.delete(identity.tokenHash);
  identity.tokenHash = sha256(token);
  tokenIndex.set(identity.tokenHash, identity.id);
}
function identityByToken(token) {
  if (!token) return null;
  const id = tokenIndex.get(sha256(token));
  return id ? state.identities[id] || null : null;
}

function partnerOf(conv, identityId) {
  const pid = conv.participants.find((p) => p !== identityId);
  return state.identities[pid] || { id: pid, gender: 'other', lastSeen: 0 };
}

// -------------------------------------------------------------- country ----
// Show which country each person is messaging from (flag + name), never
// their IP or exact location. Country comes from CDN/proxy headers when
// present (Cloudflare / Vercel / generic), otherwise from a free IP
// lookup. Any failure is silent: no country is shown, chat still works.
const COUNTRY_HEADERS = ['cf-ipcountry', 'x-vercel-ip-country', 'x-country-code'];
const COUNTRY_LOOKUP_TIMEOUT_MS = 2000;
const COUNTRY_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const countryCache = new Map(); // ip -> {country|null, expiresAt} (IP kept in memory only)
let regionNames = null;
try { regionNames = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { /* old ICU */ }

function normalizeCountry(code, name) {
  let c = String(code || '').trim().toUpperCase();
  if (c === 'UK') c = 'GB'; // UK is reserved; GB is the flag code
  // XX/T1 = Cloudflare unknown/Tor, ZZ unknown, A1/A2 proxy/satellite.
  if (!/^[A-Z]{2}$/.test(c) || ['XX', 'T1', 'ZZ', 'A1', 'A2'].includes(c)) return null;
  let n = typeof name === 'string' ? name.trim().slice(0, 80) : '';
  if (!n && regionNames) {
    try { n = regionNames.of(c) || ''; } catch (e) { n = ''; }
  }
  if (!n || n === c) return null; // not a real country code
  return { countryCode: c, countryName: n };
}

function countryFromHeaders(req) {
  for (const header of COUNTRY_HEADERS) {
    const country = normalizeCountry(req.headers[header]);
    if (country) return country;
  }
  return null;
}

// IP for the country lookup only: first x-forwarded-for entry (Railway /
// proxies), else the socket. Never stored on the identity or exposed.
function countryClientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  let ip = forwarded || (req.socket && req.socket.remoteAddress) || '';
  ip = ip.replace(/^\[(.*)\](?::\d+)?$/, '$1').replace(/^::ffff:/i, '');
  return ip;
}

function isPrivateIp(ip) {
  if (!ip || ip === 'unknown' || ip === '::1') return true;
  if (/^(10\.|127\.|192\.168\.|169\.254\.|0\.)/.test(ip)) return true;
  const m = ip.match(/^172\.(\d+)\./);
  if (m && Number(m[1]) >= 16 && Number(m[1]) <= 31) return true;
  return /^(fc|fd|fe80)[:]/i.test(ip);
}

async function lookupCountryByIp(ip) {
  const cached = countryCache.get(ip);
  if (cached && cached.expiresAt > now()) return cached.country;
  let country = null;
  // ip-api.com free tier is HTTP; HTTPS needs a paid key, so try HTTPS
  // first (as specified) and fall back to the free HTTP endpoint.
  for (const scheme of ['https', 'http']) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), COUNTRY_LOOKUP_TIMEOUT_MS);
      const res = await fetch(
        scheme + '://ip-api.com/json/' + encodeURIComponent(ip) +
        '?fields=status,countryCode,country',
        { signal: controller.signal, headers: { Accept: 'application/json' } });
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json().catch(() => null);
      if (data && data.status === 'success') {
        country = normalizeCountry(data.countryCode, data.country);
      }
      if (country) break;
    } catch (e) { /* silent: try next scheme, then give up */ }
  }
  if (countryCache.size > 10000) countryCache.clear();
  countryCache.set(ip, { country, expiresAt: now() + COUNTRY_CACHE_TTL_MS });
  return country;
}

function setIdentityCountry(identity, country) {
  if (!country) return false;
  if (identity.countryCode === country.countryCode &&
      identity.countryName === country.countryName) return false;
  identity.countryCode = country.countryCode;
  identity.countryName = country.countryName;
  return true;
}

// Record the country on join (updated if it changed). Header
// country is instant; the IP lookup runs in the background so joining
// never waits on it, then pushes the flag to both sides via SSE.
function applyCountryFromRequest(identity, req) {
  if (setIdentityCountry(identity, countryFromHeaders(req))) return true;
  if (process.env.COUNTRY_LOOKUP === 'off') return false;
  const ip = countryClientIp(req);
  if (isPrivateIp(ip)) return false;
  lookupCountryByIp(ip).then((country) => {
    const current = state.identities[identity.id];
    if (!current || !setIdentityCountry(current, country)) return;
    persist();
    notifyIdentity(current.id);
    notifyPeopleChanged();
    const conv = current.currentConversationId
      ? state.conversations[current.currentConversationId] : null;
    if (conv) notifyConversation(conv); // partner sees the flag appear
  }).catch(() => { /* fail silently */ });
  return false;
}

const countryCacheByCode = new Map(); // "BD|Bangladesh" -> normalized (Intl is slow)
function publicCountry(identity) {
  const cacheKey = identity ? (identity.countryCode || '') + '|' + (identity.countryName || '') : '';
  let country = countryCacheByCode.get(cacheKey);
  if (country === undefined) {
    country = identity
      ? normalizeCountry(identity.countryCode, identity.countryName) : null;
    if (countryCacheByCode.size > 1000) countryCacheByCode.clear();
    countryCacheByCode.set(cacheKey, country);
  }
  return {
    countryCode: country ? country.countryCode : null,
    countryName: country ? country.countryName : null,
  };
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

// Profanity filter: only obvious abusive words (English, Bengali script
// and common Bengali transliteration), kept deliberately modest so
// normal conversation is not blocked. Matching is on whole words after
// normalizing case, common leetspeak and repeated letters, plus a
// "squashed" pass (spaces/punctuation removed) for longer terms and
// spaced-out spellings like "m a d a r c h o d".
const PROFANITY = [
  // English
  'fuck', 'fucking', 'fucker', 'motherfucker', 'bitch', 'bastard',
  'asshole', 'dickhead', 'cunt', 'whore', 'slut', 'nigger', 'nigga',
  'faggot', 'wanker', 'prick',
  // Bengali transliteration
  'madarchod', 'maderchod', 'madar chod', 'banchod', 'benchud',
  'khanki', 'khankir pola', 'khankir chele', 'khankir baccha',
  'magir pola', 'magi', 'chudi', 'choda', 'chodna', 'haramjada',
  'haramzada', 'kuttar baccha',
  // Bengali script
  'মাদারচোদ', 'বানচোদ', 'খানকি', 'খানকির পোলা', 'খানকির ছেলে',
  'মাগি', 'মাগির পোলা', 'চুদি', 'চোদা', 'হারামজাদা', 'কুত্তার বাচ্চা',
];
function normalizeForFilter(text) {
  return String(text).toLowerCase()
    .replace(/[@4]/g, 'a').replace(/0/g, 'o').replace(/1/g, 'i')
    .replace(/3/g, 'e').replace(/5/g, 's').replace(/7/g, 't').replace(/\$/g, 's')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
const squashForFilter = (s) => s.replace(/\s+/g, '').replace(/(.)\1+/g, '$1');
const PROFANITY_NORM = PROFANITY.map((term) => {
  const spaced = normalizeForFilter(term);
  return { spaced, squashed: squashForFilter(spaced) };
});
function hasProfanity(text) {
  const spaced = ' ' + normalizeForFilter(text) + ' ';
  const squashed = squashForFilter(normalizeForFilter(text));
  return PROFANITY_NORM.some(({ spaced: term, squashed: sq }) =>
    spaced.includes(' ' + term + ' ') ||
    // Longer terms also match squashed/spaced-out spellings; short
    // terms stay whole-word only to avoid false positives.
    (sq.length >= 6 && squashed.includes(sq)));
}

// Spam links: link shorteners (a classic scam vehicle), the same link
// repeated, many links at once, or a money/giveaway pitch with a link.
// Ordinary links and reels/short-video links stay allowed.
const SPAM_LINK_HOSTS = new Set([
  'bit.ly', 'tinyurl.com', 'is.gd', 'v.gd', 'cutt.ly', 'shorturl.at',
  'rb.gy', 'rebrand.ly', 'tiny.cc', 'goo.gl', 'ow.ly', 'buff.ly',
  's.id', 'bl.ink', 'short.io', 'trib.al', 'lnkd.in', 'shorturl.com',
  'adf.ly', 'bc.vc', 'ouo.io', 'shorte.st', 'linkvertise.com',
]);
function hasSpamLink(text, urls) {
  if (!urls.length) return false;
  if (urls.length > 3) return true;
  const seen = new Set();
  for (const raw of urls) {
    const clean = raw.replace(/[),.!?;:'"”’]+$/, '');
    const key = clean.toLowerCase().replace(/\/+$/, '');
    if (seen.has(key)) return true; // same link repeated
    seen.add(key);
    let host = '';
    try {
      host = new URL(clean.startsWith('www.') ? 'https://' + clean : clean)
        .hostname.replace(/^www\./, '').toLowerCase();
    } catch (e) { /* ignore */ }
    if (SPAM_LINK_HOSTS.has(host)) return true;
  }
  // Obvious money/giveaway pitch carrying a link.
  if (/\b(earn money|free money|double your money|money giveaway|crypto giveaway|free recharge|investment profit|guaranteed income)\b/i.test(text) ||
      /(টাকা ইনকাম|ফ্রি টাকা|টাকা দ্বিগুণ)/.test(text)) return true;
  return false;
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
  if (hasSpamLink(text, extractUrls(text))) {
    return 'স্প্যাম লিংক পাঠানো যাবে না। / Spam links are not allowed.';
  }
  // Strip URLs before phone/email/profanity checks so reel IDs (long
  // numbers in the link) are never mistaken for a phone number.
  const noUrls = normalizeDigits(text.replace(/(?:https?:\/\/|www\.)[^\s<>"']+/gi, ' '));
  if (hasProfanity(noUrls)) {
    return 'গালাগালি করা যাবে না। ভদ্রভাবে কথা বলুন। / Abusive language is not allowed. Please be respectful.';
  }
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

// Same constant-time digest compare for the owner-check token.
function ownerCheckTokenOk(candidate) {
  if (!OWNER_CHECK_TOKEN || typeof candidate !== 'string' || !candidate) return false;
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(OWNER_CHECK_TOKEN).digest();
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


// ------------------------------------------------- lifetime counters ----
// All-time totals for the owner dashboard. These only ever increase:
// deleting/expireing chats, trimming messages, dropping old identities
// or old reports must never make the owner's numbers go down. They live
// in the persisted state, so they survive restarts/deploys with the data.
const LIFETIME_FIELDS = {
  messages: 'totalMessagesEver',
  users: 'totalUsersEver',
  chats: 'totalChatsEver',
  reports: 'totalReportsEver',
};
const dayFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit',
});
function dayKey(ts) { return dayFmt.format(new Date(ts)); }
function emptyDay() { return { messages: 0, users: 0, chats: 0, reports: 0 }; }

function storedCounts() {
  const conversations = Object.values(state.conversations);
  return {
    messages: conversations.reduce((sum, c) => sum + c.messages.length, 0),
    users: Object.keys(state.identities).length,
    chats: conversations.length,
    reports: state.reports.length,
  };
}

// Create/normalize counters. On first run, seed from whatever data is
// already stored (including per-day history from timestamps) so numbers
// from before this feature are not lost. Afterwards, totals are raised
// to at least the currently-stored counts — never lowered.
function ensureLifetime() {
  const fresh = !state.lifetime || typeof state.lifetime !== 'object';
  if (fresh) {
    state.lifetime = {
      totalMessagesEver: 0, totalUsersEver: 0, totalChatsEver: 0,
      totalReportsEver: 0, daily: {},
    };
  }
  const lt = state.lifetime;
  if (!lt.daily || typeof lt.daily !== 'object') lt.daily = {};
  let changed = fresh;
  // Save/resume was removed: drop its legacy counters.
  if ('totalSavedChatsEver' in lt) { delete lt.totalSavedChatsEver; changed = true; }
  for (const day of Object.values(lt.daily)) {
    if (day && 'saved' in day) { delete day.saved; changed = true; }
  }
  for (const field of Object.values(LIFETIME_FIELDS)) {
    if (!Number.isFinite(lt[field]) || lt[field] < 0) { lt[field] = 0; changed = true; }
  }
  if (fresh) {
    const cutoff = now() - 30 * 24 * 3600 * 1000;
    const seedDay = (kind, ts) => {
      if (!ts || ts < cutoff) return;
      const key = dayKey(ts);
      if (!lt.daily[key]) lt.daily[key] = emptyDay();
      lt.daily[key][kind] += 1;
    };
    Object.values(state.identities).forEach((i) => seedDay('users', i.createdAt));
    Object.values(state.conversations).forEach((c) => {
      seedDay('chats', c.createdAt);
      c.messages.forEach((m) => seedDay('messages', m.ts));
    });
    state.reports.forEach((r) => seedDay('reports', r.ts));
  }
  const stored = storedCounts();
  for (const [kind, field] of Object.entries(LIFETIME_FIELDS)) {
    if (lt[field] < stored[kind]) { lt[field] = stored[kind]; changed = true; }
  }
  // Optional owner-set floors (e.g. last known totals from before a
  // storage reset): LIFETIME_MIN_MESSAGES / _USERS / _CHATS / _REPORTS.
  // Only ever raise counters; unset/invalid values are ignored.
  const floors = {
    totalMessagesEver: process.env.LIFETIME_MIN_MESSAGES,
    totalUsersEver: process.env.LIFETIME_MIN_USERS,
    totalChatsEver: process.env.LIFETIME_MIN_CHATS,
    totalReportsEver: process.env.LIFETIME_MIN_REPORTS,
  };
  for (const [field, raw] of Object.entries(floors)) {
    const floor = Number(raw);
    if (raw !== undefined && Number.isFinite(floor) && floor > lt[field]) {
      lt[field] = Math.floor(floor); changed = true;
    }
  }
  // Keep only the last 30 days of daily breakdown (totals stay forever).
  const keys = Object.keys(lt.daily).sort();
  while (keys.length > 30) { delete lt.daily[keys.shift()]; changed = true; }
  return changed;
}

function bumpLifetime(kind) {
  // Cheap path: full seeding/max-check runs at load and on admin reads,
  // not on every message.
  if (!state.lifetime) ensureLifetime();
  const lt = state.lifetime;
  lt[LIFETIME_FIELDS[kind]] += 1;
  const key = dayKey(now());
  if (!lt.daily[key]) lt.daily[key] = emptyDay();
  lt.daily[key][kind] += 1;
  const keys = Object.keys(lt.daily).sort();
  while (keys.length > 30) delete lt.daily[keys.shift()];
  // Caller already persist()s for the underlying change.
}

function lifetimeStats() {
  ensureLifetime();
  const lt = state.lifetime;
  const daily = Object.keys(lt.daily).sort().map((date) => ({
    date, ...emptyDay(), ...lt.daily[date],
  }));
  return {
    totalMessagesEver: lt.totalMessagesEver,
    totalUsersEver: lt.totalUsersEver,
    totalChatsEver: lt.totalChatsEver,
    totalReportsEver: lt.totalReportsEver,
    daily,
  };
}

function adminStats() {
  const conversations = Object.values(state.conversations);
  const lifetime = lifetimeStats();
  return {
    online: onlineCount(),
    waiting: autoWaitingCount(), // pressed Start, nobody online yet
    // Currently-stored counts (can go down as old chats expire)…
    totalIdentities: Object.keys(state.identities).length,
    totalConversations: conversations.length,
    totalMessages: conversations.reduce((sum, c) => sum + c.messages.length, 0),
    reportsCount: state.reports.length,
    lobbyMessages: Array.isArray(state.lobby) ? state.lobby.length : 0,
    // Auto-banned after reports from 3+ distinct partners.
    bannedNow: Object.values(state.identities)
      .filter((i) => i.bannedUntil && i.bannedUntil > now()).length,
    bannedTotal: Object.values(state.identities)
      .filter((i) => (i.banCount || 0) > 0).length,
    // …and all-time counters that never go down.
    ...lifetime,
    lifetime,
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
      ...publicCountry(ident),
      lastSeen: ident ? ident.lastSeen : null,
      createdAt: ident ? ident.createdAt : null,
    };
  });
  return {
    id: conv.id,
    createdAt: conv.createdAt,
    lastActivity: conv.lastActivity,
    status: conv.status,
    messageCount: conv.messages.length,
    participantGenders: participants.map((p) => p.gender),
    participantCountries: participants.map((p) => ({
      countryCode: p.countryCode, countryName: p.countryName,
    })),
    participants,
  };
}

// Report-only review: the owner must not be able to read chats nobody
// reported. Admin conversation list/detail and the backup export only
// expose conversations that appear in a report.
function reportedConversationIds() {
  return new Set(state.reports.map((r) => r.conversationId));
}
function backupState() {
  const reported = reportedConversationIds();
  const copy = JSON.parse(JSON.stringify(state));
  for (const conv of Object.values(copy.conversations || {})) {
    if (!reported.has(conv.id)) conv.messages = [];
    delete conv.saved; delete conv.savedAt; delete conv.savedUntil;
    delete conv.saveRequest; delete conv.saveOutcome;
    delete conv.saveRequests; delete conv.codes;
  }
  copy.lobby = [];
  copy.entrySessions = {}; // entry sessions never leave in a backup
  return copy;
}

// ---------------------------------------------------------- human check ----
// Stateless signed challenges: the question, expiry and a nonce are
// HMAC-signed, so a correct answer stays valid across restarts/redeploys
// (the old in-memory challenges died on every deploy, and users saw
// "Human check failed" for correct answers). The signing secret comes
// from CHALLENGE_SECRET, else a random secret generated once and kept in
// the persisted state, so it survives restarts with the data.
function challengeSecret() {
  if (process.env.CHALLENGE_SECRET) return process.env.CHALLENGE_SECRET;
  if (!state.challengeSecret) {
    state.challengeSecret = crypto.randomBytes(32).toString('hex');
    persist();
  }
  return state.challengeSecret;
}
const CHALLENGE_OPS = [
  { sym: '+', fn: (x, y) => x + y },
  { sym: '−', fn: (x, y) => x - y },
  { sym: '×', fn: (x, y) => x * y },
];
const usedChallengeNonces = new Set(); // replay guard within this process
function makeChallenge() {
  const a = crypto.randomInt(2, 12);
  const b = crypto.randomInt(2, 12);
  const opIndex = crypto.randomInt(CHALLENGE_OPS.length);
  const payload = { a, b, op: opIndex, exp: now() + CHALLENGE_TTL_MS, nonce: uid() };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', challengeSecret())
    .update('hc-challenge.' + body).digest('base64url');
  return {
    challengeId: body + '.' + sig,
    question: a + ' ' + CHALLENGE_OPS[opIndex].sym + ' ' + b + ' = ?',
  };
}
function verifyChallenge(challengeId, answer) {
  if (typeof challengeId !== 'string') return false;
  const parts = challengeId.split('.');
  if (parts.length !== 2) return false;
  const expected = crypto.createHmac('sha256', challengeSecret())
    .update('hc-challenge.' + parts[0]).digest();
  let given;
  try { given = Buffer.from(parts[1], 'base64url'); } catch (e) { return false; }
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return false;
  let payload;
  try { payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')); }
  catch (e) { return false; }
  if (!payload || typeof payload.exp !== 'number' || payload.exp < now()) return false;
  if (!CHALLENGE_OPS[payload.op] || usedChallengeNonces.has(payload.nonce)) return false;
  const ok = Number(answer) === CHALLENGE_OPS[payload.op].fn(payload.a, payload.b);
  if (ok) {
    usedChallengeNonces.add(payload.nonce);
    if (usedChallengeNonces.size > 10000) usedChallengeNonces.clear();
  }
  return ok;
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
  return verifyChallenge(body.challengeId, body.answer);
}

// Entry sessions: the human check is required EVERY time someone
// enters (each new page load / session), even with a stored identity
// token. Solving it at join issues a per-visit entry token; the
// client keeps it in memory only (never localStorage), so a reload
// or a new tab has none and must prove human again before Start
// Chatting, the people list or any chat is reachable. Within the
// same page visit the entry session lasts until the user leaves /
// reloads — Next, Leave chat and re-Start never re-ask. Only the
// hash is stored, capped per identity so old visits cannot pile up.
const ENTRY_SESSIONS_PER_IDENTITY = 5;
function ensureEntrySessions() {
  if (!state.entrySessions || typeof state.entrySessions !== 'object') {
    state.entrySessions = {};
  }
  return state.entrySessions;
}
function issueEntrySession(identity) {
  const sessions = ensureEntrySessions();
  const entryToken = newToken();
  sessions[sha256(entryToken)] = { identityId: identity.id, issuedAt: now() };
  const mine = Object.entries(sessions)
    .filter(([, s]) => s && s.identityId === identity.id)
    .sort((a, b) => (a[1].issuedAt || 0) - (b[1].issuedAt || 0));
  while (mine.length > ENTRY_SESSIONS_PER_IDENTITY) {
    delete sessions[mine.shift()[0]];
  }
  const all = Object.entries(sessions)
    .sort((a, b) => ((a[1] && a[1].issuedAt) || 0) - ((b[1] && b[1].issuedAt) || 0));
  while (all.length > 10000) delete sessions[all.shift()[0]];
  return entryToken;
}
function entrySessionOk(identity, entryToken) {
  if (!identity || typeof entryToken !== 'string' || !entryToken) return false;
  const session = ensureEntrySessions()[sha256(entryToken)];
  return !!session && session.identityId === identity.id;
}

// ------------------------------------------------------- direct chat ---
// Start Chatting auto-connects: pressing Start (join with auto:true,
// or POST /api/auto-chat for a returning user) instantly opens a
// private chat with someone online — longest-waiting first, then a
// random idle person, then a random busy person. If nobody is online,
// the presser waits (autoWaitingSince, 30 min) on home/lobby and the
// next person to press Start is paired with them automatically.
// Tapping a person in the online list still works exactly as before.
// No accept step: an idle recipient is taken into the chat; a busy
// recipient sees it in their current-chats list (unread badge).
// Block/report/leave remain available in every chat, and blocked or
// banned people are never auto-connected.
function isBanned(identity) {
  return !!identity && !!identity.bannedUntil && identity.bannedUntil > now();
}
function isOnline(identity) {
  return !!identity && now() - identity.lastSeen < 90 * 1000;
}
// Opaque public handle for the people list: derived from the identity
// id, never the id itself and never anything secret.
const personKeyCache = new Map(); // identityId -> opaque handle (immutable)
function personKey(identityId) {
  let key = personKeyCache.get(identityId);
  if (!key) {
    key = sha256('humanchat-person:' + identityId).slice(0, 32);
    if (personKeyCache.size > 20000) personKeyCache.clear();
    personKeyCache.set(identityId, key);
  }
  return key;
}
function identityByPersonKey(key) {
  if (typeof key !== 'string' || !/^[a-f0-9]{32}$/.test(key)) return null;
  return Object.values(state.identities)
    .find((i) => personKey(i.id) === key) || null;
}
function isBusy(identity) {
  if (!identity || !identity.currentConversationId) return false;
  const conv = state.conversations[identity.currentConversationId];
  return !!conv && conv.status === 'active';
}
// Auto-connect waiting state (Start pressed, nobody online yet).
// Cleared the moment any chat starts, on lobby use / cancel, and
// after AUTO_WAIT_TTL_MS so a forgotten tab is never hijacked later.
function clearAutoWaiting(identity) {
  if (identity && identity.autoWaitingSince) delete identity.autoWaitingSince;
}
function isAutoWaiting(identity) {
  if (!identity || !identity.autoWaitingSince) return false;
  if (now() - identity.autoWaitingSince >= AUTO_WAIT_TTL_MS || isBusy(identity)) {
    clearAutoWaiting(identity);
    return false;
  }
  return true;
}
function autoWaitingCount() {
  return Object.values(state.identities)
    .filter((i) => isOnline(i) && !isBanned(i) && isAutoWaiting(i)).length;
}
function autoEligible(identity, other) {
  return !!other && other.id !== identity.id && isOnline(other) &&
    !isBanned(other) &&
    !identity.blocked.includes(other.id) &&
    !(other.blocked || []).includes(identity.id);
}
let peopleNotifyPending = false;
let peopleNotifyAgain = false;
let onlineSnapshot = null; // {at, list} shared by one notify round
function onlinePeople() {
  const t = now();
  if (onlineSnapshot && t - onlineSnapshot.at < 200) return onlineSnapshot.list;
  const list = Object.values(state.identities)
    .filter((i) => isOnline(i) && !isBanned(i))
    .sort((a, b) => b.lastSeen - a.lastSeen);
  onlineSnapshot = { at: t, list };
  return list;
}
function notifyPeopleChanged() {
  // Presence / busy / unread changed: refresh everyone with a stream.
  // Deferred + coalesced: pushing a full stateFor() to every connected
  // client synchronously BEFORE the join/message response made Start
  // Chatting wait on everybody else's screen (measured 262ms vs 5ms
  // with 100 streams open). The caller's response now goes first; the
  // pushes follow on the next tick, still effectively instant, and
  // bursts collapse into one round. Only identities that actually
  // have a stream are touched, not every identity ever created.
  if (peopleNotifyPending) { peopleNotifyAgain = true; return; }
  peopleNotifyPending = true;
  setImmediate(() => {
    onlineSnapshot = null; // this round sees the newest presence
    const ids = [...sseClients.keys()];
    let i = 0;
    // Chunked: a few screens per tick, so a big presence round can
    // never block join/message requests behind it.
    const step = () => {
      const end = Math.min(i + 8, ids.length);
      for (; i < end; i++) notifyIdentity(ids[i]);
      if (i < ids.length) return setImmediate(step);
      peopleNotifyPending = false;
      if (peopleNotifyAgain) { peopleNotifyAgain = false; notifyPeopleChanged(); }
    };
    step();
  });
}
function peopleFor(identity) {
  const unreadByPartner = new Map();
  for (const c of Object.values(state.conversations)) {
    if (!c.participants.includes(identity.id)) continue;
    const pid = c.participants.find((x) => x !== identity.id);
    const n = countUnread(c, identity.id, c.readAt[identity.id] || 0);
    if (n) unreadByPartner.set(pid, (unreadByPartner.get(pid) || 0) + n);
  }
  return onlinePeople()
    .filter((other) => other.id !== identity.id &&
      !identity.blocked.includes(other.id) &&
      !(other.blocked || []).includes(identity.id))
    .slice(0, 30)
    .map((other) => ({
      key: personKey(other.id),
      gender: other.gender, // chosen by them; not verified
      ...publicCountry(other), // flag + country name; never the IP
      online: true,
      busy: isBusy(other),
      unread: unreadByPartner.get(other.id) || 0,
    }));
}
function conversationBetween(aId, bId) {
  const pair = Object.values(state.conversations)
    .filter((c) => c.participants.includes(aId) && c.participants.includes(bId))
    .sort((x, y) => y.lastActivity - x.lastActivity);
  return pair.find((c) => c.status === 'active') || null;
}
// Start (or reopen) a direct private chat. Returns {conv} or {error,code}.
function startDirectChat(identity, other) {
  if (!other || other.id === identity.id) return { error: ERR.invalid, code: 400 };
  if (isBanned(identity)) return { error: ERR.banned(identity), code: 403 };
  if (identity.blocked.includes(other.id) ||
      (other.blocked || []).includes(identity.id)) {
    return { error: ERR.cannotMessage, code: 403 };
  }
  let conv = conversationBetween(identity.id, other.id);
  if (!conv) {
    conv = {
      id: uid(),
      participants: [identity.id, other.id],
      messages: [],
      status: 'active',
      endedBy: null,
      createdAt: now(),
      lastActivity: now(),
      readAt: {},
      typingAt: {},
    };
    state.conversations[conv.id] = conv;
    bumpLifetime('chats');
  }
  clearAutoWaiting(identity);
  clearAutoWaiting(other);
  identity.currentConversationId = conv.id;
  // No accept step: an idle recipient goes straight into the chat. A
  // busy recipient keeps their current chat and finds this one waiting
  // in current chats / the people list unread badge.
  if (!isBusy(other) || other.currentConversationId === conv.id) {
    other.currentConversationId = conv.id;
  }
  persist();
  notifyPeopleChanged();
  return { conv };
}
// Quick Next: the next person to auto-open a chat with — online, not
// banned, not blocked either way, and never the partner just left (so
// Next really moves on). Idle people first (they are taken straight
// in), then most recently seen, matching the online list order.
function nextCandidate(identity, excludeId) {
  return Object.values(state.identities)
    .filter((other) => other.id !== identity.id && other.id !== excludeId &&
      isOnline(other) && !isBanned(other) &&
      !identity.blocked.includes(other.id) &&
      !(other.blocked || []).includes(identity.id))
    .sort((a, b) => (isBusy(a) - isBusy(b)) || (b.lastSeen - a.lastSeen))[0] || null;
}

// Start Chatting auto-connect. Fair order: the longest-waiting
// person first (they pressed Start when nobody was around), then a
// random idle person, then a random busy person (their chat waits in
// current chats with an unread badge, like a tapped direct chat).
// Nobody eligible -> the presser becomes the waiter and the next
// Start pairs with them. Already chatting -> never hijack that chat.
function tryAutoConnect(identity, excludeId = null) {
  if (!identity || isBanned(identity)) return null;
  if (isBusy(identity)) { clearAutoWaiting(identity); return null; }
  identity.currentConversationId = null; // stale/ended pointer, if any
  // A direct chat that arrived while busy is still waiting unread:
  // Start opens that one instead of creating yet another chat. (A
  // mutually saved chat the user left on purpose is not reopened.)
  // The ended card's New chat excludes the stranger who just left,
  // so their still-open chat is not reopened either.
  const waitingChat = Object.values(state.conversations)
    .filter((c) => c.status === 'active' &&
      c.participants.includes(identity.id) && !isSavedChat(c) &&
      (!excludeId || !c.participants.includes(excludeId)))
    .sort((a, b) => b.lastActivity - a.lastActivity)[0];
  if (waitingChat) {
    clearAutoWaiting(identity);
    identity.currentConversationId = waitingChat.id;
    persist();
    notifyPeopleChanged();
    return waitingChat;
  }
  const eligible = Object.values(state.identities)
    .filter((other) => other.id !== excludeId && autoEligible(identity, other));
  const waiters = eligible
    .filter((other) => !isBusy(other) && isAutoWaiting(other))
    .sort((a, b) => a.autoWaitingSince - b.autoWaitingSince);
  const idle = eligible.filter((other) => !isBusy(other));
  const pool = waiters.length ? [waiters[0]]
    : idle.length ? idle : eligible;
  if (!pool.length) {
    if (!isAutoWaiting(identity)) identity.autoWaitingSince = now();
    persist();
    notifyPeopleChanged();
    return null;
  }
  const candidate = pool[Math.floor(Math.random() * pool.length)];
  const started = startDirectChat(identity, candidate);
  return started.conv || null;
}

// Auto-ban after reports from REPORT_BAN_THRESHOLD distinct partners
// (counted since the last ban, so a served ban needs fresh reports to
// re-trigger; duplicate reports from one person never stack up).
function applyReportBan(reported) {
  if (!reported || isBanned(reported)) return false;
  const since = reported.lastBannedAt || 0;
  const reporters = new Set(state.reports
    .filter((r) => r.reportedId === reported.id && r.ts > since &&
      now() - r.ts < 90 * 24 * 3600 * 1000)
    .map((r) => r.reporterId));
  if (reporters.size < REPORT_BAN_THRESHOLD) return false;
  reported.bannedUntil = now() + REPORT_BAN_MS;
  reported.lastBannedAt = now();
  reported.banCount = (reported.banCount || 0) + 1;
  return true;
}

// ------------------------------------------------------ mutual save ----
// Save chat (⋮ menu): one partner requests, the other must Accept
// within SAVE_REQUEST_TTL_MS. Only if BOTH agree is the chat kept on
// the site, for SAVED_CHAT_TTL_MS (2 days) from the agreement, in
// both partners' Saved friends list; then it auto-deletes. Decline
// or timeout = not saved. Either partner can unsave/delete anytime.
function isSavedChat(conv) {
  return !!conv && conv.saved === true &&
    typeof conv.savedUntil === 'number' && conv.savedUntil > now();
}
function clearSaveFields(conv) {
  delete conv.saved; delete conv.savedAt; delete conv.savedUntil;
  delete conv.saveRequest; delete conv.saveOutcome;
  delete conv.saveRequests; delete conv.codes; // legacy fields
}
function publicSaveState(conv, identityId) {
  if (isSavedChat(conv)) {
    return { status: 'saved', savedUntil: conv.savedUntil };
  }
  const req = conv.saveRequest;
  if (req && req.expiresAt > now()) {
    return {
      status: req.by === identityId ? 'pending_mine' : 'pending_partner',
      requestExpiresAt: req.expiresAt,
    };
  }
  const outcome = conv.saveOutcome;
  if (outcome && outcome.forId === identityId &&
      (outcome.type === 'declined' || outcome.type === 'expired')) {
    return { status: outcome.type };
  }
  return { status: 'none' };
}

// ---------------------------------------------------------- retention ----
// Chats are deleted when you leave, unless BOTH partners agreed to
// save: a saved chat survives leaving (both sides can reopen it from
// Saved friends) until savedUntil (2 days from agreement), then it
// auto-deletes. Block / report+block / auto-ban delete even a saved
// chat. The only other exception is a report snapshot (last 10
// messages in the report itself). Legacy saved chats without a valid
// savedUntil are stripped of save/code fields (deleted if ended).
function deleteConversation(conv) {
  const participants = [...conv.participants];
  for (const pid of participants) {
    const p = state.identities[pid];
    if (p && p.currentConversationId === conv.id) p.currentConversationId = null;
  }
  delete state.conversations[conv.id];
  return participants;
}
// Delete ended chats, saved chats past their 2 days, unsaved chats
// abandoned unused for CHAT_IDLE_TTL_MS, expired save requests, and
// lobby messages older than the TTL. Runs on a timer, at startup, and
// at the start of every API request (on access). Returns identity ids
// whose screens need a refresh.
function pruneExpired() {
  const t = now();
  const affected = new Set();
  let changed = false;
  for (const conv of Object.values(state.conversations)) {
    const validSaved = conv.saved === true &&
      typeof conv.savedUntil === 'number' && conv.savedUntil > t;
    if (conv.saveRequests || conv.codes) {
      delete conv.saveRequests; delete conv.codes; changed = true;
    }
    if (!validSaved && (conv.saved || conv.savedAt || conv.savedUntil ||
        conv.saveRequests || conv.codes)) {
      // Legacy save (no valid 2-day expiry) or expired save: the
      // expiry case deletes below; legacy fields are stripped.
      if (!(conv.saved && typeof conv.savedUntil === 'number')) {
        delete conv.saved; delete conv.savedAt; delete conv.savedUntil;
        delete conv.saveRequests; delete conv.codes;
        changed = true;
      }
    }
    if (conv.saveRequest && conv.saveRequest.expiresAt <= t) {
      // Timeout = not saved; tell the requester via saveOutcome.
      conv.saveOutcome = {
        type: 'expired', forId: conv.saveRequest.by, at: t,
      };
      delete conv.saveRequest;
      conv.participants.forEach((pid) => affected.add(pid));
      changed = true;
    }
    const ended = conv.status === 'ended';
    const saveExpired = conv.saved === true &&
      typeof conv.savedUntil === 'number' && conv.savedUntil <= t;
    const abandoned = !validSaved &&
      t - (conv.lastActivity || conv.createdAt || 0) >= CHAT_IDLE_TTL_MS;
    if (ended || saveExpired || abandoned) {
      deleteConversation(conv).forEach((pid) => affected.add(pid));
      changed = true;
    }
  }
  if (Array.isArray(state.lobby) && state.lobby.length) {
    const kept = state.lobby.filter((m) => t - (m.ts || 0) < LOBBY_MESSAGE_TTL_MS);
    if (kept.length !== state.lobby.length) {
      state.lobby = kept.slice(-LOBBY_MAX_MESSAGES);
      changed = true;
      Object.keys(state.identities).forEach((id) => affected.add(id));
    }
  }
  if (changed) persist();
  return affected;
}
let lastPruneAt = 0;
function pruneAndNotify(force = false) {
  // Retention scan on access, throttled: scanning every conversation
  // and lobby message on EVERY API request taxed the join path.
  // Ending a chat still deletes it immediately in endConversation();
  // this only reaps abandoned/expired data, and the 60s timer forces it.
  const t = now();
  if (!force && t - lastPruneAt < 1000) return;
  lastPruneAt = t;
  const affected = pruneExpired();
  if (affected.size) {
    notifyIdentities([...affected]);
    notifyPeopleChanged();
  }
}

function endConversation(conv, byId) {
  // Hard end (block / report+block / auto-ban / unsave-delete /
  // leaving an unsaved chat): deletes for both sides, saved or not
  // (a report snapshot, if any, lives in the report itself).
  const participants = deleteConversation(conv);
  persist();
  notifyIdentities(participants);
  notifyPeopleChanged();
}
// Soft leave: leaving a mutually saved chat only exits it — it stays
// in both partners' Saved friends until its 2 days run out (or either
// partner unsaves/deletes it). Returns true if the chat was kept.
function leaveConversation(conv, identity) {
  if (isSavedChat(conv) && identity.currentConversationId === conv.id) {
    identity.currentConversationId = null;
    persist();
    notifyIdentities(conv.participants);
    notifyPeopleChanged();
    return true;
  }
  endConversation(conv, identity.id);
  return false;
}

// ------------------------------------------------------------ cleanup ------
setInterval(() => {
  const t = now();
  let changed = false;
  pruneAndNotify(true); // ended/abandoned chat + lobby expiry
  // Drop identities inactive for 180 days that have no conversations.
  const chatOwners = new Set();
  Object.values(state.conversations).forEach((c) => {
    c.participants.forEach((p) => chatOwners.add(p));
  });
  for (const id of Object.keys(state.identities)) {
    const ident = state.identities[id];
    if (t - ident.lastSeen > 180 * 24 * 3600 * 1000 && !chatOwners.has(id)) {
      if (ident.tokenHash) tokenIndex.delete(ident.tokenHash);
      delete state.identities[id];
      changed = true;
    }
  }
  if (changed) persist();
}, 60 * 1000).unref();

// --------------------------------------------------------- serialization ---
// Quote-reply: a reply stores a snapshot of the quoted message so the
// quote still shows even if the original later falls out of the capped
// history. Only the snippet + who sent it (mine/theirs) go to clients;
// never a sender identity id.
const REPLY_SNIPPET_LEN = 200;
function makeReplyTo(messages, replyToId) {
  if (typeof replyToId !== 'string' || !replyToId) return null;
  const original = messages.find((m) => m.id === replyToId);
  if (!original) return null; // invalid/foreign id: ignored, plain message
  return {
    id: original.id,
    text: String(original.text || '').slice(0, REPLY_SNIPPET_LEN),
    senderId: original.senderId,
  };
}
function publicReplyTo(replyTo, identityId) {
  if (!replyTo || !replyTo.id) return null;
  return {
    id: replyTo.id,
    text: String(replyTo.text || '').slice(0, REPLY_SNIPPET_LEN),
    mine: replyTo.senderId === identityId,
  };
}

// Message reactions: tap / long-press a partner's message and pick
// ❤️ 😂 😮 😢 👍. Stored on the message as {identityId: emoji} (one
// per person; picking another changes it, picking the same again or
// sending emoji:null removes it), so reactions are deleted together
// with the chat (leave/block/report) or the lobby message (1-day
// expiry) — no separate history. Clients only ever see aggregated
// {emoji, count, mine}; never who reacted.
const REACTION_EMOJIS = ['❤️', '😂', '😮', '😢', '👍'];
function publicReactions(message, identityId) {
  const byEmoji = new Map();
  for (const [who, emoji] of Object.entries(message.reactions || {})) {
    if (!REACTION_EMOJIS.includes(emoji)) continue;
    const entry = byEmoji.get(emoji) || { emoji, count: 0, mine: false };
    entry.count++;
    if (who === identityId) entry.mine = true;
    byEmoji.set(emoji, entry);
  }
  // Stable picker order, so badges don't jump around between polls.
  return REACTION_EMOJIS.filter((e) => byEmoji.has(e)).map((e) => byEmoji.get(e));
}
// Returns false for a disallowed emoji; true when applied (including
// toggle-off / removal, which are idempotent).
function applyReaction(message, identityId, emoji) {
  if (emoji === null || emoji === '') {
    if (message.reactions) delete message.reactions[identityId];
  } else if (REACTION_EMOJIS.includes(emoji)) {
    if (!message.reactions) message.reactions = {};
    if (message.reactions[identityId] === emoji) {
      delete message.reactions[identityId]; // same again = remove
    } else {
      message.reactions[identityId] = emoji; // set or change
    }
  } else {
    return false;
  }
  if (message.reactions && !Object.keys(message.reactions).length) {
    delete message.reactions;
  }
  return true;
}

function publicConversation(conv, identity, sinceMsgId) {
  const partner = partnerOf(conv, identity.id);
  // Incremental polls: when the client already has messages up to
  // sinceMsgId in this conversation, send only the newer ones instead of
  // the whole history every ~1.5s. Unknown/stale cursor -> full history.
  let msgs = conv.messages;
  let partial = false;
  if (sinceMsgId) {
    const idx = conv.messages.findIndex((m) => m.id === sinceMsgId);
    if (idx >= 0) { msgs = conv.messages.slice(idx + 1); partial = true; }
  }
  return {
    id: conv.id,
    status: conv.status,
    endedByMe: conv.endedBy === identity.id,
    partnerLeft: conv.status === 'ended' && conv.endedBy !== identity.id,
    partner: {
      // Opaque handle (same as the people list) so the ended card's
      // New chat can exclude the stranger who just left.
      key: personKey(partner.id),
      gender: partner.gender, // chosen by the partner; not verified
      ...publicCountry(partner), // flag + country name; never the IP
      online: now() - partner.lastSeen < 90 * 1000,
      typing: now() - (conv.typingAt[partner.id] || 0) < 4000,
    },
    partnerReadAt: conv.readAt[partner.id] || 0,
    save: publicSaveState(conv, identity.id),
    messages: msgs.map((m) => ({
      id: m.id, mine: m.senderId === identity.id, text: m.text, ts: m.ts,
      // Seen receipt for my own messages: partner has read up to here.
      seen: m.senderId === identity.id &&
        (conv.readAt[partner.id] || 0) >= m.ts,
      // Echoed so the sender's optimistic (instant) bubble can be
      // reconciled with the confirmed message instead of duplicating.
      ...(m.clientId ? { clientId: m.clientId } : {}),
      ...(m.replyTo ? { replyTo: publicReplyTo(m.replyTo, identity.id) } : {}),
      reactions: publicReactions(m, identity.id),
    })),
    // Reactions can land on an older message while incremental polls
    // only carry newer ones, so the full (small) reaction map rides
    // along every time and the client merges it into loaded history.
    reactions: Object.fromEntries(conv.messages
      .filter((m) => m.reactions && Object.keys(m.reactions).length)
      .map((m) => [m.id, publicReactions(m, identity.id)])),
    messagesPartial: partial,
    messageCount: conv.messages.length,
    createdAt: conv.createdAt,
  };
}

function countUnread(conv, identityId, readAt) {
  let n = 0;
  for (let i = conv.messages.length - 1; i >= 0; i--) {
    const m = conv.messages[i];
    if (m.ts <= readAt) break;
    if (m.senderId !== identityId) n++;
  }
  return n;
}

// Your chats / Saved friends: partners in still-active chats, with
// mutually saved chats (kept 2 days) first and flagged saved +
// savedUntil. Ended/expired chats are deleted, so no older history.
// One entry per partner;
// only gender, country (flag), times and counts are exposed — no IP
// or other personal information.
function friendsFor(identity) {
  const byPartner = new Map();
  for (const c of Object.values(state.conversations)) {
    if (c.status !== 'active' || !c.participants.includes(identity.id)) continue;
    const partner = partnerOf(c, identity.id);
    const prev = byPartner.get(partner.id);
    const entry = prev || {
      id: c.id,
      partnerKey: personKey(partner.id),
      partnerGender: partner.gender,
      partnerCountryCode: publicCountry(partner).countryCode,
      partnerCountryName: publicCountry(partner).countryName,
      partnerOnline: now() - partner.lastSeen < 90 * 1000,
      lastActivity: c.lastActivity,
      messageCount: 0,
      canOpen: true,
      status: 'active',
      unread: 0,
      saved: false,
      savedUntil: null,
      saveStatus: 'none',
    };
    entry.partnerCountryCode = publicCountry(partner).countryCode;
    entry.partnerCountryName = publicCountry(partner).countryName;
    entry.partnerOnline = now() - partner.lastSeen < 90 * 1000;
    entry.messageCount += c.messages.length;
    if (c.lastActivity >= entry.lastActivity) {
      entry.id = c.id;
      entry.lastActivity = c.lastActivity;
    }
    entry.unread += countUnread(c, identity.id, c.readAt[identity.id] || 0);
    if (isSavedChat(c)) {
      entry.saved = true;
      entry.savedUntil = c.savedUntil;
    }
    const saveStatus = publicSaveState(c, identity.id).status;
    if (saveStatus !== 'none') entry.saveStatus = saveStatus;
    byPartner.set(partner.id, entry);
  }
  return [...byPartner.values()]
    .sort((a, b) => (b.saved - a.saved) ||
      (b.lastActivity - a.lastActivity))
    .slice(0, 20);
}

// -------------------------------------------------------------- lobby ----
// Public lobby chat: on the home screen after joining, people can
// talk to everyone else who is around. Same content rules as private
// chat. During a private chat the lobby is hidden.
function ensureLobby() {
  if (!Array.isArray(state.lobby)) state.lobby = [];
  return state.lobby;
}
function publicLobby(identity) {
  return ensureLobby().slice(-LOBBY_SHOW_MESSAGES).map((m) => {
    const sender = state.identities[m.senderId];
    const country = publicCountry(sender || m);
    return {
      id: m.id,
      mine: m.senderId === identity.id,
      gender: sender ? sender.gender : (m.gender || 'other'),
      countryCode: country.countryCode,
      countryName: country.countryName,
      text: m.text,
      ts: m.ts,
      ...(m.clientId ? { clientId: m.clientId } : {}),
      ...(m.replyTo ? { replyTo: publicReplyTo(m.replyTo, identity.id) } : {}),
      reactions: publicReactions(m, identity.id),
    };
  });
}

// Version of the served client (hash of public/app.js, fixed for the
// life of this process — a deploy restarts it). Sent in every state
// so a tab/PWA stuck on an old cached shell can detect the mismatch
// and refresh itself instead of showing an outdated menu forever.
let cachedAppVersion = null;
function appVersion() {
  if (!cachedAppVersion) {
    const entry = staticEntry(path.join(PUBLIC_DIR, 'app.js'));
    cachedAppVersion = entry ? entry.version : 'unknown';
  }
  return cachedAppVersion;
}

function stateFor(identity, opts = {}) {
  identity.lastSeen = now(); // in memory only; never persisted on its own
  const conv = identity.currentConversationId
    ? state.conversations[identity.currentConversationId] : null;
  const status = conv ? 'chatting' : 'idle';
  const since = conv && opts.convId === conv.id ? opts.sinceMsgId : null;
  // People online + current chats are shown on the home screen.
  // The client asks for them with ?home=1 when it goes home
  // mid-chat, so ordinary chat polls stay light.
  const showHomeLists = status === 'idle' || opts.home === true;
  return {
    me: {
      key: personKey(identity.id),
      gender: identity.gender,
      // State is only ever sent inside an entry session, i.e. after
      // this visit's human check has been passed.
      humanVerified: true,
      wantGender: identity.wantGender || 'anyone', // legacy, unused
      ...publicCountry(identity),
    },
    status,
    appVersion: appVersion(),
    // Pressed Start with nobody online: next Start auto-connects.
    autoWaiting: status === 'idle' && isAutoWaiting(identity),
    queueExpiredAt: null, // legacy matching field, kept for old clients
    bannedUntil: isBanned(identity) ? identity.bannedUntil : null,
    conversation: conv ? publicConversation(conv, identity, since) : null,
    // Online people to tap and chat with directly (home screen only).
    people: showHomeLists ? peopleFor(identity) : [],
    // Lobby is for the home screen; a private chat takes over.
    lobby: status === 'chatting' ? [] : publicLobby(identity),
    friends: showHomeLists ? friendsFor(identity) : [],
    savedFriendsCount: showHomeLists
      ? Object.values(state.conversations)
        .filter((c) => c.participants.includes(identity.id) && isSavedChat(c))
        .length
      : 0,
  };
}

// ------------------------------------------------------ real-time (SSE) --
// Server-Sent Events push the same incremental state the poll returns,
// the moment something happens (direct chat, message, typing, leave...),
// so replies arrive instantly instead of on the next ~1.5s poll. The
// client falls back to adaptive polling whenever SSE is unavailable.
//
// Auth: EventSource cannot send an Authorization header, so the client
// first POSTs /api/events/ticket with its Bearer token and gets a
// short-lived (60s), single-use ticket for the EventSource URL. The
// long-lived identity token therefore never appears in a URL (and so
// never in proxy/access logs); a leaked ticket is useless after a
// minute or one use. Direct Authorization-header access is also
// accepted for non-browser clients.
const SSE_HEARTBEAT_MS = 25 * 1000; // keeps Railway/proxy connections alive
const SSE_TICKET_TTL_MS = 60 * 1000;
const SSE_MAX_PER_IDENTITY = 5; // multiple tabs are fine, abuse is not
const sseClients = new Map(); // identityId -> Set<client>
const sseTickets = new Map(); // sha256(ticket) -> {identityId, exp}
const typingTimers = new Map(); // convId:identityId -> timeout

function closeSseClient(client) {
  if (client.closed) return;
  client.closed = true;
  if (client.heartbeat) clearInterval(client.heartbeat);
  const set = sseClients.get(client.identityId);
  if (set) {
    set.delete(client);
    if (!set.size) sseClients.delete(client.identityId);
  }
  try { client.res.end(); } catch (e) { /* already gone */ }
}

function pushStateToClient(client) {
  const identity = state.identities[client.identityId];
  if (!identity) return closeSseClient(client);
  identity.lastSeen = now(); // an open stream counts as presence
  const snapshot = stateFor(identity, {
    convId: client.convId, sinceMsgId: client.sinceMsgId, home: client.home,
  });
  const conv = snapshot.conversation;
  if (conv) {
    const msgs = conv.messages;
    if (msgs.length) client.sinceMsgId = msgs[msgs.length - 1].id;
    else if (client.convId !== conv.id) client.sinceMsgId = null;
    client.convId = conv.id;
  } else {
    client.convId = null;
    client.sinceMsgId = null;
  }
  if (client.res.writableLength > 1024 * 1024) return closeSseClient(client);
  try {
    client.res.write('event: state\ndata: ' + JSON.stringify(snapshot) + '\n\n');
  } catch (e) {
    closeSseClient(client);
  }
}

function notifyIdentity(identityId) {
  const set = sseClients.get(identityId);
  if (!set) return;
  for (const client of [...set]) pushStateToClient(client);
}
function notifyIdentities(identityIds) {
  for (const id of new Set(identityIds)) notifyIdentity(id);
}
function notifyConversation(conv) {
  if (conv) notifyIdentities(conv.participants);
}

function issueSseTicket(identity) {
  const ticket = newToken();
  sseTickets.set(sha256(ticket), { identityId: identity.id, exp: now() + SSE_TICKET_TTL_MS });
  if (sseTickets.size > 10000) { // prune expired tickets
    for (const [key, entry] of sseTickets) {
      if (entry.exp < now()) sseTickets.delete(key);
    }
  }
  return ticket;
}
function redeemSseTicket(ticket) {
  if (!ticket) return null;
  const key = sha256(ticket);
  const entry = sseTickets.get(key);
  sseTickets.delete(key); // single-use, valid or not
  if (!entry || entry.exp < now()) return null;
  return state.identities[entry.identityId] || null;
}

function handleEvents(req, res, query, identity) {
  const existing = sseClients.get(identity.id);
  if (existing && existing.size >= SSE_MAX_PER_IDENTITY) {
    return sendJson(res, 429, { error: ERR.tooMany });
  }
  identity.lastSeen = now();
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no', // tell proxies not to buffer the stream
  });
  if (res.flushHeaders) res.flushHeaders();
  const client = {
    identityId: identity.id,
    res,
    convId: query.get('conv') || null,
    sinceMsgId: query.get('since') || null,
    home: query.get('home') === '1',
    closed: false,
    heartbeat: null,
  };
  if (!sseClients.has(identity.id)) sseClients.set(identity.id, new Set());
  sseClients.get(identity.id).add(client);
  client.heartbeat = setInterval(() => {
    const ident = state.identities[identity.id];
    if (!ident) return closeSseClient(client);
    ident.lastSeen = now();
    try { res.write(': ping\n\n'); } catch (e) { closeSseClient(client); }
  }, SSE_HEARTBEAT_MS);
  if (client.heartbeat.unref) client.heartbeat.unref();
  req.on('close', () => closeSseClient(client));
  res.on('error', () => closeSseClient(client));
  res.write('retry: 3000\n\n');
  res.write('event: ready\ndata: {"ok":true}\n\n');
  pushStateToClient(client);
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
    body = zlib.gzipSync(body, { level: 1 }); // per-request: speed over ratio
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

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

const staticCache = new Map(); // full path -> {mtimeMs, size, etag, body, gzipBody}
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.xml', '.txt']);

// Load (and cache) a static file, precompressed. HTML gets its asset
// URLs rewritten to versioned ones (/app.js?v=<hash>) so JS/CSS can be
// cached immutably for a year: repeat visits then need only the small
// HTML revalidation, and a deploy changes the hash so nobody is stuck
// on a stale script.
function staticEntry(full) {
  let stat;
  try { stat = fs.statSync(full); } catch (e) { return null; }
  if (!full.startsWith(PUBLIC_DIR) || stat.isDirectory()) return null;
  let entry = staticCache.get(full);
  if (entry && entry.mtimeMs === stat.mtimeMs && entry.size === stat.size) return entry;
  let body = fs.readFileSync(full);
  const version = crypto.createHash('sha256').update(body).digest('hex').slice(0, 12);
  if (path.extname(full) === '.html') {
    let html = body.toString('utf8');
    for (const asset of ['boot.js', 'app.js', 'style.css', 'admin.js', 'favicon.svg', 'og.svg']) {
      const assetEntry = staticEntry(path.join(PUBLIC_DIR, asset));
      if (assetEntry) {
        html = html.split('"/' + asset + '"')
          .join('"/' + asset + '?v=' + assetEntry.version + '"');
      }
    }
    body = Buffer.from(html, 'utf8');
  }
  entry = {
    mtimeMs: stat.mtimeMs,
    size: stat.size,
    version,
    etag: '"' + crypto.createHash('sha256').update(body).digest('hex').slice(0, 32) + '"',
    body,
    gzipBody: COMPRESSIBLE.has(path.extname(full)) && body.length >= GZIP_MIN_BYTES
      ? zlib.gzipSync(body, { level: 9 }) : null, // precompressed once, cached
  };
  staticCache.set(full, entry);
  return entry;
}

function serveStatic(req, res, pathname, query = new URLSearchParams()) {
  const file = pathname === '/' ? 'index.html'
    : pathname === '/admin' ? 'admin.html'
    : pathname === '/privacy' ? 'privacy.html'
    : pathname === '/terms' ? 'terms.html'
    : pathname.replace(/^\/+/, '');
  const full = path.join(PUBLIC_DIR, file);
  const entry = staticEntry(full);
  if (!entry) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  const ext = path.extname(full);
  // HTML always revalidates so deploys show up at once. Versioned JS/CSS
  // (?v=<hash> matching current content) is immutable for a year;
  // unversioned requests get a short cache + ETag revalidation.
  const versioned = ext !== '.html' && query.get('v') === entry.version;
  const cacheControl = ext === '.html' || file === 'sw.js' || file === 'manifest.webmanifest'
    ? 'no-cache, must-revalidate'
    : versioned
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=300, stale-while-revalidate=3600';
  const headers = {
    'Content-Type': (MIME[ext] || 'application/octet-stream') + '; charset=utf-8',
    'Cache-Control': cacheControl,
    ETag: entry.etag,
    'Last-Modified': new Date(entry.mtimeMs).toUTCString(),
    Vary: 'Accept-Encoding',
  };
  if (ext === '.html' && file === 'index.html') {
    // Start asset downloads while the HTML is still arriving.
    const links = [];
    for (const [asset, as] of [['boot.js', 'script'], ['style.css', 'style'], ['app.js', 'script']]) {
      const e = staticEntry(path.join(PUBLIC_DIR, asset));
      if (e) links.push('</' + asset + '?v=' + e.version + '>; rel=preload; as=' + as);
    }
    if (links.length) headers.Link = links.join(', ');
  }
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

async function handleApi(req, res, pathname, query = new URLSearchParams()) {
  pruneAndNotify(); // retention on access: ended/abandoned chats + lobby removed
  const ip = clientIp(req);
  const auth = () => identityByToken((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));

  if (pathname === '/api/health') return sendJson(res, 200, { ok: true, storage: storageMode });
  if (pathname === '/api/config') {
    return sendJson(res, 200, { turnstileSiteKey: TURNSTILE_SITE_KEY || null });
  }
  if (pathname === '/api/stats') {
    // Online/waiting counts are private to the owner: see /api/admin/stats.
    return sendJson(res, 404, { error: ERR.notFound });
  }
  if (pathname === '/api/owner-check' && req.method === 'GET') {
    // Aggregate counts only for the owner's visitor notifier: no personal
    // data, no message content. 404 when OWNER_CHECK_TOKEN is unset or
    // the presented token (x-owner-token header or ?token=) is wrong, so
    // the endpoint is indistinguishable from a missing route.
    const candidate = req.headers['x-owner-token'] || query.get('token') || '';
    if (!ownerCheckTokenOk(candidate)) {
      return sendJson(res, 404, { error: ERR.notFound });
    }
    const lifetime = lifetimeStats();
    let lastMessageAt = null;
    for (const conv of Object.values(state.conversations)) {
      for (const m of conv.messages) {
        if (typeof m.ts === 'number' && (lastMessageAt === null || m.ts > lastMessageAt)) {
          lastMessageAt = m.ts;
        }
      }
    }
    return sendJson(res, 200, {
      online: onlineCount(),
      waiting: autoWaitingCount(), // pressed Start, nobody online yet
      totalMessagesEver: lifetime.totalMessagesEver,
      totalUsersEver: lifetime.totalUsersEver,
      totalChatsEver: lifetime.totalChatsEver,
      lastMessageAt,
    });
  }
  if (pathname === '/api/bootstrap' && req.method === 'GET') {
    // One round trip for first paint instead of config -> challenge ->
    // state sequentially (each is a long-haul RTT for far-away users).
    if (rateLimited('challenge:' + ip, 30, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: ERR.tooMany });
    }
    const identity = auth();
    // Human check on EVERY entry: a stored identity token alone
    // unlocks nothing on a fresh page load — no state, no people
    // list, no SSE ticket, just a fresh challenge. Only a live
    // entry session (this same page visit, check already passed)
    // gets state back.
    const entered = entrySessionOk(identity, req.headers['x-entry-token']);
    return sendJson(res, 200, {
      turnstileSiteKey: TURNSTILE_SITE_KEY || null,
      humanVerified: entered,
      challenge: entered || TURNSTILE_SITE_KEY ? null : makeChallenge(),
      state: entered ? stateFor(identity) : null,
      // Prefetched SSE ticket: saves the client a whole extra
      // POST /api/events/ticket round trip after Start Chatting.
      eventsTicket: entered ? issueSseTicket(identity) : null,
    });
  }
  if (pathname === '/api/challenge' && req.method === 'POST') {
    // Always a fresh question — a stored token never skips the check.
    if (rateLimited('challenge:' + ip, 30, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: ERR.tooMany });
    }
    return sendJson(res, 200, makeChallenge());
  }

  if (pathname === '/api/events' && req.method === 'GET') {
    // A ticket is only issued inside an entry session; direct
    // token access likewise needs this visit's entry session.
    const ticketIdentity = redeemSseTicket(query.get('ticket'));
    const tokenIdentity = auth();
    const identity = ticketIdentity ||
      (entrySessionOk(tokenIdentity, req.headers['x-entry-token'])
        ? tokenIdentity : null);
    if (!identity) {
      return tokenIdentity
        ? sendJson(res, 401, { error: ERR.humanCheckRequired, code: 'human_check_required' })
        : sendJson(res, 401, { error: ERR.sessionExpired });
    }
    return handleEvents(req, res, query, identity);
  }

  const body = req.method === 'POST' ? await readBody(req).catch(() => null) : {};
  if (body === null) return sendJson(res, 400, { error: ERR.invalid });

  // Owner-only admin API. Disabled entirely unless ADMIN_PASSWORD is set.
  if (pathname.startsWith('/api/admin/')) {
    if (!ADMIN_PASSWORD) return sendJson(res, 404, { error: ERR.adminDisabled });

    if (pathname === '/api/admin/login' && req.method === 'POST') {
      if (rateLimited('admin-login:' + ip, 5, 15 * 60 * 1000)) {
        return sendJson(res, 429, { error: ERR.adminTooMany });
      }
      if (!adminPasswordOk(body.password)) {
        return sendJson(res, 401, { error: ERR.wrongPassword });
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
      return sendJson(res, 401, { error: ERR.adminLoginRequired });
    }
    // Rotate the session on every authenticated request (sliding expiry).
    setAdminCookie(req, res, issueAdminToken().token);

    if (pathname === '/api/admin/stats' && req.method === 'GET') {
      return sendJson(res, 200, adminStats());
    }
    if (pathname === '/api/admin/backup' && req.method === 'GET') {
      // Backup download, owner-only (same authenticated admin session
      // as every other /api/admin/* endpoint; disabled entirely
      // without ADMIN_PASSWORD). Report-only review: message contents
      // of conversations nobody reported (and lobby messages) are
      // stripped, so the backup cannot be used to read private chats.
      // It still contains reports, counters and identity hashes, so
      // it must never be public.
      // Identity tokens are only stored
      // hashed, and the backup carries those hashes as stored.
      if (rateLimited('admin-backup:' + ip, 10, 60 * 60 * 1000)) {
        return sendJson(res, 429, { error: ERR.tooMany });
      }
      ensureLifetime();
      const payload = JSON.stringify({
        app: 'HumanChat',
        backupVersion: 1,
        exportedAt: new Date().toISOString(),
        state: backupState(),
      });
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="humanchat-backup-' +
          dayKey(now()) + '.json"',
        'Cache-Control': 'no-store',
        'Content-Length': Buffer.byteLength(payload),
      });
      return res.end(payload);
    }
    if (pathname === '/api/admin/conversations' && req.method === 'GET') {
      const reported = reportedConversationIds();
      const conversations = Object.values(state.conversations)
        .filter((c) => reported.has(c.id))
        .sort((a, b) => b.lastActivity - a.lastActivity)
        .map(adminConversationSummary);
      return sendJson(res, 200, { conversations });
    }
    const adminConvMatch = pathname.match(/^\/api\/admin\/conversations\/([a-f0-9]+)$/);
    if (adminConvMatch && req.method === 'GET') {
      const conv = state.conversations[adminConvMatch[1]];
      // Unreported chats are invisible to admin (same 404 as missing).
      if (!conv || !reportedConversationIds().has(conv.id)) {
        return sendJson(res, 404, { error: ERR.chatNotFound });
      }
      const summary = adminConversationSummary(conv);
      const genderOf = {};
      const countryOf = {};
      summary.participants.forEach((p) => {
        genderOf[p.id] = p.gender;
        countryOf[p.id] = { countryCode: p.countryCode, countryName: p.countryName };
      });
      return sendJson(res, 200, {
        conversation: {
          ...summary,
          endedBy: conv.endedBy || null,
          messages: conv.messages.map((m) => ({
            id: m.id, senderId: m.senderId,
            senderGender: genderOf[m.senderId] || 'other',
            senderCountryCode: (countryOf[m.senderId] || {}).countryCode || null,
            senderCountryName: (countryOf[m.senderId] || {}).countryName || null,
            text: m.text, ts: m.ts,
            ...(m.replyTo ? { replyTo: { id: m.replyTo.id, text: m.replyTo.text } } : {}),
            reactions: publicReactions(m, null),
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
    return sendJson(res, 404, { error: ERR.notFound });
  }

  if (pathname === '/api/join' && req.method === 'POST') {
    if (rateLimited('join:' + ip, 20, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: ERR.tooMany });
    }
    if (body.adult !== true) return sendJson(res, 400, { error: ERR.needAdult });
    if (!GENDERS.includes(body.gender)) return sendJson(res, 400, { error: ERR.pickGender });
    const wantGender = 'anyone'; // preferred-gender matching removed
    let identity = auth();
    // Every entry must prove human — new and returning alike. The
    // only exception is re-joining within the same page visit,
    // where the entry session from this visit's check is presented.
    const entered = entrySessionOk(identity, req.headers['x-entry-token']);
    if (!entered && !(await verifyHuman(body, ip))) {
      return sendJson(res, 400, { error: ERR.humanFailed });
    }
    let token = null;
    if (!identity) {
      token = newToken();
      identity = {
        id: uid(), tokenHash: sha256(token), gender: body.gender, wantGender,
        createdAt: now(), lastSeen: now(), blocked: [], currentConversationId: null,
      };
      state.identities[identity.id] = identity;
      bumpLifetime('users');
      tokenIndex.set(identity.tokenHash, identity.id);
    } else {
      identity.gender = body.gender;
      identity.wantGender = wantGender;
      identity.lastSeen = now();
    }
    // Fresh check passed (or same-visit entry session): issue /
    // keep this visit's entry token for all authenticated calls.
    const entryToken = entered
      ? req.headers['x-entry-token'] : issueEntrySession(identity);
    applyCountryFromRequest(identity, req); // flag shown to partner
    // Start Chatting (auto:true): instantly open a chat with someone
    // online, or wait for the next Start if nobody is around. Plain
    // joins without auto (old clients / refresh) land on home as
    // before. body.queue / body.wantGender are ignored.
    if (body.auto === true) tryAutoConnect(identity);
    persist();
    notifyPeopleChanged(); // appear in everyone's people list instantly
    return sendJson(res, 200, { token, entryToken, state: stateFor(identity), eventsTicket: issueSseTicket(identity) });
  }

  // No resume codes: saved chats reopen from Saved friends only.
  if (pathname === '/api/resume') {
    return sendJson(res, 404, { error: ERR.notFound });
  }

  // Everything below needs a valid identity token AND this visit's
  // entry session (human check passed on this page load). A stored
  // token by itself — e.g. after a reload — reaches nothing here:
  // no state/people, no auto-chat, no direct chat, no lobby.
  const identity = auth();
  if (!identity) return sendJson(res, 401, { error: ERR.sessionExpired });
  if (!entrySessionOk(identity, req.headers['x-entry-token'])) {
    return sendJson(res, 401, {
      error: ERR.humanCheckRequired, code: 'human_check_required',
    });
  }
  identity.lastSeen = now();

  if (pathname === '/api/events/ticket' && req.method === 'POST') {
    if (rateLimited('sse-ticket:' + identity.id, 60, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: ERR.tooMany });
    }
    return sendJson(res, 200, { ticket: issueSseTicket(identity) });
  }

  if (pathname === '/api/state' && req.method === 'GET') {
    return sendJson(res, 200, stateFor(identity, {
      convId: query.get('conv'), sinceMsgId: query.get('since'),
      home: query.get('home') === '1',
    }));
  }

  // Legacy matching endpoints: old clients get plain home state.
  if ((pathname === '/api/queue' || pathname === '/api/queue/leave') &&
      req.method === 'POST') {
    return sendJson(res, 200, stateFor(identity));
  }

  // Start Chatting for a returning user (instant Start skips the join
  // round trip): auto-connect with someone online right now, or wait
  // for the next person to press Start. Already chatting = untouched.
  if (pathname === '/api/auto-chat' && req.method === 'POST') {
    if (rateLimited('auto:' + identity.id, 30, 60 * 1000)) {
      return sendJson(res, 429, { error: ERR.tooFast });
    }
    if (isBanned(identity)) return sendJson(res, 403, { error: ERR.banned(identity) });
    // Ended card New chat: exclude the stranger who just left.
    const excluded = body.excludePersonKey
      ? identityByPersonKey(body.excludePersonKey) : null;
    tryAutoConnect(identity, excluded ? excluded.id : null);
    return sendJson(res, 200, stateFor(identity));
  }
  // Stop waiting for an auto-connect (e.g. the user started typing in
  // the lobby instead — never hijack them into a chat mid-sentence).
  if (pathname === '/api/auto-chat/cancel' && req.method === 'POST') {
    if (identity.autoWaitingSince) {
      clearAutoWaiting(identity);
      persist();
      notifyPeopleChanged();
    }
    return sendJson(res, 200, stateFor(identity));
  }

  // Direct chat: tap a person in the online list to talk to them.
  const personMatch = pathname.match(/^\/api\/people\/([a-f0-9]{32})\/chat$/);
  if (personMatch && req.method === 'POST') {
    if (rateLimited('direct:' + identity.id, 30, 60 * 1000)) {
      return sendJson(res, 429, { error: ERR.tooFast });
    }
    const other = identityByPersonKey(personMatch[1]);
    if (!other) return sendJson(res, 404, { error: ERR.notFound });
    const started = startDirectChat(identity, other);
    if (started.error) return sendJson(res, started.code, { error: started.error });
    return sendJson(res, 200, stateFor(identity));
  }

  if (pathname === '/api/lobby/messages' && req.method === 'POST') {
    if (isBanned(identity)) return sendJson(res, 403, { error: ERR.banned(identity) });
    if (identity.currentConversationId) {
      const conv = state.conversations[identity.currentConversationId];
      if (conv && conv.status === 'active') {
        return sendJson(res, 400, { error: ERR.lobbyChatting });
      }
      identity.currentConversationId = null;
    }
    if (rateLimited('lobby:' + identity.id, 20, 60 * 1000)) {
      return sendJson(res, 429, { error: ERR.tooFast });
    }
    const text = String(body.text || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
    if (!text) return sendJson(res, 400, { error: ERR.emptyMessage });
    if (text.length > MAX_MESSAGE_LEN) {
      return sendJson(res, 400, { error: ERR.tooLong(MAX_MESSAGE_LEN) });
    }
    const contentError = messageContentError(text);
    if (contentError) return sendJson(res, 400, { error: contentError });
    const clientId = typeof body.clientId === 'string' &&
      /^[A-Za-z0-9-]{1,64}$/.test(body.clientId) ? body.clientId : null;
    const lobby = ensureLobby();
    const lobbyReplyTo = makeReplyTo(lobby, body.replyToId);
    lobby.push({
      id: uid(), senderId: identity.id, gender: identity.gender,
      ...publicCountry(identity), text, ts: now(),
      ...(clientId ? { clientId } : {}),
      ...(lobbyReplyTo ? { replyTo: lobbyReplyTo } : {}),
    });
    if (lobby.length > LOBBY_MAX_MESSAGES) {
      state.lobby = lobby.slice(-LOBBY_MAX_MESSAGES);
    }
    bumpLifetime('messages');
    clearAutoWaiting(identity); // chose the lobby: no auto-hijack
    persist();
    // Instant for everyone not in a private chat (waiting + idle/home).
    notifyIdentities(Object.values(state.identities)
      .filter((i) => !i.currentConversationId).map((i) => i.id));
    return sendJson(res, 200, stateFor(identity));
  }

  if (pathname === '/api/lobby/react' && req.method === 'POST') {
    if (isBanned(identity)) return sendJson(res, 403, { error: ERR.banned(identity) });
    if (rateLimited('react:' + identity.id, 60, 60 * 1000)) {
      return sendJson(res, 429, { error: ERR.tooFast });
    }
    const target = ensureLobby().find((m) => m.id === body.messageId);
    if (!target) return sendJson(res, 404, { error: ERR.messageNotFound });
    if (!applyReaction(target, identity.id, body.emoji ?? null)) {
      return sendJson(res, 400, { error: ERR.invalidReaction });
    }
    persist();
    notifyIdentities(Object.values(state.identities)
      .filter((i) => !i.currentConversationId).map((i) => i.id));
    return sendJson(res, 200, stateFor(identity));
  }

  const convMatch = pathname.match(/^\/api\/conversations\/([a-f0-9]+)\/(messages|typing|read|leave|block|report|open|next|save-request|save-accept|save-decline|unsave|react)$/);
  if (convMatch && req.method === 'POST') {
    const conv = state.conversations[convMatch[1]];
    const action = convMatch[2];
    if (!conv || !conv.participants.includes(identity.id)) {
      return sendJson(res, 404, { error: ERR.chatNotFound });
    }
    const partner = partnerOf(conv, identity.id);
    // Save actions also return the home lists: the moment a save is
    // accepted, the response itself carries the Saved friends entry
    // + count, so "See on home" (and the home card) already show it
    // instead of an empty list until the next home fetch.
    const replyState = () => sendJson(res, 200, stateFor(identity, {
      convId: body.convId, sinceMsgId: body.sinceMsgId,
      home: ['save-request', 'save-accept', 'save-decline', 'unsave']
        .includes(action),
    }));

    if (action === 'open') {
      // Only a still-active chat can be opened: a direct chat that
      // arrived while busy, or a mutually saved chat within its
      // 2 days. Ended/expired chats are deleted; nothing to reopen.
      if (conv.status !== 'active') {
        return sendJson(res, 400, { error: ERR.chatEnded });
      }
      clearAutoWaiting(identity);
      identity.currentConversationId = conv.id;
      conv.readAt[identity.id] = now();
      persist();
      notifyConversation(conv);
      notifyPeopleChanged();
      return replyState();
    }

    if (action === 'messages') {
      if (isBanned(identity)) {
        return sendJson(res, 403, { error: ERR.banned(identity) });
      }
      if (conv.status !== 'active') {
        return sendJson(res, 400, { error: ERR.chatEnded });
      }
      if (identity.blocked.includes(partner.id) || partner.blocked?.includes(identity.id)) {
        return sendJson(res, 403, { error: ERR.cannotMessage });
      }
      if (rateLimited('msg:' + identity.id, 30, 60 * 1000)) {
        return sendJson(res, 429, { error: ERR.tooFast });
      }
      const text = String(body.text || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
      if (!text) return sendJson(res, 400, { error: ERR.emptyMessage });
      if (text.length > MAX_MESSAGE_LEN) {
        return sendJson(res, 400, { error: ERR.tooLong(MAX_MESSAGE_LEN) });
      }
      const contentError = messageContentError(text);
      if (contentError) return sendJson(res, 400, { error: contentError });
      const clientId = typeof body.clientId === 'string' &&
        /^[A-Za-z0-9-]{1,64}$/.test(body.clientId) ? body.clientId : null;
      const replyTo = makeReplyTo(conv.messages, body.replyToId);
      conv.messages.push({
        id: uid(), senderId: identity.id, text, ts: now(),
        ...(clientId ? { clientId } : {}),
        ...(replyTo ? { replyTo } : {}),
      });
      bumpLifetime('messages');
      if (conv.messages.length > MAX_MESSAGES_PER_CHAT) {
        conv.messages = conv.messages.slice(-MAX_MESSAGES_PER_CHAT);
      }
      conv.lastActivity = now();
      conv.readAt[identity.id] = now();
      delete conv.typingAt[identity.id];
      persist();
      notifyConversation(conv); // partner sees it instantly, no poll wait
      notifyPeopleChanged(); // unread badges in people/friends lists
      return replyState();
    }

    if (action === 'react') {
      if (isBanned(identity)) {
        return sendJson(res, 403, { error: ERR.banned(identity) });
      }
      if (conv.status !== 'active') {
        return sendJson(res, 400, { error: ERR.chatEnded });
      }
      if (identity.blocked.includes(partner.id) || partner.blocked?.includes(identity.id)) {
        return sendJson(res, 403, { error: ERR.cannotMessage });
      }
      if (rateLimited('react:' + identity.id, 60, 60 * 1000)) {
        return sendJson(res, 429, { error: ERR.tooFast });
      }
      const target = conv.messages.find((m) => m.id === body.messageId);
      if (!target) return sendJson(res, 404, { error: ERR.messageNotFound });
      if (!applyReaction(target, identity.id, body.emoji ?? null)) {
        return sendJson(res, 400, { error: ERR.invalidReaction });
      }
      persist();
      notifyConversation(conv); // partner sees the reaction instantly
      return replyState();
    }

    if (action === 'read') {
      // Seen receipts: I am looking at this chat, mark it read and push
      // the update to my partner instantly via SSE (✓ -> ✓✓).
      const before = conv.readAt[identity.id] || 0;
      conv.readAt[identity.id] = now();
      if (conv.readAt[identity.id] > before) {
        persist();
        notifyIdentity(partner.id);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (action === 'typing') {
      conv.typingAt[identity.id] = now();
      notifyIdentity(partner.id); // typing indicator via SSE, instantly
      // Clear the indicator when typing stops, without needing a poll.
      const timerKey = conv.id + ':' + identity.id;
      if (typingTimers.has(timerKey)) clearTimeout(typingTimers.get(timerKey));
      const timer = setTimeout(() => {
        typingTimers.delete(timerKey);
        if (state.conversations[conv.id] === conv &&
            now() - (conv.typingAt[identity.id] || 0) >= 4000) {
          notifyIdentity(partner.id);
        }
      }, 4500);
      if (timer.unref) timer.unref();
      typingTimers.set(timerKey, timer);
      return sendJson(res, 200, { ok: true });
    }




    if (action === 'save-request') {
      // ⋮ Save chat: ask the partner. Nothing is kept unless they
      // accept within 10 minutes. If they already asked me, tapping
      // Save is my agreement too (both agreed -> saved 2 days).
      if (conv.status !== 'active') {
        return sendJson(res, 400, { error: ERR.chatEnded });
      }
      if (isBanned(identity)) {
        return sendJson(res, 403, { error: ERR.banned(identity) });
      }
      if (identity.blocked.includes(partner.id) ||
          (partner.blocked || []).includes(identity.id)) {
        return sendJson(res, 403, { error: ERR.cannotMessage });
      }
      if (rateLimited('save:' + identity.id, 30, 60 * 1000)) {
        return sendJson(res, 429, { error: ERR.tooFast });
      }
      if (!isSavedChat(conv)) {
        const req = conv.saveRequest;
        if (req && req.by !== identity.id && req.expiresAt > now()) {
          conv.saved = true;
          conv.savedAt = now();
          conv.savedUntil = now() + SAVED_CHAT_TTL_MS;
          delete conv.saveRequest;
          delete conv.saveOutcome;
        } else if (!req || req.expiresAt <= now()) {
          conv.saveRequest = {
            by: identity.id, at: now(),
            expiresAt: now() + SAVE_REQUEST_TTL_MS,
          };
          delete conv.saveOutcome;
        } // else: my request is already pending; keep its expiry
        persist();
        notifyConversation(conv);
        notifyPeopleChanged();
      }
      return replyState();
    }

    if (action === 'save-accept') {
      const req = conv.saveRequest;
      if (isSavedChat(conv)) return replyState(); // idempotent
      if (!req || req.by === identity.id) {
        if (!req && conv.saveOutcome &&
            conv.saveOutcome.type === 'expired' &&
            conv.saveOutcome.forId !== identity.id) {
          return sendJson(res, 400, { error: ERR.saveExpired });
        }
        return sendJson(res, 400, { error: ERR.saveNotRequested });
      }
      if (req.expiresAt <= now()) {
        conv.saveOutcome = { type: 'expired', forId: req.by, at: now() };
        delete conv.saveRequest;
        persist();
        notifyConversation(conv);
        return sendJson(res, 400, { error: ERR.saveExpired });
      }
      // Both agreed: keep on the site for only 2 days from now.
      conv.saved = true;
      conv.savedAt = now();
      conv.savedUntil = now() + SAVED_CHAT_TTL_MS;
      delete conv.saveRequest;
      delete conv.saveOutcome;
      persist();
      notifyConversation(conv);
      notifyPeopleChanged();
      return replyState();
    }

    if (action === 'save-decline') {
      const req = conv.saveRequest;
      if (req && req.by !== identity.id) {
        conv.saveOutcome = { type: 'declined', forId: req.by, at: now() };
        delete conv.saveRequest;
        persist();
        notifyConversation(conv);
        notifyPeopleChanged();
      } else if (req && req.by === identity.id) {
        delete conv.saveRequest; // I cancel my own request
        persist();
        notifyConversation(conv);
      }
      return replyState();
    }

    if (action === 'unsave') {
      // Either partner can unsave anytime. Inside the chat it just
      // removes the save (chat continues, deletes on leave as usual);
      // from Saved friends / home (delete:true) it deletes for both.
      if (identity.currentConversationId === conv.id && body.delete !== true) {
        clearSaveFields(conv);
        persist();
        notifyConversation(conv);
        notifyPeopleChanged();
      } else {
        endConversation(conv, identity.id);
      }
      return replyState();
    }

    if (action === 'leave') {
      // Saved chat: exit only, kept in Saved friends for its 2 days.
      // Unsaved chat: deleted for both sides, as before. Leaving does
      // NOT re-enter auto-waiting (no instant re-pair with the same
      // person); pressing Start again does.
      clearAutoWaiting(identity);
      leaveConversation(conv, identity);
      return replyState();
    }

    if (action === 'next') {
      // Quick Next / পরের জন: one tap, no confirmation, no human check
      // again (this visit's entry session covers it). The current chat is left
      // (deleted unless mutually saved), exactly like Leave; then a chat with
      // another online person opens automatically. If nobody else is
      // online, the reply is the home state with the online list.
      if (rateLimited('next:' + identity.id, 30, 60 * 1000)) {
        return sendJson(res, 429, { error: ERR.tooFast });
      }
      const previousPartnerId = partner.id;
      leaveConversation(conv, identity); // saved: kept 2 days; else deleted
      if (!isBanned(identity)) {
        const candidate = nextCandidate(identity, previousPartnerId);
        if (candidate) startDirectChat(identity, candidate);
      }
      return sendJson(res, 200, stateFor(identity));
    }

    if (action === 'block') {
      if (!identity.blocked.includes(partner.id)) identity.blocked.push(partner.id);
      endConversation(conv, identity.id);
      persist();
      return replyState();
    }

    if (action === 'report') {
      const reason = String(body.reason || '').slice(0, 500);
      // One report per person per chat: repeats never stack up toward
      // an auto-ban (only distinct partners count).
      const alreadyReported = state.reports.some((r) =>
        r.reporterId === identity.id && r.conversationId === conv.id);
      if (!alreadyReported) {
        state.reports.push({
          id: uid(), reporterId: identity.id, reportedId: partner.id,
          conversationId: conv.id, reason,
          recentMessages: conv.messages.slice(-10).map((m) => ({
            from: m.senderId === identity.id ? 'reporter' : 'reported',
            text: m.text, ts: m.ts,
          })),
          ts: now(),
        });
        bumpLifetime('reports');
      }
      const reportedIdentity = state.identities[partner.id];
      const bannedNow = applyReportBan(reportedIdentity);
      if (body.block === true && !identity.blocked.includes(partner.id)) {
        identity.blocked.push(partner.id);
      }
      if (body.block === true || bannedNow) {
        // End (and delete) the chat for both sides right away; only
        // the report snapshot above is kept, for safety review.
        if (state.conversations[conv.id] === conv) {
          endConversation(conv, identity.id); // notifies both sides
        }
      }
      persist();
      notifyIdentities([identity.id, partner.id]);
      notifyPeopleChanged();
      return replyState();
    }

  }

  return sendJson(res, 404, { error: ERR.notFound });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; " +
    "frame-src https://challenges.cloudflare.com; style-src 'self'; img-src 'self' data:; connect-src 'self'");
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) await handleApi(req, res, url.pathname, url.searchParams);
    else if (req.method === 'GET' || req.method === 'HEAD') serveStatic(req, res, url.pathname, url.searchParams);
    else { res.writeHead(405); res.end(); }
  } catch (e) {
    console.error('HumanChat error:', e);
    if (!res.headersSent) sendJson(res, 500, { error: ERR.serverError });
  }
});

server.keepAliveTimeout = 75000;
server.headersTimeout = 80000;

loadState().then(() => {
  rebuildTokenIndex();
  pruneExpired(); // enforce retention on whatever was stored
  if (ensureLifetime()) persist(); // seed all-time counters from stored data
  state.queue = []; // matching removed: drop any legacy queue entries
  server.listen(PORT, () => console.log('HumanChat listening on port ' + PORT));
}).catch((e) => {
  console.error('HumanChat failed to start:', e);
  process.exit(1);
});
