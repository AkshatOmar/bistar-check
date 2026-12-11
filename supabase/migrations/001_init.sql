-- BistarCheck — Greater Noida bed-bug report registry
-- Migration 001: schema, derived status view, RLS, storage buckets.
-- Run once in the Supabase SQL Editor (or `supabase db push`).

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------- enums
create type public.place_type as enum ('pg','hostel','society','rented_flat','hotel','other');
create type public.report_status as enum ('pending','approved','rejected','removed');
create type public.dispute_status as enum ('pending','approved','rejected');
create type public.user_role as enum ('user','admin');
create type public.severity_level as enum ('few_seen','bites','heavy_infestation','not_sure');

-- ---------------------------------------------------------------- tables
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'user',
  display_name text,
  created_at timestamptz not null default now()
);

create table public.places (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique,
  place_type public.place_type not null,
  sector text not null check (char_length(sector) between 2 and 80),
  area text,
  display_address text, -- area/block level only for private homes; never house numbers
  latitude numeric(9,6) check (latitude is null or (latitude >= -90 and latitude <= 90)),
  longitude numeric(9,6) check (longitude is null or (longitude >= -180 and longitude <= 180)),
  is_exact_location_public boolean not null default false,
  google_maps_url text,
  is_published boolean not null default false,
  resolved_at timestamptz,
  last_treatment_date date check (last_treatment_date is null or last_treatment_date <= current_date),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  seen_on date not null check (seen_on <= current_date),
  severity public.severity_level not null default 'not_sure',
  description text not null check (char_length(description) between 20 and 2000),
  stayed_there boolean not null default true,
  room_type text check (room_type is null or char_length(room_type) <= 60),
  status public.report_status not null default 'pending',
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.report_photos (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  storage_path text not null unique, -- {user_id}/{report_id}/{uuid}.jpg in 'report-evidence'
  caption text,
  is_public_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places(id) on delete cascade,
  submitted_by uuid references public.profiles(id) on delete set null,
  claimant_name text not null check (char_length(claimant_name) between 2 and 120),
  claimant_role text not null check (char_length(claimant_role) between 2 and 60),
  contact_email text not null, -- private; never exposed publicly
  treatment_date date check (treatment_date is null or treatment_date <= current_date),
  message text not null check (char_length(message) between 20 and 2000),
  proof_storage_path text, -- in private 'dispute-proofs' bucket
  status public.dispute_status not null default 'pending',
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id) on delete cascade,
  entity_type text not null check (entity_type in ('report','dispute','place')),
  entity_id uuid not null,
  action text not null check (action in ('approved','rejected','removed','merged')),
  note text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- indexes
create index places_sector_idx on public.places (sector);
create index places_type_idx on public.places (place_type);
create index places_published_idx on public.places (is_published);
create index places_name_trgm_idx on public.places using gin (name gin_trgm_ops);
create index reports_place_status_idx on public.reports (place_id, status, seen_on desc);
create index reports_queue_idx on public.reports (status, created_at);
create index reports_reporter_idx on public.reports (reporter_id, created_at desc);
create index report_photos_report_idx on public.report_photos (report_id);
create index disputes_queue_idx on public.disputes (status, created_at);
create index disputes_place_idx on public.disputes (place_id, created_at desc);

-- ---------------------------------------------------------------- derived status view
-- NOTE: intentionally NOT security_invoker. The view runs as its owner so it
-- can count distinct reporters without exposing reporter_id to anon/authenticated
-- (who have no SELECT privilege on that column). The view itself only exposes
-- published places and aggregate counts — no reporter identity, no pending data.
create view public.place_summary as
select
  p.id, p.name, p.slug, p.place_type, p.sector, p.area, p.display_address,
  p.google_maps_url, p.last_treatment_date, p.resolved_at,
  case when p.is_exact_location_public then p.latitude
       else round(p.latitude, 3) end as public_latitude,   -- ~100 m fuzzing
  case when p.is_exact_location_public then p.longitude
       else round(p.longitude, 3) end as public_longitude,
  (count(r.id) filter (where r.status = 'approved'))::int as total_reports,
  (count(distinct r.reporter_id) filter (
    where r.status = 'approved' and r.seen_on >= current_date - 90
  ))::int as reporters_last_90d,
  max(r.seen_on) filter (where r.status = 'approved') as latest_seen_on,
  case
    when p.resolved_at is not null
         and p.resolved_at::date >= coalesce(
               max(r.seen_on) filter (where r.status = 'approved'), date '1900-01-01')
      then 'resolved'
    when count(distinct r.reporter_id) filter (
           where r.status = 'approved' and r.seen_on >= current_date - 90) >= 2
      then 'multiple_reports'
    when max(r.seen_on) filter (where r.status = 'approved') >= current_date - 90
      then 'reported'
    when count(r.id) filter (where r.status = 'approved') > 0
      then 'old_report'
    else 'no_reports'
  end as status
from public.places p
left join public.reports r on r.place_id = p.id
where p.is_published = true
group by p.id;

-- ---------------------------------------------------------------- helpers + triggers
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger places_updated before update on public.places
  for each row execute function public.set_updated_at();
create trigger reports_updated before update on public.reports
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.places enable row level security;
alter table public.reports enable row level security;
alter table public.report_photos enable row level security;
alter table public.disputes enable row level security;
alter table public.moderation_actions enable row level security;

-- Start from no privileges for anon/authenticated, then grant exactly what's needed.
revoke all on public.profiles, public.places, public.reports,
  public.report_photos, public.disputes, public.moderation_actions
  from anon, authenticated;
revoke all on public.place_summary from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant select, insert on public.places to authenticated;
grant select on public.places to anon;
-- Reporter identity protection: no SELECT on reporter_id / reviewed_by for
-- anon or authenticated. Admin + my-reports reads go through the service role
-- on the server after verifying the caller.
grant select (id, place_id, seen_on, severity, description, stayed_there,
              room_type, status, reviewed_at, rejection_reason, created_at)
  on public.reports to anon, authenticated;
grant insert on public.reports to authenticated;
grant select, insert on public.report_photos to authenticated;
grant select on public.report_photos to anon;
grant select on public.place_summary to anon, authenticated;
-- disputes + moderation_actions: no anon/authenticated grants at all.
grant all on public.profiles, public.places, public.reports,
  public.report_photos, public.disputes, public.moderation_actions
  to service_role;
grant select on public.place_summary to service_role;

-- Profiles: own row, or admin. Role changes only via SQL/service role.
create policy "own profile" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- Places: public reads published; creator can read own suggestion
-- (needed for INSERT ... RETURNING); users suggest unpublished places.
create policy "public read published places" on public.places
  for select using (
    is_published = true or created_by = auth.uid() or public.is_admin()
  );
create policy "users suggest places" on public.places
  for insert to authenticated
  with check (created_by = auth.uid() and is_published = false);
create policy "admin manage places" on public.places
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin delete places" on public.places
  for delete to authenticated
  using (public.is_admin());

-- Reports: public reads approved; reporter reads own; insert own as pending.
create policy "public read approved reports" on public.reports
  for select using (
    status = 'approved' or reporter_id = auth.uid() or public.is_admin()
  );
create policy "users insert own pending reports" on public.reports
  for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'pending');

-- Photos: metadata readable only for approved photos of approved reports
-- (files themselves stay in the private bucket behind signed URLs).
create policy "public read approved photos" on public.report_photos
  for select using (
    (
      is_public_approved = true
      and exists (
        select 1 from public.reports r
        where r.id = report_id and r.status = 'approved'
      )
    )
    or public.is_admin()
  );
create policy "users add photos to own reports" on public.report_photos
  for insert to authenticated
  with check (
    is_public_approved = false
    and exists (
      select 1 from public.reports r
      where r.id = report_id and r.reporter_id = auth.uid()
    )
  );

-- Disputes + audit log: no anon/authenticated policies. All access is via
-- the service role on the server (dispute intake route + admin actions),
-- which bypasses RLS after Turnstile / admin verification.

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('report-evidence', 'report-evidence', false, 5242880,
   array['image/jpeg', 'image/png', 'image/webp']),
  ('dispute-proofs', 'dispute-proofs', false, 10485760,
   array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- report-evidence: users upload/read/delete only under their own folder
-- ({user_id}/{report_id}/...). Admins can read all. Public display uses
-- service-role signed URLs for approved photos only.
drop policy if exists "evidence insert own folder" on storage.objects;
create policy "evidence insert own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'report-evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "evidence read own or admin" on storage.objects;
create policy "evidence read own or admin" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'report-evidence'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "evidence delete own folder" on storage.objects;
create policy "evidence delete own folder" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'report-evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- dispute-proofs: no direct user access. Uploads happen via the service
-- role in /api/disputes; admins read via service role / dashboard.
drop policy if exists "proofs admin read" on storage.objects;
create policy "proofs admin read" on storage.objects
  for select to authenticated
  using (bucket_id = 'dispute-proofs' and public.is_admin());
