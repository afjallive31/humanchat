# HumanChat 💬

Talk to a real human, anywhere in the world. **No login. No ads.**

- Pick your gender
- Pass a quick human-vs-bot check (math question + honeypot, or Cloudflare Turnstile if configured) — **every time you enter**: each new page load / session must prove human again before Start Chatting, the online-people list or any chat, even with a stored identity token (the token alone unlocks nothing). Solving it issues a per-visit entry session kept in memory only, so within that visit there is no repeat check (Next / Leave / re-Start included) — but a reload or new tab asks again. The same identity (and Saved friends) return after the check
- Confirm you are 18+
- Press **Start Chatting** and you are connected **automatically** with
  someone online (longest-waiting first, then a random idle person) —
  no tap needed, no accept step. If nobody is online you wait on the
  home/lobby screen (⏳ bilingual note, up to 30 minutes) and the next
  person to press Start joins you automatically; typing in the lobby
  cancels the wait so you are never hijacked mid-sentence, and an
  ongoing chat is never hijacked either. You can also still see who is
  online (gender + country flag) and tap anyone to chat directly.
  Blocked/banned people are never auto-connected
- **Chats are deleted when you leave them — unless you both agree to save:
  then the chat is kept on HumanChat for only 2 days, in both partners'
  💾 Saved friends / বন্ধু তালিকা list (with count + expiry), and either
  partner can unsave/delete it anytime. Only a reported chat is kept
  longer, for safety review. You must be 18 or older to use this site.**
  There is no resume code and no download: 💾 Save chat in the ⋮ menu sends
  the partner an Accept/Decline request (10 minutes to answer); decline or
  timeout = not saved
- **Bottom nav — Chat / Friends / Settings** (💬 চ্যাট / 👥 বন্ধু /
  ⚙️ সেটিংস): fixed bar on every screen, active tab is a green pill,
  composer sits above it in chat, and it never shows an online
  count. **Chat** is the home/chat view (back into the active chat
  if there is one; a new incoming chat lands here). **Friends** is
  the saved-friends view — "Your friends / তোমার বন্ধু" + count,
  one row per mutually saved friend (Online/Offline, gender +
  country flag, expiry, unread badge) with a **Chat** button that
  reopens the saved chat and a ✏️ rename kept on this phone only
  (`localStorage`, default Friend 1 / বন্ধু ১…); still-going unsaved
  chats follow under "Your chats". Viewing Friends never leaves an
  active chat. **Settings** opens a panel above the bar with the
  same options as the ⋮ menus: theme, sound, language, install
  app (when offered), copy site link, Privacy, Terms. The compact
  Saved friends card stays on home too
- **Three-dot (⋮) menus hold every shortcut**: the home top bar is just the
  logo + ⋮ (🏠 Home, 💾 Save chat + 🚪 Leave chat — shown only while a chat
  is still active, named by partner gender + flag, Leave ending that chat
  from home — theme 🌙/☀️, message sound 🔊/🔇, English/বাংলা language,
  install app, 🔗 Copy site link / সাইটের লিংক কপি করুন — copies
  https://is.gd/humanchat (clipboard API + fallback, bilingual
  "Link copied / লিংক কপি হয়েছে" toast) so it can be pasted e.g. in a
  Facebook comment — Privacy, Terms); the chat ⋮ holds Home, theme,
  sound, language, copy site link, Save chat, Report, Block and
  Leave chat. Save chat is the
  mutual 2-day save above (request → partner Accept/Decline → Saved
  friends); the sound on/off choice is remembered on the device.
  Menus close on outside tap/Escape and support arrow keys.
- **Dark / light mode**: 🌙/☀️ toggle in the ⋮ menus; default follows the
  system, the choice is remembered on the device (applied pre-paint by
  `public/boot.js`, which also starts the bootstrap fetch in parallel with
  CSS/JS so the fresh human-check question is ready instantly; within
  a visit, re-Start with an unchanged gender skips the join request
  and auto-connects via one `POST /api/auto-chat`, and the SSE ticket
  is prefetched in the join response).
- **Never stuck on an old shell**: the server sends its client
  `appVersion` (hash of `public/app.js`) in every state; a tab/PWA
  running an older cached shell refreshes itself when idle, or shows a
  bilingual "new version — refresh now" banner mid-chat. The service
  worker (`humanchat-shell-v3`) is network-first/no-store for HTML and
  unversioned assets, cache-first only for versioned (`?v=<hash>`)
  assets, deletes older caches on activate, and is registered with
  `updateViaCache: 'none'` + update checks on visibility/30 min. The
  ⋮ dropdowns scroll (`max-height` + `overflow-y`) so every item —
  Home, theme, sound, language, Save, Report, Block, Leave — stays
  reachable on short screens
- Tap the small **⏭ Next / পরের জন** button left of the message box in a private chat for a fast one-tap move on:
  no confirmation and no human check again — the current chat is left
  (deleted unless mutually saved, same as Leave), then a chat with another online person
  opens automatically (idle people first, never the partner just left). If
  nobody else is online, you land on the online-people list instead
- The private-chat header is compact: small text, smaller
  green/red avatar dots, and a shorter bar — but the full
  **Chatting with Woman from 🇵🇰 Pakistan** title (and its বাংলা
  equivalent) plus the chosen-gender/online sub-line always show
  in full, wrapping to a second line on narrow phones instead of
  truncating with an ellipsis
- At the start of a private chat, a small card always shows
  **You are now chatting with a stranger. Say hi! / তুমি এখন
  একজন অপরিচিতের সঙ্গে চ্যাট করছো। হাই বলো!** The late-night
  safety tip box (never share phone number/home address, never
  meet a stranger alone) appears under it only at night in the
  visitor's own local time, **22:00–05:59**, in English or
  বাংলা; a chat left open across 22:00 / 06:00 gains or loses
  the tip on its next render. The ✕ dismisses the tip for that
  chat only (memory only, the Say hi line stays); no online
  count is shown
- When the stranger leaves, the chat stays on screen as an ended
  card instead of silently dropping home: red/green header dots,
  **Stranger left / অপরিচিত চলে গেছেন** with flag + From country
  (no online count — counts stay owner-only), a red
  **Stranger left the chat. / অপরিচিত চ্যাট ছেড়ে গেছেন।** system
  line, then **Chat over. Talk to someone new? / চ্যাট শেষ। নতুন
  কারো সাথে কথা বলবে?** with **Home** and **New chat / নতুন চ্যাট**
  side by side (New chat auto-connects with someone new, never the
  stranger who just left; nobody else online → home auto-waiting).
  The composer disappears and the ended chat is read-only. A
  full-width **🔖 Save chat** button appears below only while the
  mutual 2-day save can still work (conversation still active,
  partner there to accept) and reuses that flow — once the stranger
  has left it is hidden, because the unsaved chat is already deleted
  server-side; there is no save-on-this-phone/download. The ended
  view is only the copy already on that screen (memory only, never
  stored); chats you end yourself (leave/next/block/report) do not
  show the card
- Tap **⋮ → 🏠 Home** while chatting to visit the home page without leaving the chat;
  a "Back to chat" banner returns you. **Messaging comes first on
  home**: the join card with a big **Start Chatting / কথা শুরু করো**
  button is at the top (first on phones, hero shrinks below it),
  people online (big tap-to-chat rows) come next, and
  **💾 Saved friends (count) / বন্ধু তালিকা is a compact card below
  them** — always shown to a joined/returning user with its count even
  when it is 0 and a short empty-state line.
  Saved entries are tap-to-reopen rows (gender + flag, last talked,
  message count, ⏰ saved-until expiry, unsave ✕); still-going unsaved
  chats follow under **Your chats**. The saved banner in chat also has a
  **🏠 See on home / হোমে দেখুন** button that goes home and highlights
  the card, and the save-accept response itself already carries the
  Saved friends entry + count. Ended/expired chats are deleted, not listed
- Block and report are built in; anyone can join with anyone automatically
- Stylish product landing page: gradient/glass hero with live badge, trust
  chips and a chat preview, feature cards (no login, no ads, country flag,
  Reels, no chat history, seen receipts) and how-it-works steps — system fonts
  and inline SVG/CSS only, no external assets, mobile-first
- Installable as an app (PWA): add it to the home screen; the service
  worker caches the static shell only, never chat/API data
- ✓ sent / ✓✓ seen receipts
- Quote-reply / কোট-রিপ্লাই: swipe right, use the ↩ button, or the ↩
  in the reaction picker to reply to a specific message (Messenger style). The
  composer shows the quoted message with a cancel ✕; the sent bubble
  shows the quote above the reply text, labelled **Stranger / অপরিচিত**
  for the other person and **You / তুমি** for your own message (no
  partner/gender label; the country flag stays in the chat header /
  lobby message meta), and tapping the quote scrolls
  to and highlights the original. Works in private chat and the lobby.
  The server validates `replyToId` against the same conversation/lobby
  (invalid ids are ignored) and stores a snippet snapshot, so the quote
  survives history caps; sender identity ids are never exposed
- Reactions / রিএকশন: double-tap a partner's message for an instant
  ❤️ with a pop animation (double-tap again removes it), or tap /
  long-press (or its ☺ button) for a floating glass pill picker
  ❤️ 😂 😮 😢 👍 above the bubble — the badge pill overlaps the bubble
  corner and both sides see it instantly via SSE. Picking another
  emoji changes your reaction; picking the same one again (or ✕)
  removes it. Works in private chat and the lobby (others' messages).
  Stored on the message itself (one per person, aggregated
  `{emoji, count, mine}` to clients, never who reacted), so reactions
  are deleted together with the chat on leave/block/report, or with
  the lobby message after 1 day. Swipe-right / ↩ still quote-replies,
  and the picker carries a ↩ reply option too
- Lobby / লবি: a public chat on the home screen after joining, so people
  can talk with everyone who is online. Latest 30 messages shown, gender +
  country flag per message, same phone/photo/email/profanity/spam filters
  and rate limit as private chat, realtime via SSE/polling. A private chat
  hides the lobby; it returns on the home screen. Lobby messages **auto-expire
  after 1 day**, stored lobby history is capped at 200 messages, and the admin
  dashboard shows the lobby message count
- Country flag: each person sees which country their partner is messaging
  from (flag + country name in the chat header and current-chats list;
  also in the admin dashboard). Country comes from CDN/proxy headers
  (`cf-ipcountry`, `x-vercel-ip-country`, `x-country-code`) when present,
  otherwise a free ip-api.com lookup of the client IP (first
  `x-forwarded-for` entry), cached per IP with a short timeout and silent
  failure. The IP itself is never stored on the identity or shown to anyone.
  Set `COUNTRY_LOOKUP=off` to disable the IP lookup (headers still work)

> **Honest note on gender:** without login, nobody's gender can be verified.
> HumanChat shows each person the gender their partner *chose*, and labels it that way.
> Please choose your real gender — the site asks for honesty, it cannot enforce it.

## How it works

- One Node.js file (`server.js`), no framework, no build step. The web page is in `public/`.
- Replies are instant: the server pushes direct-chat/message/typing/leave
  events over Server-Sent Events (`GET /api/events`) the moment they happen,
  with a 25-second heartbeat so proxies keep the stream open and multiple
  tabs per person supported. EventSource cannot send an Authorization
  header, so the browser first fetches a short-lived (60s), single-use
  ticket (`POST /api/events/ticket`, Bearer-authenticated) — the long-lived
  identity token never appears in a URL. If SSE fails or disconnects, the
  client automatically falls back to adaptive polling (about every 1.5
  seconds while chatting, slower when idle) and
  reconnects SSE with backoff; while SSE is live, polling relaxes to a
  30-second safety net. Pushed/poll payloads send only messages newer than
  the last one seen (incremental), new messages are appended to the DOM
  instead of re-rendering the whole list, and your own message appears
  instantly as a pending (🕐) bubble that is reconciled with the confirmed
  message (echoed `clientId`) instead of duplicating. First paint needs one `/api/bootstrap`
  round trip; joining is a single request, and tapping **Start Chatting**
  shows an instant joining spinner + people/lobby skeleton (optimistic UI)
  while it runs — presence pushes to other clients are deferred/coalesced
  after the join response, so joining never waits on everybody else's
  screen. Static files are preloaded and
  gzip-compressed and served under versioned URLs (`/app.js?v=<hash>`) with
  one-year immutable caching, so repeat visits load almost instantly.
  Polling/typing never write to the database — persistence is coalesced to
  at most one snapshot per second and only on real changes. How many people
  counts are **not public** — only the owner sees those counts, in the
  admin dashboard. (Joined users do see the online-people list itself:
  gender, country flag and online/busy status, so they can tap to chat.)
- Identity = a random token kept in the browser's local storage. No name, email or password.
- Storage: if `DATABASE_URL` is set, state is kept in Postgres (one JSONB document —
  simple and fine for a small site). Otherwise a local `data.json` file is used (testing only;
  on a hosted service that file is ephemeral and resets on every redeploy — the server
  logs a loud warning, and `GET /api/health` reports `"storage":"postgres"|"file"` so you
  can verify which mode production is actually in).
- Retention: chats are **deleted when you leave**, unless **both partners
  agreed to save** (`save-request` → partner `save-accept` within 10
  minutes; `save-decline`/timeout = not saved). A saved chat is kept on the
  site for **only 2 days** from agreement (`savedUntil`), survives leaving,
  reopens from Saved friends, and auto-deletes after 2 days; either partner
  can `unsave` anytime (inside the chat it removes the save, from Saved
  friends it deletes for both). Block / report+block / auto-ban delete even
  a saved chat. An unsaved chat abandoned unused for 1 day is removed too.
  There is no resume code (`/api/resume` returns 404) and no download save;
  legacy saved chats without a valid `savedUntil` are deleted if ended
  (save/code fields stripped if still active). Expiry is enforced by a 60-second cleanup timer,
  at startup, and on every API access. Lobby messages auto-expire after 1 day
  (cap 200 stored). Only a reported chat is kept, for safety review (report
  snapshot, last 10 messages); lifetime counters are counts only. Identities
  inactive for
  180 days with no conversations at all are removed. Each chat keeps at most the
  latest 2,000 messages.
- Safety built in: 18+ confirmation, report (stores the last 10 messages for review),
  block (blocked pairs cannot start a chat again and are hidden from each
  other's online list), rate limits on joining/messaging,
  1,000-character message limit. Reels/short-video links (Facebook, Instagram, YouTube
  Shorts, TikTok) may be shared and render as a tappable card; phone numbers (including
  Bengali digits), email addresses, and photos (image links/data URLs — there is no
  upload feature) are blocked server-side. Obvious abusive profanity (English, Bengali
  script and common Bengali transliteration) and spam links (link shorteners, repeated
  links, many links at once, money/giveaway pitches with a link) are also blocked
  server-side with a bilingual message; ordinary conversation and reels links are
  unaffected. Reports from **3 distinct partners** temporarily ban that identity from
  starting chats / messaging for **24 hours** (duplicate reports from one person never stack;
  after a served ban, fresh reports are needed to re-trigger). The admin dashboard
  shows how many people are banned now.
- Seen receipts: a stylish pill badge under your last message — grey single
  check + "পাঠানো হয়েছে / Sent", flipping with a pop animation to a blue
  gradient double check + "দেখেছেন / Seen" once your partner has read it,
  updated instantly over SSE.
- PWA: `manifest.webmanifest` + `sw.js` + PNG/SVG logo icons make HumanChat
  installable (standalone, home-screen icon, install button when the browser
  offers it). The service worker caches the **static shell only** — HTML is
  network-first, versioned JS/CSS is cache-first — and never caches `/api/*`,
  `/admin`, or any chat data, so realtime delivery and deploy freshness are
  unaffected.

## Run it locally

```sh
npm install   # only needed for Postgres support (the "pg" package)
npm start     # http://localhost:3000  (uses ./data.json)
npm test      # end-to-end test with two simulated users
```

Environment variables (see `.env.example`): `PORT`, `DATABASE_URL`, `TRUST_PROXY`,
`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `ADMIN_PASSWORD`, `CHALLENGE_SECRET` (optional),
`OWNER_CHECK_TOKEN` (optional, enables `GET /api/owner-check`),
`LIFETIME_MIN_MESSAGES`/`_USERS`/`_CHATS`/`_REPORTS` (optional counter floors).

## Owner admin dashboard

Only the site owner can see site totals and moderation details:

1. Set a long, unique **`ADMIN_PASSWORD`** environment variable on the web service
   (Railway/Render dashboard → service → Variables/Environment), then redeploy/restart.
   Never commit the password to GitHub or put it in `render.yaml`.
2. Open **`/admin`** on your site (e.g. `https://your-site.example/admin`) and sign in
   with that password.
3. The dashboard (বাংলা + English) shows: how many people are **online**,
   total users, total chats, **total messages**, and reports. Review is
   **report-only**: it lists only conversations somebody reported (created time,
   status, participant genders, message count) and lets the owner open
   those messages, plus the reports list with their snapshots. Chats nobody reported
   are not listed and their messages cannot be opened from the dashboard or API.

Security notes:

- If `ADMIN_PASSWORD` is **not set, the admin API is completely disabled** (`/api/admin/*`
  returns 404) — nobody can sign in.
- The password is checked in constant time. Login attempts are rate-limited
  (5 per 15 minutes per IP).
- Sign-in sets a signed, expiring (2-hour, rotating/sliding) session token in an
  **HttpOnly, SameSite=Strict** cookie (`Secure` on HTTPS). Changing `ADMIN_PASSWORD`
  invalidates all existing admin sessions; logging out revokes that session.
- The dashboard shows all-time lifetime counters (messages, people, chats,
  reports, plus a last-30-days daily breakdown) that only ever increase — deleting a
  chat never lowers them — alongside currently-stored counts and online count.
  The counters also live in their **own store** (Postgres table `humanchat_lifetime`,
  or a `data.json.lifetime.json` sidecar in local-file mode), separate from the
  whole-state document. Every load and every write max-merges them, and the old
  instance no longer overwrites state on shutdown during a redeploy, so a stale or
  empty instance can never reset the totals to zero. If totals were ever lost before
  this protection existed, seed the last known values with the optional floor
  variables `LIFETIME_MIN_MESSAGES`, `LIFETIME_MIN_USERS`, `LIFETIME_MIN_CHATS`,
  `LIFETIME_MIN_REPORTS` (they only ever raise the counters).
- The public home page carries a privacy note saying chats are not end-to-end
  encrypted and only reported chats may be reviewed for safety, with action taken
  against anyone found guilty. Keep that note if you change the home page.

### Owner visitor-check endpoint

`GET /api/owner-check` returns aggregate counts only — `online`, `waiting`,
`totalMessagesEver`, `totalUsersEver`, `totalChatsEver`, and `lastMessageAt`
(epoch ms of the latest message, or `null`) — with no personal data and no
message content. It exists so the owner's notifier can tell when visitors
arrive. Set **`OWNER_CHECK_TOKEN`** to a long random value to enable it and
send that value as the `x-owner-token` header (preferred) or `?token=` query.
If the variable is unset or the token is wrong (checked in constant time),
the endpoint returns 404. Never commit the real token.

### Backup & restore

The dashboard has a **⬇️ ব্যাকআপ ডাউনলোড / Download backup** button
(`GET /api/admin/backup`, same owner-only admin session as the rest of the
dashboard; rate-limited, `no-store`, never public). It downloads
`humanchat-backup-YYYY-MM-DD.json` containing the state: identities
(tokens only as stored hashes), conversations, reports, queue and the
lifetime counters. Report-only review applies here too: message contents of
conversations nobody reported (and lobby messages) are stripped from the
backup, so restoring it does not bring those messages back. **Keep backup
files private anyway — they contain reports and identity hashes.**
Download one regularly (e.g. weekly) and before changing hosting, since the
free database/hosting can expire.

To restore manually (stop the service first, and take a fresh backup of the
current state before overwriting anything):

- **Local file storage:** extract the `state` object into the data file and
  start with it, e.g.
  ```sh
  node -e "const fs=require('fs');const b=JSON.parse(fs.readFileSync('humanchat-backup-YYYY-MM-DD.json','utf8'));fs.writeFileSync('data.json',JSON.stringify(b.state))"
  DATA_FILE=./data.json npm start
  ```
- **Postgres (`DATABASE_URL`):** write the same `state` object back into the
  single state row with the bundled `pg` package:
  ```sh
  DATABASE_URL='postgres://…' node -e "
  const fs=require('fs');const {Pool}=require('pg');
  const b=JSON.parse(fs.readFileSync('humanchat-backup-YYYY-MM-DD.json','utf8'));
  (async()=>{const p=new Pool({connectionString:process.env.DATABASE_URL});
  await p.query('CREATE TABLE IF NOT EXISTS humanchat_state (id INT PRIMARY KEY, data JSONB NOT NULL)');
  await p.query('INSERT INTO humanchat_state (id,data) VALUES (1,\$1::jsonb) ON CONFLICT (id) DO UPDATE SET data=EXCLUDED.data',[JSON.stringify(b.state)]);
  await p.end();console.log('restored');})()"
  ```
  Then redeploy/restart the web service so it loads the restored state.

## Launch it publicly on Render (free)

You need two free accounts: **GitHub** and **Render**. No card is required for the free tier.

1. **Put the code on GitHub**
   - Create a GitHub account if you don't have one, then create a new repository named `humanchat`
     (private is fine).
   - Upload **the contents of this folder** to the repository (GitHub web upload works:
     "Add file → Upload files"), or from a terminal:
     ```sh
     git init && git add . && git commit -m "HumanChat"
     git branch -M main
     git remote add origin https://github.com/YOUR-USERNAME/humanchat.git
     git push -u origin main
     ```
2. **Deploy on Render**
   - Sign up at [render.com](https://render.com) with your GitHub account.
   - Click **New + → Blueprint**, select the `humanchat` repository, and click **Apply**.
     The included `render.yaml` creates everything for you:
     a free web service (`humanchat`) and a free Postgres database (`humanchat-db`),
     already wired together with `DATABASE_URL`.
   - Wait for the first deploy to finish (a few minutes), then open the service URL
     Render shows you, like `https://humanchat-xxxx.onrender.com`.
3. **Test it** in two different browsers (or phone + computer): join as two people,
   chat, then leave — an unsaved chat is deleted and cannot be reopened;
   try ⋮ → Save chat and accept on the other side to keep it 2 days.
4. **Share the link.** That's the public website. Anyone in the world can open it.

Manual alternative (without Blueprint): create a free **Postgres** database and a free
**Web Service** from the repo (build command `npm install`, start command `npm start`),
then set environment variables `DATABASE_URL` (the database's *internal* connection string)
and `TRUST_PROXY=1` on the web service.

### Optional: your own domain
In Render: web service → **Settings → Custom Domains**, add e.g. `humanchat.example.com`,
then create the DNS record Render shows at your domain registrar. A domain itself costs
money from a registrar; the `onrender.com` address is free forever.

### Optional: stronger human check (recommended before promoting widely)
The built-in math question stops simple bots, but a determined bot can solve it.
Cloudflare Turnstile is free and much stronger:
1. Create a Turnstile widget at dash.cloudflare.com → Turnstile, with your site's hostname.
2. In Render: web service → **Environment**, add `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET`.
3. Redeploy. The math question is automatically replaced by Turnstile.

## Free-tier limitations (important)

- **The free web service sleeps** after 15 minutes without visitors. The next visitor
  waits up to about a minute while it wakes up. It includes 750 free instance-hours/month.
- **The free Render Postgres database expires 30 days after creation**, with a 14-day
  grace period to upgrade; after that Render deletes it **and all stored data**.
  Before day 30, pick one:
  - upgrade the database to a paid plan in Render, or
  - point `DATABASE_URL` at another Postgres (for example a free Neon database) —
    new data then lives there; export old data first with `pg_dump` if you want to keep it.
- Local files on Render are wiped on restart — that's why the database matters.
  Never run the public site without `DATABASE_URL`.
- **One instance only.** The app keeps state in one process synced to the database.
  Do not scale the web service to multiple instances; it is designed for a small community,
  not millions of users.

## Language, human check & notifications

- The UI defaults to the visitor's browser language (বাংলা for `bn`, otherwise
  English); the prominent 🌐 toggle in the header switches anytime and the
  choice is remembered. Server error messages are bilingual (বাংলা + English).
- The math human check is required on every entry (see above) and is a stateless HMAC-signed challenge (10-minute TTL),
  so correct answers stay valid across restarts/redeploys. The signing secret
  is generated once and kept in the persisted state, or set `CHALLENGE_SECRET`.
- On a new direct chat / new message there is a gentle beep (after the first tap, per
  browser autoplay rules) and the tab title flashes while the tab is hidden.
  The beep can be turned off/on with 🔊/🔇 in either ⋮ menu; the choice is
  remembered on the device (`hc_sound`).
- Share preview: Open Graph/Twitter meta tags with `/og.svg` (some platforms
  prefer PNG previews; the SVG works where supported) and `theme-color`.

## Moderation & responsibilities

- Reports — and only the conversations somebody reported — are visible to the
  owner in the **admin dashboard** at `/admin` (set `ADMIN_PASSWORD` first — see
  "Owner admin dashboard" above). Unreported chats cannot be read there.
  Direct database access also works if ever needed:
  ```sql
  SELECT jsonb_pretty(data->'reports') FROM humanchat_state WHERE id = 1;
  ```
- Messages pass through the server as plain text (not end-to-end encrypted) while
  a chat is going; chats are deleted on leaving unless both partners agreed
  to the 2-day save, and only reported chats are kept longer, for safety
  review (admin/backup stay report-only: unreported saved chats are not
  readable there). Say so in your privacy notice.
- Bilingual **Privacy** (`/privacy`) and **Terms** (`/terms`) pages are included and
  linked from the home ⋮ menu; review them and check the laws that apply to you (anonymous chat
  with strangers attracts misuse; the 18+ gate, block and report tools help but do not
  remove your responsibility as the operator).
- **SEO**: `/sitemap.xml` (home, privacy, terms) referenced from `robots.txt`, plus
  bilingual meta description/keywords, canonical links and JSON-LD `WebSite` data on
  the home page, so search engines can index HumanChat by name. Canonical/sitemap URLs
  use `https://humanchat-production.up.railway.app/` — update them if the domain changes.

## Project layout

```
server.js        the whole backend (API, direct chat, storage, admin API)
public/          index.html, style.css, app.js (EN/বাংলা UI); privacy.html, terms.html, robots.txt, sitemap.xml, og.svg; manifest.webmanifest, sw.js, icon-192.png, icon-512.png (PWA); admin.html + admin.js (owner dashboard at /admin)
test/e2e.js      end-to-end test: two users, mutual 2-day save, deletion, report, block, restart, admin dashboard
render.yaml      Render Blueprint (free web service + free Postgres)
package.json     start/test scripts; only dependency is "pg"
```
