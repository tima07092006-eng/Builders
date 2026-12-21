-- BUILDERS initial database schema
-- Run in Supabase SQL Editor. Row Level Security is enabled on every user table.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'viewer' check (role in ('viewer','entrepreneur')),
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  name text not null check (char_length(name) between 2 and 80),
  category text not null,
  description text not null check (char_length(description) between 5 and 1000),
  stage text not null default 'Идея',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;

create policy "Profiles are readable by owner"
on public.profiles for select to authenticated
using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles for insert to authenticated
with check (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Projects are public to read"
on public.projects for select
using (true);

create policy "Authenticated users can create own projects"
on public.projects for insert to authenticated
with check (auth.uid() = owner_id);

create policy "Owners can update own projects"
on public.projects for update to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Owners can delete own projects"
on public.projects for delete to authenticated
using (auth.uid() = owner_id);

-- Create a profile automatically when a new auth user registers.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''), 'viewer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- NOTE: This starter schema deliberately does not create tables for securities,
-- share ownership, orders, cash balances, or dividend payouts. Those require
-- a reviewed legal and regulated-provider architecture before implementation.
