-- Security hardening (Dec 2026).
--
-- 1. Pin the blog admin to one account ID, not just an email in the token.
--    The email check alone was safe only while sign-ups stayed disabled: if sign-ups were ever
--    turned back on without email confirmation, anyone could register veermickey@gmail.com and
--    get write access. Requiring the account's fixed ID (and a confirmed email) removes that path.
--    If you ever recreate the admin account, update the ID below.
create or replace function public.is_blog_admin() returns boolean
language sql stable set search_path = '' as $$
  select auth.uid() = 'a88bcab6-62fb-46f8-b31d-2a545c5c5969'::uuid
     and coalesce(auth.jwt() ->> 'email', '') = 'veermickey@gmail.com'
     and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false;
$$;

-- 2. Cap how fast anyone can write analytics events.
--    Inserts are open to the public anon key by design, so without a cap a script could fill the
--    database (pausing the project and taking the blog down) or flood the stats with junk.
--    Real traffic is a few dozen events a day; these limits sit far above that:
--      - at most 120 events per minute and 1,500 per hour across the whole site
--      - at most 500 events per browser session per day
--    Over the limit, inserts are rejected; the tracker already ignores failed requests.
create function public.analytics_events_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  recent_minute int;
  recent_hour int;
  session_day int;
begin
  select count(*) into recent_minute from public.analytics_events
    where created_at > now() - interval '1 minute';
  if recent_minute >= 120 then
    raise exception 'analytics rate limit' using errcode = 'P0001';
  end if;

  select count(*) into recent_hour from public.analytics_events
    where created_at > now() - interval '1 hour';
  if recent_hour >= 1500 then
    raise exception 'analytics rate limit' using errcode = 'P0001';
  end if;

  select count(*) into session_day from public.analytics_events
    where session_id = new.session_id and created_at > now() - interval '1 day';
  if session_day >= 500 then
    raise exception 'analytics rate limit' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

-- Only the trigger calls this; nobody should be able to call it directly.
revoke execute on function public.analytics_events_rate_limit() from public, anon, authenticated;

create index if not exists analytics_events_session_created_idx
  on public.analytics_events (session_id, created_at desc);

create trigger analytics_events_rate_limit
  before insert on public.analytics_events
  for each row execute function public.analytics_events_rate_limit();
