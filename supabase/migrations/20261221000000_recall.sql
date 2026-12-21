-- Recall: spaced-repetition review of books Veer has read. Private to the blog admin.
-- Cards are recall questions (from Notion book notes or typed in) and highlights (from Apple Books).

create table public.recall_cards (
  id uuid primary key default gen_random_uuid(),
  book text not null,
  author text not null default '',
  kind text not null check (kind in ('question', 'highlight')),
  front text not null check (length(front) > 0),
  back text not null default '',
  source text not null check (source in ('manual', 'notion', 'apple_books')),
  -- Where the card came from (Notion block id, Apple Books annotation id), so imports don't duplicate.
  source_ref text,
  due_at timestamptz not null default now(),
  interval_days real not null default 0,
  ease real not null default 2.5,
  reps integer not null default 0,
  lapses integer not null default 0,
  suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, source_ref)
);

create index recall_cards_due_idx on public.recall_cards (due_at) where not suspended;

create trigger recall_cards_set_updated_at before update on public.recall_cards
for each row execute function public.set_updated_at();

create table public.recall_reviews (
  id bigint generated always as identity primary key,
  card_id uuid not null references public.recall_cards (id) on delete cascade,
  reviewed_at timestamptz not null default now(),
  grade smallint not null check (grade between 1 and 4),
  interval_days real not null
);

alter table public.recall_cards enable row level security;
alter table public.recall_reviews enable row level security;

create policy "Admin manages recall cards" on public.recall_cards
  for all to authenticated
  using ((select public.is_blog_admin())) with check ((select public.is_blog_admin()));
create policy "Admin manages recall reviews" on public.recall_reviews
  for all to authenticated
  using ((select public.is_blog_admin())) with check ((select public.is_blog_admin()));
