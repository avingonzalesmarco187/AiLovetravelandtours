-- AiLove System: Import file (guest IDs and receipts attached to bookings).
-- Run this after schema.sql, in the Supabase SQL Editor. It is safe to run more than once.
-- It relies on the bookings, booking history and access checks created by schema.sql.

-- ---------------------------------------------------------------------------------------
-- Import file: guest IDs, payment receipts and other documents attached to a booking. Files are
-- stored in a private bucket and only AiLove System staff can view them, through links that
-- expire after a few minutes. When a document is removed its file is deleted, but the record stays
-- in the booking history.
-- ---------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('booking-documents', 'booking-documents', false, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.booking_documents (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  kind text not null check (kind in ('guest_id', 'payment_receipt', 'incidental_receipt', 'other')),
  -- Guest the ID belongs to, copied from the guest list. Older uploads only.
  guest_name text not null default '' check (char_length(guest_name) <= 120),
  notes text not null default '' check (char_length(notes) <= 300),
  -- Stored as <booking id>/<random>.jpg in the booking-documents bucket.
  file_path text not null unique check (char_length(file_path) <= 200),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  uploaded_by_email text not null default '',
  uploaded_at timestamptz not null default now(),
  removed_at timestamptz,
  removed_by_email text not null default '',
  remove_reason text not null default '' check (char_length(remove_reason) <= 500)
);
create index if not exists booking_documents_booking_idx on public.booking_documents (booking_id);
alter table public.booking_documents enable row level security;
drop policy if exists "Booking staff can read" on public.booking_documents;
create policy "Booking staff can read" on public.booking_documents
  for select to authenticated using ((select public.is_booking_user()));
revoke insert, update, delete, truncate on public.booking_documents from anon, authenticated;
revoke all on public.booking_documents from anon;

-- Staff can view and upload files. Files can't be replaced, and can only be deleted once their
-- document has been removed, or if the upload was never linked to a booking.
drop policy if exists "Booking staff can view documents" on storage.objects;
create policy "Booking staff can view documents" on storage.objects
  for select to authenticated
  using (bucket_id = 'booking-documents' and (select public.is_booking_user()));

drop policy if exists "Booking staff can upload documents" on storage.objects;
create policy "Booking staff can upload documents" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'booking-documents' and (select public.is_booking_user()));

drop policy if exists "Booking staff can delete removed documents" on storage.objects;
create policy "Booking staff can delete removed documents" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'booking-documents'
    and (select public.is_booking_user())
    and not exists (
      select 1 from public.booking_documents d where d.file_path = name and d.removed_at is null
    )
  );

-- Links an uploaded file to a booking.
-- p: { booking_id, kind, guest_name, notes, file_path, mime_type, size_bytes }
create or replace function public.add_booking_document(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings;
  v_doc public.booking_documents;
  v_path text := public.jtext(p, 'file_path');
  v_kind text := public.jtext(p, 'kind');
begin
  perform public.require_admin();
  if public.jtext(p, 'booking_id') !~* '^[0-9a-f-]{36}$' then
    perform public.booking_fail('Choose a booking.');
  end if;
  select * into v_booking from public.bookings where id = public.jtext(p, 'booking_id')::uuid;
  if not found then
    perform public.booking_fail('This booking no longer exists.');
  end if;
  if v_kind not in ('guest_id', 'payment_receipt', 'incidental_receipt', 'other') then
    perform public.booking_fail('Choose what the document is.');
  end if;
  if char_length(public.jtext(p, 'guest_name')) > 120 or char_length(public.jtext(p, 'notes')) > 300 then
    perform public.booking_fail('The guest name or note is too long.');
  end if;
  if v_path !~ ('^' || v_booking.id::text || '/[A-Za-z0-9-]{1,80}\.(jpg|png|webp|pdf)$') then
    perform public.booking_fail('The file could not be attached. Please import it again.');
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'booking-documents' and o.name = v_path) then
    perform public.booking_fail('The file did not finish uploading. Please import it again.');
  end if;
  if public.jtext(p, 'mime_type') not in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')
    or public.jtext(p, 'size_bytes') !~ '^[0-9]{1,9}$' then
    perform public.booking_fail('Only photos (JPG, PNG, WebP) and PDF files can be attached.');
  end if;

  select * into v_doc from public.booking_documents where file_path = v_path;
  if found then
    return jsonb_build_object('id', v_doc.id, 'duplicate', true);
  end if;

  insert into public.booking_documents (
    booking_id, kind, guest_name, notes, file_path, mime_type, size_bytes, uploaded_by_email
  ) values (
    v_booking.id, v_kind, public.jtext(p, 'guest_name'), public.jtext(p, 'notes'), v_path,
    public.jtext(p, 'mime_type'), public.jtext(p, 'size_bytes')::integer,
    coalesce((select auth.jwt()) ->> 'email', '')
  )
  returning * into v_doc;

  perform public.log_booking_event(v_booking.id, 'Document attached', jsonb_build_object(
    'document', case v_kind when 'guest_id' then 'Guest ID' when 'payment_receipt' then 'Payment receipt'
      when 'incidental_receipt' then 'Incidental receipt' else coalesce(nullif(v_doc.notes, ''), 'Other document') end,
    'guest', v_doc.guest_name, 'note', v_doc.notes));
  return jsonb_build_object('id', v_doc.id, 'duplicate', false);
end;
$$;

-- Removes a document and returns its file path, so the app can delete the file.
create or replace function public.remove_booking_document(p_id uuid, p_reason text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_doc public.booking_documents;
begin
  perform public.require_admin();
  if char_length(btrim(coalesce(p_reason, ''))) not between 1 and 500 then
    perform public.booking_fail('Enter why this document is being removed.');
  end if;
  select * into v_doc from public.booking_documents where id = p_id for update;
  if not found then
    perform public.booking_fail('This document no longer exists.');
  end if;
  if v_doc.removed_at is not null then
    return v_doc.file_path;
  end if;
  update public.booking_documents
    set removed_at = now(), removed_by_email = coalesce((select auth.jwt()) ->> 'email', ''),
        remove_reason = btrim(p_reason)
    where id = p_id;
  perform public.log_booking_event(v_doc.booking_id, 'Document removed', jsonb_build_object(
    'document', case v_doc.kind when 'guest_id' then 'Guest ID' when 'payment_receipt' then 'Payment receipt'
      when 'incidental_receipt' then 'Incidental receipt' else coalesce(nullif(v_doc.notes, ''), 'Other document') end,
    'guest', v_doc.guest_name, 'reason', btrim(p_reason)));
  return v_doc.file_path;
end;
$$;

-- ---------------------------------------------------------------------------------------
-- Function permissions
-- ---------------------------------------------------------------------------------------
revoke all on function public.add_booking_document(jsonb) from public;
revoke all on function public.remove_booking_document(uuid, text) from public;
revoke all on function public.add_booking_document(jsonb) from anon;
revoke all on function public.remove_booking_document(uuid, text) from anon;
grant execute on function public.add_booking_document(jsonb) to authenticated;
grant execute on function public.remove_booking_document(uuid, text) to authenticated;
