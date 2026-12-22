-- AiLove System: Van transfers (airport arrivals and departures).
-- Run this after schema.sql, in the Supabase SQL Editor. It is safe to run more than once.
-- It relies on the bookings, booking history and access checks created by schema.sql.

-- ---------------------------------------------------------------------------------------
-- Van transfers between Busuanga airport and Coron town, joiner (shared) or private. A transfer
-- can stand on its own or belong to a tour booking. When the guest also has a tour booking with
-- the same phone number or email, the transfer is linked to it automatically and shows on that
-- booking's guest folio. Transfers are never deleted, only cancelled.
-- ---------------------------------------------------------------------------------------
create table if not exists public.van_transfers (
  id uuid primary key default gen_random_uuid(),
  -- The tour booking this transfer belongs to, if any.
  booking_id uuid references public.bookings (id) on delete set null,
  -- arrival is airport to town, departure is town to airport.
  direction text not null check (direction in ('arrival', 'departure')),
  -- joiner is the shared van, private is a van for this group only.
  service text not null check (service in ('joiner', 'private')),
  transfer_date date not null,
  -- 24-hour time such as 09:30, or '' when not known yet.
  pickup_time text not null default ''
    check (pickup_time = '' or pickup_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  guest_name text not null check (char_length(guest_name) between 1 and 120),
  phone text not null default '' check (char_length(phone) <= 40),
  email text not null default '' check (char_length(email) <= 200),
  pax integer not null check (pax between 1 and 60),
  pickup_location text not null default '' check (char_length(pickup_location) <= 300),
  dropoff_location text not null default '' check (char_length(dropoff_location) <= 300),
  -- Flight number, luggage and anything else the driver should know.
  notes text not null default '' check (char_length(notes) <= 500),
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  cancelled_at timestamptz,
  cancel_reason text not null default '' check (char_length(cancel_reason) <= 500),
  -- Sent with every new transfer, so a double click or a retry can't save it twice.
  client_key uuid unique,
  created_by_email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- The van fare on the guest folio, when the transfer was added as an additional charge.
alter table public.van_transfers
  add column if not exists adjustment_id uuid references public.booking_adjustments (id) on delete set null;
-- Everyone riding on this transfer: [{ "name", "age", "gender", "nationality" }]. The first guest
-- is also kept in guest_name, as the lead guest.
alter table public.van_transfers
  add column if not exists guests jsonb not null default '[]' check (jsonb_typeof(guests) = 'array');
-- The van fare in pesos, or null when it isn't set. On a transfer linked to a booking, the fare is
-- also an additional charge on that booking (adjustment_id), and the two are kept equal.
alter table public.van_transfers
  add column if not exists fare numeric(12, 2) check (fare is null or (fare > 0 and fare <= 10000000));
update public.van_transfers t set fare = a.amount
  from public.booking_adjustments a
  where t.adjustment_id = a.id and t.fare is null;
create index if not exists van_transfers_date_idx on public.van_transfers (transfer_date);
create index if not exists van_transfers_booking_idx on public.van_transfers (booking_id);

alter table public.van_transfers enable row level security;
drop policy if exists "Booking staff can read" on public.van_transfers;
create policy "Booking staff can read" on public.van_transfers
  for select to authenticated using ((select public.is_booking_user()));
revoke insert, update, delete, truncate on public.van_transfers from anon, authenticated;
revoke all on public.van_transfers from anon;

-- Last 10 digits of a phone number, so 0917 123 4567 and +63 917 123 4567 match.
-- Returns '' when the number is too short to compare safely.
create or replace function public.phone_key(p_phone text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when char_length(regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g')) >= 7
      then right(regexp_replace(p_phone, '[^0-9]', '', 'g'), 10)
    else ''
  end;
$$;

-- Finds the guest's tour booking by phone number or email. Cancelled bookings are skipped, and
-- when several match, the one whose tour date is closest to the transfer date wins.
create or replace function public.match_transfer_booking(p_phone text, p_email text, p_date date)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select b.id
  from public.bookings b
  where b.tour_status <> 'cancelled'
    and (
      (public.phone_key(p_phone) <> '' and public.phone_key(b.phone) = public.phone_key(p_phone))
      or (btrim(coalesce(p_email, '')) <> '' and lower(btrim(b.email)) = lower(btrim(p_email)))
    )
  order by
    (select min(abs(t.tour_date - p_date)) from public.booking_tours t where t.booking_id = b.id)
      asc nulls last,
    b.created_at desc
  limit 1;
$$;

-- Readable name of a transfer for the booking history, such as "Arrival (Airport to Town)".
create or replace function public.transfer_label(p_direction text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_direction
    when 'arrival' then 'Arrival (Airport to Town)'
    else 'Departure (Town to Airport)'
  end;
$$;

-- Adds a transfer's fare to its booking as an additional charge, once. Does nothing when the
-- transfer has no booking, no fare, or its charge is already there.
create or replace function public.attach_van_fare(p_transfer_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_transfer public.van_transfers;
  v_label text;
  v_id uuid;
begin
  select * into v_transfer from public.van_transfers where id = p_transfer_id for update;
  if not found or v_transfer.booking_id is null or v_transfer.fare is null
    or v_transfer.adjustment_id is not null or v_transfer.status <> 'scheduled' then
    return;
  end if;
  v_label := left('Van transfer · ' || public.transfer_label(v_transfer.direction) || ' · '
    || case v_transfer.service when 'joiner' then 'Joiner' else 'Private' end
    || ' · ' || to_char(v_transfer.transfer_date, 'Mon FMDD'), 120);
  insert into public.booking_adjustments (booking_id, position, kind, label, amount)
  values (
    v_transfer.booking_id,
    coalesce((select max(position) + 1 from public.booking_adjustments
      where booking_id = v_transfer.booking_id), 0),
    'charge', v_label, v_transfer.fare
  )
  returning id into v_id;
  update public.van_transfers set adjustment_id = v_id where id = v_transfer.id;
  update public.bookings set updated_at = now() where id = v_transfer.booking_id;
  perform public.log_booking_event(v_transfer.booking_id, 'Charge added',
    jsonb_build_object('charge', v_label, 'amount', v_transfer.fare));
end;
$$;

-- Adds a van transfer or updates an existing one. Staff only.
-- p: { id?, client_key?, link: "auto" | "booking" | "none", booking_id?, direction, service,
--      transfer_date, pickup_time, guests: [{ name, age, gender, nationality }], phone, email,
--      pax, pickup_location,
--      dropoff_location, notes, fare }
-- fare is the van fare in pesos, '' for none. On a transfer linked to a booking it is also added to
-- the booking as an additional charge, and changing or clearing it updates that charge.
-- link "auto" looks for the guest's tour booking by phone or email, "booking" uses booking_id,
-- and "none" keeps the transfer on its own.
-- Returns { "id", "booking_id", "reference", "auto_linked" }.
create or replace function public.save_van_transfer(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_old public.van_transfers;
  v_row public.van_transfers;
  v_link text := coalesce(nullif(public.jtext(p, 'link'), ''), 'auto');
  v_booking_id uuid;
  v_date date;
  v_pax integer;
  v_key uuid;
  v_reference text;
  v_auto boolean := false;
  v_is_new boolean;
  v_fare numeric;
  v_fare_text text;
  v_before numeric;
  v_guests jsonb := '[]';
  v_guest jsonb;
  v_guest_name text;
begin
  perform public.require_admin();

  if public.jtext(p, 'direction') not in ('arrival', 'departure') then
    perform public.booking_fail('Choose Arrival or Departure.');
  end if;
  if public.jtext(p, 'service') not in ('joiner', 'private') then
    perform public.booking_fail('Choose Joiner or Private.');
  end if;
  if public.jtext(p, 'transfer_date') !~ '^\d{4}-\d{2}-\d{2}$' then
    perform public.booking_fail('Choose the transfer date.');
  end if;
  v_date := public.jtext(p, 'transfer_date')::date;
  if public.jtext(p, 'pickup_time') <> ''
    and public.jtext(p, 'pickup_time') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
    perform public.booking_fail('Enter the pickup time as hours and minutes, for example 09:30.');
  end if;
  if coalesce(jsonb_typeof(p -> 'guests'), 'array') <> 'array'
    or jsonb_array_length(coalesce(p -> 'guests', '[]')) > 60 then
    perform public.booking_fail('Add up to 60 guests.');
  end if;
  for v_guest in select * from jsonb_array_elements(coalesce(p -> 'guests', '[]')) loop
    if char_length(btrim(public.jtext(v_guest, 'name'))) not between 1 and 120 then
      perform public.booking_fail('Every guest needs a name (up to 120 characters).');
    end if;
    if public.jtext(v_guest, 'age') <> '' and (public.jtext(v_guest, 'age') !~ '^[0-9]{1,3}$'
      or public.jtext(v_guest, 'age')::integer > 130) then
      perform public.booking_fail('Guest ages must be numbers up to 130.');
    end if;
    if char_length(public.jtext(v_guest, 'gender')) > 30
      or char_length(public.jtext(v_guest, 'nationality')) > 60 then
      perform public.booking_fail('One of the guest details is too long.');
    end if;
    v_guests := v_guests || jsonb_build_array(jsonb_build_object(
      'name', btrim(public.jtext(v_guest, 'name')), 'age', public.jtext(v_guest, 'age'),
      'gender', btrim(public.jtext(v_guest, 'gender')),
      'nationality', btrim(public.jtext(v_guest, 'nationality'))));
  end loop;
  -- The lead guest is the first one listed. Older callers may still send guest_name alone.
  v_guest_name := coalesce(v_guests -> 0 ->> 'name', btrim(public.jtext(p, 'guest_name')));
  if char_length(v_guest_name) not between 1 and 120 then
    perform public.booking_fail('Enter the guest name.');
  end if;
  if public.jtext(p, 'pax') !~ '^[0-9]{1,2}$' then
    perform public.booking_fail('Enter the number of passengers.');
  end if;
  v_pax := public.jtext(p, 'pax')::integer;
  if v_pax not between 1 and 60 then
    perform public.booking_fail('Passengers must be between 1 and 60.');
  end if;
  if jsonb_array_length(v_guests) > v_pax then
    perform public.booking_fail('There are more guests listed than passengers.');
  end if;
  if char_length(public.jtext(p, 'phone')) > 40 or char_length(public.jtext(p, 'email')) > 200
    or char_length(public.jtext(p, 'pickup_location')) > 300
    or char_length(public.jtext(p, 'dropoff_location')) > 300
    or char_length(public.jtext(p, 'notes')) > 500 then
    perform public.booking_fail('One of the fields is too long.');
  end if;
  if v_link not in ('auto', 'booking', 'none') then
    perform public.booking_fail('Choose how to link the transfer.');
  end if;
  -- "charge" is the fare's earlier name, still accepted.
  v_fare_text := coalesce(nullif(public.jtext(p, 'fare'), ''), public.jtext(p, 'charge'));
  if v_fare_text <> '' then
    if v_fare_text !~ '^\d{1,8}(\.\d{1,2})?$' or v_fare_text::numeric <= 0 then
      perform public.booking_fail('The van fare must be more than ₱0, with up to 2 decimals.');
    end if;
    v_fare := v_fare_text::numeric;
  end if;

  if public.jtext(p, 'id') <> '' then
    if public.jtext(p, 'id') !~* '^[0-9a-f-]{36}$' then
      perform public.booking_fail('This transfer no longer exists.');
    end if;
    select * into v_old from public.van_transfers where id = public.jtext(p, 'id')::uuid for update;
    if not found then
      perform public.booking_fail('This transfer no longer exists.');
    end if;
    if v_old.status = 'cancelled' then
      perform public.booking_fail('This transfer was cancelled and can no longer be changed.');
    end if;
    if not (p ? 'fare' or p ? 'charge') then
      v_fare := v_old.fare;
    end if;
  elsif public.jtext(p, 'client_key') ~* '^[0-9a-f-]{36}$' then
    v_key := public.jtext(p, 'client_key')::uuid;
    select * into v_row from public.van_transfers where client_key = v_key;
    if found then
      select reference into v_reference from public.bookings where id = v_row.booking_id;
      return jsonb_build_object('id', v_row.id, 'booking_id', v_row.booking_id,
        'reference', v_reference, 'auto_linked', false);
    end if;
  end if;

  if v_link = 'booking' then
    if public.jtext(p, 'booking_id') !~* '^[0-9a-f-]{36}$'
      or not exists (select 1 from public.bookings where id = public.jtext(p, 'booking_id')::uuid) then
      perform public.booking_fail('Choose the booking this transfer belongs to.');
    end if;
    v_booking_id := public.jtext(p, 'booking_id')::uuid;
  elsif v_link = 'auto' then
    v_booking_id := public.match_transfer_booking(public.jtext(p, 'phone'), public.jtext(p, 'email'), v_date);
    v_auto := v_booking_id is not null;
  end if;

  v_is_new := v_old.id is null;
  if not v_is_new and v_old.adjustment_id is not null
    and v_old.booking_id is distinct from v_booking_id then
    perform public.booking_fail(
      'This transfer has a van fare on its booking. Cancel it and add a new one instead.');
  end if;
  if v_is_new then
    insert into public.van_transfers (
      booking_id, direction, service, transfer_date, pickup_time, guest_name, guests, phone, email,
      pax,
      pickup_location, dropoff_location, notes, fare, client_key, created_by_email
    ) values (
      v_booking_id, public.jtext(p, 'direction'), public.jtext(p, 'service'), v_date,
      public.jtext(p, 'pickup_time'), v_guest_name, v_guests, public.jtext(p, 'phone'),
      public.jtext(p, 'email'), v_pax, public.jtext(p, 'pickup_location'),
      public.jtext(p, 'dropoff_location'), public.jtext(p, 'notes'), v_fare, v_key,
      coalesce((select auth.jwt()) ->> 'email', '')
    )
    returning * into v_row;
  else
    update public.van_transfers set
      booking_id = v_booking_id,
      direction = public.jtext(p, 'direction'),
      service = public.jtext(p, 'service'),
      transfer_date = v_date,
      pickup_time = public.jtext(p, 'pickup_time'),
      guest_name = v_guest_name,
      guests = v_guests,
      phone = public.jtext(p, 'phone'),
      email = public.jtext(p, 'email'),
      pax = v_pax,
      pickup_location = public.jtext(p, 'pickup_location'),
      dropoff_location = public.jtext(p, 'dropoff_location'),
      notes = public.jtext(p, 'notes'),
      fare = v_fare,
      updated_at = now()
    where id = v_old.id
    returning * into v_row;
    -- Moved to another booking, or unlinked: note it on the booking it left.
    if v_old.booking_id is not null and v_old.booking_id is distinct from v_booking_id then
      perform public.log_booking_event(v_old.booking_id, 'Van transfer removed', jsonb_build_object(
        'transfer', public.transfer_label(v_row.direction), 'date', v_row.transfer_date));
    end if;
  end if;

  if v_booking_id is not null then
    perform public.log_booking_event(v_booking_id,
      case when v_is_new or v_old.booking_id is distinct from v_booking_id
        then 'Van transfer added' else 'Van transfer updated' end,
      jsonb_build_object(
        'transfer', public.transfer_label(v_row.direction),
        'service', case v_row.service when 'joiner' then 'Joiner' else 'Private' end,
        'date', v_row.transfer_date, 'time', v_row.pickup_time, 'pax', v_row.pax));
    select reference into v_reference from public.bookings where id = v_booking_id;
  end if;

  if v_row.adjustment_id is not null then
    if v_fare is null then
      -- Fare cleared: take the charge off the booking. The link is dropped first, so removing the
      -- charge doesn't cancel this transfer.
      update public.van_transfers set adjustment_id = null where id = v_row.id;
      perform public.remove_booking_charge(v_row.adjustment_id);
    else
      select amount into v_before from public.booking_adjustments where id = v_row.adjustment_id;
      if v_before is distinct from v_fare then
        update public.booking_adjustments set amount = v_fare where id = v_row.adjustment_id;
        update public.bookings set updated_at = now() where id = v_row.booking_id;
        perform public.log_booking_event(v_row.booking_id, 'Charge edited', jsonb_build_object(
          'charge', (select label from public.booking_adjustments where id = v_row.adjustment_id),
          'amount', v_fare, 'amount_before', v_before));
      end if;
    end if;
  else
    perform public.attach_van_fare(v_row.id);
  end if;

  return jsonb_build_object('id', v_row.id, 'booking_id', v_booking_id,
    'reference', v_reference, 'auto_linked', v_auto);
end;
$$;

-- Cancels a van transfer. It leaves the schedule but is kept for the record. Its van fare, if it
-- has one, is taken off the booking.
create or replace function public.cancel_van_transfer(p_id uuid, p_reason text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_row public.van_transfers;
begin
  perform public.require_admin();
  if char_length(btrim(coalesce(p_reason, ''))) not between 1 and 500 then
    perform public.booking_fail('Enter why this transfer is being cancelled.');
  end if;
  select * into v_row from public.van_transfers where id = p_id for update;
  if not found then
    perform public.booking_fail('This transfer no longer exists.');
  end if;
  if v_row.status = 'cancelled' then
    return;
  end if;
  update public.van_transfers
    set status = 'cancelled', cancelled_at = now(), cancel_reason = btrim(p_reason), updated_at = now()
    where id = p_id;
  if v_row.booking_id is not null then
    perform public.log_booking_event(v_row.booking_id, 'Van transfer cancelled', jsonb_build_object(
      'transfer', public.transfer_label(v_row.direction), 'date', v_row.transfer_date,
      'reason', btrim(p_reason)));
  end if;
  if v_row.adjustment_id is not null then
    perform public.remove_booking_charge(v_row.adjustment_id);
  end if;
end;
$$;

-- Removing a van fare from the booking page cancels the transfer it paid for, so the schedule and
-- the guest folio always agree.
create or replace function public.cancel_transfer_with_charge()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_transfer public.van_transfers;
begin
  for v_transfer in
    select * from public.van_transfers
    where adjustment_id = old.id and status = 'scheduled'
    for update
  loop
    update public.van_transfers
      set status = 'cancelled', cancelled_at = now(), cancel_reason = 'Van fare removed from the booking',
        adjustment_id = null, updated_at = now()
      where id = v_transfer.id;
    if v_transfer.booking_id is not null then
      perform public.log_booking_event(v_transfer.booking_id, 'Van transfer cancelled',
        jsonb_build_object('transfer', public.transfer_label(v_transfer.direction),
          'date', v_transfer.transfer_date, 'reason', 'Van fare removed from the booking'));
    end if;
  end loop;
  return old;
end;
$$;

drop trigger if exists cancel_transfer_with_charge on public.booking_adjustments;
create trigger cancel_transfer_with_charge
  before delete on public.booking_adjustments
  for each row execute function public.cancel_transfer_with_charge();

-- Changing a van fare's amount on the booking page changes the fare on the transfer too.
create or replace function public.sync_van_fare()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.van_transfers set fare = new.amount, updated_at = now()
    where adjustment_id = new.id and fare is distinct from new.amount;
  return new;
end;
$$;

drop trigger if exists sync_van_fare on public.booking_adjustments;
create trigger sync_van_fare
  after update of amount on public.booking_adjustments
  for each row execute function public.sync_van_fare();

-- When a tour booking comes in, from the website or as a walk-in, any upcoming transfer for the
-- same phone number or email that isn't linked yet is attached to it. It also runs when the phone
-- or email changes, because a walk-in is saved with its contact details a moment after the row.
create or replace function public.link_transfers_to_new_booking()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_transfer public.van_transfers;
begin
  if new.tour_status = 'cancelled' then
    return new;
  end if;
  for v_transfer in
    select * from public.van_transfers t
    where t.booking_id is null
      and t.status = 'scheduled'
      and t.transfer_date >= (now() at time zone 'Asia/Manila')::date - 1
      and (
        (public.phone_key(new.phone) <> '' and public.phone_key(t.phone) = public.phone_key(new.phone))
        or (btrim(new.email) <> '' and lower(btrim(t.email)) = lower(btrim(new.email)))
      )
    for update
  loop
    update public.van_transfers set booking_id = new.id, updated_at = now() where id = v_transfer.id;
    perform public.log_booking_event(new.id, 'Van transfer added', jsonb_build_object(
      'transfer', public.transfer_label(v_transfer.direction),
      'service', case v_transfer.service when 'joiner' then 'Joiner' else 'Private' end,
      'date', v_transfer.transfer_date, 'time', v_transfer.pickup_time, 'pax', v_transfer.pax,
      'note', 'Linked automatically by phone or email'));
    perform public.attach_van_fare(v_transfer.id);
  end loop;
  return new;
end;
$$;

drop trigger if exists link_transfers_after_booking on public.bookings;
create trigger link_transfers_after_booking
  after insert or update of phone, email on public.bookings
  for each row execute function public.link_transfers_to_new_booking();

-- ---------------------------------------------------------------------------------------
-- Function permissions
-- ---------------------------------------------------------------------------------------
revoke all on function public.phone_key(text) from public, anon, authenticated;
revoke all on function public.match_transfer_booking(text, text, date) from public, anon, authenticated;
revoke all on function public.transfer_label(text) from public, anon, authenticated;
revoke all on function public.link_transfers_to_new_booking() from public, anon, authenticated;
revoke all on function public.cancel_transfer_with_charge() from public, anon, authenticated;
revoke all on function public.attach_van_fare(uuid) from public, anon, authenticated;
revoke all on function public.sync_van_fare() from public, anon, authenticated;
revoke all on function public.save_van_transfer(jsonb) from public, anon;
revoke all on function public.cancel_van_transfer(uuid, text) from public, anon;
grant execute on function public.save_van_transfer(jsonb) to authenticated;
grant execute on function public.cancel_van_transfer(uuid, text) to authenticated;
