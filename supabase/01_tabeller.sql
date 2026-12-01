-- 01_tabeller.sql
-- Tabellene for Turnip avvik. Kjøres i Supabase: SQL Editor → New query → Run.
--
-- Flere firmaer (organisasjoner) deler samme database. Derfor har alle
-- tabeller en organisasjon_id, så vi vet hvilket firma hver rad hører til.
--
-- RLS (Row Level Security) slås på for alle tabellene her, men uten
-- regler. Det betyr at INGEN kan lese eller skrive via appen før reglene
-- er lagt inn (se 02_rls.sql). Det er med vilje: databasen er låst til
-- sikkerhetsreglene er på plass.

create table organisasjoner (
  id   uuid primary key default gen_random_uuid(),
  navn text not null
);

create table profiler (
  id              uuid primary key references auth.users on delete cascade,
  organisasjon_id uuid not null references organisasjoner,
  navn            text not null,
  rolle           text not null default 'ingenior'
);

create table prosjekter (
  id              uuid primary key default gen_random_uuid(),
  organisasjon_id uuid not null references organisasjoner,
  navn            text not null
);

create table registreringer (
  id              uuid primary key default gen_random_uuid(),
  organisasjon_id uuid not null references organisasjoner,
  prosjekt_id     uuid not null references prosjekter,
  opprettet_av    uuid not null references profiler,
  type            text not null default 'avvik' check (type in ('avvik', 'erfaring')),
  beskrivelse     text not null check (char_length(beskrivelse) between 3 and 2000),
  sted            text,
  bilde_url       text,
  status          text not null default 'mottatt',
  opprettet       timestamptz not null default now()
);

create index on profiler (organisasjon_id);
create index on prosjekter (organisasjon_id);
create index on registreringer (organisasjon_id, opprettet desc);

alter table organisasjoner  enable row level security;
alter table profiler        enable row level security;
alter table prosjekter      enable row level security;
alter table registreringer  enable row level security;

-- Appen bruker rollen «authenticated» (innloggede brukere).
-- Den får bare lov til å lese, og å lage nye avvik. RLS-reglene i
-- 02_rls.sql bestemmer i tillegg HVILKE rader hver bruker får se.
grant select on organisasjoner, profiler, prosjekter to authenticated;
grant select, insert on registreringer to authenticated;
