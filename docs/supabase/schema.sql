-- ============================================================================
-- SnapCut AI — Supabase PostgreSQL Schema & Row-Level Security
-- Run this script inside the Supabase SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. User Profiles & Credit Balances
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  credits_remaining integer not null default 15 check (credits_remaining >= 0),
  total_processed integer not null default 0 check (total_processed >= 0),
  daily_processed_count integer not null default 0 check (daily_processed_count >= 0),
  last_processed_date date,
  subscription_status text not null default 'inactive' check (subscription_status in ('active', 'inactive', 'past_due', 'canceled')),
  billing_interval text check (billing_interval in ('monthly', 'yearly')),
  razorpay_customer_id text,
  razorpay_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own display name"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Metadata-Only Processing Logs (Never stores user images)
create table if not exists public.processing_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  mime_type text not null,
  file_size_bytes integer not null,
  status text not null check (status in ('completed', 'failed')),
  processing_time_ms integer,
  credits_used integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_processing_logs_user_created
  on public.processing_logs (user_id, created_at desc);

alter table public.processing_logs enable row level security;

create policy "Users can view own processing logs"
  on public.processing_logs for select
  using (auth.uid() = user_id);

-- 3. Payment Orders (Razorpay Server-Side Audit Trail)
create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  razorpay_order_id text unique not null,
  razorpay_payment_id text unique,
  plan text not null check (plan in ('pro', 'business')),
  billing_interval text not null check (billing_interval in ('monthly', 'yearly')),
  amount_paise integer not null,
  currency text not null default 'INR',
  status text not null default 'created' check (status in ('created', 'paid', 'failed')),
  created_at timestamptz not null default now(),
  verified_at timestamptz
);

alter table public.payment_orders enable row level security;

create policy "Users can view own payment orders"
  on public.payment_orders for select
  using (auth.uid() = user_id);

-- 4. Auto-create profile row on Supabase Sign-Up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, plan, credits_remaining)
  values (
    new.id,
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'full_name',
    'free',
    15
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Atomic Credit Deduction Function (Called by n8n with service_role key)
create or replace function public.deduct_credit_and_log(
  p_user_id uuid,
  p_file_name text,
  p_mime_type text,
  p_file_size_bytes integer,
  p_processing_time_ms integer
)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  v_remaining integer;
  v_today date := current_date;
begin
  update public.profiles
  set
    credits_remaining = credits_remaining - 1,
    total_processed = total_processed + 1,
    daily_processed_count = case
      when last_processed_date = v_today then daily_processed_count + 1
      else 1
    end,
    last_processed_date = v_today,
    updated_at = now()
  where id = p_user_id
    and credits_remaining >= 1
  returning credits_remaining into v_remaining;

  if not found then
    raise exception 'INSUFFICIENT_CREDITS';
  end if;

  insert into public.processing_logs (
    user_id, file_name, mime_type, file_size_bytes, status, processing_time_ms, credits_used
  ) values (
    p_user_id, p_file_name, p_mime_type, p_file_size_bytes, 'completed', p_processing_time_ms, 1
  );

  return v_remaining;
end;
$$;
