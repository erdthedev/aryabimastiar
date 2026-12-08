# Arya Bimastiar — Portfolio

Editorial pastry portfolio with a private content dashboard, built with React, Vite and Supabase.

## Stack
- React + Vite
- Supabase Auth, Postgres and Storage
- Vercel deployment (GitHub integration)

## Local development
1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_PUBLISHABLE_KEY` using the active publishable key from Supabase Project Settings → API Keys.
3. Install and run:

```bash
npm install
npm run dev
```

## Vercel
Import `erdthedev/aryabimastiar` into Vercel. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.

Set these Environment Variables for Production, Preview and Development:
- `VITE_SUPABASE_URL` = `https://jkbvtmoyohmtumyeabgm.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY` = the project's active `sb_publishable_` key

Redeploy after setting variables.

## Admin setup
1. In Supabase Dashboard → Authentication → Users, create/invite the administrator account.
2. Copy that user's UUID.
3. In Supabase SQL Editor, run:

```sql
insert into public.admin_users (user_id)
values ('PASTE_AUTH_USER_UUID_HERE');
```

4. Open `/admin` and sign in with that email and password.

Only users listed in `public.admin_users` can manage portfolio content. Public visitors can only read published entries. Gallery uploads are stored in the public `portfolio-media` bucket; upload/update/delete access is restricted to admins.

## Editing website text (important — one-time setup)
All text on the public site (hero, about, experience, expertise, gallery, achievements, education, contact, navbar brand and footer) is editable from `/admin`.

1. Open Supabase → SQL Editor and run `supabase/site_content.sql` once (the admin page also shows this SQL with a Copy button).
2. Open `/admin`, pick a section on the left, edit, then press **Simpan perubahan**.

If nothing has been saved yet, the site shows the default text from `src/content.js` (based on Arya's CV). Photos (hero card and gallery) are uploaded to the public `portfolio-media` bucket.
