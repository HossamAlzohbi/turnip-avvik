create or replace function public.min_organisasjon_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organisasjon_id from public.profiler where id = auth.uid()
$$;

grant execute on function public.min_organisasjon_id() to authenticated;

alter table public.organisasjoner enable row level security;
alter table public.profiler       enable row level security;
alter table public.prosjekter     enable row level security;
alter table public.registreringer enable row level security;

drop policy if exists "se eget firma" on public.organisasjoner;
create policy "se eget firma" on public.organisasjoner
  for select to authenticated
  using (id = public.min_organisasjon_id());

drop policy if exists "se profiler i eget firma" on public.profiler;
create policy "se profiler i eget firma" on public.profiler
  for select to authenticated
  using (organisasjon_id = public.min_organisasjon_id());

drop policy if exists "se prosjekter i eget firma" on public.prosjekter;
create policy "se prosjekter i eget firma" on public.prosjekter
  for select to authenticated
  using (organisasjon_id = public.min_organisasjon_id());

drop policy if exists "se avvik i eget firma" on public.registreringer;
create policy "se avvik i eget firma" on public.registreringer
  for select to authenticated
  using (organisasjon_id = public.min_organisasjon_id());

drop policy
