# BUILDERS — public web MVP

This is the first real web-app foundation, not just a static HTML mockup.

## Included
- Email/password registration and login through Supabase Auth
- Real PostgreSQL project catalogue
- Create projects when using Entrepreneur mode
- Search projects
- Row Level Security policies
- Responsive dark UI

## Not included yet
Payments/subscriptions, media uploads, live streaming, chat, admin moderation, KYC,
securities trading, legal share registry, dividend payment rails. Do not represent
the current portfolio screen as proof of ownership or process real investment money.

## 1. Create Supabase project
1. Create a project at https://supabase.com.
2. Open SQL Editor.
3. Run the complete contents of `supabase/schema.sql`.
4. In Project Settings → API, copy the Project URL and anon/public key.

## 2. Configure environment
Copy `.env.example` to `.env.local` and fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Never put the Supabase `service_role` key in browser code or any `NEXT_PUBLIC_` variable.

## 3. Run locally
Requires Node.js 20.9+.
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## 4. Publish on the internet
1. Push this folder to a private or public GitHub repository.
2. Import the repository into Vercel.
3. Add the same two environment variables in Vercel Project Settings.
4. Deploy. Vercel will provide a public `*.vercel.app` address.
5. In Supabase Auth → URL Configuration, set the Site URL to your Vercel address and add it to Redirect URLs.

A custom domain can be connected later in Vercel.

## Security and production checklist
Before public launch: configure email confirmation and rate limits; add abuse reporting,
moderation and audit logging; validate uploads; add backups and monitoring; review RLS;
add privacy policy, terms, investor risk disclosures and age/KYC controls as legally required.
Use a regulated partner and qualified Ukrainian legal counsel for any securities or payment flows.
