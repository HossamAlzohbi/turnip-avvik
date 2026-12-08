-- Status: mottatt, under behandling, lukket
update public.registreringer set status = 'mottatt'
  where status not in ('mottatt', 'under behandling', 'lukket');
alter table public.registreringer drop constraint if exists registreringer_status_check;
alter table public.registreringer add constraint registreringer_status_check
  check (status in ('mottatt', 'under behandling', 'lukket'));

alter table public.registreringer add column if not exists sist_endret timestamptz default now();

create or replace function public.sett_sist_endret()
returns trigger language plpgsql as $$
begin
  new.sist_endret = now();
  return new;
end $$;

drop trigger if exists registreringer_sist_endret on public.registreringer;
create trigger registreringer_sist_endret
  before update on public.registreringer
  for each row execute function public.sett_sist_endret();

-- Rolle: ingenior eller leder
alter table public.profiler drop constraint if exists profiler_rolle_check;
alter table public.profiler add constraint profiler_rolle_check
  check (rolle in ('ingenior', 'leder'));

create or replace function public.er_leder()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select rolle = 'leder' from public.profiler where id = auth.uid()), false)
$$;
grant execute on function public.er_leder() to authenticated;

-- Bare ledere kan endre status, og bare i eget firma
grant update (status) on public.registreringer to authenticated;

drop policy if exists "leder endrer status i eget firma" on public.registreringer;
create policy "leder endrer status i eget firma" on public.registreringer
  for update to authenticated
  using (organisasjon_id = public.min_organisasjon_id() and public.er_leder())
  with check (organisasjon_id = public.min_organisasjon_id() and public.er_leder());
