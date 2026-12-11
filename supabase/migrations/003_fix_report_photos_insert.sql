-- Migration 003: fix report photo metadata inserts.
-- The "users add photos to own reports" policy checked ownership with a
-- subquery on reports.reporter_id, but authenticated has no SELECT privilege
-- on that column (reporter identity protection), so every insert failed with
-- permission denied even though the storage upload succeeded.
-- A security-definer helper checks ownership without exposing reporter_id.

create or replace function public.owns_report(p_report_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.reports r
    where r.id = p_report_id and r.reporter_id = auth.uid()
  );
$$;

revoke all on function public.owns_report(uuid) from public, anon;
grant execute on function public.owns_report(uuid) to authenticated;

drop policy if exists "users add photos to own reports" on public.report_photos;
create policy "users add photos to own reports" on public.report_photos
  for insert to authenticated
  with check (
    is_public_approved = false
    and public.owns_report(report_id)
  );
