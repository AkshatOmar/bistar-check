-- Advisor fixes after first live apply (2026-12-11).
-- place_summary stays a security-definer view by design: it only exposes
-- published places and approved-report aggregates, and needs owner rights to
-- count distinct reporter_id without granting anon/authenticated SELECT on
-- that column. disputes/moderation_actions having RLS with no policies is
-- also intentional (service-role only).

alter function public.set_updated_at() set search_path = public;

-- Trigger function only; never callable via the API.
revoke all on function public.handle_new_user() from public, anon, authenticated;
