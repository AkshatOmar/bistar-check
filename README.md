# BistarCheck — Greater Noida bed-bug report registry

**Shift karne se pehle, bistar check karo.**

Students and tenants check dated bed-bug reports for PGs, hostels, societies and
rented places in Greater Noida before shifting — and report places where they
found bed bugs. Reports are moderated before going public; owners can submit
treatment proof to earn a Treated / Resolved badge.

> Working name: **BistarCheck** (not finally confirmed). Rename in one place:
> `lib/site.ts`.

## Stack

- **Next.js (App Router) + TypeScript + Tailwind CSS** — full-stack, no separate backend
- **Supabase** — Postgres, Google OAuth, private Storage buckets, Row Level Security
- **Leaflet + OpenStreetMap** — status pins, no API key
- **Zod** validation, **Cloudflare Turnstile** (optional, recommended) anti-spam
- **Vercel** hosting

## Demo mode (no credentials needed)

With no Supabase env vars set, the app runs fully on **clearly-labelled
fictional sample data** (banner on every page): search, filters, place pages,
map, report/dispute forms and the admin queue all simulate, and nothing is
saved. This is how the build is verified before accounts exist.

```bash
npm install
npm run dev        # http://localhost:3000  (demo mode)
npm run lint
npm run typecheck
npm run build
```

## Go-live setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com) (free tier is fine to start).
2. **SQL Editor → run** `supabase/migrations/001_init.sql`
   (tables, `place_summary` view, triggers, RLS, column grants protecting
   reporter identity, private storage buckets + policies).
3. Optionally run `supabase/seed/sample_seed.sql` on a **staging** project only —
   it inserts fictional sample places. Never seed production with it.
4. **Authentication → Providers → Google**: enable it and add your Google OAuth
   client ID/secret (create them in Google Cloud Console; authorised redirect
   URI is shown on the Supabase provider page).
5. **Authentication → URL Configuration**:
   - Site URL: your production URL (e.g. `https://bistarcheck.in`)
   - Redirect URLs: `http://localhost:3000/auth/callback` and
     `https://<your-domain>/auth/callback`
6. **Project Settings → API**: copy the project URL, `anon` key and
   `service_role` key into your env vars (below).

### 2. Environment variables

Copy `.env.example` to `.env.local` for local dev, and set the same in Vercel:

| Variable | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server | Public anon key (RLS protects data) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Required for admin moderation, my-reports, dispute intake, rate-limit checks, signed photo URLs. Never prefix with `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | client + server | e.g. `https://bistarcheck.in`, no trailing slash |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | client | Optional; widget on report/dispute forms |
| `TURNSTILE_SECRET_KEY` | server only | If set, submissions must pass Turnstile |
| `NEXT_PUBLIC_DEMO_MODE` | client | `true` forces demo mode even with Supabase vars |

Leaving the Supabase vars blank keeps demo mode on.

### 3. Make yourself admin

Log in once with Google (this creates your `profiles` row), then in the
Supabase SQL Editor:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

Reload — the Admin link and `/admin` queues unlock.

### 4. Seed the real directory

Add 50–100 publicly-listed PGs/hostels around Knowledge Park and Pari Chowk
(name + sector + coordinates, no claims about them) using the template in
`supabase/seed/sample_seed.sql` or the Supabase table editor
(`is_published = true`). A searchable directory is useful on day one.

### 5. Turnstile (recommended before public launch)

Create a widget at Cloudflare → Turnstile for your domain, then set
`NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`. Report and dispute
submissions are verified server-side when the secret is present.

### 6. Deploy on Vercel

1. Push this repo to GitHub.
2. Vercel → **Add New Project** → import the repo (framework preset: Next.js,
   no custom build settings needed).
3. Add all env vars from step 2 (Production + Preview as needed).
4. Deploy, then attach your domain (e.g. `bistarcheck.in`) under
   **Settings → Domains** and update DNS at your registrar.
5. Update Supabase Auth Site URL + redirect URLs and `NEXT_PUBLIC_SITE_URL`
   to the final domain, then redeploy.

## How it works

- **Status is derived, never stored** — the `place_summary` SQL view computes
  `no_reports / reported / multiple_reports / old_report / resolved` from
  approved report dates (90-day freshness window) and treatment proof.
- **Nothing public without moderation** — reports and disputes start
  `pending`; admins approve/reject in `/admin`, with an audit log
  (`moderation_actions`). Approving a report publishes a newly suggested place
  and its evidence photos.
- **Reporter privacy** — `reporter_id` has no SELECT grant for anon/authenticated
  roles; public pages only say “Reported by a tenant”. Photos are compressed
  and EXIF/GPS-stripped in the browser, stored in the private
  `report-evidence` bucket, and shown via short-lived signed URLs after approval.
- **Owner disputes** — submitted via `/api/disputes` (Turnstile + service role,
  owners don't need accounts); proof goes to the private `dispute-proofs`
  bucket; contact email is never public. Approving sets the place
  Treated / Resolved with the treatment date; history stays visible.
- **Rate limits** — max 3 reports/day/user, one report per place per 30 days,
  one dispute per place per day.
- **Private homes** — sector/block level only, map pins fuzzed to ~100 m
  (`is_exact_location_public = false`).

## Routes

`/` home + search · `/places` browse/filters · `/places/[slug]` detail +
timeline · `/map` Leaflet map · `/report` report form · `/dispute/[slug]`
owner dispute · `/areas/[sector]` SEO area pages · `/login` Google OAuth ·
`/my-reports` · `/admin`, `/admin/reports`, `/admin/disputes`, `/admin/places`
· `/about`, `/guidelines`, `/privacy`, `/terms` · `sitemap.xml`, `robots.txt`

## Deployment checklist

- [ ] Supabase project created, `001_init.sql` run without errors
- [ ] Google provider enabled; Site URL + redirect URLs set (local + prod)
- [ ] Env vars set in Vercel; `SUPABASE_SERVICE_ROLE_KEY` server-only
- [ ] Turnstile keys set
- [ ] Admin role granted to your account; `/admin` queues load
- [ ] Real directory seeded (no `sample-%` rows in production)
- [ ] Test end-to-end: login → report with photo → approve in admin → place
      page shows report + photo → dispute with proof → approve → Resolved
- [ ] RLS spot-check with the anon key: pending reports, reporter IDs and
      dispute emails must not be readable
- [ ] Domain attached, HTTPS valid, `NEXT_PUBLIC_SITE_URL` updated
- [ ] Final name/domain confirmed (rename in `lib/site.ts` if needed)
