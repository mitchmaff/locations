# Summer 2025 Calendar

Family logistics calendar for May–August 2025. Weekly view, multi-person spans, real-time sync via Supabase.

---

## Setup

### 1. Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In the SQL editor, paste and run the contents of `supabase-schema.sql`.
3. Go to **Authentication → Users** and create one user (your shared login email + password). You can add a second for Elaina later from the same screen.
4. Go to **Project Settings → API** and copy:
   - `Project URL`
   - `anon public` key

### 2. Environment variables

Copy `.env.example` to `.env`:

```
cp .env.example .env
```

Fill in your values:

```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Local dev

```bash
npm install
npm run dev
```

### 4. Deploy to Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com](https://vercel.com), import the repo.
3. In **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy. Vercel auto-detects Vite.

That's it. The `vercel.json` handles SPA routing.

---

## How it works

**Spans** are the core unit. A span has:
- A date range (start + end)
- A location
- Who's on it: any combination of Mitch, Elaina, Kids, Bernard
- A color (auto-suggested based on who, but you pick it)
- An optional label and notes

Multiple spans can overlap on the same days — that's the point. If Mitch is in NYC and Elaina is in Boxford, those are two separate spans on the same dates.

**Creating a span**: Click any day on the calendar. The modal pre-fills that date for both start and end; adjust as needed.

**Editing a span**: Click the colored bar.

**Real-time sync**: Changes appear instantly on any open device. No refresh needed.

---

## Locations

Pre-loaded: Watertown, Boxford, Concord, Clayton, Boston, Seacoast NH, Vermont, NYC, Other.

If you need a location not on the list, pick "Other" and type it in. It saves as whatever you typed.

---

## Colors

10 colors available in the modal. The app suggests a default based on who's selected (whole family gets terracotta, just Mitch gets slate, etc.) but you can override freely.

The legend in the sidebar is derived from your actual spans — it shows each color you've used and who's associated with it.
