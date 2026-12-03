# Kutitap Collective website (kutitap-ivan)

A redesign concept for the Kutitap Collective website, built with Next.js, Motion (animations) and Supabase (content + admin).

- `/` – About-first landing: who Kutitap is, its programmes, what it does, moments, events, talent and a contact form
- `/programmes/[slug]` – A page for each programme (Mother Tony's Store, Alliance de GTK + Lakas ng Lima, Weekend Palooza, and coming-soon pages for Izar Connect Institute, Homing Heroes Mission and Elite Media Mentors Guild)
- `/join` – Apply as a streamer, brand enquiry or contact
- `/admin` – Team-only: inbox of form messages, and editing of events, programmes, talent and homepage text

Without Supabase keys the site runs on built-in content and the admin opens in **demo mode** (changes are not saved).

## Deploy on Vercel
1. Import this GitHub repo in Vercel (framework: Next.js, no settings to change). Project name: `kutitap-ivan`.
2. Deploy. The site works straight away with built-in content.

## Turn on the database and admin (Supabase)
1. Create a Supabase project, then open **SQL Editor → New query**, paste `supabase/schema.sql` and **Run**.
2. **Authentication → Providers → Email**: turn **off** "Allow new users to sign up" (so only invited admins can log in).
3. **Authentication → Users → Add user**: create the admin login (email + password).
4. **Project Settings → API**: copy the **Project URL** and the **anon public** key.
5. In Vercel → Project → **Settings → Environment Variables**, add
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon public key
6. **Deployments → Redeploy**. Sign in at `/admin`.

The anon key is designed to be public; row-level security in `schema.sql` lets visitors read visible content and send messages only. Never put the `service_role` key in this project.

## Run locally
```
npm install
npm run dev
```
Photos in `public/img` come from Kutitap's own pages on izarconnect.com.
