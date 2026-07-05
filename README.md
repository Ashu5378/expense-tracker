# Ledger — Income & Expense Tracker

A full-stack web app where anyone can sign in with Google, log their
income/expenses, see a summary + chart, and where you (the admin) can see
every user and every transaction in the system.

**Stack:** Next.js 14 (App Router) · NextAuth.js (Google login) · Prisma ·
PostgreSQL · Tailwind CSS · Recharts

---

## 1. What you're getting

- `/` — landing page with "Continue with Google"
- `/dashboard` — each user's private transaction tracker (add/delete,
  income vs expense summary, category pie chart)
- `/admin` — visible only to admins: total users, total transactions,
  platform-wide income/expense totals, list of every user, and a live feed
  of everyone's recent transactions

Every user's own data is private to them. Only accounts listed in
`ADMIN_EMAILS` can see the `/admin` page.

---

## 2. One-time setup (about 15 minutes)

You'll need three free accounts. All of these are free-tier.

### A. Create a Postgres database (2 min)

Easiest option: [neon.tech](https://neon.tech) (or supabase.com, or Railway).

1. Sign up, create a new project.
2. Copy the connection string it gives you — it looks like
   `postgresql://user:pass@host/db?sslmode=require`.
3. Save it — you'll paste it as `DATABASE_URL`.

### B. Create Google OAuth credentials (5 min)

1. Go to [Google Cloud Console](https://console.cloud.google.com/) →
   create a new project (any name).
2. Go to **APIs & Services → OAuth consent screen**. Choose "External",
   fill in app name + your email, save. Add your own email as a test user
   if it stays in "Testing" mode (or publish the app to let anyone sign in).
3. Go to **APIs & Services → Credentials → Create Credentials → OAuth
   client ID**. Application type: **Web application**.
4. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/api/auth/callback/google` (for local testing)
   - `https://YOUR-DEPLOYED-DOMAIN/api/auth/callback/google` (add this
     after you deploy and know your real domain — you can edit it later)
5. Save. Copy the **Client ID** and **Client secret**.

### C. Deploy to Vercel (5 min)

1. Push this folder to a new GitHub repo (or use `vercel` CLI directly
   from this folder without GitHub).
2. Go to [vercel.com](https://vercel.com) → New Project → import the repo.
3. In **Environment Variables**, add:
   - `DATABASE_URL` → from step A
   - `NEXTAUTH_SECRET` → run `openssl rand -base64 32` locally to generate one
   - `NEXTAUTH_URL` → your Vercel URL, e.g. `https://ledger-yourname.vercel.app`
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` → from step B
   - `ADMIN_EMAILS` → your own Gmail address (this is what makes YOU the admin)
4. Deploy.
5. Go back to Google Cloud Console and add your real Vercel URL's
   callback (`https://your-app.vercel.app/api/auth/callback/google`) to
   the authorized redirect URIs from step B.4.
6. Push the database schema once (see below), then visit your site.

### D. Push the database schema

Run this once, either locally (with `DATABASE_URL` pointing at your cloud
DB in `.env`) or via Vercel's terminal/CLI:

```bash
npx prisma migrate deploy
```

If you haven't created a migration yet, run this locally first:

```bash
npx prisma migrate dev --name init
```

This creates the `User`, `Account`, `Session`, and `Transaction` tables.

---

## 3. Running locally

```bash
npm install
cp .env.example .env   # then fill in the values
npx prisma migrate dev --name init
npm run dev
```

Visit `http://localhost:3000`.

---

## 4. How the admin access works

Sign in once with the Google account listed in `ADMIN_EMAILS` — on that
first login, the app automatically promotes that user's `role` to
`ADMIN` in the database. An "Admin panel" link then appears in their
dashboard header, and `/admin` becomes accessible to them (and only them).
To add more admins later, add their email to `ADMIN_EMAILS` (comma-separated)
and have them sign in again.

---

## 5. Notes & next steps you might want

- **"Anyone can use it"**: as long as your Google OAuth consent screen is
  published (not stuck in "Testing"), any Google account can sign in.
- **Editing transactions**: currently supports add + delete; a PUT route
  already exists at `/api/transactions/[id]` if you want to wire up an
  edit form later.
- **Currency**: amounts are shown with ₹; change the symbol in
  `DashboardClient.tsx` / `AdminClient.tsx` if you'd prefer $, €, etc.
- **Recurring transactions, budgets, CSV export, monthly trend charts**
  are natural next features — ask and I can add any of them.
