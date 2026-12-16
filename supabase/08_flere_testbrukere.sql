-- Resten av testdataene: Prosjekt Gamma i firma A, Testfirma C med Prosjekt Delta,
-- Testbruker C og lederne for firma A og B.
-- Kjøres etter 01–07. Testbrukerne må være laget under Authentication først.
-- Filen kan kjøres flere ganger uten å lage dobbelt.

insert into public.prosjekter (organisasjon_id, navn)
select o.id, 'Prosjekt Gamma' from public.organisasjoner o
where o.navn = 'Testfirma A'
  and not exists (select 1 from public.prosjekter p where p.organisasjon_id = o.id and p.navn = 'Prosjekt Gamma');

insert into public.organisasjoner (navn)
select 'Testfirma C'
where not exists (select 1 from public.organisasjoner where navn = 'Testfirma C');

insert into public.prosjekter (organisasjon_id, navn)
select o.id, 'Prosjekt Delta' from public.organisasjoner o
where o.navn = 'Testfirma C'
  and not exists (select 1 from public.prosjekter p where p.organisasjon_id = o.id and p.navn = 'Prosjekt Delta');

insert into public.profiler (id, organisasjon_id, navn, rolle)
select u.id, o.id, v.navn, v.rolle
from (values
  ('testbruker.c@example.com', 'Testfirma C', 'Testbruker C', 'ingenior'),
  ('leder.a@example.com',      'Testfirma A', 'Leder A',      'leder'),
  ('leder.b@example.com',      'Testfirma B', 'Leder B',      'leder')
) as v(epost, firma, navn, rolle)
join auth.users u on u.email = v.epost
join public.organisasjoner o on o.navn = v.firma
on conflict (id) do nothing;
