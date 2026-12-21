'use strict';
/* End-to-end test: two simulated users through the real HTTP API.
 * Covers human check, 18+ gate, online list + direct chat, messaging,
 * mutual 2-day save, deletion, report and block, restart. */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 3457;
const BASE = 'http://127.0.0.1:' + PORT;
const DATA_FILE = path.join(os.tmpdir(), 'humanchat-e2e-' + Date.now() + '.json');

let passed = 0;
function check(name, cond) {
  if (!cond) { console.error('FAIL: ' + name); process.exitCode = 1; throw new Error(name); }
  passed += 1;
  console.log('PASS: ' + name);
}

function startServer(extraEnv = {}) {
  const proc = spawn('node', [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(PORT), DATA_FILE, DATABASE_URL: '', ADMIN_PASSWORD: '', OWNER_CHECK_TOKEN: '', ...extraEnv },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stderr.on('data', (d) => process.stderr.write('[server] ' + d));
  return proc;
}

async function waitHealth() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(BASE + '/api/health');
      if (res.ok) return;
    } catch (e) { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('server did not start');
}

// Entry tokens from each join (this visit's human check), keyed by
// identity token — like the browser keeping it in memory only.
// Pass noEntry:true to simulate a fresh page load / reload, where
// the stored identity token alone must unlock nothing.
const entryTokens = new Map();
async function api(pathname, { token, body, cookie, headers: extraHeaders, noEntry } = {}) {
  const entry = token && !noEntry ? entryTokens.get(token) : null;
  const res = await fetch(BASE + pathname, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(entry ? { 'x-entry-token': entry } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...(extraHeaders || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (data && data.entryToken && (data.token || token)) {
    entryTokens.set(data.token || token, data.entryToken);
  }
  return { status: res.status, data, headers: res.headers };
}

async function solveChallenge() {
  const { data } = await api('/api/challenge', { body: {} });
  const m = data.question.match(/(\d+)\s*([+−×])\s*(\d+)/);
  const a = Number(m[1]); const b = Number(m[3]);
  const answer = m[2] === '+' ? a + b : m[2] === '−' ? a - b : a * b;
  return { challengeId: data.challengeId, answer };
}

async function joinUser(gender, _legacyWant, headers) {
  const human = await solveChallenge();
  const { status, data } = await api('/api/join', {
    body: { gender, adult: true, ...human }, headers,
  });
  if (status !== 200) throw new Error('join failed: ' + JSON.stringify(data));
  return data.token;
}

// Tap a person in the online list: instant direct private chat,
// no matching and no accept step.
async function startDirect(fromToken, toToken) {
  const toState = await api('/api/state', { token: toToken });
  const key = toState.data.me && toState.data.me.key;
  if (!key) throw new Error('no person key in state');
  return api('/api/people/' + key + '/chat', { token: fromToken, body: {} });
}

// Open an SSE stream the way the browser does: short-lived single-use
// ticket from the Bearer token, then EventSource-style GET. Returns a
// handle whose waitFor() resolves when the raw stream contains text.
async function openSse(token, params = {}) {
  const { status, data } = await api('/api/events/ticket', { token, body: {} });
  if (status !== 200 || !data.ticket) throw new Error('SSE ticket failed');
  const qs = new URLSearchParams({ ticket: data.ticket, ...params });
  const controller = new AbortController();
  const res = await fetch(BASE + '/api/events?' + qs.toString(),
    { signal: controller.signal, headers: { Accept: 'text/event-stream' } });
  let buffer = '';
  const waiters = [];
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  (async () => {
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        for (let i = waiters.length - 1; i >= 0; i--) {
          if (buffer.includes(waiters[i].needle)) {
            waiters[i].resolve(buffer);
            waiters.splice(i, 1);
          }
        }
      }
    } catch (e) { /* aborted by close() */ }
  })();
  return {
    status: res.status,
    headers: res.headers,
    ticket: data.ticket,
    text: () => buffer,
    waitFor(needle, timeoutMs = 5000) {
      if (buffer.includes(needle)) return Promise.resolve(buffer);
      return new Promise((resolve, reject) => {
        const waiter = { needle, resolve };
        waiters.push(waiter);
        setTimeout(() => {
          const i = waiters.indexOf(waiter);
          if (i >= 0) { waiters.splice(i, 1); reject(new Error('SSE timeout: ' + needle)); }
        }, timeoutMs);
      });
    },
    close() { controller.abort(); },
  };
}

async function main() {
  let server = startServer();
  try {
    await waitHealth();
    check('health endpoint', true);

    // Admin dashboard is disabled when ADMIN_PASSWORD is not set.
    let r = await api('/api/admin/login', { body: { password: 'anything' } });
    check('admin login disabled without ADMIN_PASSWORD', r.status === 404);
    r = await api('/api/admin/stats');
    check('admin stats disabled without ADMIN_PASSWORD', r.status === 404);
    r = await api('/api/admin/backup');
    check('admin backup disabled without ADMIN_PASSWORD', r.status === 404);

    // Owner-check is disabled (404) when OWNER_CHECK_TOKEN is not set,
    // even if a token is presented.
    r = await api('/api/owner-check', { headers: { 'x-owner-token': 'anything' } });
    check('owner-check disabled without OWNER_CHECK_TOKEN', r.status === 404);
    r = await api('/api/owner-check?token=anything');
    check('owner-check disabled without OWNER_CHECK_TOKEN (query)', r.status === 404);

    // Online/waiting counts are private: no public stats endpoint.
    r = await api('/api/stats');
    check('public /api/stats hidden (404, no counts)',
      r.status === 404 && !('online' in r.data) && !('waiting' in r.data));

    // Smooth browsing: gzip + ETag revalidation for static assets.
    let res = await fetch(BASE + '/app.js', { headers: { 'Accept-Encoding': 'gzip' } });
    const etag = res.headers.get('etag');
    check('app.js served gzipped with cache headers',
      res.status === 200 && res.headers.get('content-encoding') === 'gzip' &&
      /max-age=300/.test(res.headers.get('cache-control') || '') && !!etag);
    await res.text();
    res = await fetch(BASE + '/app.js', { headers: { 'If-None-Match': etag } });
    check('app.js revalidation returns 304', res.status === 304);
    res = await fetch(BASE + '/', { headers: { 'Accept-Encoding': 'gzip' } });
    check('home page gzipped, HTML revalidates',
      res.headers.get('content-encoding') === 'gzip' &&
      /no-cache/.test(res.headers.get('cache-control') || ''));
    const homeHtml = await res.text();
    check('home page shows no public online counts',
      !/id="stats"/.test(homeHtml) && !/online now/.test(homeHtml));

    // Performance: versioned asset URLs are immutable-cached for a year.
    const versioned = homeHtml.match(/\/app\.js\?v=([a-f0-9]+)/);
    check('home page references versioned app.js', !!versioned);
    if (versioned) {
      res = await fetch(BASE + '/app.js?v=' + versioned[1]);
      check('versioned app.js is immutable-cached',
        /max-age=31536000, immutable/.test(res.headers.get('cache-control') || ''));
      await res.text();
    }
    // Stale-cache guard: served HTML must reference ONLY versioned assets,
    // so an old cached app.js/style.css can never mix with new HTML
    // (Afjal's phone showed 'undefined online now' + floating menu from
    // exactly that mix).
    check('home HTML has no unversioned asset references',
      !/href="\/style\.css"/.test(homeHtml) && !/src="\/app\.js"/.test(homeHtml) &&
      !/href="\/favicon\.svg"/.test(homeHtml) &&
      /\/style\.css\?v=[a-f0-9]+/.test(homeHtml));
    res = await fetch(BASE + '/admin', { headers: { 'Accept-Encoding': 'gzip' } });
    const adminHtml = await res.text();
    check('admin HTML references only versioned assets, HTML revalidates',
      /\/style\.css\?v=[a-f0-9]+/.test(adminHtml) &&
      /\/admin\.js\?v=[a-f0-9]+/.test(adminHtml) &&
      !/href="\/style\.css"/.test(adminHtml) && !/src="\/admin\.js"/.test(adminHtml) &&
      /no-cache, must-revalidate/.test(res.headers.get('cache-control') || ''));
    // Worldwide logo: globe inside a chat bubble in header + hero,
    // and a versioned SVG favicon served with the right type/cache.
    check('home page has worldwide globe-chat logo in header and hero',
      /id="hc-logo"/.test(homeHtml) &&
      /class="brand-logo"[\s\S]*<use href="#hc-logo"\/>/.test(homeHtml) &&
      /class="hero-logo"[\s\S]*<use href="#hc-logo"\/>/.test(homeHtml) &&
      !/💬 HumanChat/.test(homeHtml));
    // Landing redesign: hero, trust chips, chat preview, feature
    // cards, how-it-works — with every join hook still present.
    check('home landing has hero, features and how-it-works sections',
      /class="hero-badge"/.test(homeHtml) &&
      /class="trust-chips"/.test(homeHtml) &&
      /class="hero-chat-preview"/.test(homeHtml) &&
      (homeHtml.match(/class="feature-card"/g) || []).length === 6 &&
      /data-i18n="featuresTitle"/.test(homeHtml) &&
      /data-i18n="howTitle"/.test(homeHtml) &&
      /class="card join-card"/.test(homeHtml));
    check('home landing keeps join hooks, no matching UI (gender/18+/human/start/people)',
      /id="genderRow"/.test(homeHtml) && !/id="wantRow"/.test(homeHtml) &&
      !/id="view-waiting"/.test(homeHtml) && !/id="view-queue-expired"/.test(homeHtml) &&
      /id="nextBtn"/.test(homeHtml) && /id="peopleCard"/.test(homeHtml) &&
      /id="peopleList"/.test(homeHtml) && /data-i18n="peopleTitle"/.test(homeHtml) &&
      /id="adultCheck"/.test(homeHtml) && /id="captchaQuestion"/.test(homeHtml) &&
      /id="captchaAnswer"/.test(homeHtml) && /id="startBtn"/.test(homeHtml) &&
      !/id="savedCard"/.test(homeHtml) && /id="friendsCard"/.test(homeHtml) &&
      !/id="resumeCode"|id="resumeBtn"|id="saveBtn"|id="codeBanner"/.test(homeHtml) &&
      /id="saveBanner"[\s\S]*id="saveAcceptBtn"[\s\S]*id="saveDeclineBtn"/.test(homeHtml) &&
      /id="langToggle"/.test(homeHtml) &&
      /id="installBtn"/.test(homeHtml) && /data-i18n="privacyNote"/.test(homeHtml));
    const favicon = homeHtml.match(/\/favicon\.svg\?v=([a-f0-9]+)/);
    check('home page references versioned SVG favicon', !!favicon);
    if (favicon) {
      res = await fetch(BASE + '/favicon.svg?v=' + favicon[1]);
      const faviconSvg = await res.text();
      check('favicon.svg is an SVG globe-chat logo, immutable-cached',
        res.status === 200 &&
        /image\/svg\+xml/.test(res.headers.get('content-type') || '') &&
        /max-age=31536000, immutable/.test(res.headers.get('cache-control') || '') &&
        /<circle/.test(faviconSvg) && /<ellipse/.test(faviconSvg));
    }
    // Performance: bootstrap returns config + challenge (+ state) at once.
    r = await api('/api/bootstrap');
    check('bootstrap returns challenge in one round trip',
      r.status === 200 && !!r.data.challenge && !!r.data.challenge.question &&
      r.data.state === null);
    check('home preloads versioned app.js/style.css for instant Start',
      /rel="preload" as="script" href="\/app\.js\?v=[a-f0-9]+"/.test(homeHtml) &&
      /rel="preload" as="style" href="\/style\.css\?v=[a-f0-9]+"/.test(homeHtml));

    // Privacy + Terms pages, robots.txt, share preview, footer links.
    res = await fetch(BASE + '/privacy');
    const privacyHtml = await res.text();
    check('privacy page: bilingual, honest about encryption/report-only review',
      res.status === 200 && /Privacy/.test(privacyHtml) && /গোপনীয়তা/.test(privacyHtml) &&
      /not end-to-end encrypted/.test(privacyHtml) &&
      /Only reported chats may be reviewed for safety; action may be taken against anyone found guilty\./.test(privacyHtml) &&
      /শুধু রিপোর্ট করা চ্যাট নিরাপত্তার জন্য দেখা হতে পারে; দোষী হলে ব্যবস্থা নেওয়া হবে।/.test(privacyHtml) &&
      /phone numbers, photos and email addresses are blocked/.test(privacyHtml) &&
      /country/.test(privacyHtml) && /flag/.test(privacyHtml) &&
      /দেশের নাম পতাকাসহ/.test(privacyHtml) &&
      /IP address are <strong>not shown<\/strong>/.test(privacyHtml) &&
      /Reels/.test(privacyHtml) &&
      /Chats are deleted when you leave them — unless you both agree to save: then the chat is kept on HumanChat for only 2 days/.test(privacyHtml) &&
      /Only a reported chat is kept longer, for safety review\. You must be 18 or older to use this site\./.test(privacyHtml) &&
      /দুজনে রাজি হয়ে সেভ করলে চ্যাটটা HumanChat-এ শুধু ২ দিনের জন্য থাকে/.test(privacyHtml) &&
      /বন্ধু তালিকায়/.test(privacyHtml) && !/own device/.test(privacyHtml) &&
      /Lobby messages are automatically removed after 1 day/.test(privacyHtml) &&
      /লবির ম্যাসেজ ১ দিন পর অটোমেটিক মুছে যায়/.test(privacyHtml) &&
      !/reviewed by the site owner/.test(privacyHtml) &&
      !/kept until it is deleted/.test(privacyHtml) &&
      !/All chats.*retained/.test(privacyHtml) &&
      !/সব চ্যাটই.*সেভ থাকে/.test(privacyHtml) &&
      /do not sell your data/.test(privacyHtml) &&
      /id="hc-logo"/.test(privacyHtml) &&
      /\/style\.css\?v=[a-f0-9]+/.test(privacyHtml));
    res = await fetch(BASE + '/terms');
    const termsHtml = await res.text();
    check('terms page: bilingual, respectful behaviour, block/report',
      res.status === 200 && /Terms of use/.test(termsHtml) &&
      /ব্যবহারের শর্তাবলি/.test(termsHtml) &&
      /No harassment, abuse, spam, scams or illegal content/.test(termsHtml) &&
      /block and report anyone at any time/.test(termsHtml) &&
      /Only reported chats may be reviewed for safety; action may be taken against anyone found guilty\./.test(termsHtml) &&
      /শুধু রিপোর্ট করা চ্যাট নিরাপত্তার জন্য দেখা হতে পারে; দোষী হলে ব্যবস্থা নেওয়া হবে।/.test(termsHtml) &&
      /Chats are deleted when you leave them — unless you both agree to save: then the chat is kept on HumanChat for only 2 days/.test(termsHtml) &&
      /Only a reported chat is kept longer, for safety review\. You must be 18 or older to use this site\./.test(termsHtml) &&
      /দুজনে রাজি হয়ে সেভ করলে চ্যাটটা HumanChat-এ শুধু ২ দিনের জন্য থাকে/.test(termsHtml) &&
      /বন্ধু তালিকায়/.test(termsHtml) && !/own device|resume code/.test(termsHtml) &&
      !/kept until deleted/.test(termsHtml) &&
      !/All chats.*retained/.test(termsHtml) &&
      !/সব চ্যাটই.*সেভ থাকে/.test(termsHtml) &&
      /remove access/.test(termsHtml) && /18 or older/.test(termsHtml));
    res = await fetch(BASE + '/robots.txt');
    const robots = await res.text();
    check('robots.txt allows home, disallows admin/api, points to sitemap',
      res.status === 200 && /User-agent: \*/.test(robots) &&
      /Disallow: \/admin/.test(robots) && /Disallow: \/api\//.test(robots) &&
      /Sitemap: https:\/\/humanchat-production\.up\.railway\.app\/sitemap\.xml/.test(robots));
    res = await fetch(BASE + '/sitemap.xml');
    const sitemap = await res.text();
    check('sitemap.xml lists home, privacy, terms as XML',
      res.status === 200 &&
      /application\/xml/.test(res.headers.get('content-type') || '') &&
      /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(sitemap) &&
      /<loc>https:\/\/humanchat-production\.up\.railway\.app\/<\/loc>/.test(sitemap) &&
      /<loc>https:\/\/humanchat-production\.up\.railway\.app\/privacy<\/loc>/.test(sitemap) &&
      /<loc>https:\/\/humanchat-production\.up\.railway\.app\/terms<\/loc>/.test(sitemap) &&
      !/\/admin|\/api\//.test(sitemap));
    const ldMatch = homeHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    let ld = null;
    try { ld = ldMatch && JSON.parse(ldMatch[1]); } catch (e) { ld = null; }
    check('SEO: description, keywords, canonical, JSON-LD WebSite (bilingual)',
      /<title>HumanChat/.test(homeHtml) &&
      /name="description" content="HumanChat[^"]*লগিন নেই/.test(homeHtml) &&
      /name="keywords" content="[^"]*HumanChat[^"]*anonymous chat[^"]*no login chat[^"]*বাংলা চ্যাট/.test(homeHtml) &&
      /name="robots" content="index, follow"/.test(homeHtml) &&
      /rel="canonical" href="https:\/\/humanchat-production\.up\.railway\.app\/"/.test(homeHtml) &&
      /property="og:url" content="https:\/\/humanchat-production\.up\.railway\.app\/"/.test(homeHtml) &&
      !!ld && ld['@type'] === 'WebSite' && ld.name === 'HumanChat' &&
      ld.url === 'https://humanchat-production.up.railway.app/' &&
      Array.isArray(ld.inLanguage) && ld.inLanguage.includes('en') && ld.inLanguage.includes('bn'));
    check('privacy/terms canonical links for search engines',
      /rel="canonical" href="https:\/\/humanchat-production\.up\.railway\.app\/privacy"/.test(privacyHtml) &&
      /rel="canonical" href="https:\/\/humanchat-production\.up\.railway\.app\/terms"/.test(termsHtml));
    check('privacy and terms links live in the home three-dot menu',
      /id="homeMenu"[\s\S]*href="\/privacy"[\s\S]*data-i18n="privacyLink"/.test(homeHtml) &&
      /id="homeMenu"[\s\S]*href="\/terms"[\s\S]*data-i18n="termsLink"/.test(homeHtml) &&
      !/footer-links/.test(homeHtml));
    check('home privacy note: mutual 2-day save policy + report-only line',
      /country flag is shown to your chat partner/.test(homeHtml) &&
      /not end-to-end encrypted/.test(homeHtml) &&
      /Chats are deleted when you leave them — unless you both agree to save: then the chat is kept on HumanChat for only 2 days, in your Saved friends list/.test(homeHtml) &&
      /either of you can unsave\/delete it anytime/.test(homeHtml) &&
      /Only a reported chat is kept longer, for safety review\./.test(homeHtml) &&
      /Action may be taken against anyone found guilty\./.test(homeHtml) &&
      /You must be 18 or older to use this site\./.test(homeHtml) &&
      /No history unless both save/.test(homeHtml) &&
      !/own device/.test(homeHtml) &&
      !/reviewed by the site owner/.test(homeHtml) &&
      !/All chats.*retained/.test(homeHtml));
    check('share preview: OG + Twitter meta, theme-color, versioned og image',
      /property="og:title"/.test(homeHtml) &&
      /property="og:description"[^>]*লগিন নেই/.test(homeHtml) &&
      /property="og:image" content="\/og\.svg\?v=[a-f0-9]+"/.test(homeHtml) &&
      /name="twitter:card" content="summary_large_image"/.test(homeHtml) &&
      /name="twitter:image" content="\/og\.svg\?v=[a-f0-9]+"/.test(homeHtml) &&
      /name="theme-color" content="#0f172a"/.test(homeHtml));
    res = await fetch(BASE + '/og.svg');
    check('og.svg share image served as SVG',
      res.status === 200 &&
      /image\/svg\+xml/.test(res.headers.get('content-type') || '') &&
      /HumanChat/.test(await res.text()));

    // Chat menu: anchored dropdown under the ⋮ button, hidden by default.
    // (Regression: display:flex on .chat-menu used to override [hidden],
    // leaving Report/Block/Leave floating over the messages.)
    check('chat menu is a hidden dropdown anchored to the menu button',
      /class="menu-wrap"[\s\S]*id="menuBtn"[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"[\s\S]*id="chatMenu"[^>]*role="menu"[^>]*hidden/.test(homeHtml));
    // Three dots everywhere: homepage topbar is brand + ⋮ only, and ALL
    // shortcuts (theme/language/install/privacy/terms) are inside it;
    // chat ⋮ also carries Home/theme/language above Report/Block/Leave.
    check('home three-dot menu holds all shortcuts, topbar stays clean',
      /id="homeMenuBtn"[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"[^>]*aria-controls="homeMenu">⋮/.test(homeHtml) &&
      /id="homeMenu" class="dropdown-menu home-menu" role="menu"[^>]*hidden/.test(homeHtml) &&
      /id="homeMenu"[\s\S]*id="themeToggle"[\s\S]*id="langToggle"[\s\S]*id="installBtn"[\s\S]*href="\/privacy"[\s\S]*href="\/terms"/.test(homeHtml) &&
      !/class="ghost-btn theme-toggle"|class="ghost-btn lang-toggle"/.test(homeHtml));
    check('chat three-dot menu holds home/theme/language + report/block/leave',
      /id="chatMenu"[\s\S]*id="homeBtn"[\s\S]*id="chatThemeToggle"[\s\S]*id="chatLangToggle"[\s\S]*id="reportBtn"[\s\S]*id="blockBtn"[\s\S]*id="leaveBtn"/.test(homeHtml));
    // Afjal: Home page/button also inside the homepage three dots,
    // and Leave chat there too — shown only while a chat is active.
    check('home three-dot menu holds Home + Leave chat (hidden until active)',
      /id="homeMenu"[\s\S]*id="homeMenuHomeBtn"[^>]*aria-label="Home \/ হোম"[^>]*>🏠 <span data-i18n="home">Home<\/span>[\s\S]*id="homeLeaveBtn"[^>]*aria-label="Leave chat \/ চ্যাট ছাড়ুন"[^>]*hidden>🚪 <span id="homeLeaveLabel">Leave chat<\/span>[\s\S]*id="themeToggle"/.test(homeHtml) &&
      /id="leaveBtn"[^>]*aria-label="Leave chat \/ চ্যাট ছাড়ুন"/.test(homeHtml));
    res = await fetch(BASE + '/style.css');
    const css = await res.text();
    // Composer always visible at the bottom while chatting (Messenger
    // style); footer hidden so it cannot push the composer up; menu only
    // under the ⋮ button. Height tracks the real visible viewport via
    // --app-height (visualViewport in app.js), because 100dvh alone was
    // taller than the visible screen on Afjal's phone and hid the
    // composer below the fold.
    check('chatting layout pins composer at bottom, hides footer/topbar',
      /body\.chatting \{[^}]*position: fixed;[^}]*height: var\(--app-height, 100dvh\);[^}]*overflow: hidden;/.test(css) &&
      /--app-height: 100vh;/.test(css) &&
      /@supports \(height: 100dvh\) \{ :root \{ --app-height: 100dvh; \} \}/.test(css) &&
      /body\.chatting \.topbar, body\.chatting \.footer \{ display: none; \}/.test(css) &&
      /body\.chatting \.messages \{[^}]*flex: 1;[^}]*min-height: 0;[^}]*overflow-y: auto;/.test(css) &&
      /body\.chatting \.send-row \{[^}]*flex: none;[^}]*safe-area-inset-bottom/.test(css));
    check('composer is a visible white pill with a round send button',
      /\.send-row #messageInput \{[^}]*border-radius: 999px;[^}]*background: #f8fafc;[^}]*box-shadow:/.test(css) &&
      /\.send-btn \{[^}]*width: 48px; height: 48px;[^}]*border-radius: 50%;/.test(css) &&
      /id="messageInput"[^>]*placeholder="Type a message… \/ ম্যাসেজ লিখুন…"/.test(homeHtml) &&
      /id="sendBtn"[^>]*aria-label="Send"/.test(homeHtml));
    check('viewport resizes with keyboard; app.js tracks visualViewport',
      /interactive-widget=resizes-content/.test(homeHtml));
    res = await fetch(BASE + '/app.js');
    const appJs = await res.text();
    check('app.js syncs --app-height from visualViewport',
      /visualViewport/.test(appJs) &&
      /setProperty\('--app-height'/.test(appJs) &&
      /requestAnimationFrame\(syncAppHeight\)/.test(appJs));
    check('dropdown menus [hidden] wins and menu anchors under the button',
      /\.dropdown-menu\[hidden\] \{ display: none !important; \}/.test(css) &&
      /\.menu-wrap \{ position: relative;/.test(css) &&
      /\.dropdown-menu \{[^}]*position: absolute; right: 0; top: calc\(100% \+ 8px\);/.test(css));
    // Home navigation + current chats: Home inside the chat ⋮ menu,
    // back-to-chat banner and friends card on the home screen.
    check('home button, back-to-chat banner and current-chats card exist',
      /id="homeBtn"[^>]*aria-label="Home \/ হোম"[^>]*>🏠/.test(homeHtml) &&
      /id="backToChatBanner"[^>]*hidden[\s\S]*id="backToChatBtn"/.test(homeHtml) &&
      /id="friendsCard"[^>]*hidden[\s\S]*id="friendsTitle"[\s\S]*id="savedFriendsEmpty"[\s\S]*id="friendsList"[\s\S]*data-i18n="oldFriends"[\s\S]*id="activeChatsList"/.test(homeHtml));
    check('app.js has home navigation and Bengali friends labels',
      /homeOverride/.test(appJs) &&
      /আপনার চ্যাট/.test(appJs) && /চ্যাটে ফিরুন/.test(appJs) &&
      /params\.set\('home', '1'\)/.test(appJs));
    check('app.js renders country flag (regional indicators) + name, bilingual',
      /function flagEmoji/.test(appJs) && /0x1F1E6/.test(appJs) &&
      /countryLabel/.test(appJs) && /partnerCountryLabel/.test(appJs) &&
      /fromCountry/.test(appJs) && /থেকে/.test(appJs) &&
      /partnerCountryCode/.test(appJs) &&
      /country flag is shown to your chat partner/.test(appJs) &&
      /দেশের পতাকা চ্যাট সঙ্গীকে দেখানো হয়/.test(appJs));
    check('landing redesign text is bilingual (EN + বাংলা) in app.js',
      /Why people love HumanChat/.test(appJs) && /কেন মানুষ HumanChat পছন্দ করে/.test(appJs) &&
      /How it works/.test(appJs) && /কীভাবে কাজ করে/.test(appJs) &&
      /Country flags/.test(appJs) && /দেশের পতাকা/.test(appJs) &&
      /Your first hello is seconds away/.test(appJs) && /তোমার প্রথম হ্যালো মাত্র কয়েক সেকেন্ড দূরে/.test(appJs) &&
      /Start Chatting/.test(appJs) && /কথা শুরু করো/.test(appJs) &&
      /A stranger could become your next friend/.test(appJs) && /একজন অপরিচিতই হতে পারে তোমার পরের বন্ধু/.test(appJs));
    check('landing CSS: glass/gradient hero, feature grid, reduced motion',
      /\.hero-orb \{/.test(css) && /backdrop-filter: blur/.test(css) &&
      /\.feature-grid \{/.test(css) && /prefers-reduced-motion/.test(css) &&
      !/@import|url\(https?:/.test(css));
    check('language toggle lives in the three-dot menus (globe + label)',
      /id="homeMenu"[\s\S]*id="langToggle" class="menu-item lang-toggle"[^>]*>🌐 <span id="langToggleLabel">/.test(homeHtml) &&
      /id="chatMenu"[\s\S]*id="chatLangToggle"[^>]*>🌐 <span id="chatLangToggleLabel">/.test(homeHtml) &&
      /\.dropdown-menu \.lang-toggle/.test(css));
    check('app.js defaults language from browser (bn -> Bengali), remembers toggle',
      /navigator\.languages/.test(appJs) &&
      /startsWith\('bn'\) \? 'bn' : 'en'/.test(appJs) &&
      /localStorage\.getItem\('hc_lang'\)/.test(appJs) &&
      /localStorage\.setItem\('hc_lang', lang\)/.test(appJs));
    check('app.js new-chat/new-message sound + title flash, unlocked by interaction',
      /AudioContext/.test(appJs) && /createOscillator/.test(appJs) &&
      /pointerdown', unlockAudio/.test(appJs) &&
      /flashTitle/.test(appJs) && /document\.hidden/.test(appJs) &&
      /detectNotifications/.test(appJs) &&
      /নতুন ম্যাসেজ/.test(appJs) && /নতুন চ্যাট/.test(appJs));
    check('app.js uses SSE with ticket auth and polling fallback',
      /new EventSource\('\/api\/events\?'/.test(appJs) &&
      /\/api\/events\/ticket/.test(appJs) &&
      /scheduleSseReconnect/.test(appJs) &&
      /sseConnected\) return 30000/.test(appJs) &&
      /poll\(\); \/\/ catch up immediately via the polling fallback/.test(appJs));
    check('app.js optimistic send with pending bubble + reconciliation',
      /pendingMessages/.test(appJs) && /clientId/.test(appJs) &&
      /msg ' \+ \(m\.mine \? 'mine' : 'theirs'\) \+ \(m\.pending \? ' pending'/.test(appJs) &&
      /🕐/.test(appJs));
    check('Start Chatting is optimistic: instant joining UI + skeleton, bilingual',
      /joining: 'Joining…'/.test(appJs) && /joining: 'যোগ দিচ্ছি…'/.test(appJs) &&
      /loadingPeople: 'Finding people online…'/.test(appJs) &&
      /function setJoiningUi/.test(appJs) && /skeleton-row/.test(appJs) &&
      /is-joining/.test(appJs) && /aria-busy/.test(appJs) &&
      /\.skeleton-row \{/.test(css) && /@keyframes hcSpin/.test(css));
    check('Start clicked before bootstrap waits for challenge, no failed join',
      /window\.__hcBootstrap/.test(appJs) &&
      /await bootstrapPromise/.test(appJs));
    // Faster Start: boot.js in <head> applies theme pre-paint and
    // starts bootstrap in parallel with CSS/app.js (fresh challenge
    // ready instantly); within a visit, re-Start skips the join
    // round trip; SSE ticket prefetched in join.
    check('boot.js early bootstrap + instant Start + prefetched SSE ticket',
      /<script src="\/boot\.js\?v=[a-f0-9]+"><\/script>/.test(homeHtml) &&
      homeHtml.indexOf('/boot.js') < homeHtml.indexOf('/style.css') &&
      /__hcBootstrap/.test(appJs) && /bootState\.me\.gender === selectedGender/.test(appJs) &&
      /prefetchedTicket/.test(appJs) && /eventsTicket/.test(appJs));
    // Dark/light mode: toggle in the ⋮ menus, remembered, system default.
    check('dark/light theme toggle (bilingual, remembered, system default)',
      /id="themeToggle"/.test(homeHtml) && /id="themeToggleLabel"/.test(homeHtml) &&
      /themeDark: 'Dark'/.test(appJs) && /themeLight: 'Light'/.test(appJs) &&
      /themeDark: 'ডার্ক'/.test(appJs) && /themeLight: 'লাইট'/.test(appJs) &&
      /hc_theme/.test(appJs) && /prefers-color-scheme: light/.test(appJs) &&
      /data-theme="light"/.test(css) && /color-scheme: light/.test(css));
    check('three-dot menus close on outside click/Escape, arrow keys move',
      /DROPDOWN_MENUS/.test(appJs) && /homeMenuBtn/.test(appJs) &&
      /closeAllMenus/.test(appJs) && /ArrowDown/.test(appJs) &&
      /e\.key !== 'Escape'/.test(appJs) &&
      /function toggleTheme/.test(appJs) && /function toggleLang/.test(appJs) &&
      /chatThemeToggleLabel/.test(appJs) && /chatLangToggleLabel/.test(appJs));
    check('home menu Home/Leave wired: leave tracks active chat, bilingual',
      /function activeChatForLeave/.test(appJs) &&
      /function updateHomeMenuChatItems/.test(appJs) &&
      /updateHomeMenuChatItems\(state\)/.test(appJs) &&
      /homeLeaveBtnEl\.dataset\.convId/.test(appJs) &&
      /leaveChatById\(homeLeaveBtnEl\.dataset\.convId, 'joinError'\)/.test(appJs) &&
      /leaveChatById\(convId\(\), 'chatError'\)/.test(appJs) &&
      /\$\('homeBtn'\)\.onclick = goHome/.test(appJs) &&
      /homeMenuHomeBtnEl\.onclick = goHome/.test(appJs) &&
      /leave: 'Leave chat'/.test(appJs) && /leave: 'চ্যাট ছাড়ুন'/.test(appJs) &&
      /home: 'Home'/.test(appJs) && /home: 'হোম'/.test(appJs));
    // Sound toggle in both ⋮ menus: bilingual, remembered, beep guarded.
    check('sound toggle in both three-dot menus (bilingual, remembered)',
      /id="homeMenu"[\s\S]*id="soundToggle"[^>]*aria-pressed="true">🔊 <span id="soundToggleLabel">Sound on<\/span>/.test(homeHtml) &&
      /id="chatMenu"[\s\S]*id="chatSoundToggle"[^>]*>🔊 <span id="chatSoundToggleLabel">Sound on<\/span>/.test(homeHtml) &&
      /soundOn: 'Sound on'/.test(appJs) && /soundOff: 'Sound off'/.test(appJs) &&
      /soundOn: 'সাউন্ড চালু'/.test(appJs) && /soundOff: 'সাউন্ড বন্ধ'/.test(appJs) &&
      /hc_sound/.test(appJs) && /function toggleSound/.test(appJs) &&
      /function applySound/.test(appJs) &&
      /if \(!soundOn\) return;/.test(appJs));
    // Save chat: MUTUAL save on the site for 2 days (not a download).
    // ⋮ Save -> partner Accept/Decline banner -> Saved friends list.
    check('save chat is mutual 2-day save in both menus + banner (bilingual)',
      /id="chatMenu"[\s\S]*id="saveChatBtn"[^>]*>💾 <span data-i18n="saveChat">Save chat for 2 days<\/span>/.test(homeHtml) &&
      /id="homeMenu"[\s\S]*id="homeSaveBtn"[^>]*hidden>💾 <span id="homeSaveLabel">Save chat for 2 days<\/span>/.test(homeHtml) &&
      /id="saveBanner"[\s\S]*id="saveBannerText"[\s\S]*id="saveAcceptBtn"[\s\S]*id="saveDeclineBtn"/.test(homeHtml) &&
      /id="friendsTitle"/.test(homeHtml) &&
      /saveChat: 'Save chat for 2 days'/.test(appJs) &&
      /saveChat: '২ দিনের জন্য চ্যাট সেভ করুন'/.test(appJs) &&
      /savedFriends: \(n\) => '💾 Saved friends \(' \+ n \+ '\)'/.test(appJs) &&
      /বন্ধু তালিকা/.test(appJs) &&
      /saveAccept: 'Accept'/.test(appJs) && /saveAccept: 'রাজি'/.test(appJs) &&
      /saveDecline: 'Decline'/.test(appJs) && /saveDecline: 'রাজি নই'/.test(appJs) &&
      /save-request/.test(appJs) && /save-accept/.test(appJs) &&
      /save-decline/.test(appJs) && /unsave/.test(appJs) &&
      /function renderSaveBanner/.test(appJs) &&
      !/buildTranscript|a\.download|createObjectURL/.test(appJs) &&
      /both agree to save/.test(appJs) &&
      /দুজনে রাজি হয়ে সেভ করলে/.test(appJs) &&
      /both agree to save/.test(privacyHtml) &&
      /দুজনে রাজি হয়ে সেভ করলে/.test(privacyHtml) &&
      /both agree to save/.test(termsHtml) &&
      !/own device/.test(privacyHtml) && !/own device/.test(termsHtml));
    // Easy entry first (Afjal): Start Chatting prominent at the top,
    // people online next, Saved friends a compact card below them
    // (not a big first card) — still always shown to a joined user
    // with count even at 0, tap-to-reopen + expiry, and a
    // "See on home / হোমে দেখুন" button in the saved banner.
    check('start first, people next, saved friends compact below (bilingual)',
      homeHtml.indexOf('id="startBtn"') > -1 &&
      homeHtml.indexOf('id="startBtn"') < homeHtml.indexOf('id="peopleCard"') &&
      homeHtml.indexOf('id="peopleCard"') < homeHtml.indexOf('id="friendsCard"') &&
      homeHtml.indexOf('id="friendsCard"') < homeHtml.indexOf('id="lobbyCard"') &&
      /class="card saved-friends-card saved-friends-compact" id="friendsCard"/.test(homeHtml) &&
      /\.saved-friends-compact \{/.test(css) &&
      /#startBtn\.start-btn-big \{/.test(css) &&
      /startHint: 'One tap/.test(appJs) &&
      /startHint: 'এক চাপেই/.test(appJs) &&
      /person-chat-icon/.test(appJs) && /\.person-item \{[^}]*min-height: 60px/.test(css) &&
      /\.join-card \{ order: -1; \}/.test(css) &&
      /id="friendsTitle">💾 Saved friends \(0\)<\/h2>/.test(homeHtml) &&
      /id="savedFriendsCountBadge"/.test(homeHtml) &&
      /id="savedFriendsEmpty"[^>]*data-i18n="savedFriendsEmpty"/.test(homeHtml) &&
      /id="saveSeeHomeBtn"[^>]*hidden>🏠 See on home<\/button>/.test(homeHtml) &&
      /friendsCard\.hidden = !humanVerified \|\| !showHome/.test(appJs) &&
      !/friendsCard.*friends\.length === 0/.test(appJs) &&
      /friendsTitle\.textContent = t\(\)\.savedFriends\(savedCount\)/.test(appJs) &&
      /savedEmpty\.hidden = savedFriends\.length > 0/.test(appJs) &&
      /savedFriendsEmpty: 'No saved friends yet/.test(appJs) &&
      /এখনো কোনো বন্ধু সেভ করা নেই/.test(appJs) &&
      /tapToReopen: 'Tap to reopen'/.test(appJs) &&
      /আবার খুলতে চাপ দিন/.test(appJs) &&
      /seeOnHome: 'See on home'/.test(appJs) &&
      /seeOnHome: 'হোমে দেখুন'/.test(appJs) &&
      /seeHomeBtn\.hidden = save\.status !== 'saved'/.test(appJs) &&
      /saveSeeHomeBtnEl\.onclick/.test(appJs) &&
      /saved-friends-highlight/.test(appJs) &&
      /\.saved-friends-card \{/.test(css) &&
      /\.saved-count-badge \{/.test(css));
    check('app.js human-check failure auto-fetches a fresh question',
      /handleJoinError/.test(appJs) &&
      /মানুষ-যাচাই/.test(appJs) && /newQuestion/.test(appJs) &&
      /নতুন প্রশ্ন দেওয়া হয়েছে/.test(appJs));
    // No matching: online-people list, tap = instant direct chat.
    check('people list UI exists, matching UI gone (bilingual)',
      /id="peopleCard"[\s\S]*id="peopleList"/.test(homeHtml) &&
      /peopleTitle: 'Who will you say hello to\?'/.test(appJs) &&
      /peopleTitle: 'কাকে হ্যালো বলবে\?'/.test(appJs) &&
      /\/api\/people\//.test(appJs) &&
      !/wantRow|view-waiting|queueExpired|searchAgain/.test(homeHtml + appJs) &&
      !/Instant match|সাথে সাথে ম্যাচ/.test(homeHtml + appJs));
    // Start Chatting auto-connects (Afjal): Start directly opens a
    // chat with someone online; nobody online -> waiting note, and
    // the next Start joins automatically. People tap + lobby stay.
    check('Start auto-connects / waits, bilingual (client wiring)',
      /auto: true/.test(appJs) &&
      /\/api\/auto-chat'/.test(appJs) &&
      /\/api\/auto-chat\/cancel/.test(appJs) &&
      /autoWaiting: '⏳ Waiting for someone to come online/.test(appJs) &&
      /কেউ অনলাইনে আসার অপেক্ষা/.test(appJs) &&
      /Start Chatting connects you automatically/.test(appJs) &&
      /অটোমেটিক যুক্ত হয়ে যাবে/.test(appJs) &&
      /state\.autoWaiting \? t\(\)\.autoWaiting/.test(appJs) &&
      /lobbyInputEl\.addEventListener\('input'/.test(appJs));
    // Stale shell (old cached HTML/SW) must not stick: server sends
    // appVersion in state, client compares with its own ?v= hash and
    // refreshes / shows a bilingual banner; SW is network-first for
    // HTML + unversioned assets, cache-first only for versioned ones.
    check('stale shell self-refresh: appVersion guard + update banner',
      /id="updateBanner"/.test(homeHtml) && /id="updateBtn"/.test(homeHtml) &&
      /ownAppVersion/.test(appJs) && /function checkAppVersion/.test(appJs) &&
      /updateAvailable: 'A new version of HumanChat is ready\.'/.test(appJs) &&
      /নতুন সংস্করণ তৈরি/.test(appJs) &&
      /hc_reloaded_for/.test(appJs) &&
      /controllerchange/.test(appJs) &&
      /visibilitychange/.test(appJs));
    check('chat menu: every item present, Save visible, menu scrolls',
      /id="chatMenu"[\s\S]*id="homeBtn"[\s\S]*id="chatThemeToggle"[\s\S]*id="chatSoundToggle"[\s\S]*id="chatLangToggle"[\s\S]*id="saveChatBtn"(?![^>]*hidden)[\s\S]*id="reportBtn"[\s\S]*id="blockBtn"[\s\S]*id="leaveBtn"/.test(homeHtml) &&
      /chatSaveBtn\.hidden = !!endedChat && !endedSaveEligible\(\)/.test(appJs) &&
      /\.dropdown-menu \{[^}]*max-height: calc\(100dvh - 96px\); overflow-y: auto;/.test(css) &&
      /\.update-banner \{/.test(css));

    // Copy site link in both ⋮ menus (Afjal: people copy it and
    // comment it on Facebook): clipboard API + textarea fallback +
    // manual prompt, bilingual toast confirmation.
    check('copy site link in home+chat menus with toast (bilingual)',
      /id="homeMenu"[\s\S]*id="homeCopyLinkBtn"[^>]*aria-label="Copy site link \/ সাইটের লিংক কপি করুন"[^>]*>🔗 <span data-i18n="copySiteLink">Copy site link<\/span>/.test(homeHtml) &&
      /id="chatMenu"[\s\S]*id="chatCopyLinkBtn"[^>]*>🔗 <span data-i18n="copySiteLink">Copy site link<\/span>/.test(homeHtml) &&
      /id="toast" class="toast" role="status" aria-live="polite" hidden/.test(homeHtml) &&
      /copySiteLink: 'Copy site link', linkCopied: 'Link copied'/.test(appJs) &&
      /copySiteLink: 'সাইটের লিংক কপি করুন', linkCopied: 'লিংক কপি হয়েছে'/.test(appJs) &&
      /const SITE_LINK = 'https:\/\/is\.gd\/humanchat'/.test(appJs) &&
      /navigator\.clipboard\.writeText\(SITE_LINK\)/.test(appJs) &&
      /document\.execCommand\('copy'\)/.test(appJs) &&
      /window\.prompt\(t\(\)\.copySiteLink, SITE_LINK\)/.test(appJs) &&
      /showToast\('🔗 ' \+ t\(\)\.linkCopied\)/.test(appJs) &&
      /\['homeCopyLinkBtn', 'chatCopyLinkBtn'\]/.test(appJs) &&
      /\.toast \{[^}]*position: fixed/.test(css) &&
      /\.toast\[hidden\] \{ display: none !important; \}/.test(css));
    // Bottom nav (screenshot): Chat / Friends / Settings, active
    // green pill, bilingual. Friends = saved-friends view (count,
    // Online/Offline rows, Chat button reopen, local rename);
    // Settings = panel with the ⋮ options. Composer above the bar
    // in chat; no online count in the bar.
    check('bottom nav Chat/Friends/Settings + friends view + settings panel',
      /id="bottomNav" class="bottom-nav" aria-label="Main \/ প্রধান"/.test(homeHtml) &&
      /id="navChatBtn" class="bottom-nav-btn is-active"[^>]*aria-current="page"[\s\S]*data-i18n="navChat">Chat<\/span>/.test(homeHtml) &&
      /id="navFriendsBtn" class="bottom-nav-btn"[\s\S]*data-i18n="navFriends">Friends<\/span>[\s\S]*id="navFriendsBadge"/.test(homeHtml) &&
      /id="navSettingsBtn" class="bottom-nav-btn"[^>]*aria-haspopup="dialog"[^>]*aria-expanded="false"[^>]*aria-controls="settingsSheet"[\s\S]*data-i18n="navSettings">Settings<\/span>/.test(homeHtml) &&
      /navChat: 'Chat', navFriends: 'Friends', navSettings: 'Settings'/.test(appJs) &&
      /navChat: 'চ্যাট', navFriends: 'বন্ধু', navSettings: 'সেটিংস'/.test(appJs) &&
      /\.bottom-nav \{[^}]*position: fixed;[^}]*bottom: 0/.test(css) &&
      /\.bottom-nav-btn\.is-active \{[^}]*linear-gradient/.test(css) &&
      /body\.chatting main \{[^}]*padding-bottom: calc\(var\(--bottom-nav-h\)/.test(css) &&
      !/bottomNav[\s\S]{0,600}online/.test(homeHtml) &&
      /id="view-friends" class="view" hidden[\s\S]*id="friendsViewTitle"[\s\S]*id="friendsViewCount"[\s\S]*id="friendsViewList"/.test(homeHtml) &&
      /yourFriends: 'Your friends'/.test(appJs) &&
      /yourFriends: 'তোমার বন্ধু'/.test(appJs) &&
      /friendsCount: \(n\) => n \+ \(n === 1 \? ' friend' : ' friends'\)/.test(appJs) &&
      /friendOnline: 'Online', friendOffline: 'Offline', chatBtn: 'Chat'/.test(appJs) &&
      /friendOnline: 'অনলাইন', friendOffline: 'অফলাইন', chatBtn: 'চ্যাট'/.test(appJs) &&
      /function renderFriendsView\(savedFriends, activeFriends, savedCount\)/.test(appJs) &&
      /hc_friend_names/.test(appJs) && /window\.prompt\(t\(\)\.renamePrompt/.test(appJs) &&
      /friendDefaultName: \(n\) => 'Friend ' \+ n/.test(appJs) &&
      /activeTab = 'chat'; \/\/ a new chat always lands on the Chat tab/.test(appJs) &&
      /id="settingsSheet" class="settings-sheet" role="dialog"[\s\S]*id="settingsThemeBtn"[\s\S]*id="settingsSoundBtn"[\s\S]*id="settingsLangBtn"[\s\S]*id="settingsInstallBtn"[^>]*hidden[\s\S]*id="settingsCopyLinkBtn"[\s\S]*href="\/privacy"[\s\S]*href="\/terms"/.test(homeHtml) &&
      /function openSettings\(\)/.test(appJs) && /function closeSettings\(\)/.test(appJs) &&
      /settingsThemeBtnEl\.onclick = \(\) => toggleTheme\(\)/.test(appJs) &&
      /settingsSoundBtnEl\.onclick = \(\) => toggleSound\(\)/.test(appJs) &&
      /settingsLangBtnEl\.onclick = \(\) => toggleLang\(\)/.test(appJs) &&
      /\.settings-sheet \{[^}]*bottom: calc\(var\(--bottom-nav-h\)/.test(css));
    // Quick Next / পরের জন: SMALL button left of the message input
    // in the composer (Afjal: big header button not needed), bilingual,
    // one tap with no confirmation.
    check('next button small, left of message input (bilingual, no confirm)',
      /id="sendForm" class="send-row">\s*<button id="nextBtn" class="next-btn"[^>]*aria-label="Next person \/ পরের জন"[^>]*>⏭ <span data-i18n="nextPerson">Next<\/span><\/button>\s*<input id="messageInput"/.test(homeHtml) &&
      !/chat-actions[\s\S]{0,300}id="nextBtn"/.test(homeHtml) &&
      /\.send-row \.next-btn \{[^}]*min-height: 40px/.test(css) &&
      /nextPerson: 'Next'/.test(appJs) && /nextPerson: 'পরের জন'/.test(appJs) &&
      /\$\('nextBtn'\)\.onclick/.test(appJs) &&
      /convAction\('next', \{\}\)/.test(appJs) &&
      !/nextBtn[\s\S]{0,400}confirm\(/.test(appJs) &&
      /\.next-btn \{/.test(css));
    // No composer emoji picker (Afjal: "ইমোজি দরকার নেই"): composer
    // is just input + send; users type emojis from their phone
    // keyboard. (The message-reaction picker is separate.)
    // Seen receipts stay.
    check('no composer emoji picker; seen receipts exist',
      !/emojiBtn|emojiPicker|emoji-picker|[^_]EMOJIS|closeEmojiPicker|emojiLabel/.test(homeHtml + appJs + css) &&
      /id="sendForm" class="send-row">[\s\S]{0,300}<input id="messageInput"/.test(homeHtml) &&
      /id="sendBtn"/.test(homeHtml) &&
      /\.send-row \{[^}]*display: flex;[^}]*width: 100%;/.test(css) &&
      /\.send-row #messageInput \{[^}]*flex: 1; min-width: 0;/.test(css) &&
      /✓✓/.test(appJs) && /seenLabel/.test(appJs) && /দেখেছেন/.test(appJs) &&
      /\/read'/.test(appJs) && /markChatRead/.test(appJs));
    // Seen is a stylish pill badge under my last message: grey single
    // check (sent) -> blue gradient double check (seen), bilingual text.
    check('seen receipt is stylish pill badge under own last message',
      /seenRow/.test(appJs) && /seen-row/.test(appJs) &&
      /'✓✓ ' : '✓ '/.test(appJs) &&
      /isSeen \? t\(\)\.seenLabel : t\(\)\.sentLabel/.test(appJs) &&
      /পাঠানো হয়েছে/.test(appJs) && /দেখেছেন/.test(appJs) &&
      /seenCheckGrad/.test(appJs) && /#38bdf8/.test(appJs) &&
      /#2563eb/.test(appJs) && /stroke="#94a3b8"/.test(appJs) &&
      /check-first/.test(appJs) && /check-second/.test(appJs) &&
      /\.seen-row \{[^}]*align-self: flex-end;[^}]*display: inline-flex;[^}]*border-radius: 999px;/.test(css) &&
      /\.seen-row\.is-seen \{[^}]*font-weight: 700;[^}]*linear-gradient/.test(css));
    // Pop/draw animation only on the sent -> seen flip, reduced-motion safe.
    check('seen receipt animates on flip, reduced-motion respected',
      /just-seen/.test(appJs) && /seenReceiptState/.test(appJs) &&
      /@keyframes seenPop/.test(css) && /@keyframes checkDraw/.test(css) &&
      /\.seen-row\.just-seen \{[^}]*animation: seenPop/.test(css) &&
      /prefers-reduced-motion: reduce\) \{[^}]*\.seen-row\.just-seen/.test(css) &&
      !/https?:\/\//.test(css.match(/\.seen-row \{[^}]*\}/)[0]));
    // Quote-reply markup: composer preview with cancel, quote block in
    // the bubble, tap/long-press/swipe + ↩ button, tap-quote highlight.
    check('quote-reply composer preview + gestures exist (bilingual)',
      /id="replyPreview" class="reply-preview" hidden/.test(homeHtml) &&
      /id="replyCancel"/.test(homeHtml) &&
      /id="lobbyReplyPreview" class="reply-preview" hidden/.test(homeHtml) &&
      /makeQuoteBlock/.test(appJs) && /quote-block/.test(appJs) &&
      /attachReplyGestures/.test(appJs) && /pointerdown/.test(appJs) &&
      /replyToId/.test(appJs) && /msg-highlight/.test(appJs) &&
      /scrollIntoView/.test(appJs) &&
      /Replying to Stranger/.test(appJs) && /অপরিচিতের ম্যাসেজের রিপ্লাই/.test(appJs) &&
      /\.quote-block \{/.test(css) && /\.reply-preview \{/.test(css) &&
      /@keyframes msgHighlight/.test(css));
    // Quoted sender label is Stranger / অপরিচিত for the other person
    // and You / তুমি for my own message — never partner/gender. The
    // shared makeQuoteBlock covers private chat + lobby, and both
    // composer previews use the same Stranger/You wording.
    check('quote label is Stranger/You, not partner (private + lobby)',
      /quotedStranger: 'Stranger'/.test(appJs) &&
      /quotedStranger: 'অপরিচিত'/.test(appJs) &&
      /quotedYou: 'You'/.test(appJs) && /quotedYou: 'তুমি'/.test(appJs) &&
      /replyTo\.mine \? t\(\)\.quotedYou : t\(\)\.quotedStranger/.test(appJs) &&
      /replyingTo\.mine \? t\(\)\.replyingToYou : t\(\)\.replyingToStranger/.test(appJs) &&
      /lobbyReplyingTo\.mine \? t\(\)\.replyingToYou : t\(\)\.replyingToStranger/.test(appJs) &&
      !/quotedPartner/.test(appJs) && !/replyingToPartner/.test(appJs) &&
      !/Replying to your partner/.test(appJs) &&
      !/সঙ্গীর ম্যাসেজের রিপ্লাই/.test(appJs));
    // Stranger left (screenshot): red/green header dots, "Stranger
    // left" + flag From country (NO online count), red system line,
    // in-chat card Home + New chat, composer hidden. The third Save
    // button is the mutual 2-day save only while it can still work —
    // hidden after the stranger leaves, never save-on-this-phone.
    // Own leave/next/block/report suppress the card.
    check('stranger-left header, system line + ended card (bilingual, no count)',
      /id="partnerAvatar" class="partner-avatar"[\s\S]{0,200}partner-dot--green[\s\S]{0,120}partner-dot--red/.test(homeHtml) &&
      /id="chatEndedCard" class="chat-ended-card"[^>]*hidden/.test(homeHtml) &&
      /id="endedHomeBtn"[^>]*>Home<\/button>\s*<button id="endedNewChatBtn"[^>]*>New chat<\/button>/.test(homeHtml) &&
      /id="endedSaveBtn"[^>]*hidden>🔖 Save chat for 2 days<\/button>/.test(homeHtml) &&
      !/Save chat on this phone/.test(homeHtml + appJs) &&
      /strangerLeft: 'Stranger left'/.test(appJs) &&
      /strangerLeft: 'অপরিচিত চলে গেছেন'/.test(appJs) &&
      /strangerLeftChat: 'Stranger left the chat\.'/.test(appJs) &&
      /strangerLeftChat: 'অপরিচিত চ্যাট ছেড়ে গেছেন।'/.test(appJs) &&
      /chatOverTitle: 'Chat over\. Talk to someone new\?'/.test(appJs) &&
      /chatOverTitle: 'চ্যাট শেষ। নতুন কারো সাথে কথা বলবে\?'/.test(appJs) &&
      /newChat: 'New chat'/.test(appJs) && /newChat: 'নতুন চ্যাট'/.test(appJs) &&
      /partnerFromLabel/.test(appJs) && /'From ' \+ name/.test(appJs) &&
      /name \+ ' থেকে'/.test(appJs) &&
      !/online'/.test(appJs.match(/function partnerFromLabel[\s\S]*?\n\}/)[0]) &&
      /avatar\.classList\.toggle\('is-left', ended\)/.test(appJs) &&
      /\.partner-avatar\.is-left \.partner-dot--red \{ background: #fb7185; \}/.test(css) &&
      /\.stranger-left-msg \{ color: var\(--danger\)/.test(css) &&
      /\.chat-ended-card \{/.test(css) &&
      /\.chat-ended-actions \{ display: flex/.test(css) &&
      /body\.chat-ended #sendForm/.test(css));
    check('ended card: snapshot on partner leave, own actions suppressed',
      /let endedChat = null/.test(appJs) &&
      /suppressEndedCardFor !== existing\.id/.test(appJs) &&
      /partnerLeft: true/.test(appJs) &&
      /messages: existing\.messages\.filter\(\(m\) => !m\.pending\)/.test(appJs) &&
      /action === 'leave' \|\| action === 'next' \|\| action === 'block'/.test(appJs) &&
      /suppressEndedCardFor = id; \/\/ my own leave/.test(appJs) &&
      /dismissEndedChat/.test(appJs) &&
      /endedHomeBtnEl\.onclick = \(\) => dismissEndedChat\(\)/.test(appJs) &&
      /excludePersonKey/.test(appJs) &&
      /api\('\/api\/auto-chat'/.test(appJs));
    check('ended save button only while mutual save can still work',
      /function endedSaveEligible\(\)/.test(appJs) &&
      /conv\.id === endedChat\.id &&\s*conv\.status === 'active'/.test(appJs) &&
      /saveBtn\.hidden = !eligible/.test(appJs) &&
      /handleSaveTap\(endedSaveBtnEl\.dataset\.convId/.test(appJs) &&
      !/endedSaveBtn[\s\S]{0,300}download/.test(appJs));
    // Compact chat header (Afjal): small "Chatting with Woman from
    // 🇵🇰 Pakistan" column, full text wraps on mobile (no nowrap /
    // ellipsis truncation), smaller avatar dots, shorter header.
    // বাংলা equivalent wraps the same way.
    check('compact chat header: small full title wraps, no truncation',
      /partnerIs: \(g\) => 'Chatting with ' \+ g/.test(appJs) &&
      /partnerIs: \(g\) => 'কথা হচ্ছে একজন ' \+ g \+ '-এর সঙ্গে'/.test(appJs) &&
      /fromCountry: \(c\) => 'from ' \+ c/.test(appJs) &&
      /fromCountry: \(c\) => c \+ ' থেকে'/.test(appJs) &&
      /\.partner-title \{ font-size: 13px; \}/.test(css) &&
      /\.partner-title, #partnerSub \{\s*white-space: normal; overflow: visible; text-overflow: clip;/.test(css) &&
      !/\.partner-title, #partnerSub \{ white-space: nowrap/.test(css) &&
      /#partnerSub \{ margin: 0; font-size: 11px;/.test(css) &&
      /\.partner-avatar \{ position: relative; width: 42px; height: 28px;/.test(css) &&
      /\.partner-dot \{\s*position: absolute; top: 0; width: 28px; height: 28px;/.test(css) &&
      /body\.chatting \.chat-head \{[\s\S]{0,220}padding: calc\(6px \+ env\(safe-area-inset-top\)\) 10px 6px;/.test(css) &&
      /\.chat-head \.menu-btn \{ min-width: 36px; min-height: 36px;/.test(css));
    // Safety tip card at chat start (screenshot): "You are now
    // chatting with a stranger. Say hi!" ALWAYS + late-night tip
    // box ONLY at night in the visitor's local time 22:00-05:59
    // (Afjal 2026-12-21, superseding always-on), bilingual,
    // small, dismissible per chat (memory only), no online count.
    const lateNightSrc = appJs.match(
      /function isLateNight\(now = new Date\(\)\) \{[\s\S]*?\n\}/);
    const isLateNight = lateNightSrc &&
      new Function('return (' + lateNightSrc[0] + ');')();
    const atLocal = (h, m) => new Date(2026, 11, 21, h, m);
    check('safety tip card: stranger line always + late-night tip only 22:00-05:59 local, bilingual, dismissible',
      /sayHi: 'You are now chatting with a stranger\. Say hi!'/.test(appJs) &&
      /sayHi: 'তুমি এখন একজন অপরিচিতের সঙ্গে চ্যাট করছো। হাই বলো!'/.test(appJs) &&
      /lateNightTip: 'Late night tip: never share your phone number or home address, and never agree to meet a stranger alone\.'/.test(appJs) &&
      /lateNightTip: 'গভীর রাতের টিপ: ফোন নম্বর বা বাসার ঠিকানা কখনো দিও না, আর অপরিচিত কারো সঙ্গে একা দেখা করতে রাজি হয়ো না।'/.test(appJs) &&
      /function safetyTipText\(\) \{\s*return t\(\)\.lateNightTip;/.test(appJs) &&
      !/safetyTips/.test(appJs) &&
      // Night window is the visitor's local hour, never UTC.
      !!isLateNight && /now\.getHours\(\)/.test(lateNightSrc[0]) &&
      !/getUTCHours/.test(lateNightSrc[0]) &&
      isLateNight(atLocal(21, 59)) === false &&
      isLateNight(atLocal(22, 0)) === true &&
      isLateNight(atLocal(23, 59)) === true &&
      isLateNight(atLocal(0, 0)) === true &&
      isLateNight(atLocal(5, 59)) === true &&
      isLateNight(atLocal(6, 0)) === false &&
      isLateNight(atLocal(12, 0)) === false &&
      // Say hi card is added whenever the chat is active; only
      // the tip box inside it is gated on night + not dismissed.
      /makeSafetyTipCard/.test(appJs) && /safety-tip-close/.test(appJs) &&
      /if \(isLateNight\(\) && !dismissedSafetyTips\.has\(conv\.id\)\) \{\s*wrap\.appendChild\(makeSafetyTipBox\(conv\)\);/.test(appJs) &&
      /dismissedSafetyTips\.add\(conv\.id\); tip\.remove\(\);/.test(appJs) &&
      /if \(!ended\) \{\s*box\.appendChild\(makeSafetyTipCard\(conv\)\);/.test(appJs) &&
      !/!ended && !dismissedSafetyTips\.has\(conv\.id\)/.test(appJs) &&
      /syncSafetyTipCard\(conv\)/.test(appJs) &&
      /\.safety-tip \{/.test(css) && /\.chat-start-card \{/.test(css));
    // Reactions: tap/long-press partner message -> emoji picker,
    // badge on the bubble, bilingual aria, change/remove own.
    check('reaction picker + badge exist (bilingual)',
      /REACTION_EMOJIS/.test(appJs) && /openReactionPicker/.test(appJs) &&
      /reaction-badge/.test(appJs) && /syncReactionBadges/.test(appJs) &&
      appJs.includes("'❤️', '😂', '😮', '😢', '👍'") &&
      /React with/.test(appJs) && /রিএকশন দিন/.test(appJs) &&
      /Remove my reaction/.test(appJs) && /আমার রিএকশন সরান/.test(appJs) &&
      /\/react/.test(appJs) && /api\/lobby\/react/.test(appJs) &&
      /\.reaction-picker \{/.test(css) && /\.reaction-badge \{/.test(css));
    // Messenger-style smart reactions: double-tap = instant ❤️ pop
    // (toggle), single tap waits out the double-tap window then opens
    // the floating glass pill picker (backdrop blur, staggered spring
    // options, tail), badge pill pops on change, optimistic badge
    // with rollback, reduced-motion safe.
    check('double-tap heart + premium glass reaction picker',
      /makeReactionHandlers/.test(appJs) && /popHeart/.test(appJs) &&
      /heart-pop/.test(appJs) && /optimisticReaction/.test(appJs) &&
      /stampReactionState/.test(appJs) &&
      /tapTimer = setTimeout\([\s\S]{0,120}280\)/.test(appJs) &&
      /onHeart\(el, e\)/.test(appJs) &&
      /dataset\.myReaction === '❤️'/.test(appJs) &&
      /navigator\.vibrate/.test(appJs) &&
      /backdrop-filter: blur\(16px\)/.test(css) &&
      /@keyframes heartPop/.test(css) && /@keyframes pickerIn/.test(css) &&
      /@keyframes badgePop/.test(css) && /@keyframes optionIn/.test(css) &&
      /\.reaction-picker::after/.test(css) &&
      /touch-action: manipulation/.test(css) &&
      /prefers-reduced-motion: reduce\) \{[\s\S]{0,300}\.heart-pop/.test(css));
    // Stale shell mixing (old HTML + new JS) must not crash the client.
    check('client guards missing install button (stale shell)',
      /const installBtnEl = \$\('installBtn'\);\s*if \(installBtnEl\)/.test(appJs));
    // PWA: manifest, icons, service worker (shell only, never API/admin).
    check('home page has PWA manifest/meta/install button',
      /rel="manifest" href="\/manifest\.webmanifest"/.test(homeHtml) &&
      /name="mobile-web-app-capable" content="yes"/.test(homeHtml) &&
      /rel="apple-touch-icon" href="\/icon-192\.png"/.test(homeHtml) &&
      /id="installBtn"[^>]*hidden/.test(homeHtml) &&
      /beforeinstallprompt/.test(appJs) &&
      /serviceWorker\.register\('\/sw\.js', \{ updateViaCache: 'none' \}\)/.test(appJs));
    res = await fetch(BASE + '/manifest.webmanifest');
    const manifest = await res.json().catch(() => ({}));
    check('manifest.webmanifest: HumanChat, standalone, logo icons',
      res.status === 200 &&
      /application\/manifest\+json/.test(res.headers.get('content-type') || '') &&
      manifest.short_name === 'HumanChat' && manifest.display === 'standalone' &&
      manifest.start_url === '/' && manifest.theme_color === '#0f172a' &&
      manifest.icons.some((i) => i.src === '/icon-192.png' && i.sizes === '192x192') &&
      manifest.icons.some((i) => i.src === '/icon-512.png' && i.sizes === '512x512'));
    for (const iconPath of ['/icon-192.png', '/icon-512.png']) {
      res = await fetch(BASE + iconPath);
      const bytes = Buffer.from(await res.arrayBuffer());
      check(iconPath + ' served as PNG logo',
        res.status === 200 && /image\/png/.test(res.headers.get('content-type') || '') &&
        bytes[0] === 0x89 && bytes[1] === 0x50 && bytes.length > 1000);
    }
    res = await fetch(BASE + '/sw.js');
    const swJs = await res.text();
    check('service worker caches shell only, never API/admin/chat data',
      res.status === 200 && /no-cache/.test(res.headers.get('cache-control') || '') &&
      /humanchat-shell/.test(swJs) &&
      /url\.pathname\.startsWith\('\/api\/'\)/.test(swJs) &&
      /url\.pathname === '\/admin'/.test(swJs) &&
      /event\.request\.mode === 'navigate'/.test(swJs) &&
      /humanchat-shell-v3/.test(swJs) &&
      /cache: 'no-store'/.test(swJs) &&
      /url\.searchParams\.has\('v'\)/.test(swJs) &&
      /cache: 'no-cache'/.test(swJs) &&
      !/caches\.match\(event\.request\)[\s\S]*api/.test(swJs.split('isStaticAsset')[0]));
    // Admin backup button + banned count label in the dashboard client.
    res = await fetch(BASE + '/admin.js');
    const adminJs = await res.text();
    check('admin dashboard has backup download + banned count',
      /id="backupBtn"[^>]*>⬇️ ব্যাকআপ ডাউনলোড \/ Download backup/.test(adminHtml) &&
      /\/api\/admin\/backup/.test(adminJs) && /bannedNow/.test(adminJs) &&
      /এখন ব্যান/.test(adminJs));
    check('admin dashboard shows participant country flags',
      /flagEmoji/.test(adminJs) && /participantCountries/.test(adminJs) &&
      /senderCountryCode/.test(adminJs));

    // Human check + 18+ gate reject bad joins.
    let human = await solveChallenge();
    r = await api('/api/join', { body: { gender: 'female', adult: false, ...human } });
    check('under-18 / unconfirmed join rejected (bilingual error)',
      r.status === 400 && /১৮ বছর/.test(r.data.error) &&
      /18 or older/.test(r.data.error));
    human = await solveChallenge();
    r = await api('/api/join', {
      body: { gender: 'female', adult: true, challengeId: human.challengeId, answer: 99999 },
    });
    check('wrong human-check answer rejected (bilingual, asks new question)',
      r.status === 400 && /মানুষ-যাচাই মেলেনি/.test(r.data.error) &&
      /Human check failed/.test(r.data.error));

    // Start Chatting auto-connect (only these users exist so far, so
    // pairing is deterministic): first Start with nobody online waits;
    // lobby-typing cancel works; the next Start pairs with the waiter
    // automatically; returning Start (/api/auto-chat) reconnects; and
    // auto-connect never hijacks a chat already in progress.
    human = await solveChallenge();
    r = await api('/api/join', {
      body: { gender: 'female', adult: true, auto: true, ...human },
      headers: { 'cf-ipcountry': 'BD' },
    });
    const tokenN1 = r.data.token;
    check('Start with nobody online: home + auto-waiting (no chat yet)',
      r.status === 200 && !!tokenN1 && r.data.state.status === 'idle' &&
      r.data.state.autoWaiting === true && r.data.state.people.length === 0 &&
      typeof r.data.state.appVersion === 'string' &&
      r.data.state.appVersion.length >= 8);
    r = await api('/api/auto-chat/cancel', { token: tokenN1, body: {} });
    check('auto-wait can be cancelled (lobby typing path)',
      r.status === 200 && r.data.status === 'idle' && r.data.autoWaiting === false);
    r = await api('/api/auto-chat', { token: tokenN1, body: {} });
    check('Start again with nobody online: waiting again',
      r.status === 200 && r.data.status === 'idle' && r.data.autoWaiting === true);
    human = await solveChallenge();
    r = await api('/api/join', {
      body: { gender: 'male', adult: true, auto: true, ...human },
      headers: { 'cf-ipcountry': 'AE' },
    });
    const tokenN2 = r.data.token;
    const autoConvId = r.data.state.conversation && r.data.state.conversation.id;
    check('next Start auto-connects with the waiting person instantly',
      r.status === 200 && !!tokenN2 && r.data.state.status === 'chatting' &&
      r.data.state.autoWaiting === false &&
      r.data.state.conversation.partner.gender === 'female' &&
      r.data.state.conversation.partner.countryCode === 'BD');
    r = await api('/api/state', { token: tokenN1 });
    check('waiting person is taken straight into the auto chat',
      r.data.status === 'chatting' && r.data.conversation.id === autoConvId &&
      r.data.autoWaiting === false &&
      r.data.conversation.partner.gender === 'male' &&
      r.data.conversation.partner.countryCode === 'AE');
    r = await api('/api/auto-chat', { token: tokenN1, body: {} });
    check('auto-connect never hijacks a chat already in progress',
      r.status === 200 && r.data.status === 'chatting' &&
      r.data.conversation.id === autoConvId);
    await api('/api/conversations/' + autoConvId + '/leave',
      { token: tokenN1, body: {} });
    r = await api('/api/auto-chat', { token: tokenN1, body: {} });
    check('returning Start auto-connects with someone online (no tap)',
      r.status === 200 && r.data.status === 'chatting' &&
      r.data.conversation.partner.gender === 'male' &&
      r.data.conversation.partner.countryCode === 'AE');
    await api('/api/conversations/' + r.data.conversation.id + '/leave',
      { token: tokenN1, body: {} });

    // Quick Next / পরের জন (only these users exist so far, so the
    // candidate choice is deterministic): with nobody else online,
    // Next ends+deletes the chat and lands on the online list; with
    // another person online it auto-opens a chat with them instead.
    // No human check again either way (same visit's entry session).
    r = await startDirect(tokenN1, tokenN2);
    const nextOldConvId = r.data.conversation.id;
    await api('/api/conversations/' + nextOldConvId + '/messages',
      { token: tokenN1, body: { text: 'next must delete this' } });
    r = await api('/api/conversations/' + nextOldConvId + '/next',
      { token: tokenN1, body: {} });
    check('next with nobody else online: home + online list, no repeat check same visit',
      r.status === 200 && r.data.status === 'idle' && !r.data.conversation &&
      r.data.me.humanVerified === true &&
      r.data.people.some((person) => person.gender === 'male' &&
        person.countryCode === 'AE'));
    r = await api('/api/state', { token: tokenN2 });
    check('next leaves the previous partner idle (chat ended for both)',
      r.data.status === 'idle' && !r.data.conversation);
    r = await api('/api/conversations/' + nextOldConvId + '/open',
      { token: tokenN1, body: {} });
    check('next deletes the old chat history (cannot reopen)', r.status === 404);
    const tokenN3 = await joinUser('other', 'anyone', { 'cf-ipcountry': 'IN' });
    r = await startDirect(tokenN1, tokenN2);
    const nextConv2Id = r.data.conversation.id;
    await api('/api/conversations/' + nextConv2Id + '/messages',
      { token: tokenN2, body: { text: 'old chat again' } });
    await api('/api/state', { token: tokenN3 }); // N3 idle + most recent
    r = await api('/api/conversations/' + nextConv2Id + '/next',
      { token: tokenN1, body: {} });
    check('next auto-opens chat with another online person (not previous)',
      r.status === 200 && r.data.status === 'chatting' &&
      r.data.conversation.id !== nextConv2Id &&
      r.data.conversation.partner.gender === 'other' &&
      r.data.conversation.partner.countryCode === 'IN' &&
      r.data.conversation.messages.length === 0 &&
      r.data.me.humanVerified === true);
    const nextNewConvId = r.data.conversation.id;
    r = await api('/api/state', { token: tokenN3 });
    check('next recipient is taken straight into the new chat',
      r.data.status === 'chatting' &&
      r.data.conversation.id === nextNewConvId &&
      r.data.conversation.partner.gender === 'female');
    r = await api('/api/conversations/' + nextConv2Id + '/open',
      { token: tokenN2, body: {} });
    check('next auto-open also deletes the previous chat', r.status === 404);
    await api('/api/conversations/' + nextNewConvId + '/leave',
      { token: tokenN1, body: {} });

    // Ended card New chat: partner leaves (chat deleted, remaining
    // user idle — client shows Stranger left + card from its on-screen
    // copy), then auto-chat excluding the departed stranger's opaque
    // key connects with someone NEW, never straight back to them.
    r = await startDirect(tokenN1, tokenN2);
    const leftConvId = r.data.conversation.id;
    const departedKey = r.data.conversation.partner.key;
    check('conversation partner exposes opaque key for New-chat exclusion',
      typeof departedKey === 'string' && /^[a-f0-9]{32}$/.test(departedKey));
    await api('/api/conversations/' + leftConvId + '/messages',
      { token: tokenN2, body: { text: 'bye for now' } });
    await api('/api/conversations/' + leftConvId + '/leave',
      { token: tokenN2, body: {} });
    r = await api('/api/state', { token: tokenN1 });
    check('partner leave deletes chat; remaining user idle (ended card state)',
      r.data.status === 'idle' && !r.data.conversation);
    r = await api('/api/auto-chat', {
      token: tokenN1, body: { excludePersonKey: departedKey },
    });
    check('ended New chat auto-connects someone new, not the departed stranger',
      r.status === 200 && r.data.status === 'chatting' &&
      r.data.conversation.id !== leftConvId &&
      r.data.conversation.partner.gender === 'other' &&
      r.data.conversation.partner.countryCode === 'IN' &&
      r.data.conversation.partner.key !== departedKey);
    await api('/api/conversations/' + r.data.conversation.id + '/leave',
      { token: tokenN1, body: {} });

    // Two users join; B sees A in the online list and taps her:
    // instant direct chat, no matching, no accept step.
    const tokenA = await joinUser('female', 'anyone',
      { 'cf-ipcountry': 'BD', 'x-forwarded-for': '203.0.113.10' });
    const tokenB = await joinUser('male', 'anyone',
      { 'x-vercel-ip-country': 'AE', 'x-forwarded-for': '198.51.100.20' });
    check('both users joined without login', !!tokenA && !!tokenB);

    r = await api('/api/state', { token: tokenB });
    check('joining lands on home (idle) with online people list',
      r.data.status === 'idle' && Array.isArray(r.data.people) &&
      r.data.people.some((person) => person.gender === 'female' &&
        person.countryCode === 'BD' && person.online === true &&
        typeof person.key === 'string'));
    check('public state exposes no online/waiting counts',
      !('online' in r.data) && !('waiting' in r.data));
    r = await api('/api/state', { token: tokenA });
    check('A sees B online with AE flag in people list',
      r.data.people.some((person) => person.gender === 'male' &&
        person.countryCode === 'AE' && person.busy === false));
    // Human check on EVERY entry: a stored token alone (fresh page
    // load / reload, no entry session) unlocks nothing — bootstrap
    // gives a fresh challenge and no state/people/ticket, state and
    // auto-chat are refused, and rejoin without an answer fails.
    // Solving the check again re-enters as the same identity, and
    // within that visit the entry session works with no repeat.
    r = await api('/api/bootstrap', { token: tokenA, noEntry: true });
    check('returning token bootstrap (fresh entry): challenge, no state/people',
      r.status === 200 && r.data.humanVerified === false &&
      !!r.data.challenge && !!r.data.challenge.question &&
      r.data.state === null && r.data.eventsTicket === null);
    r = await api('/api/state', { token: tokenA, noEntry: true });
    check('stored token alone cannot read state/people before the check',
      r.status === 401 && r.data.code === 'human_check_required' &&
      /আবার প্রমাণ করুন/.test(r.data.error) &&
      /prove you are human again/.test(r.data.error));
    r = await api('/api/auto-chat', { token: tokenA, body: {}, noEntry: true });
    check('stored token alone cannot Start Chatting before the check',
      r.status === 401 && r.data.code === 'human_check_required');
    r = await api('/api/events/ticket', { token: tokenA, body: {}, noEntry: true });
    check('stored token alone gets no SSE ticket before the check',
      r.status === 401 && r.data.code === 'human_check_required');
    r = await api('/api/bootstrap', { token: 'stale-invalid-token' });
    check('stale token bootstrap: no state, human challenge required',
      r.status === 200 && r.data.humanVerified === false &&
      r.data.state === null && !!r.data.challenge && !!r.data.challenge.question);
    r = await api('/api/challenge', { token: tokenA, body: {}, noEntry: true });
    check('challenge endpoint always gives returning user a fresh question',
      r.status === 200 && !!r.data.question && !!r.data.challengeId);
    r = await api('/api/join', {
      token: tokenA, body: { gender: 'female', adult: true }, noEntry: true,
    });
    check('rejoin with valid token but no human-check answer rejected',
      r.status === 400 && /Human check failed/.test(r.data.error));
    human = await solveChallenge();
    r = await api('/api/join', {
      token: tokenA, body: { gender: 'female', adult: true, ...human },
      noEntry: true,
    });
    check('rejoin after fresh human check: same identity + entry session',
      r.status === 200 && r.data.token === null &&
      typeof r.data.entryToken === 'string' && r.data.entryToken.length > 10 &&
      r.data.state.status === 'idle' &&
      typeof r.data.eventsTicket === 'string' &&
      r.data.state.me.humanVerified === true &&
      r.data.state.people.some((person) => person.gender === 'male'));
    r = await api('/api/bootstrap', { token: tokenA });
    check('same visit (entry session): bootstrap state, no repeat challenge',
      r.status === 200 && r.data.humanVerified === true &&
      r.data.challenge === null && !!r.data.state &&
      typeof r.data.eventsTicket === 'string');
    r = await api('/api/join', { body: { gender: 'female', adult: true } });
    check('brand-new identity still must prove human',
      r.status === 400 && /Human check failed/.test(r.data.error));
    check('client asks human check every load, entry token memory-only (bilingual)',
      /id="humanVerifiedNote"/.test(homeHtml) &&
      /humanVerifiedNote: '✓ Human check done for this visit\.'/.test(appJs) &&
      /এইবারের মানুষ-যাচাই হয়ে গেছে/.test(appJs) &&
      /every time you enter, for safety/.test(appJs) &&
      /প্রতিবার ঢোকার সময়/.test(appJs) &&
      /let humanVerified = false;/.test(appJs) &&
      /let entryToken = null; \/\/ memory only/.test(appJs) &&
      /headers\['x-entry-token'\] = entryToken/.test(appJs) &&
      !/localStorage\.setItem\('hc_entry/.test(appJs) &&
      /check\.hidden = humanVerified/.test(appJs) &&
      !/Welcome back|আবার স্বাগতম|never again on this device/.test(appJs + homeHtml));
    r = await startDirect(tokenB, tokenA);
    check('tapping a person starts direct chat instantly', r.data.status === 'chatting');
    const convId = r.data.conversation.id;
    check('B sees partner gender as chosen (female)', r.data.conversation.partner.gender === 'female');
    check('header country stored/shown: B sees A from BD Bangladesh, own AE',
      r.data.conversation.partner.countryCode === 'BD' &&
      r.data.conversation.partner.countryName === 'Bangladesh' &&
      r.data.me.countryCode === 'AE' &&
      r.data.me.countryName === 'United Arab Emirates');
    check('partner IP is never exposed in state',
      !JSON.stringify(r.data).includes('203.0.113.10') &&
      !JSON.stringify(r.data).includes('198.51.100.20') &&
      !('ip' in r.data.conversation.partner));
    r = await api('/api/state', { token: tokenA });
    check('A is taken straight into the chat (no accept step)',
      r.data.status === 'chatting' && r.data.conversation.partner.gender === 'male');
    check('A sees B country AE United Arab Emirates (flag data for client)',
      r.data.conversation.partner.countryCode === 'AE' &&
      r.data.conversation.partner.countryName === 'United Arab Emirates' &&
      r.data.me.countryCode === 'BD');

    // Messaging both ways.
    r = await api('/api/conversations/' + convId + '/messages',
      { token: tokenA, body: { text: 'Hello from A 👋' } });
    check('A sends a message', r.data.conversation.messages.length === 1);
    r = await api('/api/conversations/' + convId + '/messages',
      { token: tokenB, body: { text: 'Hi A, this is B' } });
    check('B replies', r.data.conversation.messages.length === 2);
    r = await api('/api/state', { token: tokenA });
    check('A receives B\u2019s message',
      r.data.conversation.messages.some((m) => m.text === 'Hi A, this is B' && !m.mine));
    check('ordinary chat poll carries no friends list (stays light)',
      Array.isArray(r.data.friends) && r.data.friends.length === 0);
    // Going home mid-chat (?home=1) lists current chats without leaving.
    r = await api('/api/state?home=1', { token: tokenA });
    check('home state mid-chat lists the current partner as a friend',
      r.data.status === 'chatting' &&
      r.data.friends.length === 1 &&
      r.data.friends[0].partnerGender === 'male' &&
      r.data.friends[0].messageCount === 2 &&
      r.data.friends[0].saved === false && r.data.savedFriendsCount === 0 &&
      !('savedChats' in r.data) &&
      r.data.friends[0].status === 'active' &&
      r.data.friends[0].partnerCountryCode === 'AE' &&
      r.data.friends[0].partnerCountryName === 'United Arab Emirates' &&
      typeof r.data.friends[0].lastActivity === 'number');

    // Performance: incremental poll sends only messages after the cursor.
    const lastMsgId = r.data.conversation.messages[r.data.conversation.messages.length - 1].id;
    r = await api('/api/state?conv=' + convId + '&since=' + lastMsgId, { token: tokenA });
    check('incremental poll with no new messages is tiny/partial',
      r.data.conversation.messagesPartial === true &&
      r.data.conversation.messages.length === 0 &&
      r.data.conversation.messageCount === 2 &&
      !('savedChats' in r.data));
    await api('/api/conversations/' + convId + '/messages',
      { token: tokenB, body: { text: 'One more from B' } });
    r = await api('/api/state?conv=' + convId + '&since=' + lastMsgId, { token: tokenA });
    check('incremental poll sends only the new message',
      r.data.conversation.messagesPartial === true &&
      r.data.conversation.messages.length === 1 &&
      r.data.conversation.messages[0].text === 'One more from B');
    r = await api('/api/state?conv=' + convId + '&since=deadbeef', { token: tokenA });
    check('unknown cursor falls back to full history',
      r.data.conversation.messagesPartial === false &&
      r.data.conversation.messages.length === 3);

    // Message length limit.
    r = await api('/api/conversations/' + convId + '/messages',
      { token: tokenA, body: { text: 'x'.repeat(1001) } });
    check('over-long message rejected (bilingual error)',
      r.status === 400 && /বেশি লম্বা/.test(r.data.error) &&
      /too long \(max 1000/.test(r.data.error));

    // Content rules: phone numbers, emails and photos blocked; reels allowed.
    const blocked = [
      ['BD phone number blocked', 'আমার নম্বর 01712345678, কল দিও'],
      ['BD phone with spaces blocked', 'call me 01712 345 678'],
      ['international phone blocked', 'my number is +880 1712-345678'],
      ['phone with dots blocked', '01712.345.678'],
      ['Bengali-digit phone blocked', 'নম্বর ০১৭১২৩৪৫৬৭৮'],
      ['UAE phone blocked', '+971 50 123 4567'],
      ['email address blocked', 'mail me at someone@example.com'],
      ['image file link blocked', 'dekho https://example.com/photo.jpg'],
      ['image-hosting link blocked', 'https://i.imgur.com/abc123'],
      ['data URL image blocked', 'data:image/png;base64,iVBORw0KGgo='],
      ['English profanity blocked', 'fuck you'],
      ['spaced-out profanity blocked', 'm a d a r c h o d'],
      ['Bengali transliteration profanity blocked', 'tui ekta khankir pola'],
      ['Bengali script profanity blocked', 'তুই মাদারচোদ'],
      ['spam shortener link blocked', 'click here https://bit.ly/abc123'],
      ['repeated link spam blocked', 'https://example.com/offer https://example.com/offer'],
      ['many links spam blocked', 'https://a.example.com https://b.example.com https://c.example.com https://d.example.com'],
      ['money pitch with link blocked', 'earn money fast https://example.com/join'],
    ];
    for (const [name, text] of blocked) {
      r = await api('/api/conversations/' + convId + '/messages',
        { token: tokenA, body: { text } });
      check(name, r.status === 400 && /যাবে না/.test(r.data.error || ''));
    }
    const allowed = [
      ['Facebook reel link allowed', 'এই রিলসটা দেখো https://www.facebook.com/reel/1234567890123456'],
      ['Instagram reel link allowed', 'https://www.instagram.com/reel/Cabc123XYZ/'],
      ['YouTube Shorts link allowed', 'https://www.youtube.com/shorts/aBcDeFgHiJk'],
      ['TikTok link allowed', 'https://www.tiktok.com/@someone/video/7301234567890123456'],
      ['normal Bengali message allowed', 'আজ আবহাওয়াটা খুব সুন্দর, ২০২৬ সালটা ভালো যাক 😊'],
    ];
    let expectedCount = 3;
    for (const [name, text] of allowed) {
      r = await api('/api/conversations/' + convId + '/messages',
        { token: tokenB, body: { text } });
      expectedCount += 1;
      check(name, r.status === 200 && r.data.conversation.messages.length === expectedCount);
    }

    // No download/resume-code save: old endpoints are gone; mutual
    // save is save-request/save-accept/save-decline/unsave only.
    r = await api('/api/conversations/' + convId + '/save',
      { token: tokenA, body: {} });
    check('old save/download action removed (404)', r.status === 404);
    r = await api('/api/conversations/' + convId + '/code/regenerate',
      { token: tokenA, body: {} });
    check('resume-code action removed (404)', r.status === 404);
    human = await solveChallenge();
    r = await api('/api/resume', { body: { code: 'HC-XXXX-XXXX-XXXX', adult: true, ...human } });
    check('resume endpoint removed (404)', r.status === 404);
    r = await api('/api/state?home=1', { token: tokenA });
    check('state save status starts at none, no resume fields',
      !('savedChats' in r.data) &&
      r.data.conversation.save.status === 'none' &&
      !('myResumeCode' in r.data.conversation) &&
      r.data.conversation.messages.length === 8);
    // One more message (9 total) so the report snapshot below is full.
    r = await api('/api/conversations/' + convId + '/messages',
      { token: tokenA, body: { text: 'Last one before report' } });
    check('chat still works before any save request',
      r.data.conversation.messages.length === 9);

    // Report + block: chat deleted for both, snapshot kept.
    r = await api('/api/conversations/' + convId + '/report',
      { token: tokenB, body: { reason: 'Spam or scam', block: true } });
    check('B reports and blocks A, chat deleted, B back home',
      r.status === 200 && r.data.status === 'idle' && !r.data.conversation);
    r = await api('/api/state', { token: tokenA });
    check('A also loses the reported chat history',
      r.data.status === 'idle' && !r.data.conversation &&
      !JSON.stringify(r.data).includes('Hello from A'));
    r = await api('/api/conversations/' + convId + '/open',
      { token: tokenA, body: {} });
    check('deleted reported chat cannot be reopened', r.status === 404);
    // Blocked pair cannot start a direct chat again, and neither
    // appears in the other's online list.
    r = await startDirect(tokenA, tokenB);
    check('blocked users cannot start a direct chat', r.status === 403);
    r = await api('/api/state', { token: tokenB });
    const a2Key = (await api('/api/state', { token: tokenA })).data.me.key;
    check('blocked person hidden from online list',
      !r.data.people.some((person) => person.key === a2Key));

    // Real-time SSE: C receives typing + messages instantly, with no
    // /api/state polling; payloads stay incremental; ticket is single-use.
    const tokenC = await joinUser('female', 'anyone');
    const tokenD = await joinUser('male', 'anyone');
    r = await api('/api/events/ticket', { body: {} });
    check('SSE ticket requires auth', r.status === 401);
    const stream = await openSse(tokenC); // C is on home
    await stream.waitFor('"status":"idle"');
    r = await startDirect(tokenD, tokenC);
    const conv2Id = r.data.conversation.id;
    check('SSE test pair in direct chat', r.data.status === 'chatting');
    await stream.waitFor('"status":"chatting"');
    check('direct chat delivered via SSE without polling', true);
    check('SSE stream opens as text/event-stream with heartbeat-safe headers',
      stream.status === 200 &&
      /text\/event-stream/.test(stream.headers.get('content-type') || '') &&
      /no-cache/.test(stream.headers.get('cache-control') || ''));
    await stream.waitFor('event: ready');
    check('SSE ready + state events pushed', stream.text().includes('event: state'));
    res = await fetch(BASE + '/api/events?ticket=' + encodeURIComponent(stream.ticket));
    check('SSE ticket is single-use', res.status === 401);
    await res.text();
    await api('/api/conversations/' + conv2Id + '/typing', { token: tokenD, body: {} });
    await stream.waitFor('"typing":true');
    check('typing indicator delivered via SSE without polling', true);
    await api('/api/conversations/' + conv2Id + '/messages',
      { token: tokenD, body: { text: 'Instant hello via SSE' } });
    await stream.waitFor('Instant hello via SSE');
    check('message delivered via SSE without polling', true);
    const mark = stream.text().length;
    await api('/api/conversations/' + conv2Id + '/messages',
      { token: tokenD, body: { text: 'Second instant message', clientId: 'c-test-123' } });
    await stream.waitFor('Second instant message');
    const secondEvent = stream.text().slice(mark);
    check('SSE payload is incremental (only the new message, clientId echoed)',
      !secondEvent.includes('Instant hello via SSE') &&
      secondEvent.includes('"clientId":"c-test-123"') &&
      secondEvent.includes('"messagesPartial":true'));
    // Multiple tabs: a second stream for the same identity also gets it.
    const stream2 = await openSse(tokenC, { conv: conv2Id });
    await stream2.waitFor('event: ready');
    await api('/api/conversations/' + conv2Id + '/messages',
      { token: tokenD, body: { text: 'Both tabs see this' } });
    await Promise.all([stream.waitFor('Both tabs see this'),
      stream2.waitFor('Both tabs see this')]);
    check('multiple SSE tabs per identity both receive events', true);
    stream.close();
    stream2.close();
    await new Promise((r2) => setTimeout(r2, 200));
    // Polling fallback intact after SSE disconnects.
    await api('/api/conversations/' + conv2Id + '/messages',
      { token: tokenD, body: { text: 'Fallback poll hello' } });
    r = await api('/api/state', { token: tokenC });
    check('polling fallback still delivers after SSE closes',
      r.data.conversation.messages.some((m) => m.text === 'Fallback poll hello'));
    await api('/api/conversations/' + conv2Id + '/leave', { token: tokenC, body: {} });
    await api('/api/conversations/' + conv2Id + '/leave', { token: tokenD, body: {} });

    // Persistence across a server restart (local file fallback). The
    // human-check challenge is obtained BEFORE the restart and answered
    // after it: signed challenges must survive restarts/redeploys, so a
    // correct answer never fails as 'stale'.
    const preRestartHuman = await solveChallenge();
    server.kill();
    await new Promise((r2) => setTimeout(r2, 600));
    server = startServer();
    await waitHealth();
    r = await api('/api/join', {
      token: tokenB,
      body: { gender: 'male', adult: true, ...preRestartHuman },
    });
    check('identity survives restart, no chat history does; pre-restart human check still valid',
      r.status === 200 && r.data.state.status === 'idle' &&
      !r.data.state.conversation && r.data.state.friends.length === 0);

    // Owner admin dashboard (enabled via ADMIN_PASSWORD, test-only value).
    server.kill();
    await new Promise((r2) => setTimeout(r2, 600));
    server = startServer({ ADMIN_PASSWORD: 'test-admin-password', OWNER_CHECK_TOKEN: 'test-owner-token' });
    await waitHealth();

    r = await api('/api/admin/stats');
    check('admin stats require login', r.status === 401);
    r = await api('/api/admin/conversations/' + convId);
    check('admin conversation detail requires login', r.status === 401);
    r = await api('/api/admin/login', { body: { password: 'wrong-password' } });
    check('wrong admin password rejected', r.status === 401);
    r = await api('/api/admin/login', { body: { password: 'test-admin-password' } });
    const setCookie = r.headers.get('set-cookie') || '';
    check('correct admin password signs in with HttpOnly cookie',
      r.status === 200 && /hc_admin=/.test(setCookie) && /HttpOnly/.test(setCookie));
    const adminCookie = setCookie.split(';')[0];

    r = await api('/api/admin/stats', { cookie: adminCookie });
    check('admin stats include totals; no stored chat history, no saved count',
      r.status === 200 && r.data.totalMessages === 0 &&
      r.data.totalConversations === 0 && !('savedChats' in r.data) &&
      r.data.reportsCount === 1 && r.data.totalIdentities >= 2 &&
      typeof r.data.online === 'number' && typeof r.data.waiting === 'number');
    const lifetimeBefore = r.data.lifetime || {};
    check('admin stats include all-time lifetime counters + daily series',
      r.data.totalMessagesEver >= 13 && r.data.totalUsersEver >= 4 &&
      r.data.totalChatsEver >= 2 && !('totalSavedChatsEver' in r.data) &&
      r.data.totalReportsEver >= 1 &&
      lifetimeBefore.totalMessagesEver === r.data.totalMessagesEver &&
      Array.isArray(r.data.daily) && r.data.daily.length >= 1 &&
      r.data.daily[r.data.daily.length - 1].messages >= 1 &&
      typeof r.data.daily[r.data.daily.length - 1].date === 'string');
    check('admin session cookie rotates on use',
      /hc_admin=/.test(r.headers.get('set-cookie') || ''));

    // Owner-check: 404 without/with wrong token, aggregate counts only
    // with the right token (header or query), no personal data/content.
    r = await api('/api/owner-check');
    check('owner-check 404 without token', r.status === 404 && !('online' in r.data));
    r = await api('/api/owner-check', { headers: { 'x-owner-token': 'wrong-token' } });
    check('owner-check 404 with wrong header token', r.status === 404 && !('online' in r.data));
    r = await api('/api/owner-check?token=wrong-token');
    check('owner-check 404 with wrong query token', r.status === 404 && !('online' in r.data));
    r = await api('/api/owner-check', { headers: { 'x-owner-token': 'test-owner-token' } });
    check('owner-check returns aggregate counts via header token',
      r.status === 200 &&
      typeof r.data.online === 'number' && typeof r.data.waiting === 'number' &&
      r.data.totalMessagesEver >= 13 && r.data.totalUsersEver >= 4 &&
      r.data.totalChatsEver >= 2 &&
      r.data.lastMessageAt === null); // no chat history stored
    check('owner-check exposes only the six aggregate fields',
      JSON.stringify(Object.keys(r.data).sort()) === JSON.stringify(
        ['lastMessageAt', 'online', 'totalChatsEver', 'totalMessagesEver',
          'totalUsersEver', 'waiting']));
    const ownerCheckText = JSON.stringify(r.data);
    check('owner-check leaks no message content or identity data',
      !/text|gender|country|token|participants|messages|identities/.test(ownerCheckText));
    r = await api('/api/owner-check?token=test-owner-token');
    check('owner-check works via query token',
      r.status === 200 && r.data.totalMessagesEver >= 13 &&
      r.data.lastMessageAt === null);


    // The reported chat itself was deleted when it ended; only the
    // report snapshot is kept, for safety review.
    r = await api('/api/admin/conversations', { cookie: adminCookie });
    check('admin conversation list empty after reported chat deletion, no IPs',
      r.status === 200 && r.data.conversations.length === 0 &&
      !JSON.stringify(r.data).includes('203.0.113.10'));
    r = await api('/api/admin/conversations/' + convId, { cookie: adminCookie });
    check('admin cannot open deleted reported chat (404)', r.status === 404);

    r = await api('/api/admin/reports', { cookie: adminCookie });
    check('admin reports list keeps snapshot of deleted reported chat',
      r.status === 200 && r.data.reportsCount === 1 &&
      r.data.reports[0].reason === 'Spam or scam' &&
      r.data.reports[0].conversationId === convId &&
      (r.data.reports[0].recentMessages || []).length === 9 &&
      r.data.reports[0].recentMessages[0].text === 'Hello from A 👋');

    // Retention: the ended SSE chat's history was deleted when it
    // ended — even the admin cannot open it. (Lifetime counters
    // above still counted its messages.)
    r = await api('/api/admin/conversations/' + conv2Id, { cookie: adminCookie });
    check('ended chat history deleted (admin gets 404)', r.status === 404);
    r = await api('/api/admin/conversations', { cookie: adminCookie });
    check('ended chat absent from admin conversation list',
      !(r.data.conversations || []).some((c) => c.id === conv2Id));

    // Lifetime counters (counts only) never decrease after deletions.
    r = await api('/api/admin/stats', { cookie: adminCookie });
    check('lifetime counters never decrease after chat deletion',
      r.status === 200 && r.data.totalMessages === 0 &&
      r.data.totalMessagesEver === lifetimeBefore.totalMessagesEver &&
      r.data.totalUsersEver === lifetimeBefore.totalUsersEver &&
      r.data.totalChatsEver === lifetimeBefore.totalChatsEver &&
      r.data.totalReportsEver === lifetimeBefore.totalReportsEver);

    // --- Legacy queue compat, auto-ban, seen receipts, backup ---
    server.kill();
    await new Promise((r2) => setTimeout(r2, 600));
    server = startServer({ ADMIN_PASSWORD: 'test-admin-password', OWNER_CHECK_TOKEN: 'test-owner-token' });
    await waitHealth();

    const tokenE = await joinUser('female', 'anyone');
    r = await api('/api/queue', { token: tokenE, body: {} });
    check('legacy /api/queue returns home state (no waiting)',
      r.status === 200 && r.data.status === 'idle' &&
      Array.isArray(r.data.people) && r.data.queueExpiredAt === null);
    r = await api('/api/queue/leave', { token: tokenE, body: {} });
    check('legacy /api/queue/leave returns home state',
      r.status === 200 && r.data.status === 'idle');

    // Auto-ban: reports from 3 distinct partners ban for 24h; duplicate
    // reports from one person do not stack.
    const tokenX = await joinUser('male', 'anyone');
    const reporterTokens = [];
    for (let i = 0; i < 3; i++) reporterTokens.push(await joinUser('female', 'anyone'));
    async function matchWithReporter(i) {
      const started = await startDirect(tokenX, reporterTokens[i]);
      if (started.data.status !== 'chatting') throw new Error('reporter direct chat failed');
      return started.data.conversation.id;
    }
    let banConvId = await matchWithReporter(0);
    r = await api('/api/conversations/' + banConvId + '/messages',
      { token: tokenX, body: { text: 'class e bondhu der sathe adda dilam, balo acho to?' } });
    check('normal Bengali transliteration not blocked by profanity filter',
      r.status === 200);
    await api('/api/conversations/' + banConvId + '/report',
      { token: reporterTokens[0], body: { reason: 'Harassment or abuse' } });
    await api('/api/conversations/' + banConvId + '/report',
      { token: reporterTokens[0], body: { reason: 'Harassment or abuse' } });
    await api('/api/conversations/' + banConvId + '/leave',
      { token: reporterTokens[0], body: {} });
    await api('/api/conversations/' + banConvId + '/leave',
      { token: tokenX, body: {} });
    r = await api('/api/state', { token: tokenX });
    check('duplicate reports from one person do not ban',
      r.data.status === 'idle' && !r.data.bannedUntil);
    banConvId = await matchWithReporter(1);
    await api('/api/conversations/' + banConvId + '/report',
      { token: reporterTokens[1], body: { reason: 'Spam or scam' } });
    await api('/api/conversations/' + banConvId + '/leave',
      { token: reporterTokens[1], body: {} });
    banConvId = await matchWithReporter(2);
    r = await api('/api/conversations/' + banConvId + '/report',
      { token: reporterTokens[2], body: { reason: 'Harassment or abuse' } });
    check('third distinct report ends the chat (auto-ban)',
      r.status === 200 && r.data.status === 'idle');
    r = await startDirect(tokenX, reporterTokens[0]);
    check('banned identity cannot start a direct chat (bilingual error)',
      r.status === 403 && /ব্যান/.test(r.data.error) && /temporarily banned/.test(r.data.error));
    human = await solveChallenge();
    r = await api('/api/join', {
      token: tokenX,
      body: { gender: 'male', adult: true, queue: true, ...human },
    });
    check('banned identity rejoining lands home but stays banned',
      r.status === 200 && r.data.state.status === 'idle' &&
      r.data.state.bannedUntil > Date.now());
    r = await api('/api/admin/stats', { cookie: adminCookie });
    check('admin stats show banned count', r.status === 200 && r.data.bannedNow >= 1);

    // Seen receipts over SSE: S sends (✓), T reads, S is pushed ✓✓.
    const tokenS = await joinUser('female', 'anyone');
    const tokenT = await joinUser('male', 'anyone');
    r = await startDirect(tokenS, tokenT);
    const seenConvId = r.data.conversation.id;
    const seenStream = await openSse(tokenS, { conv: seenConvId });
    await seenStream.waitFor('event: ready');
    r = await api('/api/conversations/' + seenConvId + '/messages',
      { token: tokenS, body: { text: 'Seen test hello' } });
    check('own message starts as sent, not seen (✓)',
      r.data.conversation.messages.some((m) => m.text === 'Seen test hello' &&
        m.mine && m.seen === false));
    const seenMark = seenStream.text().length;
    await api('/api/conversations/' + seenConvId + '/read', { token: tokenT, body: {} });
    // Incremental SSE payload carries partnerReadAt; the client flips
    // ✓ to ✓✓ in place from that (full state below carries seen:true).
    for (let i = 0; i < 50 &&
        !/"partnerReadAt":[1-9]/.test(seenStream.text().slice(seenMark)); i++) {
      await new Promise((r2) => setTimeout(r2, 100));
    }
    check('seen receipt pushed instantly via SSE (✓✓)',
      /"partnerReadAt":[1-9]/.test(seenStream.text().slice(seenMark)));
    seenStream.close();
    r = await api('/api/state', { token: tokenS });
    check('seen state persists in poll state with partnerReadAt',
      r.data.conversation.partnerReadAt > 0 &&
      r.data.conversation.messages.some((m) => m.text === 'Seen test hello' && m.seen === true));
    await api('/api/conversations/' + seenConvId + '/leave', { token: tokenS, body: {} });
    await api('/api/conversations/' + seenConvId + '/leave', { token: tokenT, body: {} });


    // Quote-reply: tap a specific message and reply to it; the quoted
    // message is stored on the reply and shown to both sides.
    const tokenQ1 = await joinUser('female', 'anyone');
    const tokenQ2 = await joinUser('male', 'anyone');
    r = await startDirect(tokenQ1, tokenQ2);
    check('quote-reply pair in direct chat', r.data.status === 'chatting');
    const quoteConvId = r.data.conversation.id;
    r = await api('/api/conversations/' + quoteConvId + '/messages',
      { token: tokenQ1, body: { text: 'Quote this exact line please' } });
    const quotedMsg = r.data.conversation.messages
      .find((m) => m.text === 'Quote this exact line please');
    check('original message has an id to quote', !!quotedMsg && !!quotedMsg.id);
    r = await api('/api/conversations/' + quoteConvId + '/messages',
      { token: tokenQ2, body: { text: 'Replying to that line', replyToId: quotedMsg.id } });
    const quoteReply = r.data.conversation.messages
      .find((m) => m.text === 'Replying to that line');
    check('reply stores quote (id + snippet, theirs for replier)',
      !!quoteReply && !!quoteReply.replyTo &&
      quoteReply.replyTo.id === quotedMsg.id &&
      quoteReply.replyTo.text === 'Quote this exact line please' &&
      quoteReply.replyTo.mine === false &&
      !('senderId' in quoteReply.replyTo));
    r = await api('/api/state', { token: tokenQ1 });
    const quoteSeenByAuthor = r.data.conversation.messages
      .find((m) => m.text === 'Replying to that line');
    check('quoted author sees quote marked as their own message',
      !!quoteSeenByAuthor && quoteSeenByAuthor.replyTo.mine === true &&
      quoteSeenByAuthor.replyTo.text === 'Quote this exact line please');
    // Invalid / foreign replyToId is ignored: plain message, no quote,
    // and no error (filters and sending unchanged).
    r = await api('/api/conversations/' + quoteConvId + '/messages',
      { token: tokenQ2, body: { text: 'Reply with bogus quote id', replyToId: 'deadbeefdeadbeef' } });
    const bogusReply = r.data.conversation.messages
      .find((m) => m.text === 'Reply with bogus quote id');
    check('invalid replyToId ignored, message still sent without quote',
      r.status === 200 && !!bogusReply && !bogusReply.replyTo);
    r = await api('/api/conversations/' + quoteConvId + '/messages',
      { token: tokenQ2, body: { text: 'call me 01712345678', replyToId: quotedMsg.id } });
    check('quote-reply still blocked by phone filter', r.status === 400);
    // Reactions: Q2 reacts to Q1's message; Q1 sees it via SSE and in
    // state, aggregated with no identity ids. Change + remove + toggle.
    const reactStream = await openSse(tokenQ1, { conv: quoteConvId });
    await reactStream.waitFor('event: ready');
    r = await api('/api/conversations/' + quoteConvId + '/react',
      { token: tokenQ2, body: { messageId: quotedMsg.id, emoji: '❤️' } });
    const reacted = r.data.conversation.messages.find((m) => m.id === quotedMsg.id);
    check('react to partner message shows mine=true for reactor',
      r.status === 200 && reacted.reactions.length === 1 &&
      reacted.reactions[0].emoji === '❤️' && reacted.reactions[0].count === 1 &&
      reacted.reactions[0].mine === true &&
      !JSON.stringify(reacted.reactions).includes('senderId'));
    await reactStream.waitFor('❤️');
    check('reaction pushed to partner instantly via SSE', true);
    reactStream.close();
    r = await api('/api/state', { token: tokenQ1 });
    const seenReaction = r.data.conversation.messages.find((m) => m.id === quotedMsg.id);
    check('partner sees reaction on own message, mine=false + reaction map',
      seenReaction.reactions.length === 1 &&
      seenReaction.reactions[0].emoji === '❤️' &&
      seenReaction.reactions[0].mine === false &&
      Array.isArray(r.data.conversation.reactions[quotedMsg.id]));
    // Incremental poll (since last message) still carries the map.
    const lastQuoteMsg = r.data.conversation.messages[r.data.conversation.messages.length - 1];
    r = await api('/api/state?conv=' + quoteConvId + '&since=' + lastQuoteMsg.id,
      { token: tokenQ1 });
    check('incremental poll carries reactions map for older messages',
      r.data.conversation.messagesPartial === true &&
      (r.data.conversation.reactions[quotedMsg.id] || [])
        .some((x) => x.emoji === '❤️'));
    r = await api('/api/conversations/' + quoteConvId + '/react',
      { token: tokenQ2, body: { messageId: quotedMsg.id, emoji: '😂' } });
    check('changing reaction replaces it (still one)',
      r.data.conversation.messages.find((m) => m.id === quotedMsg.id)
        .reactions.map((x) => x.emoji).join() === '😂');
    r = await api('/api/conversations/' + quoteConvId + '/react',
      { token: tokenQ2, body: { messageId: quotedMsg.id, emoji: '😂' } });
    check('same reaction again removes it (toggle)',
      r.data.conversation.messages.find((m) => m.id === quotedMsg.id)
        .reactions.length === 0);
    r = await api('/api/conversations/' + quoteConvId + '/react',
      { token: tokenQ2, body: { messageId: quotedMsg.id, emoji: '🔥' } });
    check('disallowed reaction emoji rejected bilingual',
      r.status === 400 && /রিএকশন/.test(r.data.error) && /reaction/.test(r.data.error));
    r = await api('/api/conversations/' + quoteConvId + '/react',
      { token: tokenQ2, body: { messageId: 'deadbeefdeadbeef', emoji: '👍' } });
    check('react to unknown message 404', r.status === 404);
    // Leave one reaction on, then leave: chat + reactions deleted.
    await api('/api/conversations/' + quoteConvId + '/react',
      { token: tokenQ2, body: { messageId: quotedMsg.id, emoji: '👍' } });
    await api('/api/conversations/' + quoteConvId + '/leave', { token: tokenQ1, body: {} });
    await api('/api/conversations/' + quoteConvId + '/leave', { token: tokenQ2, body: {} });
    r = await api('/api/state', { token: tokenQ1 });
    check('reactions deleted with the chat on leave',
      r.data.status === 'idle' && !r.data.conversation);

    // Lobby: two joined users on home can talk in the public lobby,
    // with gender + country flag, and see each other online.
    const tokenL1 = await joinUser('female', null, { 'cf-ipcountry': 'BD' });
    const tokenL2 = await joinUser('male', null, { 'cf-ipcountry': 'AE' });
    r = await api('/api/state', { token: tokenL1 });
    check('lobby user 1 on home with lobby + people list',
      r.data.status === 'idle' && Array.isArray(r.data.lobby) &&
      r.data.people.some((person) => person.countryCode === 'AE'));
    r = await api('/api/state', { token: tokenL2 });
    check('lobby user 2 on home', r.data.status === 'idle');
    const lobbyStream = await openSse(tokenL2);
    await lobbyStream.waitFor('event: ready');
    r = await api('/api/lobby/messages',
      { token: tokenL1, body: { text: 'Lobby hello everyone' } });
    check('home user can send a lobby message', r.status === 200 &&
      r.data.lobby.some((m) => m.text === 'Lobby hello everyone' && m.mine === true));
    await lobbyStream.waitFor('Lobby hello everyone');
    check('lobby message pushed instantly via SSE', true);
    lobbyStream.close();
    r = await api('/api/state', { token: tokenL2 });
    const lobbySeen = r.data.lobby.find((m) => m.text === 'Lobby hello everyone');
    check('other home user receives lobby message with gender + flag country',
      !!lobbySeen && lobbySeen.mine === false && lobbySeen.gender === 'female' &&
      lobbySeen.countryCode === 'BD' && !('senderId' in lobbySeen));
    r = await api('/api/lobby/messages',
      { token: tokenL2, body: { text: 'Lobby reply from Dubai side', replyToId: lobbySeen.id } });
    check('lobby reply works both ways', r.status === 200);
    const lobbyQuoteReply = r.data.lobby
      .find((m) => m.text === 'Lobby reply from Dubai side');
    check('lobby quote-reply stores quoted message',
      !!lobbyQuoteReply && !!lobbyQuoteReply.replyTo &&
      lobbyQuoteReply.replyTo.id === lobbySeen.id &&
      lobbyQuoteReply.replyTo.text === 'Lobby hello everyone' &&
      lobbyQuoteReply.replyTo.mine === false);
    r = await api('/api/state', { token: tokenL1 });
    r = await api('/api/lobby/react',
      { token: tokenL2, body: { messageId: lobbySeen.id, emoji: '😮' } });
    const lobbyReacted = r.data.lobby.find((m) => m.id === lobbySeen.id);
    check('lobby reaction shows aggregated, mine for reactor',
      r.status === 200 && lobbyReacted.reactions.length === 1 &&
      lobbyReacted.reactions[0].emoji === '😮' &&
      lobbyReacted.reactions[0].mine === true);
    r = await api('/api/state', { token: tokenL1 });
    check('lobby author sees reaction, mine=false',
      r.data.lobby.find((m) => m.id === lobbySeen.id)
        .reactions.some((x) => x.emoji === '😮' && x.mine === false));
    r = await api('/api/lobby/react',
      { token: tokenL2, body: { messageId: lobbySeen.id, emoji: null } });
    check('lobby reaction removed with emoji null',
      r.data.lobby.find((m) => m.id === lobbySeen.id).reactions.length === 0);
    check('first user sees lobby reply with AE country',
      r.data.lobby.some((m) => m.text === 'Lobby reply from Dubai side' &&
        m.gender === 'male' && m.countryCode === 'AE'));
    r = await api('/api/lobby/messages',
      { token: tokenL1, body: { text: 'call me 01712345678' } });
    check('lobby blocks phone numbers', r.status === 400);
    r = await api('/api/lobby/messages',
      { token: tokenL1, body: { text: 'mail me at someone@example.com' } });
    check('lobby blocks email addresses', r.status === 400);
    r = await api('/api/admin/stats', { cookie: adminCookie });
    check('admin stats include lobby message count',
      r.status === 200 && r.data.lobbyMessages >= 2);
    // Home page carries the bilingual lobby UI.
    res = await fetch(BASE + '/');
    const lobbyHtml = await res.text();
    check('home page has lobby card', lobbyHtml.includes('id="lobbyCard"') &&
      lobbyHtml.includes('data-i18n="lobbyTitle"'));
    res = await fetch(BASE + '/app.js');
    const lobbyJs = await res.text();
    check('client has bilingual lobby labels', lobbyJs.includes("lobbyTitle: 'Lobby'") &&
      lobbyJs.includes("lobbyTitle: 'লবি'") && lobbyJs.includes('/api/lobby/messages'));
    check('client privacy text is bilingual mutual 2-day save policy',
      lobbyJs.includes('Chats are deleted when you leave them — unless you both agree to save: then the chat is kept on HumanChat for only 2 days, in your Saved friends list') &&
      lobbyJs.includes('দুজনে রাজি হয়ে সেভ করলে চ্যাটটা HumanChat-এ শুধু ২ দিনের জন্য থাকে, আপনার বন্ধু তালিকায়') &&
      lobbyJs.includes('You must be 18 or older to use this site.') &&
      lobbyJs.includes('এই সাইট ব্যবহার করতে আপনার বয়স ১৮ বছর বা তার বেশি হতে হবে।') &&
      lobbyJs.includes('featNoHistoryT') &&
      lobbyJs.includes('kept on HumanChat for only 2 days') &&
      !lobbyJs.includes('own device') &&
      lobbyJs.includes('save-request') && !lobbyJs.includes('/api/resume'));
    // A direct private chat takes over: lobby hidden and sending blocked.
    const tokenL3 = await joinUser('female', 'anyone');
    r = await startDirect(tokenL3, tokenL1);
    check('tapping online person starts private chat, lobby hidden',
      r.data.status === 'chatting' &&
      Array.isArray(r.data.lobby) && r.data.lobby.length === 0);
    r = await api('/api/lobby/messages',
      { token: tokenL3, body: { text: 'should not post' } });
    check('lobby sending blocked during private chat', r.status === 400);
    const lobbyConvId = (await api('/api/state', { token: tokenL3 })).data.conversation.id;
    await api('/api/conversations/' + lobbyConvId + '/leave', { token: tokenL3, body: {} });
    await api('/api/conversations/' + lobbyConvId + '/leave', { token: tokenL1, body: {} });

    // Busy recipient: tapping someone already in a chat starts the
    // chat instantly for the tapper; the busy person keeps their
    // current chat and finds the new one in current chats (unread).
    const tokenL4 = await joinUser('male', 'anyone');
    r = await startDirect(tokenL4, tokenL2);
    const busyConvId = r.data.conversation.id;
    check('busy setup: L4 direct chat with L2', r.data.status === 'chatting');
    r = await api('/api/state', { token: tokenL1 });
    const l2InList = r.data.people.find((person) => person.countryCode === 'AE');
    check('busy person shown as busy in online list', !!l2InList && l2InList.busy === true);
    r = await startDirect(tokenL1, tokenL2);
    const waitingConvId = r.data.conversation.id;
    check('tapping busy person still opens chat instantly for tapper',
      r.data.status === 'chatting' && waitingConvId !== busyConvId);
    await api('/api/conversations/' + waitingConvId + '/messages',
      { token: tokenL1, body: { text: 'Hello busy friend' } });
    r = await api('/api/state?home=1', { token: tokenL2 });
    check('busy recipient keeps current chat, new chat waits unread in friends',
      r.data.conversation.id === busyConvId &&
      r.data.friends.some((f) => f.id === waitingConvId && f.canOpen === true &&
        f.unread >= 1 && f.status === 'active'));
    r = await api('/api/conversations/' + waitingConvId + '/open',
      { token: tokenL2, body: {} });
    check('busy recipient can open the waiting direct chat',
      r.data.status === 'chatting' && r.data.conversation.id === waitingConvId &&
      r.data.conversation.messages.some((m) => m.text === 'Hello busy friend'));
    r = await startDirect(tokenL1, tokenL1);
    check('cannot start a chat with yourself', r.status === 400);
    r = await api('/api/people/' + '0'.repeat(32) + '/chat',
      { token: tokenL1, body: {} });
    check('unknown person key rejected', r.status === 404);
    await api('/api/conversations/' + waitingConvId + '/leave', { token: tokenL1, body: {} });
    await api('/api/conversations/' + waitingConvId + '/leave', { token: tokenL2, body: {} });
    await api('/api/conversations/' + busyConvId + '/leave', { token: tokenL4, body: {} });

    // Homepage ⋮ Leave chat: a user back on home with a still-active
    // chat (in "Your chats", not the open one) can end it from home —
    // the leave call the home menu makes, by that chat's id.
    const tokenH1 = await joinUser('female', 'anyone');
    const tokenH2 = await joinUser('male', 'anyone');
    const tokenH3 = await joinUser('male', 'anyone');
    r = await startDirect(tokenH1, tokenH2);
    const homeLeaveConvId = r.data.conversation.id;
    r = await startDirect(tokenH1, tokenH3);
    const homeCurrentConvId = r.data.conversation.id;
    await api('/api/conversations/' + homeCurrentConvId + '/leave',
      { token: tokenH1, body: {} });
    r = await api('/api/state?home=1', { token: tokenH1 });
    check('home with active chat lists it for homepage Leave',
      r.data.status === 'idle' && !r.data.conversation &&
      r.data.friends.some((f) => f.id === homeLeaveConvId && f.canOpen === true));
    r = await api('/api/conversations/' + homeLeaveConvId + '/leave',
      { token: tokenH1, body: {} });
    check('homepage Leave ends the active chat for both sides',
      r.status === 200 && r.data.status === 'idle' &&
      !r.data.friends.some((f) => f.id === homeLeaveConvId));
    r = await api('/api/state', { token: tokenH2 });
    check('partner chat gone after homepage Leave',
      r.data.status === 'idle' && !r.data.conversation);

    // Report-only review: a chat nobody reported is invisible to
    // admin (list + detail), however active it is.
    const tokenU1 = await joinUser('female', 'anyone');
    const tokenU2 = await joinUser('male', 'anyone');
    r = await startDirect(tokenU1, tokenU2);
    const unreportedConvId = r.data.conversation.id;
    await api('/api/conversations/' + unreportedConvId + '/messages',
      { token: tokenU1, body: { text: 'Unreported private secret' } });
    r = await api('/api/admin/conversations', { cookie: adminCookie });
    check('admin list excludes unreported chats',
      r.status === 200 &&
      !(r.data.conversations || []).some((c) => c.id === unreportedConvId) &&
      !JSON.stringify(r.data).includes('Unreported private secret'));
    r = await api('/api/admin/conversations/' + unreportedConvId,
      { cookie: adminCookie });
    check('admin cannot read unreported chat (404)',
      r.status === 404 &&
      !JSON.stringify(r.data).includes('Unreported private secret'));

    // Backup export: owner-only, dated attachment filename, and
    // report-only: unreported chat contents are stripped.
    r = await api('/api/admin/backup');
    check('admin backup requires login', r.status === 401);
    res = await fetch(BASE + '/api/admin/backup', { headers: { Cookie: adminCookie } });
    const backupText = await res.text();
    const backup = JSON.parse(backupText);
    check('admin backup downloads state (unreported contents stripped)',
      res.status === 200 &&
      /attachment; filename="humanchat-backup-\d{4}-\d{2}-\d{2}\.json"/.test(
        res.headers.get('content-disposition') || '') &&
      /no-store/.test(res.headers.get('cache-control') || '') &&
      backup.app === 'HumanChat' && !!backup.exportedAt &&
      !!backup.state && !!backup.state.identities &&
      !!backup.state.conversations && Array.isArray(backup.state.reports) &&
      backup.state.lifetime.totalMessagesEver >= 13 &&
      Object.values(backup.state.identities).every((i) => !i.token) &&
      Object.values(backup.state.identities).some((i) => typeof i.tokenHash === 'string') &&
      !backupText.includes(tokenX) &&
      !backupText.includes('Unreported private secret') &&
      backup.state.conversations[unreportedConvId].messages.length === 0 &&
      backup.state.reports.some((rep) =>
        (rep.recentMessages || []).length >= 1));

    r = await api('/api/admin/logout', { cookie: adminCookie, body: {} });
    check('admin logout', r.status === 200);
    r = await api('/api/admin/stats', { cookie: adminCookie });
    check('admin session no longer works after logout', r.status === 401);


    // Lobby cap: seed 205 stored messages, restart, only latest 30 are
    // shown and one more send trims storage back to 200.
    server.kill();
    await new Promise((r2) => setTimeout(r2, 500));
    const seeded = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    seeded.lobby = Array.from({ length: 205 }, (_, i) => ({
      id: 'seedlobby' + i, senderId: 'seed', gender: 'other',
      countryCode: null, countryName: null,
      text: 'seed lobby ' + (i + 1), ts: Date.now() + i,
    }));
    fs.writeFileSync(DATA_FILE, JSON.stringify(seeded));
    server = startServer({ ADMIN_PASSWORD: 'test-admin-password' });
    await waitHealth();
    r = await api('/api/state', { token: tokenS });
    check('lobby shows only latest 30 messages (smaller join payload)',
      r.data.lobby.length === 30 && r.data.lobby[0].text === 'seed lobby 176' &&
      r.data.lobby[29].text === 'seed lobby 205');
    r = await api('/api/lobby/messages',
      { token: tokenS, body: { text: 'lobby cap trim check' } });
    check('lobby send after seeding works', r.status === 200);
    await new Promise((r2) => setTimeout(r2, 1300)); // coalesced persist
    const afterCap = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    check('lobby storage capped at 200 messages',
      afterCap.lobby.length === 200 &&
      afterCap.lobby[afterCap.lobby.length - 1].text === 'lobby cap trim check');

    // --- Retention: no chat history; only reported chats kept ---
    r = await api('/api/admin/login', { body: { password: 'test-admin-password' } });
    const retentionAdminCookie = (r.headers.get('set-cookie') || '').split(';')[0];
    check('admin re-login for retention checks', r.status === 200);

    // Leave deletes the chat for both sides immediately.
    const tokenR1 = await joinUser('female', 'anyone');
    const tokenR2 = await joinUser('male', 'anyone');
    r = await startDirect(tokenR1, tokenR2);
    const endedConvId = r.data.conversation.id;
    await api('/api/conversations/' + endedConvId + '/messages',
      { token: tokenR1, body: { text: 'Secret hello to delete' } });
    r = await api('/api/conversations/' + endedConvId + '/leave',
      { token: tokenR1, body: {} });
    check('leaving a chat returns home, nothing listed',
      r.data.status === 'idle' && !('savedChats' in r.data) &&
      r.data.friends.length === 0 &&
      !JSON.stringify(r.data).includes('Secret hello to delete'));
    r = await api('/api/state', { token: tokenR2 });
    check('partner also loses chat history when chat ends',
      r.data.status === 'idle' && !r.data.conversation &&
      r.data.friends.length === 0 &&
      !JSON.stringify(r.data).includes('Secret hello to delete'));
    r = await api('/api/admin/conversations/' + endedConvId,
      { cookie: retentionAdminCookie });
    check('ended chat deleted server-side (admin 404)', r.status === 404);
    r = await api('/api/conversations/' + endedConvId + '/open',
      { token: tokenR1, body: {} });
    check('ended chat cannot be reopened', r.status === 404);

    // Report+block a chat: history deleted, but the report
    // snapshot (last messages) is kept for safety review.
    const tokenR3 = await joinUser('female', 'anyone');
    const tokenR4 = await joinUser('male', 'anyone');
    r = await startDirect(tokenR3, tokenR4);
    const reportedConvId = r.data.conversation.id;
    await api('/api/conversations/' + reportedConvId + '/messages',
      { token: tokenR4, body: { text: 'Reported message to keep' } });
    r = await api('/api/conversations/' + reportedConvId + '/report',
      { token: tokenR3, body: { reason: 'Harassment or abuse', block: true } });
    check('report+block ends chat and returns home',
      r.status === 200 && r.data.status === 'idle');
    r = await api('/api/admin/conversations/' + reportedConvId,
      { cookie: retentionAdminCookie });
    check('reported chat history deleted (admin 404)', r.status === 404);
    r = await api('/api/admin/reports', { cookie: retentionAdminCookie });
    check('report snapshot kept after chat deletion',
      (r.data.reports || []).some((rep2) =>
        rep2.conversationId === reportedConvId &&
        (rep2.recentMessages || []).some((m) => m.text === 'Reported message to keep')));

    // No save: leaving deletes the chat; nothing is listed after.
    const tokenV1 = await joinUser('female', 'anyone');
    const tokenV2 = await joinUser('male', 'anyone');
    r = await startDirect(tokenV1, tokenV2);
    const deletedConvId = r.data.conversation.id;
    await api('/api/conversations/' + deletedConvId + '/messages',
      { token: tokenV1, body: { text: 'Hello then goodbye' } });
    r = await api('/api/conversations/' + deletedConvId + '/leave',
      { token: tokenV1, body: {} });
    check('leaving deletes the chat (not listed, no savedChats)',
      r.data.status === 'idle' && !('savedChats' in r.data) &&
      r.data.friends.length === 0 &&
      !JSON.stringify(r.data).includes('Hello then goodbye'));
    r = await api('/api/state', { token: tokenV2 });
    check('partner is home too after deletion',
      r.data.status === 'idle' && !r.data.conversation);

    // --- Mutual save: both must agree, kept 2 days, Saved friends ---
    const tokenS1 = await joinUser('female', 'anyone');
    const tokenS2 = await joinUser('male', 'anyone');
    r = await startDirect(tokenS1, tokenS2);
    const savedConvId = r.data.conversation.id;
    await api('/api/conversations/' + savedConvId + '/messages',
      { token: tokenS1, body: { text: 'Save me for two days' } });
    r = await api('/api/conversations/' + savedConvId + '/save-request',
      { token: tokenS1, body: {} });
    check('save request: requester sees pending_mine, not saved yet',
      r.data.conversation.save.status === 'pending_mine' &&
      typeof r.data.conversation.save.requestExpiresAt === 'number');
    r = await api('/api/state', { token: tokenS2 });
    check('partner sees pending_partner (Accept/Decline banner state)',
      r.data.conversation.save.status === 'pending_partner');
    const beforeAccept = Date.now();
    r = await api('/api/conversations/' + savedConvId + '/save-accept',
      { token: tokenS2, body: {} });
    check('save-accept response already lists it in Saved friends (home shows it)',
      r.data.savedFriendsCount === 1 &&
      r.data.friends.some((f) => f.id === savedConvId && f.saved === true &&
        typeof f.savedUntil === 'number'));
    check('both agreed: saved for only 2 days from agreement',
      r.data.conversation.save.status === 'saved' &&
      r.data.conversation.save.savedUntil >= beforeAccept + 2 * 24 * 3600 * 1000 - 5000 &&
      r.data.conversation.save.savedUntil <= Date.now() + 2 * 24 * 3600 * 1000 + 5000);
    r = await api('/api/admin/conversations/' + savedConvId,
      { cookie: retentionAdminCookie });
    check('unreported saved chat stays invisible to admin (report-only)',
      r.status === 404);
    // Both leave: saved chat survives in Saved friends with count.
    await api('/api/conversations/' + savedConvId + '/leave',
      { token: tokenS1, body: {} });
    r = await api('/api/conversations/' + savedConvId + '/leave',
      { token: tokenS2, body: {} });
    check('leaving a saved chat keeps it in Saved friends (count 1)',
      r.data.status === 'idle' && r.data.savedFriendsCount === 1 &&
      r.data.friends.some((f) => f.id === savedConvId && f.saved === true &&
        typeof f.savedUntil === 'number' && f.messageCount === 1));
    r = await api('/api/state', { token: tokenS1 });
    check('requester also has the saved friend listed',
      r.data.savedFriendsCount === 1 &&
      r.data.friends.some((f) => f.id === savedConvId && f.saved === true));
    // Reopen within 2 days and keep talking.
    r = await api('/api/conversations/' + savedConvId + '/open',
      { token: tokenS1, body: {} });
    check('saved chat reopens with history intact',
      r.data.status === 'chatting' &&
      r.data.conversation.save.status === 'saved' &&
      r.data.conversation.messages.some((m) => m.text === 'Save me for two days'));
    await api('/api/conversations/' + savedConvId + '/messages',
      { token: tokenS1, body: { text: 'Still here' } });
    await api('/api/conversations/' + savedConvId + '/leave',
      { token: tokenS1, body: {} });
    // Unsave from Saved friends (not in chat) deletes for both.
    r = await api('/api/conversations/' + savedConvId + '/unsave',
      { token: tokenS1, body: {} });
    check('unsave from Saved friends deletes the chat',
      r.data.status === 'idle' && r.data.savedFriendsCount === 0 &&
      !r.data.friends.some((f) => f.id === savedConvId));
    r = await api('/api/state', { token: tokenS2 });
    check('partner saved friend is gone after unsave-delete',
      r.data.savedFriendsCount === 0 &&
      !JSON.stringify(r.data).includes('Save me for two days'));
    r = await api('/api/conversations/' + savedConvId + '/open',
      { token: tokenS1, body: {} });
    check('unsaved/deleted chat cannot be reopened', r.status === 404);

    // Decline = not saved; re-request + accept + unsave inside chat.
    const tokenS3 = await joinUser('female', 'anyone');
    const tokenS4 = await joinUser('male', 'anyone');
    r = await startDirect(tokenS3, tokenS4);
    const declineConvId = r.data.conversation.id;
    await api('/api/conversations/' + declineConvId + '/messages',
      { token: tokenS3, body: { text: 'Please save' } });
    await api('/api/conversations/' + declineConvId + '/save-request',
      { token: tokenS3, body: {} });
    r = await api('/api/conversations/' + declineConvId + '/save-decline',
      { token: tokenS4, body: {} });
    check('decline: partner back to none, chat not saved',
      r.data.conversation.save.status === 'none');
    r = await api('/api/state', { token: tokenS3 });
    check('requester is told the save was declined',
      r.data.conversation.save.status === 'declined' &&
      r.data.savedFriendsCount === 0);
    await api('/api/conversations/' + declineConvId + '/save-request',
      { token: tokenS3, body: {} });
    r = await api('/api/conversations/' + declineConvId + '/save-accept',
      { token: tokenS4, body: {} });
    check('re-request after decline can still be accepted',
      r.data.conversation.save.status === 'saved');
    r = await api('/api/conversations/' + declineConvId + '/unsave',
      { token: tokenS3, body: {} });
    check('unsave inside chat removes save but chat continues',
      r.data.status === 'chatting' &&
      r.data.conversation.save.status === 'none');
    r = await api('/api/conversations/' + declineConvId + '/leave',
      { token: tokenS3, body: {} });
    check('after unsave, leaving deletes as usual',
      r.data.status === 'idle' && r.data.savedFriendsCount === 0 &&
      !JSON.stringify(r.data).includes('Please save'));

    // Save-request timeout is seeded across the restart below.
    const tokenS5 = await joinUser('female', 'anyone');
    const tokenS6 = await joinUser('male', 'anyone');
    r = await startDirect(tokenS5, tokenS6);
    const timeoutConvId = r.data.conversation.id;
    await api('/api/conversations/' + timeoutConvId + '/messages',
      { token: tokenS5, body: { text: 'Answer in time?' } });
    await api('/api/conversations/' + timeoutConvId + '/save-request',
      { token: tokenS5, body: {} });

    // Legacy data from the old save/resume policy, seeded directly:
    // an ended saved chat (must be deleted), a still-active saved
    // chat (save/code fields stripped), an ended chat, a stale
    // abandoned chat, old + fresh lobby messages, and legacy saved
    // lifetime counters. Restart: startup + on-access prune enforces.
    server.kill();
    await new Promise((r2) => setTimeout(r2, 500));
    const aged = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    aged.lobby.push(
      { id: 'oldlobby1', senderId: 'seed', gender: 'other', countryCode: null,
        countryName: null, text: 'old lobby message', ts: Date.now() - 25 * 3600 * 1000 },
      { id: 'freshlobby1', senderId: 'seed', gender: 'other', countryCode: null,
        countryName: null, text: 'fresh lobby message', ts: Date.now() });
    aged.conversations.legacysavedended = {
      id: 'legacysavedended', participants: ['seed-a', 'seed-b'],
      messages: [{ id: 'legacymsg0', senderId: 'seed-a', text: 'legacy saved ended', ts: Date.now() }],
      saved: true, savedAt: Date.now(), saveRequests: { 'seed-a': true },
      codes: { 'seed-a': { hash: 'x', plain: 'HC-XXXX-XXXX-XXXX' } },
      status: 'ended', endedBy: 'seed-a',
      createdAt: Date.now(), lastActivity: Date.now(), readAt: {}, typingAt: {},
    };
    aged.conversations.legacysavedactive = {
      id: 'legacysavedactive', participants: ['seed-a', 'seed-b'],
      messages: [{ id: 'legacymsg3', senderId: 'seed-a', text: 'legacy saved active', ts: Date.now() }],
      saved: true, savedAt: Date.now(), saveRequests: { 'seed-a': true },
      codes: { 'seed-a': { hash: 'x', plain: 'HC-YYYY-YYYY-YYYY' } },
      status: 'active', endedBy: null,
      createdAt: Date.now(), lastActivity: Date.now(), readAt: {}, typingAt: {},
    };
    aged.conversations.legacyended1 = {
      id: 'legacyended1', participants: ['seed-a', 'seed-b'],
      messages: [{ id: 'legacymsg1', senderId: 'seed-a', text: 'legacy ended', ts: Date.now() }],
      status: 'ended', endedBy: 'seed-a',
      createdAt: Date.now(), lastActivity: Date.now(), readAt: {}, typingAt: {},
    };
    aged.conversations.legacyactive1 = {
      id: 'legacyactive1', participants: ['seed-a', 'seed-b'],
      messages: [{ id: 'legacymsg2', senderId: 'seed-a', text: 'legacy stale', ts: Date.now() - 3 * 24 * 3600 * 1000 }],
      status: 'active', endedBy: null,
      createdAt: Date.now() - 3 * 24 * 3600 * 1000,
      lastActivity: Date.now() - 3 * 24 * 3600 * 1000, readAt: {}, typingAt: {},
    };
    if (aged.conversations[timeoutConvId] &&
        aged.conversations[timeoutConvId].saveRequest) {
      aged.conversations[timeoutConvId].saveRequest.expiresAt =
        Date.now() - 1000; // partner never answered in 10 minutes
    }
    aged.conversations.savedexpired1 = {
      id: 'savedexpired1', participants: ['seed-a', 'seed-b'],
      messages: [{ id: 'savedmsg0', senderId: 'seed-a', text: 'saved but expired', ts: Date.now() - 3 * 24 * 3600 * 1000 }],
      saved: true, savedAt: Date.now() - 3 * 24 * 3600 * 1000,
      savedUntil: Date.now() - 24 * 3600 * 1000,
      status: 'active', endedBy: null,
      createdAt: Date.now() - 3 * 24 * 3600 * 1000,
      lastActivity: Date.now() - 3 * 24 * 3600 * 1000, readAt: {}, typingAt: {},
    };
    aged.conversations.savedvalid1 = {
      id: 'savedvalid1', participants: ['seed-a', 'seed-b'],
      messages: [{ id: 'savedmsg1', senderId: 'seed-a', text: 'saved and valid', ts: Date.now() - 36 * 3600 * 1000 }],
      saved: true, savedAt: Date.now() - 36 * 3600 * 1000,
      savedUntil: Date.now() + 12 * 3600 * 1000,
      codes: { 'seed-a': { hash: 'x', plain: 'HC-ZZZZ-ZZZZ-ZZZZ' } },
      status: 'active', endedBy: null,
      createdAt: Date.now() - 36 * 3600 * 1000,
      lastActivity: Date.now() - 36 * 3600 * 1000, readAt: {}, typingAt: {},
    };
    if (aged.lifetime) {
      aged.lifetime.totalSavedChatsEver = 5;
      for (const day of Object.values(aged.lifetime.daily || {})) day.saved = 2;
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(aged));
    server = startServer({ ADMIN_PASSWORD: 'test-admin-password', OWNER_CHECK_TOKEN: 'test-owner-token' });
    await waitHealth();
    r = await api('/api/state', { token: tokenV1 });
    check('deleted chat stays deleted after restart',
      r.data.status === 'idle' && !('savedChats' in r.data) &&
      !JSON.stringify(r.data).includes('Hello then goodbye'));
    check('lobby messages auto-expire after 1 day, fresh ones stay',
      !r.data.lobby.some((m) => m.text === 'old lobby message') &&
      r.data.lobby.some((m) => m.text === 'fresh lobby message'));
    human = await solveChallenge();
    r = await api('/api/resume', { body: { code: 'HC-XXXX-XXXX-XXXX', adult: true, ...human } });
    check('legacy resume code does not work (404)', r.status === 404);
    r = await api('/api/admin/login', { body: { password: 'test-admin-password' } });
    const expiryAdminCookie = (r.headers.get('set-cookie') || '').split(';')[0];
    r = await api('/api/admin/conversations/legacysavedended',
      { cookie: expiryAdminCookie });
    check('legacy ended saved chat deleted server-side (admin 404)', r.status === 404);
    r = await api('/api/admin/conversations', { cookie: expiryAdminCookie });
    check('legacy ended/stale/saved-ended chats pruned on startup/access',
      !(r.data.conversations || []).some((c) =>
        c.id === 'legacyended1' || c.id === 'legacyactive1' ||
        c.id === 'legacysavedended' || c.id === deletedConvId));
    await new Promise((r2) => setTimeout(r2, 1300)); // coalesced persist
    const pruned = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    check('legacy saved fields stripped; ended/stale chats gone from storage',
      !pruned.conversations.legacysavedended &&
      !pruned.conversations.legacyended1 &&
      !pruned.conversations.legacyactive1 &&
      !!pruned.conversations.legacysavedactive &&
      !('saved' in pruned.conversations.legacysavedactive) &&
      !('codes' in pruned.conversations.legacysavedactive) &&
      !JSON.stringify(pruned).includes('HC-YYYY-YYYY-YYYY') &&
      !(pruned.lifetime && 'totalSavedChatsEver' in pruned.lifetime));
    check('saved chat past 2 days auto-deleted; valid saved chat kept past idle TTL',
      !pruned.conversations.savedexpired1 &&
      !!pruned.conversations.savedvalid1 &&
      pruned.conversations.savedvalid1.saved === true &&
      !('codes' in pruned.conversations.savedvalid1) &&
      !JSON.stringify(pruned).includes('HC-ZZZZ-ZZZZ-ZZZZ'));
    r = await api('/api/state', { token: tokenS5 });
    check('save-request timeout: not saved, requester told expired',
      r.data.conversation && r.data.conversation.id === timeoutConvId &&
      r.data.conversation.save.status === 'expired' &&
      r.data.savedFriendsCount === 0);
    r = await api('/api/conversations/' + timeoutConvId + '/save-accept',
      { token: tokenS6, body: {} });
    check('accepting after timeout is rejected (bilingual)',
      r.status === 400 && /সময় শেষ|expired/.test(r.data.error || ''));
    r = await api('/api/admin/stats', { cookie: expiryAdminCookie });
    check('lifetime counters stay after retention deletions (counts only)',
      r.status === 200 && r.data.totalMessagesEver >= 13 &&
      !('totalSavedChatsEver' in r.data) && !('savedChats' in r.data));
    const countersBeforeReset = {
      totalMessagesEver: r.data.totalMessagesEver,
      totalUsersEver: r.data.totalUsersEver,
      totalChatsEver: r.data.totalChatsEver,
    };
    r = await api('/api/health');
    check('health reports storage mode (file in tests, postgres in prod)',
      r.status === 200 && r.data.ok === true && r.data.storage === 'file');

    // Redeploy/reset simulation: the whole-state document loses its
    // lifetime counters (zeroed, as after a fresh/empty instance
    // overwrote it). The dedicated lifetime store must restore the
    // maximum on restart — counters never go back to zero.
    server.kill();
    await new Promise((r2) => setTimeout(r2, 500));
    const reset = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    reset.lifetime = {
      totalMessagesEver: 0, totalUsersEver: 0, totalChatsEver: 0,
      totalReportsEver: 0, daily: {},
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(reset));
    server = startServer({ ADMIN_PASSWORD: 'test-admin-password', OWNER_CHECK_TOKEN: 'test-owner-token' });
    await waitHealth();
    r = await api('/api/admin/login', { body: { password: 'test-admin-password' } });
    const resetAdminCookie = (r.headers.get('set-cookie') || '').split(';')[0];
    r = await api('/api/admin/stats', { cookie: resetAdminCookie });
    check('lifetime counters restored from dedicated store after state reset',
      r.status === 200 &&
      r.data.totalMessagesEver >= countersBeforeReset.totalMessagesEver &&
      r.data.totalUsersEver >= countersBeforeReset.totalUsersEver &&
      r.data.totalChatsEver >= countersBeforeReset.totalChatsEver &&
      r.data.totalMessagesEver > 0);
    r = await api('/api/owner-check', { headers: { 'x-owner-token': 'test-owner-token' } });
    check('owner-check counters also survive the reset',
      r.status === 200 &&
      r.data.totalMessagesEver >= countersBeforeReset.totalMessagesEver &&
      r.data.totalUsersEver >= countersBeforeReset.totalUsersEver);

    // Owner-set floors seed last-known totals (only ever raise).
    server.kill();
    await new Promise((r2) => setTimeout(r2, 500));
    server = startServer({
      ADMIN_PASSWORD: 'test-admin-password',
      LIFETIME_MIN_MESSAGES: String(countersBeforeReset.totalMessagesEver + 7),
      LIFETIME_MIN_USERS: '1', // below current: must not lower anything
    });
    await waitHealth();
    r = await api('/api/admin/login', { body: { password: 'test-admin-password' } });
    const floorAdminCookie = (r.headers.get('set-cookie') || '').split(';')[0];
    r = await api('/api/admin/stats', { cookie: floorAdminCookie });
    check('LIFETIME_MIN_* floors raise counters, never lower them',
      r.status === 200 &&
      r.data.totalMessagesEver >= countersBeforeReset.totalMessagesEver + 7 &&
      r.data.totalUsersEver >= countersBeforeReset.totalUsersEver);

    console.log('\nAll ' + passed + ' checks passed.');
  } finally {
    server.kill();
    try { fs.unlinkSync(DATA_FILE); } catch (e) { /* already gone */ }
    try { fs.unlinkSync(DATA_FILE + '.lifetime.json'); } catch (e) { /* already gone */ }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
