-- The site moved from veermickey.com to veermshah.com (Dec 2026). Accept events from the new hosts
-- and keep the old ones so existing rows stay valid.
alter table public.analytics_events drop constraint if exists analytics_events_host_check;
alter table public.analytics_events add constraint analytics_events_host_check check (host in (
  'www.veermshah.com', 'veermshah.com', 'blog.veermshah.com',
  'www.veermickey.com', 'veermickey.com', 'blog.veermickey.com'
));
