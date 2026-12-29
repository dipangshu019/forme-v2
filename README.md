# FORME V2 — Personal Fitness OS

A responsive, Apple-inspired dark fitness web app starter with Supabase email/password + Google authentication, per-user Row Level Security, PWA install support, and a local-first offline queue.

## Included
- Premium dark interface with restrained liquid-glass surfaces and 2D Motion transitions
- Responsive desktop/mobile layouts
- Email/password registration and login, Google OAuth, password reset
- Private user records enforced by Supabase RLS
- Workout logging, body metrics, weight trend chart, goals, nutrition logs and hydration logs
- Local browser cache and queued offline writes, synchronised when connectivity returns
- PWA manifest/service-worker setup
- JSON export of the signed-in user's loaded records

## 1. Requirements
- Node.js 20.19+ or 22.12+
- npm
- A Supabase project
- Google Cloud project only if enabling Google OAuth

## 2. Run locally
```bash
npm install
cp .env.example .env.local
```
Edit `.env.local`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```
Use the Supabase publishable key (or legacy anon key) only. Never expose a service_role or secret key in browser code.

Then:
```bash
npm run dev
```
Open the local URL printed by Vite.

## 3. Configure Supabase database
1. Create a project at https://supabase.com/dashboard.
2. Open SQL Editor → New query.
3. Paste and run the complete `supabase/schema.sql`.
4. Confirm the tables exist: profiles, workouts, body_metrics, goals, nutrition_logs, water_logs.
5. In Project Settings → API (or Connect), copy the project URL and publishable/anon key into `.env.local`.

The SQL creates RLS policies so authenticated users can only select/insert/update/delete rows whose `user_id` equals their own `auth.uid()`. Do not disable RLS.

## 4. Configure email authentication
In Supabase Dashboard → Authentication → URL Configuration:
- Set Site URL to your local development URL while testing, e.g. `http://localhost:5173`.
- Add `http://localhost:5173/**` to Redirect URLs.
- For production, add your Vercel domain and `https://your-domain/**`.
In Authentication → Providers → Email, enable email/password. Configure SMTP for reliable production email delivery; Supabase's default email service has sending limits.

## 5. Configure Google login
1. Open Google Cloud Console: https://console.cloud.google.com/.
2. Create/select a project and configure the OAuth consent screen.
3. Create OAuth Client ID → Web application.
4. Add your app origin(s) to Authorized JavaScript origins (localhost and production domain).
5. In Supabase → Authentication → Providers → Google, enable Google and paste the Google Client ID and Client Secret.
6. Copy the Supabase callback URL shown on that provider page into Google Cloud's Authorized redirect URIs.
7. Save and test Google login on localhost and production.

Do not put the Google client secret in frontend code. It belongs only in Supabase provider settings.

## 6. Deploy to Vercel
1. Push this project to a new GitHub repository.
2. Sign in to https://vercel.com and import the repository.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Vercel Project → Settings → Environment Variables (Production, Preview and Development as needed).
5. Deploy.
6. Copy the deployed URL into Supabase Authentication → URL Configuration → Site URL and Redirect URLs.
7. Add the production origin to Google OAuth authorized origins and keep the Supabase callback URI in authorized redirect URIs.
8. Redeploy after changing environment variables.

## 7. Install as an app
Open the deployed URL in a supported browser. Use the browser's Install app / Add to Home Screen action. PWA installation behavior varies by browser and OS. HTTPS is required outside localhost.

## Offline behavior and limitations
- The app caches its shell and stores records in browser LocalStorage.
- New writes are queued locally while offline and attempted on reconnect.
- Offline records are device/browser-specific until they sync. Sign in with the same account on another device after syncing to see cloud records.
- Do not clear browser storage before pending changes sync or are exported.
- This starter does not yet implement conflict resolution, robust background sync, multi-tab coordination, or encrypted local storage. Avoid using it as a medical record system.
- A user who signs out should not use the same browser profile as a shared/public device without clearing local data. Production hardening should clear or namespace local caches on sign-out and add stronger conflict handling.

## Security checklist before public launch
- Keep RLS enabled on all user-owned tables.
- Never expose Supabase service_role/secret keys.
- Verify RLS with two separate test accounts: create data as A, confirm B cannot read/update/delete it.
- Configure production email delivery, password reset and Google OAuth redirect URLs.
- Add a privacy policy, terms, account deletion workflow and support contact.
- Add automated tests, rate limiting/abuse monitoring and a proper offline conflict strategy.
- Consider encrypting sensitive local cache or disabling local persistence on shared devices.
- Review Supabase and Vercel free-tier limits; free plans can change and are not guaranteed for commercial scale.

## Important product status
This is a runnable V2 starter project, not a fully audited production service. Nutrition fields are user-entered tracking values, not medical advice. Review the code and complete the security checklist before inviting the public.
