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

    // Message length limit.
    r = await api('/api/conversations/' + convId + '/messages',
      { token: tokenA, body: { text: 'x'.repeat(1001) } });
    check('over-long message rejected', r.status === 400);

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

    // Resume on a "new device" (no token) with code + human check.
    human = await solveChallenge();
    r = await api('/api/resume', { body: { code: 'HC-XXXX-XXXX-XXXX', adult: true, ...human } });
    check('wrong resume code rejected', r.status === 404);
    human = await solveChallenge();
    r = await api('/api/resume', { body: { code: codeA, adult: true, ...human } });
    check('resume with correct code works', r.status === 200 && !!r.data.token);
    const tokenA2 = r.data.token;
    check('resumed chat keeps full history',
      r.data.state.conversation.messages.length === 2 &&
      r.data.state.conversation.messages[0].text === 'Hello from A 👋');
    r = await api('/api/state', { token: tokenA });
    check('old device token no longer works after resume', r.status === 401);

    // Continue the resumed chat; B sees the new message as unread.
    r = await api('/api/conversations/' + convId + '/messages',
      { token: tokenA2, body: { text: 'I am back!' } });
    check('A messages again after resume', r.data.conversation.messages.length === 3);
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
      r.data.state.conversation.messages.length === 3);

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
      r.status === 200 && r.data.totalMessages === 3 &&
      r.data.totalConversations >= 1 && r.data.savedChats === 1 &&
      r.data.reportsCount === 1 && r.data.totalIdentities >= 2 &&
      typeof r.data.online === 'number' && typeof r.data.waiting === 'number');
    check('admin session cookie rotates on use',
      /hc_admin=/.test(r.headers.get('set-cookie') || ''));

    r = await api('/api/admin/conversations', { cookie: adminCookie });
    const listed = (r.data.conversations || []).find((c) => c.id === convId);
    check('admin conversation list has details',
      !!listed && listed.messageCount === 3 && listed.saved === true &&
      listed.participantGenders.includes('female') &&
      listed.participantGenders.includes('male') && !!listed.createdAt);

    r = await api('/api/admin/conversations/' + convId, { cookie: adminCookie });
    check('admin can view conversation messages for moderation',
      r.status === 200 && r.data.conversation.messages.length === 3 &&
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
