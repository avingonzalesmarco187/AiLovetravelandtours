-- =========================================================================================
-- AiLove System: manager PIN for the Management only area.
--
-- Run this in the Supabase SQL Editor after schema.sql. It is safe to run again.
--
-- The PIN is checked here in the database rather than in the app, so it can be changed from
-- the Accounts page without a new release. Only PIN owners can change it. The first run makes
-- every account that currently has both AiLove Command Center and AiLove System access a PIN
-- owner. Accounts created after that are not, whatever access they are given.
--
-- The existing PIN keeps working: the table starts with the same scrambled value the app used.
-- =========================================================================================

create table if not exists public.management_pin (
  id boolean primary key default true check (id),
  salt text not null,
  hash text not null check (hash ~ '^[0-9a-f]{64}$'),
  updated_at timestamptz not null default now(),
  updated_by_email text not null default ''
);
alter table public.management_pin enable row level security;
revoke all on public.management_pin from anon, authenticated;

insert into public.management_pin (id, salt, hash)
values (true, 'ailove-sales:', '97e36fc93d93d0a128e1ce2b4844b7765bc7317f5ae557fcd8b7562dd7cb3cbb')
on conflict (id) do nothing;

-- Accounts allowed to change the PIN.
create table if not exists public.pin_owners (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.pin_owners enable row level security;
revoke all on public.pin_owners from anon, authenticated;

-- First run only: today's managers become the PIN owners. Later runs leave the list alone.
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

-- Wrong PINs, kept briefly so the database can slow down guessing.
create table if not exists public.pin_failures (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists pin_failures_user_at_idx on public.pin_failures (user_id, at desc);
alter table public.pin_failures enable row level security;
revoke all on public.pin_failures from anon, authenticated;

create or replace function public.pin_hash(p_salt text, p_pin text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(sha256(convert_to(p_salt || p_pin, 'UTF8')), 'hex');
$$;

-- True when the signed-in person may change the PIN.
create or replace function public.can_change_management_pin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_booking_user()
    and exists (select 1 from public.pin_owners where user_id = (select auth.uid()));
$$;

-- Checks a PIN for the signed-in staff member. More than 5 wrong PINs in 5 minutes are refused.
create or replace function public.verify_management_pin(p_pin text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ok boolean;
begin
  if v_uid is null or not public.is_booking_user() then
    raise exception using errcode = '42501', message = 'Sign in to the AiLove System first.';
  end if;
  delete from public.pin_failures where at < now() - interval '1 day';
  if (
    select count(*) from public.pin_failures
    where user_id = v_uid and at > now() - interval '5 minutes'
  ) >= 5 then
    raise exception using errcode = 'P0001',
      message = 'Too many incorrect attempts. Please wait a few minutes before trying again.';
  end if;
  select public.pin_hash(salt, coalesce(p_pin, '')) = hash into v_ok from public.management_pin;
  v_ok := coalesce(v_ok, false);
  if v_ok then
    delete from public.pin_failures where user_id = v_uid;
  else
    insert into public.pin_failures (user_id) values (v_uid);
  end if;
  return v_ok;
end;
$$;

-- Changes the PIN. PIN owners only, and the current PIN must be given.
create or replace function public.change_management_pin(p_current text, p_new text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_salt text;
begin
  if not public.can_change_management_pin() then
    raise exception using errcode = '42501', message = 'Only PIN owners can change the manager PIN.';
  end if;
  if coalesce(p_new, '') !~ '^[0-9]{6}$' then
    raise exception using errcode = 'P0001', message = 'The new PIN must be exactly 6 digits.';
  end if;
  if not public.verify_management_pin(p_current) then
    raise exception using errcode = 'P0001', message = 'The current PIN is incorrect.';
  end if;
  v_salt := replace(gen_random_uuid()::text, '-', '') || ':';
  update public.management_pin
  set salt = v_salt,
    hash = public.pin_hash(v_salt, p_new),
    updated_at = now(),
    updated_by_email = coalesce((select auth.jwt()) ->> 'email', '');
end;
$$;

-- When the PIN was last changed and by whom. PIN owners only.
create or replace function public.management_pin_info()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.can_change_management_pin() then
    raise exception using errcode = '42501', message = 'Only PIN owners can see this.';
  end if;
  return (
    select jsonb_build_object('updated_at', updated_at, 'updated_by_email', updated_by_email)
    from public.management_pin
  );
end;
$$;

revoke all on function public.pin_hash(text, text) from public, anon, authenticated;
revoke all on function public.can_change_management_pin() from public, anon;
revoke all on function public.verify_management_pin(text) from public, anon;
revoke all on function public.change_management_pin(text, text) from public, anon;
revoke all on function public.management_pin_info() from public, anon;
grant execute on function public.can_change_management_pin() to authenticated;
grant execute on function public.verify_management_pin(text) to authenticated;
grant execute on function public.change_management_pin(text, text) to authenticated;
grant execute on function public.management_pin_info() to authenticated;
