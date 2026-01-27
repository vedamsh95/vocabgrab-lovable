-- Migration: update_profiles_for_supabase_auth
-- Updates profiles table to work with Supabase Auth instead of Better Auth

-- Step 1: Drop existing data (fresh start as confirmed by user)
TRUNCATE public.profiles CASCADE;

-- Step 2: Drop old foreign key constraint if exists
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Step 3: Change id column type from text to uuid (Supabase Auth uses UUID)
ALTER TABLE public.profiles ALTER COLUMN id TYPE uuid USING id::uuid;

-- Step 4: Add foreign key to auth.users
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_id_fkey 
FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 5: Add onboarding_completed column
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS onboarding_completed boolean DEFAULT false;

-- Step 6: Add email_verified tracking (in case we want to check this separately)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS email_verified boolean DEFAULT false;

-- Step 7: Update RLS policies to use auth.uid() (UUID, no cast needed now)
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (id = auth.uid());
