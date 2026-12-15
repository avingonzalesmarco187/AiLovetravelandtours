

-- ---------------------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "Admins can see their own row" on public.admins;
create policy "Admins can see their own row" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

-- True when the signed-in user is an admin. Running as security definer lets the policies below
-- check public.admins without giving anyone read access to the whole table.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Keeps updated_at current on every change.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Joiner tour packages (Tour Packages page)
-- ---------------------------------------------------------------------------------------
create table if not exists public.tour_packages (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(id) <= 60),
  name text not null check (char_length(name) between 1 and 120),
  price_per_pax integer not null check (price_per_pax between 0 and 1000000),
  pickup_window text not null default '' check (char_length(pickup_window) <= 120),
  duration text not null default '' check (char_length(duration) <= 120),
  badge text check (char_length(badge) <= 40),
  description text not null default '' check (char_length(description) <= 2000),
  -- Itinerary, in visiting order.
  stops text[] not null default '{}',
  -- [{ "src": "images/packages/x.jpg" or a full https URL, "caption": "..." }]
  photos jsonb not null default '[]' check (jsonb_typeof(photos) = 'array'),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------------------
-- Private tour rates (one price for the whole group, by group size)
-- ---------------------------------------------------------------------------------------
create table if not exists public.private_tour_rates (
  id uuid primary key default gen_random_uuid(),
  tour text not null check (char_length(tour) between 1 and 120),
  -- { "1 pax": 3700, "2-3 pax": 2500, "4-5 pax": 1900, "6-8 pax": 1800, "9-10 pax": 1600 }
  rates_per_pax jsonb not null check (jsonb_typeof(rates_per_pax) = 'object'),
  is_best_value boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------------------
-- Screenshots of real Google reviews, shown on the review ring on the home page
-- ---------------------------------------------------------------------------------------
create table if not exists public.review_screenshots (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(author_name) between 1 and 120),
  rating smallint not null default 5 check (rating between 1 and 5),
  -- Date the review was posted on Google, if known.
  reviewed_on date,
  -- Path inside the site-images bucket, for example review-screenshots/1733650000-marc.webp
  image_path text not null,
  alt_text text not null default '' check (char_length(alt_text) <= 1000),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------------------
-- Offers page: van transfers, ferry tickets and extra services, one row each.
-- Columns that don't apply to a kind are left empty.
-- ---------------------------------------------------------------------------------------
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('van', 'ferry', 'extra')),
  title text not null check (char_length(title) between 1 and 120),
  -- "images/offers/x.jpg" or the full https URL of an uploaded photo.
  image text not null,
  image_alt text not null default '' check (char_length(image_alt) <= 300),
  -- Pesos. Required for vans (checked below) and optional for ferries and extras.
  price integer check (price between 0 and 1000000),
  price_unit text not null default '' check (char_length(price_unit) <= 60),
  badge text check (char_length(badge) <= 40),
  icon text not null default '' check (char_length(icon) <= 16),
  description text not null default '' check (char_length(description) <= 1000),
  route_from text not null default '' check (char_length(route_from) <= 120),
  route_to text not null default '' check (char_length(route_to) <= 120),
  -- [{ "icon": "✈", "label": "Airport → Coron Town" }]
  routes jsonb not null default '[]' check (jsonb_typeof(routes) = 'array'),
  features jsonb not null default '[]' check (jsonb_typeof(features) = 'array'),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint vans_have_a_price check (kind <> 'van' or price is not null)
);

-- ---------------------------------------------------------------------------------------
-- Destinations page: the places to visit around Coron.
-- ---------------------------------------------------------------------------------------
create table if not exists public.destinations (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*: everyone reads, only admins write.
-- ---------------------------------------------------------------------------------------
do $$
declare
  table_name text;
begin
  foreach table_name in array array['tour_packages', 'private_tour_rates', 'review_screenshots', 'offers', 'destinations']
  loop
    execute format('alter table public.%I enable row level security', table_name);

    execute format('drop policy if exists "Anyone can read" on public.%I', table_name);
    execute format(
      'create policy "Anyone can read" on public.%I for select to anon, authenticated using (true)',
      table_name);

    execute format('drop policy if exists "Admins can add" on public.%I', table_name);
    execute format(
      'create policy "Admins can add" on public.%I for insert to authenticated with check ((select public.is_admin()))',
      table_name);

    execute format('drop policy if exists "Admins can edit" on public.%I', table_name);
    execute format(
      'create policy "Admins can edit" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      table_name);

    execute format('drop policy if exists "Admins can delete" on public.%I', table_name);
    execute format(
      'create policy "Admins can delete" on public.%I for delete to authenticated using ((select public.is_admin()))',
      table_name);

    execute format('drop trigger if exists touch_updated_at on public.%I', table_name);
    execute format(
      'create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',
      table_name);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Image storage in a single public bucket. Anyone can view images by URL, only admins can upload.
-- ---------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Not needed for public URLs, but Storage requires it before an admin can delete a file.
drop policy if exists "Admins can list site images" on storage.objects;
create policy "Admins can list site images" on storage.objects
  for select to authenticated
  using (bucket_id = 'site-images' and (select public.is_admin()));

drop policy if exists "Admins can upload site images" on storage.objects;
create policy "Admins can upload site images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-images' and (select public.is_admin()));

drop policy if exists "Admins can replace site images" on storage.objects;
create policy "Admins can replace site images" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-images' and (select public.is_admin()));

drop policy if exists "Admins can delete site images" on storage.objects;
create policy "Admins can delete site images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-images' and (select public.is_admin()));

-- ---------------------------------------------------------------------------------------
-- To make yourself an admin, first create your user under Authentication -> Users, then run:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
-- ---------------------------------------------------------------------------------------
 and char_length(id) <= 60),
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  -- "images/destinations/x.jpg" or the full https URL of an uploaded photo.
  image text not null,
  -- Short tags, for example "Clear Waters".
  highlights text[] not null default '{}',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------------------
-- The same rules apply to every table: everyone can read, only admins can write.
-- ---------------------------------------------------------------------------------------
do $$
declare
  table_name text;
begin
  foreach table_name in array array['tour_packages', 'private_tour_rates', 'review_screenshots', 'offers']
  loop
    execute format('alter table public.%I enable row level security', table_name);

    execute format('drop policy if exists "Anyone can read" on public.%I', table_name);
    execute format(
      'create policy "Anyone can read" on public.%I for select to anon, authenticated using (true)',
      table_name);

    execute format('drop policy if exists "Admins can add" on public.%I', table_name);
    execute format(
      'create policy "Admins can add" on public.%I for insert to authenticated with check ((select public.is_admin()))',
      table_name);

    execute format('drop policy if exists "Admins can edit" on public.%I', table_name);
    execute format(
      'create policy "Admins can edit" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      table_name);

    execute format('drop policy if exists "Admins can delete" on public.%I', table_name);
    execute format(
      'create policy "Admins can delete" on public.%I for delete to authenticated using ((select public.is_admin()))',
      table_name);

    execute format('drop trigger if exists touch_updated_at on public.%I', table_name);
    execute format(
      'create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',
      table_name);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Image storage in a single public bucket. Anyone can view images by URL, only admins can upload.
-- ---------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Not needed for public URLs, but Storage requires it before an admin can delete a file.
drop policy if exists "Admins can list site images" on storage.objects;
create policy "Admins can list site images" on storage.objects
  for select to authenticated
  using (bucket_id = 'site-images' and (select public.is_admin()));

drop policy if exists "Admins can upload site images" on storage.objects;
create policy "Admins can upload site images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-images' and (select public.is_admin()));

drop policy if exists "Admins can replace site images" on storage.objects;
create policy "Admins can replace site images" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-images' and (select public.is_admin()));

drop policy if exists "Admins can delete site images" on storage.objects;
create policy "Admins can delete site images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-images' and (select public.is_admin()));

-- ---------------------------------------------------------------------------------------
-- To make yourself an admin, first create your user under Authentication -> Users, then run:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
-- ---------------------------------------------------------------------------------------
