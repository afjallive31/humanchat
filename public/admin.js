'use strict';
/* HumanChat owner dashboard. The admin session lives in an HttpOnly cookie
 * set by the server; no password or token is stored in the browser. */
const $ = (id) => document.getElementById(id);

async function adminApi(pathname, options = {}) {
  const res = await fetch(pathname, {
    method: options.method || (options.body ? 'POST' : 'GET'),
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong.');
    err.status = res.status;
    throw err;
  }
  return data;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// Country flag from ISO code (regional indicators), e.g. BD -> 🇧🇩.
function flagEmoji(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return '';
  return String.fromCodePoint(...[...c].map((ch) => 0x1F1E6 + ch.charCodeAt(0) - 65));
}
function countryLabel(code, name) {
  const flag = flagEmoji(code);
  return flag ? flag + ' ' + (name || String(code).toUpperCase()) : '';
}

function fmtTime(ts) {
  return ts ? new Date(ts).toLocaleString() : '—';
}

const STAT_LABELS = [
  ['online', '🟢 অনলাইনে / Online now'],
  ['totalMessagesEver', '✉️ সর্বমোট ম্যাসেজ (সবসময়) / Total messages (all time)'],
  ['totalUsersEver', '👥 সর্বমোট মানুষ (সবসময়) / Total people (all time)'],
  ['totalChatsEver', '💬 সর্বমোট চ্যাট (সবসময়) / Total chats (all time)'],
  ['totalSavedChatsEver', '💾 সেভ করা চ্যাট (সবসময়) / Saved chats (all time)'],
  ['totalReportsEver', '🚩 রিপোর্ট (সবসময়) / Reports (all time)'],
  ['bannedNow', '⛔ এখন ব্যান / Banned now'],
  ['lobbyMessages', '💬 লবি ম্যাসেজ / Lobby messages'],
  ['totalMessages', '✉️ এখন সেভ থাকা ম্যাসেজ / Messages stored now'],
  ['totalIdentities', '👥 এখন থাকা ব্যবহারকারী / Users stored now'],
];

function renderStats(stats) {
  const grid = $('statGrid');
  grid.textContent = '';
  STAT_LABELS.forEach(([key, label]) => {
    const card = el('div', 'card stat-card');
    card.appendChild(el('div', 'stat-value', String(stats[key] ?? 0)));
    card.appendChild(el('div', 'hint', label));
    grid.appendChild(card);
  });
}

function renderDaily(stats) {
  const box = $('dailyStats');
  if (!box) return;
  box.textContent = '';
  const days = (stats.daily || []).slice(-7);
  if (!days.length) {
    box.appendChild(el('p', 'hint', 'এখনো কোনো হিসাব নেই। / No daily data yet.'));
    return;
  }
  const max = Math.max(1, ...days.map((d) => d.messages || 0));
  days.forEach((d) => {
    const row = el('div', 'daily-row');
    row.appendChild(el('span', 'daily-date', d.date));
    const barWrap = el('span', 'daily-bar-wrap');
    const bar = el('span', 'daily-bar');
    bar.style.width = Math.round(((d.messages || 0) / max) * 100) + '%';
    barWrap.appendChild(bar);
    row.appendChild(barWrap);
    row.appendChild(el('span', 'daily-nums',
      '✉️ ' + (d.messages || 0) + ' · 👥 ' + (d.users || 0) + ' · 💬 ' + (d.chats || 0)));
    box.appendChild(row);
  });
  box.appendChild(el('p', 'hint',
    '✉️ ম্যাসেজ/messages · 👥 নতুন মানুষ/new people · 💬 নতুন চ্যাট/new chats'));
}

function renderConversations(conversations) {
  const list = $('convList');
  list.textContent = '';
  if (!conversations.length) {
    list.appendChild(el('p', 'hint', 'কোনো রিপোর্ট করা চ্যাট নেই। / No reported conversations.'));
    return;
  }
  conversations.forEach((conv) => {
    const btn = el('button', 'saved-item admin-conv-item');
    btn.type = 'button';
    const countries = (conv.participantCountries || [])
      .map((c) => countryLabel(c.countryCode, c.countryName)).filter(Boolean);
    const left = el('span', null,
      conv.participantGenders.join(' ↔ ') +
      (countries.length ? ' · ' + countries.join(' ↔ ') : '') +
      ' · ' + conv.messageCount + ' ম্যাসেজ/messages' +
      ' · ' + conv.status + (conv.saved ? ' · 💾 saved · ⏳ মুছে যাবে/deletes ' + fmtTime(conv.expiresAt) : ''));
    const right = el('span', 'hint', fmtTime(conv.createdAt));
    btn.append(left, right);
    btn.onclick = () => loadConversation(conv.id);
    list.appendChild(btn);
  });
}

async function loadConversation(id) {
  const { conversation } = await adminApi('/api/admin/conversations/' + id);
  $('convDetailCard').hidden = false;
  $('convDetailTitle').textContent = 'চ্যাটের ম্যাসেজ / Chat messages';
  $('convDetailMeta').textContent =
    conversation.participants.map((p) => p.gender +
      (countryLabel(p.countryCode, p.countryName)
        ? ' ' + countryLabel(p.countryCode, p.countryName) : '') +
      (p.online ? ' 🟢' : ' ⚪')).join(' ↔ ') +
    ' · ' + conversation.status + (conversation.saved ? ' · 💾 saved · ⏳ মুছে যাবে/deletes ' + fmtTime(conversation.expiresAt) : '') +
    ' · শুরু/started ' + fmtTime(conversation.createdAt) +
    ' · শেষ/last ' + fmtTime(conversation.lastActivity);
  const box = $('convMessages');
  box.textContent = '';
  if (!conversation.messages.length) {
    box.appendChild(el('div', 'system-msg', 'কোনো ম্যাসেজ নেই। / No messages.'));
  }
  const firstSender = conversation.participants[0] && conversation.participants[0].id;
  conversation.messages.forEach((m) => {
    const div = el('div', 'msg ' + (m.senderId === firstSender ? 'mine' : 'theirs'));
    const senderCountry = countryLabel(m.senderCountryCode, m.senderCountryName);
    div.appendChild(document.createTextNode(
      m.senderGender + (senderCountry ? ' ' + senderCountry : '') + ': ' + m.text));
    div.appendChild(el('span', 'time', fmtTime(m.ts)));
    box.appendChild(div);
  });
  $('convDetailCard').scrollIntoView({ behavior: 'smooth' });
}

function renderReports(reports) {
  const list = $('reportList');
  list.textContent = '';
  if (!reports.length) {
    list.appendChild(el('p', 'hint', 'কোনো রিপোর্ট নেই। / No reports.'));
    return;
  }
  reports.forEach((report) => {
    const item = el('div', 'admin-report');
    item.appendChild(el('div', null, '🚩 ' + report.reason + ' · ' + fmtTime(report.ts)));
    (report.recentMessages || []).forEach((m) => {
      item.appendChild(el('div', 'hint', m.from + ': ' + m.text));
    });
    list.appendChild(item);
  });
}

async function loadDashboard() {
  const [stats, convData, reportData] = await Promise.all([
    adminApi('/api/admin/stats'),
    adminApi('/api/admin/conversations'),
    adminApi('/api/admin/reports'),
  ]);
  renderStats(stats);
  renderDaily(stats);
  renderConversations(convData.conversations);
  renderReports(reportData.reports);
  $('loginCard').hidden = true;
  $('dashboard').hidden = false;
  $('refreshBtn').hidden = false;
  $('logoutBtn').hidden = false;
}

function showLogin(message) {
  $('dashboard').hidden = true;
  $('loginCard').hidden = false;
  $('refreshBtn').hidden = true;
  $('logoutBtn').hidden = true;
  const err = $('loginError');
  err.textContent = message || '';
  err.hidden = !message;
}

$('loginBtn').onclick = async () => {
  const password = $('adminPassword').value;
  if (!password) return showLogin('পাসওয়ার্ড দিন। / Enter the password.');
  try {
    $('loginBtn').disabled = true;
    await adminApi('/api/admin/login', { body: { password } });
    $('adminPassword').value = '';
    await loadDashboard();
  } catch (e) {
    showLogin(e.status === 404
      ? 'অ্যাডমিন চালু নেই (ADMIN_PASSWORD সেট করা হয়নি)। / Admin is not enabled.'
      : e.message);
  } finally { $('loginBtn').disabled = false; }
};
$('adminPassword').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('loginBtn').click();
});
$('backupBtn').onclick = async () => {
  const err = $('backupError');
  err.hidden = true;
  try {
    $('backupBtn').disabled = true;
    const res = await fetch('/api/admin/backup', { credentials: 'same-origin' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) return showLogin(data.error || '');
      throw new Error(data.error || 'Backup failed. / ব্যাকআপ হয়নি।');
    }
    const disposition = res.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = match ? match[1]
      : 'humanchat-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch (e) {
    err.textContent = e.message;
    err.hidden = false;
  } finally { $('backupBtn').disabled = false; }
};
$('refreshBtn').onclick = () => loadDashboard().catch((e) => showLogin(e.message));
$('logoutBtn').onclick = async () => {
  await adminApi('/api/admin/logout', { body: {} }).catch(() => {});
  showLogin('');
};

// If a valid admin cookie already exists, go straight to the dashboard.
loadDashboard().catch(() => showLogin(''));
