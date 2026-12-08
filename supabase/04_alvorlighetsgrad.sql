-- 04_alvorlighetsgrad.sql
-- Sprint 2: alvorlighetsgrad på avvik (lite, middels eller alvorlig).
-- Kjøres i Supabase: SQL Editor → New query → Run.
--
-- Kolonnen kan være tom, så avvik som er registrert fra før fortsatt virker.
-- Trygg å kjøre før koden er i main: den gamle koden bruker ikke kolonnen.

alter table registreringer
  add column if not exists alvorlighetsgrad text
  check (alvorlighetsgrad in ('lite', 'middels', 'alvorlig'));
