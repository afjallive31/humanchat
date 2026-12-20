# HumanChat 💬

Talk to a real human, anywhere in the world. **No login. No ads.**

- Pick your gender and who you want to chat with
- Pass a quick human-vs-bot check (math question + honeypot, or Cloudflare Turnstile if configured)
- Confirm you are 18+
- Get matched with another person who is waiting
- If **both** of you agree, the chat is saved and each of you gets a **secret resume code**
  (`HC-XXXX-XXXX-XXXX`) to reopen the same chat later, on any device, right where you left off
- Next partner, block, and report are built in
- English / বাংলা interface toggle

> **Honest note on gender:** without login, nobody's gender can be verified.
> HumanChat shows each person the gender their partner *chose*, and labels it that way.
> Please choose your real gender — the site asks for honesty, it cannot enforce it.

## How it works

- One Node.js file (`server.js`), no framework, no build step. The web page is in `public/`.
- Browsers poll the server every 1.5 seconds for new messages, typing and presence.
- Identity = a random token kept in the browser's local storage. No name, email or password.
- Storage: if `DATABASE_URL` is set, state is kept in Postgres (one JSONB document —
  simple and fine for a small site). Otherwise a local `data.json` file is used (testing only).
- Unsaved chats are deleted 30 minutes after they end. Saved chats stay until a participant
  deletes them. Identities inactive for 180 days with no saved chat are removed.
- Safety built in: 18+ confirmation, report (stores the last 10 messages for review),
  block (blocked pairs are never re-matched), rate limits on joining/resuming/messaging,
  1,000-character message limit, and a warning before sending anything that looks like a
  phone number or email address.

## Run it locally

```sh
npm install   # only needed for Postgres support (the "pg" package)
npm start     # http://localhost:3000  (uses ./data.json)
npm test      # end-to-end test with two simulated users
```

Environment variables (see `.env.example`): `PORT`, `DATABASE_URL`, `TRUST_PROXY`,
`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`.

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
   chat, save the chat on both sides, leave, and resume with the code.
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
  grace period to upgrade; after that Render deletes it **and all saved chats**.
  Before day 30, pick one:
  - upgrade the database to a paid plan in Render, or
  - point `DATABASE_URL` at another Postgres (for example a free Neon database) —
    new saved chats then live there; export old data first with `pg_dump` if you want to keep it.
- Local files on Render are wiped on restart — that's why the database matters.
  Never run the public site without `DATABASE_URL`.
- **One instance only.** The app keeps state in one process synced to the database.
  Do not scale the web service to multiple instances; it is designed for a small community,
  not millions of users.

## Moderation & responsibilities

- Reports are stored in the database but there is **no admin dashboard yet**. To read them,
  open the database in Render (or `psql`) and run:
  ```sql
  SELECT jsonb_pretty(data->'reports') FROM humanchat_state WHERE id = 1;
  ```
- Messages are stored as plain text in the database (not end-to-end encrypted) so that
  saved chats can resume and reports can be reviewed. Say so in your privacy notice.
- Before promoting the site widely, add a simple **Terms / Privacy / Safety** page and a
  contact email for abuse reports, and check the laws that apply to you (anonymous chat
  with strangers attracts misuse; the 18+ gate, block and report tools help but do not
  remove your responsibility as the operator).

## Project layout

```
server.js        the whole backend (API, matching, storage)
public/          index.html, style.css, app.js (EN/বাংলা UI)
test/e2e.js      end-to-end test: two users, save, resume, report, block, restart
render.yaml      Render Blueprint (free web service + free Postgres)
package.json     start/test scripts; only dependency is "pg"
```
