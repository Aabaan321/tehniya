-- Visit tracking for /newyear.
-- 1. Change the password near the end of the file (search for PUT-YOUR).
-- 2. Paste the whole file into the Supabase SQL editor of the project you want, and run it.
-- Everything is named ny_..., so nothing that already exists in the project is touched.
-- It is safe to run again; the visits are kept.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.ny_visits (
  id          uuid primary key,          -- one per time the page is opened
  device      uuid not null,             -- a random number kept in that browser, so rewatches can be counted
  mine        boolean not null default false,
  started_at  timestamptz not null default now(),
  last_seen   timestamptz not null default now(),
  seq         integer not null default 0,
  here        boolean not null default true,
  active_ms   integer not null default 0, -- time with the page actually on screen
  finished    boolean not null default false,
  country     text,                      -- two letters, such as IN. No IP address is stored.
  info        jsonb not null default '{}',
  sections    jsonb not null default '{}', -- section name -> milliseconds
  events      jsonb not null default '[]'  -- the timeline
);
create index if not exists ny_visits_device on public.ny_visits (device);

-- What she writes in the box at the end of the page.
create table if not exists public.ny_messages (
  id       uuid primary key,             -- made in her browser, so a retry can never arrive twice
  device   uuid not null,
  mine     boolean not null default false,
  sent_at  timestamptz not null default now(),
  body     text not null check (length(body) between 1 and 2000),
  paper    text not null default '',
  seal     text not null default ''
);

create table if not exists public.ny_settings (
  one           boolean primary key default true check (one),
  password_hash text not null
);

-- Nobody can read or write the tables directly, only through the functions below.
alter table public.ny_visits   enable row level security;
alter table public.ny_settings enable row level security;
alter table public.ny_messages enable row level security;
revoke all on public.ny_visits, public.ny_settings, public.ny_messages from public, anon, authenticated;

-- The page calls this. Each call carries the whole visit so far, so a lost one repairs itself.
create or replace function public.ny_ingest(payload jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_country text := upper(nullif(current_setting('request.headers', true), '')::json ->> 'cf-ipcountry');
  v_id uuid := (payload ->> 'id')::uuid;
  v_device uuid := (payload ->> 'device')::uuid;
begin
  if octet_length(payload::text) > 80000 or v_id is null or v_device is null
     or jsonb_typeof(payload -> 'info') is distinct from 'object'
     or jsonb_typeof(payload -> 'sections') is distinct from 'object'
     or jsonb_typeof(payload -> 'events') is distinct from 'array' then
    raise exception 'bad visit';
  end if;
  if v_country !~ '^[A-Z]{2}$' or v_country = 'XX' then v_country := null; end if;
  if not exists (select 1 from public.ny_visits where id = v_id)
     and (select count(*) from public.ny_visits) >= 5000 then
    return;
  end if;
  insert into public.ny_visits as v (id, device, mine, seq, here, active_ms, finished, country, info, sections, events)
  values (
    v_id, v_device,
    coalesce((payload ->> 'mine')::boolean, false)
      or exists (select 1 from public.ny_visits o where o.device = v_device and o.mine),
    (payload ->> 'seq')::integer, coalesce((payload ->> 'here')::boolean, true),
    (payload ->> 'active')::integer, coalesce((payload ->> 'finished')::boolean, false),
    v_country, payload -> 'info', payload -> 'sections', payload -> 'events')
  on conflict (id) do update set
    last_seen = now(), seq = excluded.seq, here = excluded.here, active_ms = excluded.active_ms,
    finished = v.finished or excluded.finished, country = coalesce(v.country, excluded.country),
    info = excluded.info, sections = excluded.sections, events = excluded.events
  where excluded.seq > v.seq and excluded.device = v.device;
end $$;

-- The box at the end of the page calls this.
create or replace function public.ny_say(payload jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := (payload ->> 'id')::uuid;
  v_device uuid := (payload ->> 'device')::uuid;
  v_body text := btrim(payload ->> 'body', E' \n\r\t');
begin
  if v_id is null or v_device is null or v_body is null or length(v_body) not between 1 and 2000 then
    raise exception 'bad message';
  end if;
  if (select count(*) from public.ny_messages) >= 2000
     or (select count(*) from public.ny_messages where sent_at > now() - interval '1 minute') >= 20 then
    raise exception 'too many messages';
  end if;
  insert into public.ny_messages (id, device, mine, body, paper, seal)
  values (v_id, v_device,
    coalesce((payload ->> 'mine')::boolean, false)
      or exists (select 1 from public.ny_visits o where o.device = v_device and o.mine),
    v_body, left(coalesce(payload ->> 'paper', ''), 20), left(coalesce(payload ->> 'seal', ''), 20))
  on conflict (id) do nothing;
end $$;

create or replace function public.ny_check(pass text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.ny_settings where password_hash = extensions.crypt(coalesce(pass, ''), password_hash)) then
    perform pg_sleep(0.5);
    raise exception 'wrong password' using errcode = '42501';
  end if;
end $$;

-- The private page calls these four. Each one needs the password.
create or replace function public.ny_report(pass text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.ny_check(pass);
  return coalesce((select jsonb_agg(to_jsonb(v) || jsonb_build_object('live', v.here and v.last_seen > now() - interval '25 seconds')
                                    order by v.started_at desc)
                   from (select * from public.ny_visits order by started_at desc limit 200) v), '[]');
end $$;

create or replace function public.ny_messages_read(pass text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.ny_check(pass);
  return coalesce((select jsonb_agg(to_jsonb(m) order by m.sent_at desc)
                   from (select * from public.ny_messages order by sent_at desc limit 200) m), '[]');
end $$;

create or replace function public.ny_mark(pass text, which uuid, is_mine boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.ny_check(pass);
  update public.ny_visits set mine = is_mine where device = which;
  update public.ny_messages set mine = is_mine where device = which;
end $$;

create or replace function public.ny_clear_mine(pass text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.ny_check(pass);
  delete from public.ny_visits where mine;
  delete from public.ny_messages where mine;
end $$;

revoke execute on function public.ny_say(jsonb), public.ny_messages_read(text), public.ny_check(text), public.ny_ingest(jsonb), public.ny_report(text),
  public.ny_mark(text, uuid, boolean), public.ny_clear_mine(text) from public, anon, authenticated;
grant execute on function public.ny_say(jsonb), public.ny_messages_read(text), public.ny_ingest(jsonb), public.ny_report(text),
  public.ny_mark(text, uuid, boolean), public.ny_clear_mine(text) to anon, authenticated;

-- CHANGE THIS PASSWORD before you run it. Use a long one, and don't save it back into GitHub.
do $$
declare new_password text := 'PUT-YOUR-PASSWORD-HERE';
begin
  if new_password = 'PUT-YOUR-' || 'PASSWORD-HERE' or length(new_password) < 10 then
    raise exception 'Choose your own password first (10 characters or more), near the end of this file.';
  end if;
  insert into public.ny_settings (one, password_hash) values (true, extensions.crypt(new_password, extensions.gen_salt('bf', 10)))
  on conflict (one) do update set password_hash = excluded.password_hash;
end $$;
notify pgrst, 'reload schema';
