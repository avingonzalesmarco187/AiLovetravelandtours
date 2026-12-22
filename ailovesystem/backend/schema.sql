
-- AiLove Travel and Tours booking system: bookings, payments, booking history and price checks.

create table if not exists public.booking_price_list (
  tour_id text not null check (char_length(tour_id) between 1 and 80),
  booking_type text not null check (booking_type in ('Joiners', 'Private')),
  tour_name text not null check (char_length(tour_name) between 1 and 160),
  -- Joiners: price per person.
  joiner_price numeric(12, 2) check (joiner_price >= 0),
  -- Private: { "1 pax": 3700, "2-3 pax": 2500, ... }, a single price for the whole group.
  private_rates jsonb check (private_rates is null or jsonb_typeof(private_rates) = 'object'),
  primary key (tour_id, booking_type)
);

insert into public.booking_price_list (tour_id, booking_type, tour_name, joiner_price, private_rates)
values
  ('coron-a', 'Joiners', 'Coron Island Tour A', 1200, null),
  ('coron-b', 'Joiners', 'Coron Island Tour B', 1400, null),
  ('coron-c', 'Joiners', 'Coron Ultimate Tour', 1700, null),
  ('super-ultimate', 'Joiners', 'Super Ultimate Tour', 1900, null),
  ('escape-e', 'Joiners', 'Island Escape Tour E', 1600, null),
  ('escape', 'Joiners', 'Island Escape Tour', 1700, null),
  ('reef-wrecks', 'Joiners', 'Reef and Wrecks Tours', 1700, null),
  ('calauit-a', 'Joiners', 'Calauit Safari Tour A', 2700, null),
  ('calauit-b', 'Joiners', 'Calauit Safari Tour B', 2700, null),
  ('town-proper', 'Joiners', 'Coron Town Proper', 800, null),
  ('fireflies', 'Joiners', 'Glittering Firefly''s', 1200, null),
  ('dugong', 'Joiners', 'Dugong Watching', 5500, null),
  ('coron-town-tour', 'Private', 'Coron Town Tour', null,
    '{"1 pax": 3700, "2-3 pax": 2500, "4-5 pax": 1900, "6-8 pax": 1800, "9-10 pax": 1600}'),
  ('coron-island-tour-a', 'Private', 'Coron Island Tour A', null,
    '{"1 pax": 6100, "2-3 pax": 3800, "4-5 pax": 2900, "6-8 pax": 2600, "9-10 pax": 2400}'),
  ('coron-island-tour-b', 'Private', 'Coron Island Tour B', null,
    '{"1 pax": 6200, "2-3 pax": 4000, "4-5 pax": 3100, "6-8 pax": 2700, "9-10 pax": 2500}'),
  ('escapade-tour', 'Private', 'Escapade Tour', null,
    '{"1 pax": 6850, "2-3 pax": 4550, "4-5 pax": 3300, "6-8 pax": 2900, "9-10 pax": 2700}'),
  ('reef-and-wrecks', 'Private', 'Reef & Wrecks', null,
    '{"1 pax": 6850, "2-3 pax": 4550, "4-5 pax": 3300, "6-8 pax": 2900, "9-10 pax": 2700}'),
  ('ultimate-tour', 'Private', 'Ultimate Tour', null,
    '{"1 pax": 6850, "2-3 pax": 4550, "4-5 pax": 3300, "6-8 pax": 2900, "9-10 pax": 2700}'),
  ('super-ultimate', 'Private', 'Super Ultimate', null,
    '{"1 pax": 7000, "2-3 pax": 4750, "4-5 pax": 3500, "6-8 pax": 3100, "9-10 pax": 2900}'),
  ('calauit-safari-tour', 'Private', 'Calauit Safari Tour', null,
    '{"1 pax": 12300, "2-3 pax": 7600, "4-5 pax": 4900, "6-8 pax": 4100, "9-10 pax": 3800}')
on conflict (tour_id, booking_type) do update
  set tour_name = excluded.tour_name,
      joiner_price = excluded.joiner_price,
      private_rates = excluded.private_rates;

-- ---------------------------------------------------------------------------------------
-- Booking reference numbers such as AL2612-00042: the year and month in the Philippines,
-- followed by a running number that is never reused.
-- ---------------------------------------------------------------------------------------
create sequence if not exists public.booking_reference_seq;

create or replace function public.next_booking_reference()
returns text
language sql
volatile
set search_path = ''
as $$
  select 'AL' || to_char(now() at time zone 'Asia/Manila', 'YYMM') || '-'
    || lpad(nextval('public.booking_reference_seq')::text, 5, '0');
$$;

-- ---------------------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default public.next_booking_reference(),
  source text not null check (source in ('website', 'walk_in')),
  -- Lead guest or the name the booking is under.
  customer_name text not null check (char_length(customer_name) between 1 and 120),
  email text not null default '' check (char_length(email) <= 200),
  phone text not null default '' check (char_length(phone) <= 40),
  contact_method text not null default '' check (char_length(contact_method) <= 30),
  pickup_location text not null default '' check (char_length(pickup_location) <= 300),
  special_requests text not null default '' check (char_length(special_requests) <= 2000),
  -- Internal remarks from the team. Printed on reports but not on the voucher.
  remarks text not null default '' check (char_length(remarks) <= 4000),
  -- Other answers from the website form, such as food allergies, rentals and an emergency contact.
  details jsonb not null default '{}' check (jsonb_typeof(details) = 'object'),
  -- Tour status only. Payment status is derived from the payments table.
  tour_status text not null default 'scheduled'
    check (tour_status in ('scheduled', 'completed', 'cancelled')),
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text not null default '' check (char_length(cancel_reason) <= 500),
  -- Sent with every submission, so a double click or a retry can't save the booking twice.
  client_key uuid unique,
  created_by_email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.booking_guests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  position smallint not null default 0,
  name text not null check (char_length(name) between 1 and 120),
  age smallint check (age between 0 and 130),
  gender text not null default '' check (char_length(gender) <= 30),
  nationality text not null default '' check (char_length(nationality) <= 60)
);
create index if not exists booking_guests_booking_idx on public.booking_guests (booking_id);

-- One tour on one date. A booking can have several.
create table if not exists public.booking_tours (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  position smallint not null default 0,
  tour_id text not null default '' check (char_length(tour_id) <= 80),
  -- Copied at save time, so renaming a tour later doesn't change old bookings.
  tour_name text not null check (char_length(tour_name) between 1 and 160),
  tour_date date not null,
  booking_type text not null check (booking_type in ('Joiners', 'Private')),
  pax integer not null check (pax between 1 and 100),
  -- per_pax is price times passengers (joiners). per_group is a single price for the group (private).
  pricing text not null check (pricing in ('per_pax', 'per_group')),
  -- list means priced from the price list. manual means the price was entered by the team.
  price_source text not null default 'list' check (price_source in ('list', 'manual')),
  -- Null while the price still needs to be quoted.
  unit_price numeric(12, 2) check (unit_price between 0 and 10000000),
  line_total numeric(12, 2) generated always as (
    case when pricing = 'per_pax' then unit_price * pax else unit_price end
  ) stored
);
create index if not exists booking_tours_booking_idx on public.booking_tours (booking_id);
create index if not exists booking_tours_date_idx on public.booking_tours (tour_date);

-- Additional charges are added to the total and discounts are taken off.
create table if not exists public.booking_adjustments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  position smallint not null default 0,
  kind text not null check (kind in ('charge', 'discount')),
  label text not null check (char_length(label) between 1 and 120),
  amount numeric(12, 2) not null check (amount > 0 and amount <= 10000000)
);
create index if not exists booking_adjustments_booking_idx on public.booking_adjustments (booking_id);

-- Each payment is its own record. Payments are never deleted, a mistake is voided instead.
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  -- The day the money was received. The sales report is based on this date.
  paid_on date not null,
  amount numeric(12, 2) not null check (amount > 0 and amount <= 10000000),
  -- deposit is the first payment, additional covers later payments, refund is money returned.
  kind text not null check (kind in ('deposit', 'additional', 'refund')),
  method text not null check (method in ('Cash', 'GCash', 'Bank transfer', 'Card')),
  reference_no text not null default '' check (char_length(reference_no) <= 80),
  notes text not null default '' check (char_length(notes) <= 1000),
  client_key uuid unique,
  voided_at timestamptz,
  void_reason text not null default '' check (char_length(void_reason) <= 500),
  recorded_by_email text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists payments_booking_idx on public.payments (booking_id);
create index if not exists payments_paid_on_idx on public.payments (paid_on);

-- Booking history, recording who changed what and when.
create table if not exists public.booking_events (
  id bigint generated always as identity primary key,
  booking_id uuid not null references public.bookings (id) on delete cascade,
  at timestamptz not null default now(),
  actor text not null default '',
  action text not null,
  details jsonb not null default '{}'
);
create index if not exists booking_events_booking_idx on public.booking_events (booking_id, at);

drop trigger if exists touch_updated_at on public.bookings;
create trigger touch_updated_at before update on public.bookings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------------------
-- Staff accounts. Each person can have access to one or both apps.
--   AiLove Command Center, through public.admins (see ailovecommandcenter/backend/schema.sql).
--   AiLove System, through public.booking_staff.
-- People with both are managers and can open Accounts and Activity in the AiLove System.
-- ---------------------------------------------------------------------------------------
create table if not exists public.booking_staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now(),
  added_by_email text not null default ''
);
alter table public.booking_staff enable row level security;
revoke all on public.booking_staff from anon, authenticated;

-- Records who granted or removed access, and when.
create table if not exists public.staff_access_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor text not null default '',
  target_email text not null default '',
  action text not null
);
alter table public.staff_access_log enable row level security;
revoke all on public.staff_access_log from anon, authenticated;

-- One-time upgrade. AiLove Command Center accounts used to include the AiLove System, so they keep
-- both. It only runs once, so choosing AiLove Command Center only later is never undone.
do $$
begin
  if to_regclass('public.staff_access_upgraded') is null then
    insert into public.booking_staff (user_id, added_by_email)
      select a.user_id, 'Upgrade' from public.admins a on conflict do nothing;
    create table public.staff_access_upgraded (at timestamptz not null default now());
    alter table public.staff_access_upgraded enable row level security;
    revoke all on public.staff_access_upgraded from anon, authenticated;
  end if;
end;
$$;

-- True for anyone with AiLove System access.
create or replace function public.is_booking_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.booking_staff where user_id = (select auth.uid()));
$$;

-- True for managers, meaning access to both the AiLove Command Center and the AiLove System.
create or replace function public.is_account_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() and public.is_booking_user();
$$;

-- Returns 'both', 'admin' (AiLove Command Center only), 'booking' (AiLove System only) or 'none'.
create or replace function public.staff_access_of(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when a.is_admin and b.is_staff then 'both'
    when a.is_admin then 'admin'
    when b.is_staff then 'booking'
    else 'none'
  end
  from (select exists (select 1 from public.admins where user_id = p_user_id) as is_admin) a,
    (select exists (select 1 from public.booking_staff where user_id = p_user_id) as is_staff) b;
$$;

revoke all on function public.is_booking_user() from public;
grant execute on function public.is_booking_user() to anon, authenticated;
revoke all on function public.is_account_manager() from public;
grant execute on function public.is_account_manager() to anon, authenticated;
revoke all on function public.staff_access_of(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------------------
-- Access rules. Admins and booking staff can read everything. Nobody writes to these tables
-- directly, all changes go through the functions below.
-- ---------------------------------------------------------------------------------------
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'booking_price_list', 'bookings', 'booking_guests', 'booking_tours',
    'booking_adjustments', 'payments', 'booking_events'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('drop policy if exists "Admins can read" on public.%I', table_name);
    execute format(
      'create policy "Admins can read" on public.%I for select to authenticated using ((select public.is_booking_user()))',
      table_name);
    execute format('revoke insert, update, delete, truncate on public.%I from anon, authenticated', table_name);
    execute format('revoke all on public.%I from anon', table_name);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------------------
-- One row per booking with its tours, guests, adjustments and totals. Every screen and report
-- takes its figures from this view.
--   Total   = sum of tour prices (price x passengers, or the group price) + charges - discounts
--   Paid    = deposits + additional payments - refunds (voided payments are ignored)
--   Balance = Total - Paid
-- ---------------------------------------------------------------------------------------
-- Dropped first so the view can change shape when this file runs again. Nothing else depends
-- on it, and its permissions are granted again further down.
drop view if exists public.booking_overview;

-- Removes the old incidental charges feature. Safe to run if it was never installed.
drop function if exists public.add_incidental(jsonb);
drop function if exists public.void_incidental(uuid, text);
drop table if exists public.booking_incidentals;

create view public.booking_overview
with (security_invoker = true) as
with tours as (
  select
    t.booking_id,
    jsonb_agg(jsonb_build_object(
      'id', t.id, 'tour_id', t.tour_id, 'tour_name', t.tour_name, 'tour_date', t.tour_date,
      'booking_type', t.booking_type, 'pax', t.pax, 'pricing', t.pricing,
      'price_source', t.price_source, 'unit_price', t.unit_price, 'line_total', t.line_total
    ) order by t.position, t.tour_date) as tours,
    coalesce(sum(t.line_total), 0) as tours_total,
    bool_or(t.unit_price is null) as needs_quote,
    min(t.tour_date) as first_tour_date,
    max(t.tour_date) as last_tour_date,
    max(t.pax) as pax
  from public.booking_tours t
  group by t.booking_id
),
guests as (
  select
    g.booking_id,
    jsonb_agg(jsonb_build_object(
      'name', g.name, 'age', g.age, 'gender', g.gender, 'nationality', g.nationality
    ) order by g.position) as guests
  from public.booking_guests g
  group by g.booking_id
),
adjustments as (
  select
    a.booking_id,
    jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'label', a.label, 'amount', a.amount)
      order by a.position) as adjustments,
    coalesce(sum(a.amount) filter (where a.kind = 'charge'), 0) as charges,
    coalesce(sum(a.amount) filter (where a.kind = 'discount'), 0) as discounts
  from public.booking_adjustments a
  group by a.booking_id
),
paid as (
  select
    p.booking_id,
    coalesce(sum(p.amount) filter (where p.kind = 'deposit'), 0) as deposits,
    coalesce(sum(p.amount) filter (where p.kind = 'additional'), 0) as additional_payments,
    coalesce(sum(p.amount) filter (where p.kind = 'refund'), 0) as refunds,
    max(p.paid_on) as last_paid_on
  from public.payments p
  where p.voided_at is null
  group by p.booking_id
),
money as (
  select
    b.*,
    coalesce(t.tours, '[]') as tours,
    coalesce(g.guests, '[]') as guests,
    coalesce(a.adjustments, '[]') as adjustments,
    t.first_tour_date,
    t.last_tour_date,
    coalesce(t.pax, 0) as pax,
    coalesce(t.needs_quote, false) as needs_quote,
    coalesce(t.tours_total, 0) as tours_total,
    coalesce(a.charges, 0) as charges,
    coalesce(a.discounts, 0) as discounts,
    coalesce(t.tours_total, 0) + coalesce(a.charges, 0) - coalesce(a.discounts, 0) as total_amount,
    coalesce(p.deposits, 0) as deposits,
    coalesce(p.additional_payments, 0) as additional_payments,
    coalesce(p.refunds, 0) as refunds,
    coalesce(p.deposits, 0) + coalesce(p.additional_payments, 0) - coalesce(p.refunds, 0) as amount_paid,
    p.last_paid_on
  from public.bookings b
  left join tours t on t.booking_id = b.id
  left join guests g on g.booking_id = b.id
  left join adjustments a on a.booking_id = b.id
  left join paid p on p.booking_id = b.id
),
status as (
  select
    m.*,
    m.total_amount - m.amount_paid as balance,
    case
      when not m.needs_quote and m.total_amount > 0 and m.amount_paid >= m.total_amount then 'paid'
      when m.amount_paid > 0 then 'partial'
      else 'unpaid'
    end as payment_status
  from money m
)
select
  s.*,
  -- Colour shown everywhere: green, yellow, red, gold or pink, and grey when cancelled.
  case
    when s.tour_status = 'cancelled' then 'cancelled'
    when s.tour_status = 'completed' and s.payment_status = 'paid' then 'completed_paid'
    when s.tour_status = 'completed' then 'completed_unpaid'
    else s.payment_status
  end as display_status
from status s;

revoke all on public.booking_overview from anon;
grant select on public.booking_overview to authenticated;

-- ---------------------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------------------
create or replace function public.manila_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Manila')::date;
$$;

-- Group size bracket for private tour prices. Null for 0 guests or more than 10.
create or replace function public.group_size_bracket(p_pax integer)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_pax is null or p_pax < 1 then null
    when p_pax = 1 then '1 pax'
    when p_pax <= 3 then '2-3 pax'
    when p_pax <= 5 then '4-5 pax'
    when p_pax <= 8 then '6-8 pax'
    when p_pax <= 10 then '9-10 pax'
  end;
$$;

-- List price for a tour line. Checks the AiLove Command Center tables first, then the built-in list.
-- Joiners pay per person and private tours pay one price for the group. unit_price is null when
-- the tour is unknown or the group is too large, in which case the team quotes a price.
create or replace function public.list_price(
  p_tour_id text,
  p_booking_type text,
  p_pax integer,
  out tour_name text,
  out pricing text,
  out unit_price numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_rates jsonb;
  v_bracket text := public.group_size_bracket(p_pax);
begin
  if p_booking_type = 'Joiners' then
    pricing := 'per_pax';
    select tp.name, tp.price_per_pax into tour_name, unit_price
      from public.tour_packages tp where tp.id = p_tour_id;
    if not found then
      select pl.tour_name, pl.joiner_price into tour_name, unit_price
        from public.booking_price_list pl
        where pl.tour_id = p_tour_id and pl.booking_type = 'Joiners';
    end if;
  else
    pricing := 'per_group';
    select r.tour, r.rates_per_pax into tour_name, v_rates
      from public.private_tour_rates r where r.id::text = p_tour_id;
    if not found then
      select pl.tour_name, pl.private_rates into tour_name, v_rates
        from public.booking_price_list pl
        where pl.tour_id = p_tour_id and pl.booking_type = 'Private';
    end if;
    if v_bracket is not null and jsonb_typeof(v_rates -> v_bracket) = 'number' then
      unit_price := (v_rates ->> v_bracket)::numeric;
    end if;
  end if;
end;
$$;

-- Raises an error with a readable message, which the app shows as is.
create or replace function public.booking_fail(p_message text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  raise exception using errcode = 'P0001', message = p_message;
end;
$$;

-- Trimmed text from a JSON field, or '' when it's missing.
create or replace function public.jtext(p jsonb, p_key text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(coalesce(p ->> p_key, ''));
$$;

-- Adds an entry to the booking history.
create or replace function public.log_booking_event(p_booking_id uuid, p_action text, p_details jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.booking_events (booking_id, actor, action, details)
  values (
    p_booking_id,
    coalesce(nullif((select auth.jwt()) ->> 'email', ''), 'Website'),
    p_action,
    coalesce(p_details, '{}')
  );
$$;

-- Makes sure the signed-in user has AiLove System access.
create or replace function public.require_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_booking_user() then
    raise exception using errcode = '42501', message = 'Only AiLove System accounts can manage bookings.';
  end if;
end;
$$;

-- Validates the guest and tour lists used by both website and walk-in bookings.
create or replace function public.validate_booking_lists(p jsonb, p_allow_past boolean)
returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  v_item jsonb;
  v_date date;
  v_pax integer;
begin
  if coalesce(jsonb_typeof(p -> 'guests'), '') <> 'array' or jsonb_array_length(p -> 'guests') > 100 then
    perform public.booking_fail('Add up to 100 guests.');
  end if;
  for v_item in select * from jsonb_array_elements(p -> 'guests') loop
    if char_length(public.jtext(v_item, 'name')) not between 1 and 120 then
      perform public.booking_fail('Every guest needs a name (up to 120 characters).');
    end if;
    if public.jtext(v_item, 'age') <> '' and public.jtext(v_item, 'age') !~ '^[0-9]{1,3}$' then
      perform public.booking_fail('Guest ages must be numbers.');
    end if;
    if public.jtext(v_item, 'age') <> '' and public.jtext(v_item, 'age')::integer > 130 then
      perform public.booking_fail('Guest ages must be 130 or less.');
    end if;
  end loop;

  if coalesce(jsonb_typeof(p -> 'tours'), '') <> 'array'
    or jsonb_array_length(p -> 'tours') not between 1 and 10 then
    perform public.booking_fail('Add between 1 and 10 tours.');
  end if;
  for v_item in select * from jsonb_array_elements(p -> 'tours') loop
    if public.jtext(v_item, 'tour_date') !~ '^\d{4}-\d{2}-\d{2}$' then
      perform public.booking_fail('Every tour needs a date.');
    end if;
    v_date := public.jtext(v_item, 'tour_date')::date;
    if v_date > public.manila_today() + 1100 then
      perform public.booking_fail('Tour dates can be at most 3 years ahead.');
    end if;
    if not p_allow_past and v_date < public.manila_today() - 1 then
      perform public.booking_fail('Tour dates cannot be in the past.');
    end if;
    if public.jtext(v_item, 'booking_type') not in ('Joiners', 'Private') then
      perform public.booking_fail('Choose Joiners or Private for every tour.');
    end if;
    if char_length(public.jtext(v_item, 'tour_id')) > 80
      or char_length(public.jtext(v_item, 'tour_name')) > 160 then
      perform public.booking_fail('A tour name is too long.');
    end if;
    if public.jtext(v_item, 'tour_id') = '' and public.jtext(v_item, 'tour_name') = '' then
      perform public.booking_fail('Choose a tour for every tour line.');
    end if;
    if public.jtext(v_item, 'pax') !~ '^[0-9]{1,3}$' then
      perform public.booking_fail('Enter the number of passengers for every tour.');
    end if;
    v_pax := public.jtext(v_item, 'pax')::integer;
    if v_pax not between 1 and 100 then
      perform public.booking_fail('Passengers must be between 1 and 100.');
    end if;
  end loop;
end;
$$;

-- Inserts the guest list in its original order.
create or replace function public.insert_booking_guests(p_booking_id uuid, p_guests jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.booking_guests (booking_id, position, name, age, gender, nationality)
  select
    p_booking_id,
    (g.ordinality - 1)::smallint,
    left(public.jtext(g.value, 'name'), 120),
    nullif(public.jtext(g.value, 'age'), '')::smallint,
    left(public.jtext(g.value, 'gender'), 30),
    left(public.jtext(g.value, 'nationality'), 60)
  from jsonb_array_elements(p_guests) with ordinality as g(value, ordinality);
$$;

-- ---------------------------------------------------------------------------------------
-- Website bookings. Called by the booking form on the website, so anonymous visitors may run it.
-- Prices are always looked up here. Any price sent by the browser is ignored.
-- Returns { "reference": "AL2612-00042", "duplicate": false }.
-- ---------------------------------------------------------------------------------------
create or replace function public.submit_website_booking(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_key uuid;
  v_existing text;
  v_booking public.bookings;
  v_tour jsonb;
  v_price record;
  v_position smallint := 0;
  v_first jsonb;
begin
  if coalesce(jsonb_typeof(p), '') <> 'object' then
    perform public.booking_fail('The booking could not be read.');
  end if;
  if public.jtext(p, 'client_key') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    perform public.booking_fail('The booking is missing its submission key.');
  end if;
  v_key := public.jtext(p, 'client_key')::uuid;

  -- The same submission arriving twice (double click or retry) returns the original booking.
  select b.reference into v_existing from public.bookings b where b.client_key = v_key;
  if found then
    return jsonb_build_object('reference', v_existing, 'duplicate', true);
  end if;

  if char_length(public.jtext(p, 'customer_name')) not between 1 and 120 then
    perform public.booking_fail('Enter the name of the lead guest.');
  end if;
  if char_length(public.jtext(p, 'email')) > 200
    or public.jtext(p, 'email') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    perform public.booking_fail('Enter a valid email address.');
  end if;
  if char_length(public.jtext(p, 'phone')) not between 3 and 40 then
    perform public.booking_fail('Enter a contact number.');
  end if;
  if jsonb_array_length(coalesce(p -> 'guests', '[]')) < 1 then
    perform public.booking_fail('Add at least one guest.');
  end if;
  perform public.validate_booking_lists(p, false);
  if p ? 'details' and jsonb_typeof(p -> 'details') <> 'object' then
    perform public.booking_fail('The booking details could not be read.');
  end if;
  if pg_column_size(p) > 100000 then
    perform public.booking_fail('The booking is too large.');
  end if;

  -- The same person sending the same tour again within 15 minutes keeps the first booking.
  v_first := p -> 'tours' -> 0;
  select b.reference into v_existing
  from public.bookings b
  join public.booking_tours t on t.booking_id = b.id and t.position = 0
  where b.source = 'website'
    and b.created_at > now() - interval '15 minutes'
    and lower(b.email) = lower(public.jtext(p, 'email'))
    and b.phone = public.jtext(p, 'phone')
    and t.tour_id = public.jtext(v_first, 'tour_id')
    and t.tour_date = public.jtext(v_first, 'tour_date')::date
  limit 1;
  if found then
    return jsonb_build_object('reference', v_existing, 'duplicate', true);
  end if;

  -- Rate limit for the public form.
  if (select count(*) from public.bookings b
      where b.source = 'website' and b.created_at > now() - interval '10 minutes') >= 30 then
    perform public.booking_fail('Too many bookings right now. Please try again in a few minutes.');
  end if;

  insert into public.bookings (
    source, customer_name, email, phone, contact_method, pickup_location, special_requests,
    details, client_key, created_by_email
  ) values (
    'website',
    public.jtext(p, 'customer_name'),
    public.jtext(p, 'email'),
    public.jtext(p, 'phone'),
    left(public.jtext(p, 'contact_method'), 30),
    left(public.jtext(p, 'pickup_location'), 300),
    left(public.jtext(p, 'special_requests'), 2000),
    coalesce(p -> 'details', '{}'),
    v_key,
    'Website'
  )
  returning * into v_booking;

  perform public.insert_booking_guests(v_booking.id, p -> 'guests');

  for v_tour in select * from jsonb_array_elements(p -> 'tours') loop
    select * into v_price from public.list_price(
      public.jtext(v_tour, 'tour_id'),
      public.jtext(v_tour, 'booking_type'),
      public.jtext(v_tour, 'pax')::integer
    );
    insert into public.booking_tours (
      booking_id, position, tour_id, tour_name, tour_date, booking_type, pax, pricing,
      price_source, unit_price
    ) values (
      v_booking.id,
      v_position,
      public.jtext(v_tour, 'tour_id'),
      coalesce(v_price.tour_name, nullif(public.jtext(v_tour, 'tour_name'), ''), 'Tour'),
      public.jtext(v_tour, 'tour_date')::date,
      public.jtext(v_tour, 'booking_type'),
      public.jtext(v_tour, 'pax')::integer,
      v_price.pricing,
      'list',
      v_price.unit_price
    );
    v_position := v_position + 1;
  end loop;

  perform public.log_booking_event(v_booking.id, 'Booking received from the website', '{}');
  return jsonb_build_object('reference', v_booking.reference, 'duplicate', false);
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Creates a walk-in booking or updates any existing booking. Staff only.
-- p: { id?, client_key?, customer_name, email, phone, contact_method, pickup_location,
--      special_requests, remarks, guests: [...],
--      tours: [{ id?, tour_id, tour_name, tour_date, booking_type, pax, price_source,
--                unit_price? }],
--      adjustments?: [{ kind, label, amount }] }
-- When adjustments is left out, the booking keeps its charges and discounts. The booking page
-- adds and removes them one at a time with add_booking_charge and remove_booking_charge.
-- A list-priced line keeps its saved price unless the tour, booking type or passengers change,
-- so a later price change never alters an existing booking unexpectedly.
-- Returns { "id": ..., "reference": ... }.
-- ---------------------------------------------------------------------------------------
create or replace function public.save_booking(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_key uuid;
  v_booking public.bookings;
  v_before jsonb;
  v_after jsonb;
  v_changed text[];
  v_tour jsonb;
  v_adjustment jsonb;
  v_old public.booking_tours;
  v_price record;
  v_unit numeric;
  v_pricing text;
  v_name text;
  v_position smallint := 0;
  v_pax integer;
  v_kept uuid[] := array[]::uuid[];
  v_new_id uuid;
begin
  perform public.require_admin();
  if coalesce(jsonb_typeof(p), '') <> 'object' then
    perform public.booking_fail('The booking could not be read.');
  end if;

  if char_length(public.jtext(p, 'customer_name')) not between 1 and 120 then
    perform public.booking_fail('Enter the customer or booking name.');
  end if;
  if public.jtext(p, 'email') <> ''
    and (char_length(public.jtext(p, 'email')) > 200
      or public.jtext(p, 'email') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    perform public.booking_fail('The email address is not valid.');
  end if;
  if char_length(public.jtext(p, 'phone')) > 40 then
    perform public.booking_fail('The contact number is too long.');
  end if;
  if char_length(public.jtext(p, 'pickup_location')) > 300
    or char_length(public.jtext(p, 'special_requests')) > 2000
    or char_length(public.jtext(p, 'remarks')) > 4000
    or char_length(public.jtext(p, 'contact_method')) > 30 then
    perform public.booking_fail('One of the text fields is too long.');
  end if;
  perform public.validate_booking_lists(p, true);
  if jsonb_typeof(coalesce(p -> 'adjustments', '[]')) <> 'array'
    or jsonb_array_length(coalesce(p -> 'adjustments', '[]')) > 20 then
    perform public.booking_fail('Add up to 20 charges and discounts.');
  end if;
  for v_adjustment in select * from jsonb_array_elements(coalesce(p -> 'adjustments', '[]')) loop
    if public.jtext(v_adjustment, 'kind') not in ('charge', 'discount') then
      perform public.booking_fail('Each adjustment must be a charge or a discount.');
    end if;
    if char_length(public.jtext(v_adjustment, 'label')) not between 1 and 120 then
      perform public.booking_fail('Every charge and discount needs a description.');
    end if;
    if public.jtext(v_adjustment, 'amount') !~ '^\d{1,8}(\.\d{1,2})?$'
      or public.jtext(v_adjustment, 'amount')::numeric <= 0 then
      perform public.booking_fail('Charge and discount amounts must be more than ₱0, with up to 2 decimals.');
    end if;
  end loop;

  if p ? 'details' and (jsonb_typeof(p -> 'details') <> 'object'
    or octet_length((p -> 'details')::text) > 20000) then
    perform public.booking_fail('The booking form answers could not be read.');
  end if;

  if public.jtext(p, 'id') = '' then
    -- New walk-in booking.
    if public.jtext(p, 'client_key') ~* '^[0-9a-f-]{36}$' then
      v_key := public.jtext(p, 'client_key')::uuid;
      select * into v_booking from public.bookings b where b.client_key = v_key;
      if found then
        return jsonb_build_object('id', v_booking.id, 'reference', v_booking.reference);
      end if;
    end if;
    insert into public.bookings (source, customer_name, client_key, created_by_email)
    values ('walk_in', public.jtext(p, 'customer_name'), v_key,
      coalesce((select auth.jwt()) ->> 'email', ''))
    returning * into v_booking;
    v_id := v_booking.id;
  else
    v_id := public.jtext(p, 'id')::uuid;
    select * into v_booking from public.bookings b where b.id = v_id for update;
    if not found then
      perform public.booking_fail('This booking no longer exists.');
    end if;
    select to_jsonb(o) - 'updated_at' into v_before from public.booking_overview o where o.id = v_id;
  end if;

  update public.bookings set
    customer_name = public.jtext(p, 'customer_name'),
    email = public.jtext(p, 'email'),
    phone = public.jtext(p, 'phone'),
    contact_method = public.jtext(p, 'contact_method'),
    pickup_location = public.jtext(p, 'pickup_location'),
    special_requests = public.jtext(p, 'special_requests'),
    remarks = public.jtext(p, 'remarks'),
    -- Form answers such as food allergy, rentals and equipment. Left alone when not sent.
    details = case when p ? 'details' then p -> 'details' else details end
  where id = v_id;

  delete from public.booking_guests where booking_id = v_id;
  perform public.insert_booking_guests(v_id, coalesce(p -> 'guests', '[]'));

  -- Prices each tour line, keeping the saved list price for lines that haven't changed.
  for v_tour in select * from jsonb_array_elements(p -> 'tours') loop
    v_pax := public.jtext(v_tour, 'pax')::integer;
    v_old := null;
    if public.jtext(v_tour, 'id') ~* '^[0-9a-f-]{36}$' then
      select * into v_old from public.booking_tours t
        where t.id = public.jtext(v_tour, 'id')::uuid and t.booking_id = v_id;
    end if;
    select * into v_price from public.list_price(
      public.jtext(v_tour, 'tour_id'), public.jtext(v_tour, 'booking_type'), v_pax);
    v_name := coalesce(nullif(public.jtext(v_tour, 'tour_name'), ''), v_price.tour_name, 'Tour');
    v_pricing := v_price.pricing;

    if public.jtext(v_tour, 'price_source') = 'manual' then
      if public.jtext(v_tour, 'unit_price') !~ '^\d{1,8}(\.\d{1,2})?$' then
        perform public.booking_fail('Enter a price for ' || v_name || ' (up to 2 decimals).');
      end if;
      v_unit := public.jtext(v_tour, 'unit_price')::numeric;
      if public.jtext(v_tour, 'pricing') in ('per_pax', 'per_group') then
        v_pricing := public.jtext(v_tour, 'pricing');
      end if;
    elsif v_old.id is not null
      and v_old.price_source = 'list'
      and v_old.tour_id = public.jtext(v_tour, 'tour_id')
      and v_old.booking_type = public.jtext(v_tour, 'booking_type')
      and v_old.pax = v_pax then
      v_unit := v_old.unit_price;
      v_pricing := v_old.pricing;
    else
      v_unit := v_price.unit_price;
    end if;

    if v_old.id is not null then
      update public.booking_tours set
        position = v_position,
        tour_id = public.jtext(v_tour, 'tour_id'),
        tour_name = v_name,
        tour_date = public.jtext(v_tour, 'tour_date')::date,
        booking_type = public.jtext(v_tour, 'booking_type'),
        pax = v_pax,
        pricing = v_pricing,
        price_source = case when public.jtext(v_tour, 'price_source') = 'manual' then 'manual' else 'list' end,
        unit_price = v_unit
      where id = v_old.id;
      v_kept := v_kept || v_old.id;
    else
      insert into public.booking_tours (
          booking_id, position, tour_id, tour_name, tour_date, booking_type, pax, pricing,
          price_source, unit_price
        ) values (
          v_id, v_position, public.jtext(v_tour, 'tour_id'), v_name,
          public.jtext(v_tour, 'tour_date')::date, public.jtext(v_tour, 'booking_type'), v_pax,
          v_pricing,
          case when public.jtext(v_tour, 'price_source') = 'manual' then 'manual' else 'list' end,
          v_unit
        )
        returning id into v_new_id;
      v_kept := v_kept || v_new_id;
    end if;
    v_position := v_position + 1;
  end loop;
  delete from public.booking_tours t
  where t.booking_id = v_id and not (t.id = any (v_kept));

  if p ? 'adjustments' then
    delete from public.booking_adjustments where booking_id = v_id;
    insert into public.booking_adjustments (booking_id, position, kind, label, amount)
    select v_id, (a.ordinality - 1)::smallint, public.jtext(a.value, 'kind'),
      public.jtext(a.value, 'label'), public.jtext(a.value, 'amount')::numeric
    from jsonb_array_elements(coalesce(p -> 'adjustments', '[]')) with ordinality as a(value, ordinality);
  end if;

  if v_before is null then
    perform public.log_booking_event(v_id, 'Walk-in booking created', '{}');
  else
    select to_jsonb(o) - 'updated_at' into v_after from public.booking_overview o where o.id = v_id;
    select array_agg(k.key order by k.key) into v_changed
    from jsonb_object_keys(v_after) as k(key)
    where k.key in (
      'customer_name', 'email', 'phone', 'contact_method', 'pickup_location', 'special_requests',
      'remarks', 'guests', 'tours', 'adjustments', 'total_amount'
    )
      and (v_before -> k.key) is distinct from (v_after -> k.key);
    if v_changed is not null then
      perform public.log_booking_event(v_id, 'Booking edited', jsonb_build_object(
        'changed', to_jsonb(v_changed),
        'total_before', v_before -> 'total_amount',
        'total_after', v_after -> 'total_amount'
      ));
    end if;
  end if;

  select * into v_booking from public.bookings b where b.id = v_id;
  return jsonb_build_object('id', v_booking.id, 'reference', v_booking.reference);
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Adds an additional charge or a discount to a booking from the booking page. Staff only.
-- p: { booking_id, kind: "charge" | "discount", label, amount }
-- Returns the new adjustment's id.
-- ---------------------------------------------------------------------------------------
create or replace function public.add_booking_charge(p jsonb)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings;
  v_id uuid;
begin
  perform public.require_admin();
  if public.jtext(p, 'booking_id') !~* '^[0-9a-f-]{36}$' then
    perform public.booking_fail('This booking no longer exists.');
  end if;
  select * into v_booking from public.bookings where id = public.jtext(p, 'booking_id')::uuid for update;
  if not found then
    perform public.booking_fail('This booking no longer exists.');
  end if;
  if v_booking.tour_status = 'cancelled' then
    perform public.booking_fail('This booking is cancelled. Restore it before adding charges.');
  end if;
  if public.jtext(p, 'kind') not in ('charge', 'discount') then
    perform public.booking_fail('Choose a charge or a discount.');
  end if;
  if char_length(btrim(public.jtext(p, 'label'))) not between 1 and 120 then
    perform public.booking_fail('Enter what the charge is for.');
  end if;
  if public.jtext(p, 'amount') !~ '^\d{1,8}(\.\d{1,2})?$'
    or public.jtext(p, 'amount')::numeric <= 0 then
    perform public.booking_fail('The amount must be more than ₱0, with up to 2 decimals.');
  end if;
  if (select count(*) from public.booking_adjustments where booking_id = v_booking.id) >= 20 then
    perform public.booking_fail('A booking can have up to 20 charges and discounts.');
  end if;

  insert into public.booking_adjustments (booking_id, position, kind, label, amount)
  values (
    v_booking.id,
    coalesce((select max(position) + 1 from public.booking_adjustments where booking_id = v_booking.id), 0),
    public.jtext(p, 'kind'), btrim(public.jtext(p, 'label')), public.jtext(p, 'amount')::numeric
  )
  returning id into v_id;
  update public.bookings set updated_at = now() where id = v_booking.id;

  perform public.log_booking_event(v_booking.id,
    case public.jtext(p, 'kind') when 'charge' then 'Charge added' else 'Discount added' end,
    jsonb_build_object('charge', btrim(public.jtext(p, 'label')),
      'amount', public.jtext(p, 'amount')::numeric));
  return v_id;
end;
$$;

-- Changes the description or amount of an additional charge or a discount. Staff only.
-- p: { id, label, amount }
create or replace function public.update_booking_charge(p jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_row public.booking_adjustments;
  v_label text := btrim(public.jtext(p, 'label'));
  v_amount numeric;
begin
  perform public.require_admin();
  if public.jtext(p, 'id') !~* '^[0-9a-f-]{36}$' then
    perform public.booking_fail('This charge no longer exists.');
  end if;
  select * into v_row from public.booking_adjustments where id = public.jtext(p, 'id')::uuid for update;
  if not found then
    perform public.booking_fail('This charge no longer exists.');
  end if;
  if char_length(v_label) not between 1 and 120 then
    perform public.booking_fail('Enter what the charge is for.');
  end if;
  if public.jtext(p, 'amount') !~ '^\d{1,8}(\.\d{1,2})?$'
    or public.jtext(p, 'amount')::numeric <= 0 then
    perform public.booking_fail('The amount must be more than ₱0, with up to 2 decimals.');
  end if;
  v_amount := public.jtext(p, 'amount')::numeric;
  if v_label = v_row.label and v_amount = v_row.amount then
    return;
  end if;

  update public.booking_adjustments set label = v_label, amount = v_amount where id = v_row.id;
  update public.bookings set updated_at = now() where id = v_row.booking_id;
  perform public.log_booking_event(v_row.booking_id,
    case v_row.kind when 'charge' then 'Charge edited' else 'Discount edited' end,
    jsonb_build_object('charge', case when v_label = v_row.label then v_label
        else v_row.label || ' → ' || v_label end,
      'amount', v_amount, 'amount_before', v_row.amount));
end;
$$;

-- Removes an additional charge or a discount from a booking. Staff only.
create or replace function public.remove_booking_charge(p_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_row public.booking_adjustments;
begin
  perform public.require_admin();
  select * into v_row from public.booking_adjustments where id = p_id for update;
  if not found then
    return;
  end if;
  delete from public.booking_adjustments where id = p_id;
  update public.bookings set updated_at = now() where id = v_row.booking_id;
  perform public.log_booking_event(v_row.booking_id,
    case v_row.kind when 'charge' then 'Charge removed' else 'Discount removed' end,
    jsonb_build_object('charge', v_row.label, 'amount', v_row.amount));
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Records a payment or a refund. Staff only.
-- p: { booking_id, client_key, paid_on, amount, kind: "payment" | "refund", method,
--      reference_no, notes }
-- The first payment on a booking is saved as the deposit, later ones as additional payments.
-- ---------------------------------------------------------------------------------------
create or replace function public.record_payment(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_booking public.booking_overview;
  v_key uuid;
  v_amount numeric;
  v_paid_on date;
  v_kind text;
  v_payment public.payments;
begin
  perform public.require_admin();

  if public.jtext(p, 'client_key') !~* '^[0-9a-f-]{36}$' then
    perform public.booking_fail('The payment is missing its submission key.');
  end if;
  v_key := public.jtext(p, 'client_key')::uuid;
  select * into v_payment from public.payments where client_key = v_key;
  if found then
    return jsonb_build_object('id', v_payment.id, 'duplicate', true);
  end if;

  if public.jtext(p, 'booking_id') !~* '^[0-9a-f-]{36}$' then
    perform public.booking_fail('Choose a booking.');
  end if;
  -- Locks the booking so two payments recorded at the same moment are checked one after the other.
  perform 1 from public.bookings where id = public.jtext(p, 'booking_id')::uuid for update;
  select * into v_booking from public.booking_overview where id = public.jtext(p, 'booking_id')::uuid;
  if not found then
    perform public.booking_fail('This booking no longer exists.');
  end if;

  if public.jtext(p, 'amount') !~ '^\d{1,8}(\.\d{1,2})?$' then
    perform public.booking_fail('Enter the amount in pesos, with up to 2 decimals.');
  end if;
  v_amount := public.jtext(p, 'amount')::numeric;
  if v_amount <= 0 then
    perform public.booking_fail('The amount must be more than ₱0.');
  end if;
  if public.jtext(p, 'paid_on') !~ '^\d{4}-\d{2}-\d{2}$' then
    perform public.booking_fail('Enter the payment date.');
  end if;
  v_paid_on := public.jtext(p, 'paid_on')::date;
  if v_paid_on > public.manila_today() then
    perform public.booking_fail('The payment date cannot be in the future.');
  end if;
  if v_paid_on < date '2020-01-01' then
    perform public.booking_fail('The payment date is too far in the past.');
  end if;
  if public.jtext(p, 'method') not in ('Cash', 'GCash', 'Bank transfer', 'Card') then
    perform public.booking_fail('Choose a payment method.');
  end if;
  if char_length(public.jtext(p, 'reference_no')) > 80 or char_length(public.jtext(p, 'notes')) > 1000 then
    perform public.booking_fail('The reference or notes are too long.');
  end if;

  if public.jtext(p, 'kind') = 'refund' then
    if v_amount > v_booking.amount_paid then
      perform public.booking_fail(
        'A refund cannot be more than the amount paid (₱' || to_char(v_booking.amount_paid, 'FM999,999,990.00') || ').');
    end if;
    v_kind := 'refund';
  elsif public.jtext(p, 'kind') = 'payment' then
    if v_booking.tour_status = 'cancelled' then
      perform public.booking_fail('This booking is cancelled. Reopen it before recording a payment.');
    end if;
    if not v_booking.needs_quote and v_amount > v_booking.balance then
      perform public.booking_fail(
        'This is more than the remaining balance of ₱' || to_char(greatest(v_booking.balance, 0), 'FM999,999,990.00') || '.');
    end if;
    v_kind := case
      when exists (select 1 from public.payments x
        where x.booking_id = v_booking.id and x.voided_at is null and x.kind in ('deposit', 'additional'))
      then 'additional' else 'deposit' end;
  else
    perform public.booking_fail('Choose payment or refund.');
  end if;

  -- The same payment entered twice within 2 minutes is almost certainly a mistake.
  if exists (
    select 1 from public.payments x
    where x.booking_id = v_booking.id and x.voided_at is null and x.amount = v_amount
      and x.method = public.jtext(p, 'method') and x.paid_on = v_paid_on
      and x.reference_no = public.jtext(p, 'reference_no')
      and x.created_at > now() - interval '2 minutes'
  ) then
    perform public.booking_fail('This exact payment was just recorded. Check the payment list before adding it again.');
  end if;

  insert into public.payments (
    booking_id, paid_on, amount, kind, method, reference_no, notes, client_key, recorded_by_email
  ) values (
    v_booking.id, v_paid_on, v_amount, v_kind, public.jtext(p, 'method'),
    public.jtext(p, 'reference_no'), public.jtext(p, 'notes'), v_key,
    coalesce((select auth.jwt()) ->> 'email', '')
  )
  returning * into v_payment;

  perform public.log_booking_event(v_booking.id,
    case v_kind when 'refund' then 'Refund recorded' when 'deposit' then 'Deposit recorded'
      else 'Payment recorded' end,
    jsonb_build_object('amount', v_amount, 'method', v_payment.method, 'paid_on', v_paid_on,
      'reference_no', v_payment.reference_no));
  return jsonb_build_object('id', v_payment.id, 'duplicate', false);
end;
$$;

-- Voids a payment entered by mistake. It remains visible in the booking history.
create or replace function public.void_payment(p_payment_id uuid, p_reason text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_payment public.payments;
begin
  perform public.require_admin();
  if char_length(btrim(coalesce(p_reason, ''))) not between 1 and 500 then
    perform public.booking_fail('Enter why this payment is being voided.');
  end if;
  select * into v_payment from public.payments where id = p_payment_id for update;
  if not found then
    perform public.booking_fail('This payment no longer exists.');
  end if;
  if v_payment.voided_at is not null then
    perform public.booking_fail('This payment is already voided.');
  end if;
  update public.payments set voided_at = now(), void_reason = btrim(p_reason) where id = p_payment_id;
  perform public.log_booking_event(v_payment.booking_id, 'Payment voided', jsonb_build_object(
    'amount', v_payment.amount, 'method', v_payment.method, 'paid_on', v_payment.paid_on,
    'reason', btrim(p_reason)));
end;
$$;

-- Marks the tour as completed, cancelled or scheduled again. Payments are left untouched.
create or replace function public.set_tour_status(p_booking_id uuid, p_status text, p_reason text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings;
begin
  perform public.require_admin();
  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found then
    perform public.booking_fail('This booking no longer exists.');
  end if;
  if p_status = v_booking.tour_status then
    return;
  end if;

  if p_status = 'completed' then
    if v_booking.tour_status = 'cancelled' then
      perform public.booking_fail('A cancelled booking cannot be completed. Reopen it first.');
    end if;
    update public.bookings set tour_status = 'completed', completed_at = now() where id = p_booking_id;
    perform public.log_booking_event(p_booking_id, 'Tour marked as completed', '{}');
  elsif p_status = 'cancelled' then
    if char_length(btrim(coalesce(p_reason, ''))) not between 1 and 500 then
      perform public.booking_fail('Enter why the booking is being cancelled.');
    end if;
    update public.bookings
      set tour_status = 'cancelled', cancelled_at = now(), cancel_reason = btrim(p_reason)
      where id = p_booking_id;
    perform public.log_booking_event(p_booking_id, 'Booking cancelled',
      jsonb_build_object('reason', btrim(p_reason)));
  elsif p_status = 'scheduled' then
    update public.bookings
      set tour_status = 'scheduled', completed_at = null, cancelled_at = null, cancel_reason = ''
      where id = p_booking_id;
    perform public.log_booking_event(p_booking_id,
      case v_booking.tour_status when 'cancelled' then 'Booking reopened'
        else 'Tour marked as not completed' end, '{}');
  else
    perform public.booking_fail('Unknown tour status.');
  end if;
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Staff account management (managers only, with access to both apps)
-- ---------------------------------------------------------------------------------------
create or replace function public.require_account_manager()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_account_manager() then
    raise exception using errcode = '42501',
      message = 'Only managers (AiLove Command Center + AiLove System) can manage staff accounts.';
  end if;
end;
$$;

-- Owner accounts. Only they can add staff accounts, change access and change the manager PIN.
-- The first run makes every account that has both apps at that moment an owner. Accounts created
-- later are never added, whatever access they are given.
create table if not exists public.pin_owners (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.pin_owners enable row level security;
revoke all on public.pin_owners from anon, authenticated;

do $$
begin
  if not exists (select 1 from public.pin_owners) then
    insert into public.pin_owners (user_id)
    select a.user_id
    from public.admins a
    join public.booking_staff b on b.user_id = a.user_id;
  end if;
end;
$$;

create or replace function public.is_owner()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.is_account_manager()
    and exists (select 1 from public.pin_owners where user_id = (select auth.uid()));
end;
$$;

create or replace function public.require_owner()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_owner() then
    raise exception using errcode = '42501',
      message = 'Only owner accounts can add staff accounts or change access.';
  end if;
end;
$$;

-- All staff accounts with their access, newest first.
create or replace function public.list_staff_accounts()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_account_manager();
  return coalesce((
    select jsonb_agg(row_to_json(x) order by x.created_at desc)
    from (
      select
        u.id as user_id,
        u.email,
        coalesce(u.raw_user_meta_data ->> 'full_name', '') as full_name,
        public.staff_access_of(u.id) as access,
        u.created_at,
        u.last_sign_in_at,
        u.email_confirmed_at is not null as email_confirmed,
        u.id = (select auth.uid()) as is_me,
        exists (select 1 from public.pin_owners o where o.user_id = u.id) as is_owner
      from auth.users u
      left join public.admins a on a.user_id = u.id
      left join public.booking_staff b on b.user_id = u.id
      where a.user_id is not null or b.user_id is not null
    ) x
  ), '[]'::jsonb);
end;
$$;

-- Sets a person's access to exactly 'both', 'admin' (AiLove Command Center only), 'booking'
-- (AiLove System only) or 'none'. Used internally by the functions below.
create or replace function public.apply_staff_access(p_user_id uuid, p_access text, p_actor text, p_action text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_before text;
begin
  if p_access not in ('both', 'admin', 'booking', 'none') then
    perform public.booking_fail('Choose the account type.');
  end if;
  select email into v_email from auth.users where id = p_user_id;
  if not found then
    perform public.booking_fail('This account no longer exists.');
  end if;
  -- Locks both tables so two managers removing each other at the same time can't leave none.
  lock table public.admins in share row exclusive mode;
  lock table public.booking_staff in share row exclusive mode;
  v_before := public.staff_access_of(p_user_id);
  if v_before = p_access then
    return;
  end if;
  if v_before = 'both' and (
    select count(*) from public.admins a join public.booking_staff b on b.user_id = a.user_id
  ) <= 1 then
    perform public.booking_fail(
      'There must always be at least one manager with AiLove Command Center + AiLove System access.');
  end if;

  if p_access in ('both', 'admin') then
    insert into public.admins (user_id) values (p_user_id) on conflict do nothing;
  else
    delete from public.admins where user_id = p_user_id;
  end if;
  if p_access in ('both', 'booking') then
    insert into public.booking_staff (user_id, added_by_email) values (p_user_id, p_actor)
      on conflict do nothing;
  else
    delete from public.booking_staff where user_id = p_user_id;
  end if;

  insert into public.staff_access_log (actor, target_email, action)
    values (p_actor, v_email, coalesce(p_action, case p_access
      when 'both' then 'Access set to AiLove Command Center + AiLove System'
      when 'admin' then 'Access set to AiLove Command Center only'
      when 'booking' then 'Access set to AiLove System only'
      else 'Access removed' end));
end;
$$;

-- Grants access to an existing sign-in. Returns { "user_id": ... }.
create or replace function public.add_staff_account(p_email text, p_access text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_user auth.users;
begin
  perform public.require_owner();
  if p_access not in ('both', 'admin', 'booking') then
    perform public.booking_fail('Choose the account type.');
  end if;
  select * into v_user from auth.users where lower(email) = lower(btrim(coalesce(p_email, '')));
  if not found then
    perform public.booking_fail('No sign-in account exists for this email yet.');
  end if;
  if v_user.id = (select auth.uid()) then
    perform public.booking_fail('You cannot change your own access. Ask another manager.');
  end if;
  perform public.apply_staff_access(v_user.id, p_access,
    coalesce((select auth.jwt()) ->> 'email', ''), null);
  return jsonb_build_object('user_id', v_user.id);
end;
$$;

-- Changes or removes a staff member's access.
create or replace function public.set_staff_access(p_user_id uuid, p_access text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.require_owner();
  if p_user_id = (select auth.uid()) then
    perform public.booking_fail('You cannot change your own access. Ask another manager.');
  end if;
  perform public.apply_staff_access(p_user_id, p_access,
    coalesce((select auth.jwt()) ->> 'email', ''), null);
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Invitation-only sign-ups. A manager creates staff accounts on the Accounts page, which first
-- registers an invitation for the email and then signs the person up. Every other sign-up is
-- rejected, so turning on Allow new users to sign up in Supabase doesn't let strangers in. The
-- new sign-in receives its access directly from the invitation.
-- ---------------------------------------------------------------------------------------
create table if not exists public.staff_invites (
  email text primary key check (email = lower(email) and char_length(email) between 3 and 200),
  access text not null check (access in ('both', 'admin', 'booking')),
  invited_by_email text not null default '',
  expires_at timestamptz not null default now() + interval '15 minutes'
);
alter table public.staff_invites drop constraint if exists staff_invites_access_check;
alter table public.staff_invites add constraint staff_invites_access_check
  check (access in ('both', 'admin', 'booking'));
alter table public.staff_invites enable row level security;
revoke all on public.staff_invites from anon, authenticated;

-- Before a sign-in is created, only invited emails are allowed.
create or replace function public.gate_staff_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.staff_invites i
    where i.email = lower(new.email) and i.expires_at > now()
  ) then
    raise exception using errcode = '42501',
      message = 'Sign-ups are by invitation only. Ask a manager to create your account.';
  end if;
  return new;
end;
$$;

-- After the sign-in is created, grant the invited access and close the invitation.
create or replace function public.grant_invited_access()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite public.staff_invites;
begin
  delete from public.staff_invites where email = lower(new.email) returning * into v_invite;
  if v_invite.email is null then
    return new;
  end if;
  perform public.apply_staff_access(new.id, v_invite.access, v_invite.invited_by_email,
    case v_invite.access
      when 'both' then 'Account created: AiLove Command Center + AiLove System'
      when 'admin' then 'Account created: AiLove Command Center only'
      else 'Account created: AiLove System only' end);
  return new;
end;
$$;

drop trigger if exists gate_staff_signup on auth.users;
create trigger gate_staff_signup before insert on auth.users
  for each row execute function public.gate_staff_signup();
drop trigger if exists grant_invited_access on auth.users;
create trigger grant_invited_access after insert on auth.users
  for each row execute function public.grant_invited_access();

-- Called by the Accounts page before signing someone up. If the email already has a sign-in,
-- it is given access immediately instead. Returns { "existing": true | false }.
create or replace function public.invite_staff_account(p_email text, p_access text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  perform public.require_owner();
  if p_access not in ('both', 'admin', 'booking') then
    perform public.booking_fail('Choose the account type.');
  end if;
  if char_length(v_email) > 200 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    perform public.booking_fail('Enter a valid email address.');
  end if;
  if exists (select 1 from auth.users where lower(email) = v_email) then
    perform public.add_staff_account(v_email, p_access);
    return jsonb_build_object('existing', true);
  end if;
  delete from public.staff_invites where expires_at <= now();
  insert into public.staff_invites (email, access, invited_by_email)
    values (v_email, p_access, coalesce((select auth.jwt()) ->> 'email', ''))
    on conflict (email) do update
      set access = excluded.access, invited_by_email = excluded.invited_by_email,
          expires_at = now() + interval '15 minutes';
  return jsonb_build_object('existing', false);
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Monitoring for managers: who is online, every change made and security alerts.
-- ---------------------------------------------------------------------------------------

-- Latest heartbeat from each staff member in each app ('booking' or 'admin'). The apps send one
-- every minute, and a person counts as online when it is less than 2 minutes old.
create table if not exists public.staff_presence (
  user_id uuid not null references auth.users (id) on delete cascade,
  app text not null check (app in ('booking', 'admin')),
  last_seen timestamptz not null default now(),
  page text not null default '' check (char_length(page) <= 120),
  primary key (user_id, app)
);
alter table public.staff_presence enable row level security;
revoke all on public.staff_presence from anon, authenticated;

-- Changes made in the AiLove Command Center (tours, rates, offers, destinations and reviews).
create table if not exists public.staff_activity (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor text not null default '',
  area text not null check (area in ('website')),
  action text not null,
  target text not null default '',
  details jsonb not null default '{}'
);
create index if not exists staff_activity_at_idx on public.staff_activity (at desc);
alter table public.staff_activity enable row level security;
revoke all on public.staff_activity from anon, authenticated;

-- Raised when someone enters a wrong manager PIN 3 times in a row.
create table if not exists public.security_alerts (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  email text not null default '',
  kind text not null default 'pin_failed' check (kind in ('pin_failed')),
  attempts integer not null default 3 check (attempts between 1 and 100),
  reviewed_at timestamptz,
  reviewed_by_email text not null default ''
);
create index if not exists security_alerts_at_idx on public.security_alerts (at desc);
alter table public.security_alerts enable row level security;
revoke all on public.security_alerts from anon, authenticated;

-- Heartbeat from the AiLove System or the AiLove Command Center. p_online false marks a sign-out.
create or replace function public.touch_presence(p_app text, p_page text, p_online boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not (public.is_booking_user() or public.is_admin()) then
    return;
  end if;
  if p_app not in ('booking', 'admin') then
    return;
  end if;
  if not coalesce(p_online, true) then
    delete from public.staff_presence where user_id = (select auth.uid()) and app = p_app;
    return;
  end if;
  insert into public.staff_presence (user_id, app, last_seen, page)
  values ((select auth.uid()), p_app, now(), left(coalesce(p_page, ''), 120))
  on conflict (user_id, app) do update set last_seen = now(), page = excluded.page;
end;
$$;

-- All staff accounts with when each was last seen in each app.
create or replace function public.list_staff_presence()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_account_manager();
  return coalesce((
    select jsonb_agg(row_to_json(x) order by x.online desc, x.last_seen desc nulls last, x.email)
    from (
      select
        u.id as user_id,
        u.email,
        coalesce(u.raw_user_meta_data ->> 'full_name', '') as full_name,
        public.staff_access_of(u.id) as access,
        pb.last_seen as booking_last_seen,
        pb.page as booking_page,
        pa.last_seen as admin_last_seen,
        pa.page as admin_page,
        greatest(pb.last_seen, pa.last_seen) as last_seen,
        coalesce(greatest(pb.last_seen, pa.last_seen) > now() - interval '2 minutes', false) as online
      from auth.users u
      left join public.admins a on a.user_id = u.id
      left join public.booking_staff b on b.user_id = u.id
      left join public.staff_presence pb on pb.user_id = u.id and pb.app = 'booking'
      left join public.staff_presence pa on pa.user_id = u.id and pa.app = 'admin'
      where a.user_id is not null or b.user_id is not null
    ) x
  ), '[]'::jsonb);
end;
$$;

-- Logs every change made in the AiLove Command Center to staff_activity.
create or replace function public.log_website_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  v_label text := case tg_table_name
    when 'tour_packages' then 'tour package'
    when 'private_tour_rates' then 'private tour rate'
    when 'review_screenshots' then 'review screenshot'
    when 'offers' then 'offer'
    when 'destinations' then 'destination'
    else tg_table_name end;
  v_changed text[];
begin
  if tg_op = 'UPDATE' then
    select array_agg(key order by key) into v_changed
    from jsonb_each(to_jsonb(new)) n
    where key not in ('updated_at') and n.value is distinct from (to_jsonb(old) -> key);
    if v_changed is null then
      return new;
    end if;
  end if;
  insert into public.staff_activity (actor, area, action, target, details)
  values (
    coalesce((select auth.jwt()) ->> 'email', ''),
    'website',
    case tg_op when 'INSERT' then 'Added ' when 'UPDATE' then 'Edited ' else 'Deleted ' end || v_label,
    coalesce(v_row ->> 'name', v_row ->> 'title', v_row ->> 'tour', v_row ->> 'author_name', v_row ->> 'id', ''),
    case when v_changed is null then '{}'::jsonb else jsonb_build_object('changed', to_jsonb(v_changed)) end
  );
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'tour_packages', 'private_tour_rates', 'review_screenshots', 'offers', 'destinations'
  ] loop
    if to_regclass('public.' || table_name) is not null then
      execute format('drop trigger if exists log_website_change on public.%I', table_name);
      execute format(
        'create trigger log_website_change after insert or update or delete on public.%I
           for each row execute function public.log_website_change()', table_name);
    end if;
  end loop;
end;
$$;

-- Called by the manager PIN screen after 3 wrong PINs in a row.
create or replace function public.report_pin_failure(p_attempts integer)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not public.is_booking_user() then
    return;
  end if;
  -- At most one alert per person every 20 seconds, so the list can't be flooded.
  if exists (
    select 1 from public.security_alerts
    where user_id = (select auth.uid()) and at > now() - interval '20 seconds'
  ) then
    return;
  end if;
  insert into public.security_alerts (user_id, email, attempts)
  values ((select auth.uid()), coalesce((select auth.jwt()) ->> 'email', ''),
    least(greatest(coalesce(p_attempts, 3), 1), 100));
end;
$$;

create or replace function public.list_security_alerts(p_open_only boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_account_manager();
  return coalesce((
    select jsonb_agg(row_to_json(x) order by x.at desc)
    from (
      select s.id, s.at, s.email, s.kind, s.attempts, s.reviewed_at, s.reviewed_by_email,
        coalesce(u.raw_user_meta_data ->> 'full_name', '') as full_name
      from public.security_alerts s
      left join auth.users u on u.id = s.user_id
      where not coalesce(p_open_only, false) or s.reviewed_at is null
      order by s.at desc
      limit 200
    ) x
  ), '[]'::jsonb);
end;
$$;

-- Marks one alert as reviewed, or every open alert when the id is null.
create or replace function public.review_security_alert(p_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.require_account_manager();
  update public.security_alerts
    set reviewed_at = now(), reviewed_by_email = coalesce((select auth.jwt()) ->> 'email', '')
    where reviewed_at is null and (p_id is null or id = p_id);
end;
$$;

-- A single feed of every change, covering bookings and payments, the website, staff accounts and
-- security alerts. Newest first, returning p_limit rows older than p_before.
create or replace function public.list_activity(p_area text, p_before timestamptz, p_limit integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_account_manager();
  return coalesce((
    select jsonb_agg(row_to_json(x) order by x.at desc)
    from (
      select * from (
        select e.at, e.actor, 'booking' as area, e.action,
          b.reference || ' · ' || b.customer_name as target, b.reference, e.details
        from public.booking_events e
        join public.bookings b on b.id = e.booking_id
        union all
        select w.at, w.actor, w.area, w.action, w.target, null, w.details
        from public.staff_activity w
        union all
        select l.at, l.actor, 'accounts', l.action, l.target_email, null, '{}'::jsonb
        from public.staff_access_log l
        union all
        select s.at, s.email, 'security',
          'Wrong manager PIN entered ' || s.attempts || ' times', s.email, null, '{}'::jsonb
        from public.security_alerts s
      ) feed
      where (p_area is null or p_area = '' or feed.area = p_area)
        and (p_before is null or feed.at < p_before)
      order by feed.at desc
      limit least(greatest(coalesce(p_limit, 100), 1), 500)
    ) x
  ), '[]'::jsonb);
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Function permissions
-- ---------------------------------------------------------------------------------------
revoke all on function public.next_booking_reference() from public;
revoke all on function public.list_price(text, text, integer) from public;
revoke all on function public.log_booking_event(uuid, text, jsonb) from public;
revoke all on function public.require_admin() from public;
revoke all on function public.insert_booking_guests(uuid, jsonb) from public;
revoke all on function public.validate_booking_lists(jsonb, boolean) from public;
revoke all on function public.submit_website_booking(jsonb) from public;
revoke all on function public.save_booking(jsonb) from public;
revoke all on function public.record_payment(jsonb) from public;
revoke all on function public.add_booking_charge(jsonb) from public;
revoke all on function public.remove_booking_charge(uuid) from public;
revoke all on function public.update_booking_charge(jsonb) from public;
revoke all on function public.void_payment(uuid, text) from public;
revoke all on function public.set_tour_status(uuid, text, text) from public;
revoke all on function public.require_account_manager() from public;
revoke all on function public.require_owner() from public, anon, authenticated;
revoke all on function public.is_owner() from public, anon;
revoke all on function public.list_staff_accounts() from public;
revoke all on function public.add_staff_account(text, text) from public;
revoke all on function public.set_staff_access(uuid, text) from public;
revoke all on function public.apply_staff_access(uuid, text, text, text) from public;
revoke all on function public.invite_staff_account(text, text) from public;
revoke all on function public.gate_staff_signup() from public;
revoke all on function public.grant_invited_access() from public;
revoke all on function public.touch_presence(text, text, boolean) from public;
revoke all on function public.list_staff_presence() from public;
revoke all on function public.log_website_change() from public;
revoke all on function public.report_pin_failure(integer) from public;
revoke all on function public.list_security_alerts(boolean) from public;
revoke all on function public.review_security_alert(uuid) from public;
revoke all on function public.list_activity(text, timestamptz, integer) from public;

-- Supabase also grants new functions to anonymous visitors directly, so that grant is revoked too.
revoke all on function public.next_booking_reference() from anon;
revoke all on function public.list_price(text, text, integer) from anon;
revoke all on function public.log_booking_event(uuid, text, jsonb) from anon;
revoke all on function public.require_admin() from anon;
revoke all on function public.insert_booking_guests(uuid, jsonb) from anon;
revoke all on function public.validate_booking_lists(jsonb, boolean) from anon;
revoke all on function public.save_booking(jsonb) from anon;
revoke all on function public.record_payment(jsonb) from anon;
revoke all on function public.add_booking_charge(jsonb) from anon;
revoke all on function public.remove_booking_charge(uuid) from anon;
revoke all on function public.update_booking_charge(jsonb) from anon;
revoke all on function public.void_payment(uuid, text) from anon;
revoke all on function public.set_tour_status(uuid, text, text) from anon;
revoke all on function public.require_account_manager() from anon;
revoke all on function public.list_staff_accounts() from anon;
revoke all on function public.add_staff_account(text, text) from anon;
revoke all on function public.set_staff_access(uuid, text) from anon;
revoke all on function public.apply_staff_access(uuid, text, text, text) from anon, authenticated;
revoke all on function public.invite_staff_account(text, text) from anon;
revoke all on function public.gate_staff_signup() from anon, authenticated;
revoke all on function public.grant_invited_access() from anon, authenticated;
revoke all on function public.touch_presence(text, text, boolean) from anon;
revoke all on function public.list_staff_presence() from anon;
revoke all on function public.log_website_change() from anon;
revoke all on function public.report_pin_failure(integer) from anon;
revoke all on function public.list_security_alerts(boolean) from anon;
revoke all on function public.review_security_alert(uuid) from anon;
revoke all on function public.list_activity(text, timestamptz, integer) from anon;

grant execute on function public.submit_website_booking(jsonb) to anon, authenticated;
grant execute on function public.save_booking(jsonb) to authenticated;
grant execute on function public.record_payment(jsonb) to authenticated;
grant execute on function public.add_booking_charge(jsonb) to authenticated;
grant execute on function public.remove_booking_charge(uuid) to authenticated;
grant execute on function public.update_booking_charge(jsonb) to authenticated;
grant execute on function public.void_payment(uuid, text) to authenticated;
grant execute on function public.set_tour_status(uuid, text, text) to authenticated;
grant execute on function public.list_staff_accounts() to authenticated;
grant execute on function public.is_owner() to authenticated;
grant execute on function public.add_staff_account(text, text) to authenticated;
grant execute on function public.set_staff_access(uuid, text) to authenticated;
grant execute on function public.invite_staff_account(text, text) to authenticated;
grant execute on function public.touch_presence(text, text, boolean) to authenticated;
grant execute on function public.list_staff_presence() to authenticated;
grant execute on function public.report_pin_failure(integer) to authenticated;
grant execute on function public.list_security_alerts(boolean) to authenticated;
grant execute on function public.review_security_alert(uuid) to authenticated;
grant execute on function public.list_activity(text, timestamptz, integer) to authenticated;
grant execute on function public.list_price(text, text, integer) to authenticated;

-- ---------------------------------------------------------------------------------------
-- Live updates, so new website bookings and payments appear in open dashboards straight away.
-- ---------------------------------------------------------------------------------------
do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array['bookings', 'booking_tours', 'payments'] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = table_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end;
$$;
