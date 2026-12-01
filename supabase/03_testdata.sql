-- 03_testdata.sql
-- To testfirmaer med hvert sitt prosjekt og hver sin testbruker.
-- Brukes til testene (firma A skal ikke se firma B).
--
-- Gjør dette FØRST i Supabase:
--   Authentication → Users → Add user → Create new user
--   testbruker.a@example.com og testbruker.b@example.com
--   (velg passord og huk av «Auto Confirm User»).
-- Kjør deretter denne filen i SQL Editor.

with a as (
  insert into organisasjoner (navn) values ('Testfirma A') returning id
), b as (
  insert into organisasjoner (navn) values ('Testfirma B') returning id
), pa as (
  insert into prosjekter (organisasjon_id, navn)
  select id, 'Prosjekt Alfa' from a returning organisasjon_id
), pb as (
  insert into prosjekter (organisasjon_id, navn)
  select id, 'Prosjekt Beta' from b returning organisasjon_id
)
insert into profiler (id, organisasjon_id, navn)
select u.id, pa.organisasjon_id, 'Testbruker A'
  from pa, auth.users u where u.email = 'testbruker.a@example.com'
union all
select u.id, pb.organisasjon_id, 'Testbruker B'
  from pb, auth.users u where u.email = 'testbruker.b@example.com';
