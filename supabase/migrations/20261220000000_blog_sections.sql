-- /books and /travel are now blog section pages, so posts can't take those slugs.
alter table public.posts drop constraint posts_slug_not_reserved;
alter table public.posts add constraint posts_slug_not_reserved
  check (slug not in ('admin', 'blog', 'tags', 'books', 'travel'));
