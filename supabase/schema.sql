-- =============================================================================
-- Dr. Roopa Shahapur's Multispeciality Dental Clinic — Supabase Database Schema
-- Run this script in your Supabase Dashboard -> SQL Editor
-- Safe to re-run on an existing database.
-- =============================================================================

-- 1. Appointments Table
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  patient_name text not null check (char_length(trim(patient_name)) between 2 and 120),
  mobile_number text not null check (mobile_number ~ '^[6-9][0-9]{9}$'),
  email text check (email is null or email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  service_id text not null check (char_length(trim(service_id)) > 0),
  service_title text not null check (char_length(trim(service_title)) > 0),
  appointment_date date not null,
  time_slot text not null check (char_length(trim(time_slot)) > 0),
  message text check (message is null or char_length(message) <= 500),
  status text not null default 'requested',
  created_at timestamptz not null default now()
);

-- Ensure status constraint includes all workflow states
alter table public.appointments
  drop constraint if exists appointments_status_check;

alter table public.appointments
  add constraint appointments_status_check
  check (status in ('requested', 'pending', 'confirmed', 'completed', 'cancelled'));

-- Prevent double-booking the same date & time slot (unless previously cancelled)
create unique index if not exists idx_appointments_active_slot
  on public.appointments (appointment_date, time_slot)
  where (status <> 'cancelled');

-- Prevent duplicate requests by the same mobile number for the same date & slot
create unique index if not exists idx_appointments_patient_dedupe
  on public.appointments (mobile_number, appointment_date, time_slot)
  where (status <> 'cancelled');

-- 2. Contact Inquiries Table
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  phone_or_email text not null check (char_length(trim(phone_or_email)) between 5 and 160),
  subject text not null check (char_length(trim(subject)) between 2 and 120),
  message text not null check (char_length(trim(message)) between 10 and 1500),
  created_at timestamptz not null default now()
);

-- 3. Authorized Clinic Administrators Table
create table if not exists public.clinic_admins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  email text not null unique check (char_length(trim(email)) > 3),
  role text not null default 'admin' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

-- Helper function to verify whether the current authenticated user is an authorized clinic admin
create or replace function public.is_clinic_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.clinic_admins ca
    where ca.user_id = auth.uid()
       or lower(ca.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_clinic_admin() from public;
grant execute on function public.is_clinic_admin() to authenticated;

-- 4. Strict Row Level Security (RLS) Policies
alter table public.appointments enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.clinic_admins enable row level security;

-- Appointments: public visitors can only INSERT new requests; only authorized clinic admins can SELECT or UPDATE
drop policy if exists "Public can request appointments" on public.appointments;
create policy "Public can request appointments"
  on public.appointments
  for insert
  to anon, authenticated
  with check (status = 'requested');

drop policy if exists "Authenticated clinic staff can view appointments" on public.appointments;
drop policy if exists "Authorized clinic admins can view appointments" on public.appointments;
create policy "Authorized clinic admins can view appointments"
  on public.appointments
  for select
  to authenticated
  using (public.is_clinic_admin());

drop policy if exists "Authenticated clinic staff can update appointments" on public.appointments;
drop policy if exists "Authorized clinic admins can update appointments" on public.appointments;
create policy "Authorized clinic admins can update appointments"
  on public.appointments
  for update
  to authenticated
  using (public.is_clinic_admin())
  with check (public.is_clinic_admin());

-- Contact Inquiries: public visitors can only INSERT; only authorized clinic admins can SELECT
drop policy if exists "Public can submit contact inquiries" on public.contact_inquiries;
create policy "Public can submit contact inquiries"
  on public.contact_inquiries
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated clinic staff can view inquiries" on public.contact_inquiries;
drop policy if exists "Authorized clinic admins can view inquiries" on public.contact_inquiries;
create policy "Authorized clinic admins can view inquiries"
  on public.contact_inquiries
  for select
  to authenticated
  using (public.is_clinic_admin());

-- Clinic Admins: authenticated user can only verify their own admin record
drop policy if exists "Users can read their own admin record" on public.clinic_admins;
create policy "Users can read their own admin record"
  on public.clinic_admins
  for select
  to authenticated
  using (
    user_id = auth.uid()
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- 5. Privacy-Safe Slot Availability Function (returns only time_slot strings, zero patient PII)
create or replace function public.get_booked_slots(target_date date)
returns table (time_slot text)
language sql
security definer
set search_path = public
as $$
  select a.time_slot
  from public.appointments a
  where a.appointment_date = target_date
    and a.status <> 'cancelled';
$$;

revoke all on function public.get_booked_slots(date) from public;
grant execute on function public.get_booked_slots(date) to anon, authenticated;

-- 6. Authorize your clinic administrator account after creating the user in Supabase Auth:
-- insert into public.clinic_admins (email, role)
-- values ('your-admin-email@example.com', 'admin')
-- on conflict (email) do nothing;
