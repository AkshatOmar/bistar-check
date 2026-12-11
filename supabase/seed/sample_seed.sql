-- SAMPLE SEED — fictional places for staging/demo ONLY.
-- Do NOT run this on the production database before launch, or delete these
-- rows before going live:
--   delete from public.places where slug like 'sample-%';
--
-- For the real directory, seed 50-100 publicly-listed PGs/hostels around
-- Knowledge Park / Pari Chowk with name + sector + coordinates, status
-- "no reports". Only add names/locations that are publicly listed; do not
-- copy reviews or claim anything about them. Template at the bottom.

insert into public.places
  (name, slug, place_type, sector, area, display_address, latitude, longitude,
   is_exact_location_public, is_published)
values
  ('Sample PG A', 'sample-pg-a', 'pg', 'Knowledge Park III', 'Knowledge Park',
   'Knowledge Park III (sample)', 28.465000, 77.490000, false, true),
  ('Sample Hostel B', 'sample-hostel-b', 'hostel', 'Knowledge Park II', 'Knowledge Park',
   'Knowledge Park II (sample)', 28.462000, 77.485000, false, true),
  ('Sample PG C', 'sample-pg-c', 'pg', 'Pari Chowk', 'Pari Chowk',
   'Near Pari Chowk (sample)', 28.465000, 77.508000, false, true),
  ('Sample Society D', 'sample-society-d', 'society', 'Alpha I', 'Alpha',
   'Alpha I (sample)', 28.478000, 77.508000, false, true),
  ('Sample PG E', 'sample-pg-e', 'pg', 'Beta I', 'Beta',
   'Beta I (sample)', 28.485000, 77.522000, false, true)
on conflict (slug) do nothing;

-- Real directory template (fill in, uncomment, run):
-- insert into public.places
--   (name, slug, place_type, sector, area, display_address, latitude, longitude,
--    is_exact_location_public, is_published)
-- values
--   ('<PG/hostel name>', '<slug>', 'pg', 'Knowledge Park III', 'Knowledge Park',
--    '<area-level address>', 28.465000, 77.490000, false, true)
-- on conflict (slug) do nothing;
