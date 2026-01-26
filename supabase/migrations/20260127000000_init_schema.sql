-- Enable pgcrypto for UUID generation
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Better Auth Tables
-- -----------------------------------------------------------------------------

-- Table: user
create table "user" (
  id text primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  email_verified boolean default false,
  image text,
  tier text default 'free', -- Custom Field
  subscription_status text default 'active', -- Custom Field
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Table: session
create table session (
  id text primary key default gen_random_uuid(),
  user_id text not null references "user"(id) on delete cascade,
  token text not null unique,
  expires_at timestamp with time zone not null,
  ip_address text,
  user_agent text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Table: account (OAuth)
create table account (
  id text primary key default gen_random_uuid(),
  user_id text not null references "user"(id) on delete cascade,
  account_id text not null,
  provider_id text not null,
  access_token text,
  refresh_token text,
  access_token_expires_at timestamp with time zone,
  refresh_token_expires_at timestamp with time zone,
  scope text,
  password text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Table: verification (Magic Links / OTP)
create table verification (
  id text primary key default gen_random_uuid(),
  identifier text not null,
  value text not null,
  expires_at timestamp with time zone not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- -----------------------------------------------------------------------------
-- 2. Application Tables
-- -----------------------------------------------------------------------------

-- Table: usage_quotas
create table usage_quotas (
  user_id text primary key references "user"(id) on delete cascade,
  credits_used integer default 0,
  last_reset_date timestamp with time zone default now()
);

-- Table: study_sets
create table study_sets (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references "user"(id) on delete cascade,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  visibility text default 'private',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- -----------------------------------------------------------------------------
-- 3. Indexes
-- -----------------------------------------------------------------------------

create index idx_session_token on session(token);
create index idx_account_user_id on account(user_id);
create index idx_verification_identifier on verification(identifier);
create index idx_study_sets_user_id on study_sets(user_id);
create index idx_study_sets_content_gin on study_sets using gin(content);

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- -----------------------------------------------------------------------------

alter table "user" enable row level security;
alter table session enable row level security;
alter table account enable row level security;
alter table verification enable row level security;
alter table usage_quotas enable row level security;
alter table study_sets enable row level security;

-- Policies

-- User: Read self, Update self
create policy "Users can read own data" on "user"
  for select using (id = auth.uid()::text); -- Note: Better Auth might manage session differently, but for RLS we assume standard mapping or edge function context. 
  -- actually, if we use Better Auth, auth.uid() from Supabase Auth won't exist unless we sync them. 
  -- For now, we will assume strict Service Role access for critical auth tables, and permissive RLS for application logic handled by the Edge Function/Bouncer.
  -- BUT, to be safe, we'll retain these placeholders.
  
-- Usage Quotas: Read self. Only Service Role can update.
create policy "Users can read own quota" on usage_quotas
  for select using (user_id = auth.uid()::text);

-- Study Sets: Read own. Update own.
create policy "Users can CRUD own study sets" on study_sets
  for all using (user_id = auth.uid()::text);
