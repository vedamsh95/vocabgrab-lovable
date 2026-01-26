
-- Table: profiles
-- Extends the "user" table with app-specific data.
-- 1:1 relationship with "user" table.

create table public.profiles (
  id text primary key references "user"(id) on delete cascade,
  native_language text,
  target_language text,
  birth_date date,
  motivation text, -- 'Travel', 'Career', etc.
  time_commitment text, -- '15min', etc.
  level text default 'beginner',
  preferences jsonb default '{}'::jsonb,
  avatar_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- RLS
alter table public.profiles enable row level security;

-- Policies
create policy "Users can read own profile" on public.profiles
  for select using (id = auth.uid()::text); 
  -- Note: auth.uid() depends on how we authenticate. 
  -- If using Better Auth via Edge Function, the function handles the check 
  -- and likely uses a Service Role to query, bypassing RLS or impersonating.
  -- For direct client access (if any), this policy is strict.

create policy "Users can update own profile" on public.profiles
  for update using (id = auth.uid()::text);

create policy "Users can insert own profile" on public.profiles
  for insert with check (id = auth.uid()::text);
