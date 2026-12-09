-- 07_uten_navn.sql
-- Sprint 2: «Del uten navn». Når uten_navn er true, skal navnet til
-- den som registrerte ikke vises i forhåndsvisningen eller lista.
-- Kjøres i Supabase: SQL Editor → New query → Run.
--
-- Standard er false, så avvik som er registrert fra før viser navnet som før.
-- Trygg å kjøre før koden er i main: den gamle koden bruker ikke kolonnen.

alter table registreringer
  add column if not exists uten_navn boolean not null default false;