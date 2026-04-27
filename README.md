# Undangan Digital Fullstack (Next.js + Supabase)

Project undangan pernikahan digital modern dan elegan, production-ready untuk Vercel.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Shadcn-style reusable UI components
- Supabase (Auth, Database, Realtime, RLS)
- React Hook Form + Zod
- Recharts (admin analytics)

## Fitur
- Landing undangan lengkap: opening, hero, countdown, event detail, maps, love story, gallery, RSVP, wishes realtime, amplop digital, music control, share link.
- Personalisasi tamu via URL: `/invitation/[guestName]`.
- RSVP tersimpan ke Supabase.
- Wedding wishes realtime.
- Admin dashboard `/admin`: login, statistik, chart, search/filter RSVP, export CSV, CRUD tamu/gallery/events/gift/love story/settings.
- Bonus: dark mode, guest QR check-in endpoint, download undangan jadi image, dynamic SEO metadata.

## Setup
1. Install dependency
```bash
npm install
```

2. Copy env
```bash
cp .env.example .env.local
```
Isi value:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

3. Buat schema Supabase
- Buka SQL Editor Supabase
- Jalankan file [supabase/schema.sql](/d:/undangan/undangan-digital/supabase/schema.sql)

4. Buat admin user
- Tambahkan user via Supabase Auth
- Set `profiles.is_admin = true` untuk user tersebut

5. Jalankan local
```bash
npm run dev
```

## Deploy Vercel
1. Push repo ke Git provider
2. Import project ke Vercel
3. Set semua env vars yang sama dengan `.env.local`
4. Deploy

## Catatan Security
- RLS aktif semua tabel
- Public hanya akses data publik + insert RSVP/wishes
- Operasi admin dibatasi policy `is_admin()`
- Service role key hanya dipakai server-side (API check-in/admin ops)

## Struktur
- `app/` route App Router
- `components/` UI + section komponen
- `lib/` env, validator, supabase helpers
- `hooks/` hooks reusable
- `types/` typed models
- `services/` query & data composition
- `utils/` helper umum
- `public/` static assets
- `styles/` style tambahan
- `supabase/` SQL schema
