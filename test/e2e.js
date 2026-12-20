'use strict';
/* End-to-end test: two simulated users through the real HTTP API.
 * Covers human check, 18+ gate, matching, messaging, mutual save,
 * resume code (incl. after a server restart), report and block. */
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
    env: { ...process.env, PORT: String(PORT), DATA_FILE, DATABASE_URL: '', ADMIN_PASSWORD: '', ...extraEnv },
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

async function api(pathname, { token, body, cookie } = {}) {
  const res = await fetch(BASE + pathname, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, headers: res.headers };
}

async function solveChallenge() {
  const { data } = await api('/api/challenge', { body: {} });
  const m = data.question.match(/(\d+)\s*([+−×])\s*(\d+)/);
  const a = Number(m[1]); const b = Number(m[3]);
  const answer = m[2] === '+' ? a + b : m[2] === '−' ? a - b : a * b;
  return { challengeId: data.challengeId, answer };
}

async function joinUser(gender, wantGender) {
  const human = await solveChallenge();
  const { status, data } = await api('/api/join', {
    body: { gender, wantGender, adult: true, ...human },
  });
  if (status !== 200) throw new Error('join failed: ' + JSON.stringify(data));
  return data.token;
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
    check('home page shows no online/waiting counts',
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

    // Chat menu: anchored dropdown under the ⋮ button, hidden by default.
    // (Regression: display:flex on .chat-menu used to override [hidden],
    // leaving Report/Block/Leave floating over the messages.)
    check('chat menu is a hidden dropdown anchored to the menu button',
      /class="menu-wrap"[\s\S]*id="menuBtn"[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"[\s\S]*id="chatMenu"[^>]*role="menu"[^>]*hidden/.test(homeHtml));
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
    check('chat menu [hidden] wins and menu anchors under the button',
      /\.chat-menu\[hidden\] \{ display: none !important; \}/.test(css) &&
      /\.menu-wrap \{ position: relative;/.test(css) &&
      /\.chat-menu \{[^}]*position: absolute; right: 0; top: calc\(100% \+ 8px\);/.test(css));
    // Home navigation + old friends: Home button in the chat header,
    // back-to-chat banner and friends card on the home screen.
    check('home button, back-to-chat banner and old-friends card exist',
      /id="homeBtn"[^>]*aria-label="Home \/ হোম"[^>]*>🏠/.test(homeHtml) &&
      /id="backToChatBanner"[^>]*hidden[\s\S]*id="backToChatBtn"/.test(homeHtml) &&
      /id="friendsCard"[^>]*hidden[\s\S]*data-i18n="oldFriends"[\s\S]*id="friendsList"/.test(homeHtml));
    check('app.js has home navigation and Bengali friends labels',
      /homeOverride/.test(appJs) &&
      /পুরান বন্ধু/.test(appJs) && /চ্যাটে ফিরুন/.test(appJs) &&
      /params\.set\('home', '1'\)/.test(appJs));

    // Human check + 18+ gate reject bad joins.
    let human = await solveChallenge();
    r = await api('/api/join', { body: { gender: 'female', adult: false, ...human } });
    check('under-18 / unconfirmed join rejected', r.status === 400);
    human = await solveChallenge();
    r = await api('/api/join', {
      body: { gender: 'female', adult: true, challengeId: human.challengeId, answer: 99999 },
    });
    check('wrong human-check answer rejected', r.status === 400);

    // Two users join and match.
    const tokenA = await joinUser('female', 'anyone');
    const tokenB = await joinUser('male', 'anyone');
    check('both users joined without login', !!tokenA && !!tokenB);

    r = await api('/api/queue', { token: tokenA, body: {} });
    check('user A waits in queue', r.data.status === 'waiting');
    check('public state exposes no online/waiting counts',
      !('online' in r.data) && !('waiting' in r.data));
    r = await api('/api/queue', { token: tokenB, body: {} });
    check('user B matched immediately', r.data.status === 'chatting');
    const convId = r.data.conversation.id;
    check('B sees partner gender as chosen (female)', r.data.conversation.partner.gender === 'female');
    r = await api('/api/state', { token: tokenA });
    check('user A now chatting with a male partner',
      r.data.status === 'chatting' && r.data.conversation.partner.gender === 'male');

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
    // Going home mid-chat (?home=1) lists old friends without leaving.
    r = await api('/api/state?home=1', { token: tokenA });
    check('home state mid-chat lists the current partner as a friend',
      r.data.status === 'chatting' &&
      r.data.friends.length === 1 &&
      r.data.friends[0].partnerGender === 'male' &&
      r.data.friends[0].messageCount === 2 &&
      r.data.friends[0].saved === false &&
      r.data.friends[0].status === 'active' &&
      typeof r.data.friends[0].lastActivity === 'number');

    // Performance: incremental poll sends only messages after the cursor.
    const lastMsgId = r.data.conversation.messages[r.data.conversation.messages.length - 1].id;
    r = await api('/api/state?conv=' + convId + '&since=' + lastMsgId, { token: tokenA });
    check('incremental poll with no new messages is tiny/partial',
      r.data.conversation.messagesPartial === true &&
      r.data.conversation.messages.length === 0 &&
      r.data.conversation.messageCount === 2 &&
      r.data.savedChats.length === 0);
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
    check('over-long message rejected', r.status === 400);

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

    // Mutual save: one side alone is not enough.
    r = await api('/api/conversations/' + convId + '/save', { token: tokenA, body: {} });
    check('save with only A agreeing does not save yet',
      r.data.conversation.saved === false && r.data.conversation.iRequestedSave === true);
    r = await api('/api/state', { token: tokenB });
    check('B sees partner wants to save', r.data.conversation.partnerRequestedSave === true);
    r = await api('/api/conversations/' + convId + '/save', { token: tokenB, body: {} });
    check('save completes when B also agrees', r.data.conversation.saved === true);
    const codeB = r.data.conversation.myResumeCode;
    check('B receives a resume code', /^HC-/.test(codeB || ''));
    r = await api('/api/state', { token: tokenA });
    const codeA = r.data.conversation.myResumeCode;
    check('A receives a different resume code', /^HC-/.test(codeA || '') && codeA !== codeB);
    await api('/api/conversations/' + convId + '/save/ack', { token: tokenA, body: {} });
    r = await api('/api/state', { token: tokenA });
    check('code hidden after acknowledgement', r.data.conversation.myResumeCode === null);

    // A leaves; chat stays saved and listed.
    r = await api('/api/conversations/' + convId + '/leave', { token: tokenA, body: {} });
    check('A leaves, saved chat listed on home',
      r.data.status === 'idle' && r.data.savedChats.length === 1);
    check('old friends list shows the saved, ended chat on home',
      r.data.friends.length === 1 &&
      r.data.friends[0].id === convId &&
      r.data.friends[0].saved === true &&
      r.data.friends[0].status === 'ended' &&
      r.data.friends[0].messageCount === 8);

    // Resume on a "new device" (no token) with code + human check.
    human = await solveChallenge();
    r = await api('/api/resume', { body: { code: 'HC-XXXX-XXXX-XXXX', adult: true, ...human } });
    check('wrong resume code rejected', r.status === 404);
    human = await solveChallenge();
    r = await api('/api/resume', { body: { code: codeA, adult: true, ...human } });
    check('resume with correct code works', r.status === 200 && !!r.data.token);
    const tokenA2 = r.data.token;
    check('resumed chat keeps full history',
      r.data.state.conversation.messages.length === 8 &&
      r.data.state.conversation.messages[0].text === 'Hello from A 👋');
    r = await api('/api/state', { token: tokenA });
    check('old device token no longer works after resume', r.status === 401);

    // Continue the resumed chat; B sees the new message as unread.
    r = await api('/api/conversations/' + convId + '/messages',
      { token: tokenA2, body: { text: 'I am back!' } });
    check('A messages again after resume', r.data.conversation.messages.length === 9);
    await api('/api/conversations/' + convId + '/leave', { token: tokenB, body: {} });
    r = await api('/api/state', { token: tokenB });
    check('B sees unread count on saved chat',
      r.data.savedChats.length === 1 && r.data.savedChats[0].unread >= 1);

    // Report + block.
    r = await api('/api/conversations/' + convId + '/report',
      { token: tokenB, body: { reason: 'Spam or scam', block: true } });
    check('B reports and blocks A', r.status === 200);
    // Blocked pair must not be matched again.
    await api('/api/queue', { token: tokenA2, body: {} });
    r = await api('/api/queue', { token: tokenB, body: {} });
    check('blocked users are not re-matched', r.data.status === 'waiting');
    await api('/api/queue/leave', { token: tokenA2, body: {} });
    await api('/api/queue/leave', { token: tokenB, body: {} });

    // Persistence across a server restart (local file fallback).
    server.kill();
    await new Promise((r2) => setTimeout(r2, 600));
    server = startServer();
    await waitHealth();
    human = await solveChallenge();
    r = await api('/api/resume', { body: { code: codeB, adult: true, ...human } });
    check('saved chat survives server restart', r.status === 200 &&
      r.data.state.conversation.messages.length === 9);

    // Owner admin dashboard (enabled via ADMIN_PASSWORD, test-only value).
    server.kill();
    await new Promise((r2) => setTimeout(r2, 600));
    server = startServer({ ADMIN_PASSWORD: 'test-admin-password' });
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
    check('admin stats include totals (messages, chats, saved, reports)',
      r.status === 200 && r.data.totalMessages === 9 &&
      r.data.totalConversations >= 1 && r.data.savedChats === 1 &&
      r.data.reportsCount === 1 && r.data.totalIdentities >= 2 &&
      typeof r.data.online === 'number' && typeof r.data.waiting === 'number');
    check('admin session cookie rotates on use',
      /hc_admin=/.test(r.headers.get('set-cookie') || ''));

    r = await api('/api/admin/conversations', { cookie: adminCookie });
    const listed = (r.data.conversations || []).find((c) => c.id === convId);
    check('admin conversation list has details',
      !!listed && listed.messageCount === 9 && listed.saved === true &&
      listed.participantGenders.includes('female') &&
      listed.participantGenders.includes('male') && !!listed.createdAt);

    r = await api('/api/admin/conversations/' + convId, { cookie: adminCookie });
    check('admin can view conversation messages for moderation',
      r.status === 200 && r.data.conversation.messages.length === 9 &&
      r.data.conversation.messages[0].text === 'Hello from A 👋');

    r = await api('/api/admin/reports', { cookie: adminCookie });
    check('admin reports list', r.status === 200 && r.data.reportsCount === 1 &&
      r.data.reports[0].reason === 'Spam or scam');

    r = await api('/api/admin/logout', { cookie: adminCookie, body: {} });
    check('admin logout', r.status === 200);
    r = await api('/api/admin/stats', { cookie: adminCookie });
    check('admin session no longer works after logout', r.status === 401);

    console.log('\nAll ' + passed + ' checks passed.');
  } finally {
    server.kill();
    try { fs.unlinkSync(DATA_FILE); } catch (e) { /* already gone */ }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
