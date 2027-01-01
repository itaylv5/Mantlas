-- The Mantlas daily tally, for Supabase. One row per device per day: the day, a random device number and the score.
-- Nobody can read or change the table itself. Two functions are all the public key can use: add one score, read one day's counts.
create table if not exists public.tally (
  day date not null check (day >= date '2026-12-30'),
  device uuid not null,
  score smallint not null check (score between 0 and 600 and score % 5 = 0),
  at timestamptz not null default now(),
  primary key (day, device)
);
alter table public.tally enable row level security;
revoke all on table public.tally from public, anon, authenticated;

create or replace function public.read_scores(p_day date, p_device uuid default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'devices', (select count(*) from public.tally where day = p_day),
    'mine', (select score from public.tally where day = p_day and device = p_device),
    'scores', coalesce((select jsonb_object_agg(score, n) from (select score, count(*) as n from public.tally where day = p_day group by score) s), '{}'::jsonb));
$$;

-- A device's first finish of a day is the one that counts. Sending again changes nothing.
-- "Today" runs up to fourteen hours ahead of UTC, so tomorrow's date is allowed, but nothing later.
create or replace function public.add_score(p_day date, p_device uuid, p_score int) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if p_day is null or p_device is null or p_score is null or p_day < date '2026-12-30' or p_day > (now() at time zone 'utc')::date + 1
     or p_score < 0 or p_score > 600 or p_score % 5 <> 0 then raise exception 'not a score'; end if;
  insert into public.tally (day, device, score) values (p_day, p_device, p_score) on conflict do nothing;
  return public.read_scores(p_day, p_device);
end $$;

revoke all on function public.add_score(date, uuid, int), public.read_scores(date, uuid) from public;
grant execute on function public.add_score(date, uuid, int), public.read_scores(date, uuid) to anon, authenticated;
