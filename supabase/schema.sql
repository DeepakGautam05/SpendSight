-- =============================================================================
-- SpendSight Database Schema (Phase 1)
-- Run this entire script inside your Supabase SQL Editor.
-- =============================================================================

-- 1. Enable UUID extension (already enabled in most Supabase projects)
create extension if not exists "pgcrypto";

-- 2. Categories table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  icon text not null default 'tag',
  color text not null default '#8B5CF6',
  monthly_limit numeric(12, 2),
  created_at timestamptz not null default now(),
  constraint categories_user_name_unique unique (user_id, name)
);

-- 3. Transactions table
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  merchant text,
  category_id uuid references public.categories(id) on delete set null,
  date date not null default current_date,
  note text,
  source text not null default 'manual' check (source in ('manual', 'screenshot', 'share')),
  upi_ref text,
  created_at timestamptz not null default now()
);

-- 4. Helpful indexes for fast monthly queries & duplicate detection
create index if not exists idx_categories_user_id
  on public.categories(user_id);

create index if not exists idx_transactions_user_date
  on public.transactions(user_id, date desc, created_at desc);

create index if not exists idx_transactions_upi_ref
  on public.transactions(user_id, upi_ref)
  where upi_ref is not null;

-- 5. Enable Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.transactions enable row level security;

-- Categories RLS Policies: users can only read/write their own rows
create policy "Users can view own categories"
  on public.categories for select
  using (auth.uid() = user_id);

create policy "Users can insert own categories"
  on public.categories for insert
  with check (auth.uid() = user_id);

create policy "Users can update own categories"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own categories"
  on public.categories for delete
  using (auth.uid() = user_id);

-- Transactions RLS Policies: users can only read/write their own rows
create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own transactions"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own transactions"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- 6. Auto-seed starter Indian UPI categories when a new user signs up
create or replace function public.seed_default_categories_for_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.categories (user_id, name, icon, color, monthly_limit)
  values
    (new.id, 'Food & Chai', 'utensils', '#F97316', 5000),
    (new.id, 'Groceries', 'shopping-basket', '#10B981', 4000),
    (new.id, 'Travel & Metro', 'train', '#06B6D4', 3000),
    (new.id, 'Shopping', 'shopping-bag', '#EC4899', 4000),
    (new.id, 'Bills & Recharge', 'zap', '#EAB308', 2500),
    (new.id, 'Entertainment', 'film', '#8B5CF6', 2000),
    (new.id, 'Health', 'heart-pulse', '#EF4444', 2000),
    (new.id, 'Other', 'sparkles', '#64748B', null)
  on conflict (user_id, name) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_seed_categories on auth.users;
create trigger on_auth_user_created_seed_categories
  after insert on auth.users
  for each row
  execute function public.seed_default_categories_for_user();
