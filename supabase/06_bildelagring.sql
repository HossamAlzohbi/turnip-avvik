-- 06_bildelagring.sql
-- Lagring av bilder til avvik i Supabase Storage.
-- Kjøres i Supabase: SQL Editor → New query → Run (etter 01–05).
--
-- Bildene ligger i en privat bøtte («avviksbilder»). Hvert bilde lagres
-- i en mappe med firmaets id, f.eks.:
--   <organisasjon_id>/<tilfeldig-id>.jpg
-- Reglene under sørger for at en innlogget bruker bare kan laste opp og
-- se bilder i sitt eget firmas mappe. Bøtta er ikke offentlig, så bildene
-- vises med signerte lenker som utløper.
--
-- I tabellen registreringer lagres stien til bildet i kolonnen bilde_url
-- (den finnes allerede, se 01_tabeller.sql).

-- 1. Bøtta: privat, maks 5 MB per bilde, bare vanlige bildeformater.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avviksbilder',
  'avviksbilder',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
on conflict (id) do update set
  public             = excluded.public,
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Laste opp: bare i mappen til eget firma.
drop policy if exists "laste opp bilder i eget firma" on storage.objects;
create policy "laste opp bilder i eget firma" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avviksbilder'
    and (storage.foldername(name))[1] = public.min_organisasjon_id()::text
  );

-- 3. Se bilder: bare fra eget firma.
drop policy if exists "se bilder i eget firma" on storage.objects;
create policy "se bilder i eget firma" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avviksbilder'
    and (storage.foldername(name))[1] = public.min_organisasjon_id()::text
  );

-- Ingen regler for å endre eller slette bilder: et innsendt avvik med
-- bilde skal ikke kunne endres i ettertid fra appen.
