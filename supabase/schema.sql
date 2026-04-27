create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  phone text,
  label text,
  qr_token text not null unique default encode(gen_random_bytes(8), 'hex'),
  checked_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rsvp (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid references public.guests(id) on delete set null,
  full_name text not null,
  whatsapp text not null,
  attendance_count int not null default 1 check (attendance_count >= 0),
  attendance_status text not null check (attendance_status in ('hadir','tidak_hadir')),
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid references public.guests(id) on delete set null,
  name text not null,
  message text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('akad','resepsi')),
  title text not null,
  event_date timestamptz not null,
  start_time text,
  end_time text,
  venue_name text not null,
  venue_address text not null,
  map_embed_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gift_accounts (
  id uuid primary key default gen_random_uuid(),
  bank_name text not null,
  account_name text not null,
  account_number text not null,
  qris_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.love_story (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  story_date date not null,
  description text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at_profiles on public.profiles;
create trigger set_updated_at_profiles before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at_guests on public.guests;
create trigger set_updated_at_guests before update on public.guests for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at_rsvp on public.rsvp;
create trigger set_updated_at_rsvp before update on public.rsvp for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at_wishes on public.wishes;
create trigger set_updated_at_wishes before update on public.wishes for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at_gallery on public.gallery;
create trigger set_updated_at_gallery before update on public.gallery for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at_events on public.events;
create trigger set_updated_at_events before update on public.events for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at_gift_accounts on public.gift_accounts;
create trigger set_updated_at_gift_accounts before update on public.gift_accounts for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at_love_story on public.love_story;
create trigger set_updated_at_love_story before update on public.love_story for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at_settings on public.settings;
create trigger set_updated_at_settings before update on public.settings for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = auth.uid()
      and is_admin = true
  );
$$;

create or replace view public.admin_stats as
select
  (select count(*) from public.guests)::int as total_guests,
  (select count(*) from public.rsvp)::int as total_rsvp,
  (select count(*) from public.rsvp where attendance_status = 'hadir')::int as total_hadir,
  (select count(*) from public.rsvp where attendance_status = 'tidak_hadir')::int as total_tidak_hadir;

create index if not exists idx_guests_slug on public.guests(slug);
create index if not exists idx_rsvp_guest_id on public.rsvp(guest_id);
create index if not exists idx_rsvp_attendance_status on public.rsvp(attendance_status);
create index if not exists idx_wishes_created_at on public.wishes(created_at desc);

alter table public.profiles enable row level security;
alter table public.guests enable row level security;
alter table public.rsvp enable row level security;
alter table public.wishes enable row level security;
alter table public.gallery enable row level security;
alter table public.events enable row level security;
alter table public.gift_accounts enable row level security;
alter table public.love_story enable row level security;
alter table public.settings enable row level security;

revoke all on public.profiles from anon, authenticated;
revoke all on public.guests from anon, authenticated;
revoke all on public.rsvp from anon, authenticated;
revoke all on public.wishes from anon, authenticated;
revoke all on public.gallery from anon, authenticated;
revoke all on public.events from anon, authenticated;
revoke all on public.gift_accounts from anon, authenticated;
revoke all on public.love_story from anon, authenticated;
revoke all on public.settings from anon, authenticated;

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists guests_public_read on public.guests;
create policy guests_public_read on public.guests
for select to anon, authenticated
using (true);

drop policy if exists guests_admin_all on public.guests;
create policy guests_admin_all on public.guests
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists rsvp_public_insert on public.rsvp;
create policy rsvp_public_insert on public.rsvp
for insert to anon, authenticated
with check (true);

drop policy if exists rsvp_admin_select on public.rsvp;
create policy rsvp_admin_select on public.rsvp
for select to authenticated
using (public.is_admin());

drop policy if exists rsvp_admin_update_delete on public.rsvp;
create policy rsvp_admin_update_delete on public.rsvp
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists wishes_public_select on public.wishes;
create policy wishes_public_select on public.wishes
for select to anon, authenticated
using (true);

drop policy if exists wishes_public_insert on public.wishes;
create policy wishes_public_insert on public.wishes
for insert to anon, authenticated
with check (true);

drop policy if exists wishes_admin_all on public.wishes;
create policy wishes_admin_all on public.wishes
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists gallery_public_select on public.gallery;
create policy gallery_public_select on public.gallery
for select to anon, authenticated
using (true);

drop policy if exists gallery_admin_all on public.gallery;
create policy gallery_admin_all on public.gallery
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists events_public_select on public.events;
create policy events_public_select on public.events
for select to anon, authenticated
using (true);

drop policy if exists events_admin_all on public.events;
create policy events_admin_all on public.events
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists gift_public_select on public.gift_accounts;
create policy gift_public_select on public.gift_accounts
for select to anon, authenticated
using (true);

drop policy if exists gift_admin_all on public.gift_accounts;
create policy gift_admin_all on public.gift_accounts
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists love_story_public_select on public.love_story;
create policy love_story_public_select on public.love_story
for select to anon, authenticated
using (true);

drop policy if exists love_story_admin_all on public.love_story;
create policy love_story_admin_all on public.love_story
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists settings_public_select on public.settings;
create policy settings_public_select on public.settings
for select to anon, authenticated
using (is_public = true);

drop policy if exists settings_admin_all on public.settings;
create policy settings_admin_all on public.settings
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

grant select on public.guests, public.wishes, public.gallery, public.events, public.gift_accounts, public.love_story to anon;
grant insert on public.rsvp, public.wishes to anon;
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to authenticated;
grant insert, update, delete on public.rsvp, public.wishes to authenticated;
grant insert, update, delete on public.profiles, public.guests, public.gallery, public.events, public.gift_accounts, public.love_story, public.settings to authenticated;

insert into public.settings (key, value, is_public)
values
  ('couple_groom', '"Arya"'::jsonb, true),
  ('couple_bride', '"Anindya"'::jsonb, true),
  ('wedding_date', '"2026-12-12T08:00:00+07:00"'::jsonb, true),
  ('hero_tagline', '"Dengan memohon rahmat dan ridho Allah SWT"'::jsonb, true),
  ('music_url', '"/music/wedding.mp3"'::jsonb, true),
  ('theme_mode', '"light"'::jsonb, false)
on conflict (key) do nothing;
