-- Migration: Fix Persistence Tables Schema (Drop & Recreate)
-- Drops stale tables with incorrect types and creates fresh ones for cloud sync.

BEGIN;

-- 1. Cleanup Old/Stale Tables
DROP TABLE IF EXISTS public.study_sets CASCADE;
DROP TABLE IF EXISTS public.user_flashcards CASCADE;
DROP TABLE IF EXISTS public.user_seen_cards CASCADE;

-- 2. Create Study Sets (UUID Schema)
CREATE TABLE public.study_sets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    target_language text NOT NULL,
    data jsonb NOT NULL,
    is_synced boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.study_sets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can all study_sets" ON public.study_sets FOR ALL USING (user_id = auth.uid());

-- 3. Create User Flashcards
CREATE TABLE public.user_flashcards (
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    card_id text NOT NULL,
    status text CHECK (status IN ('learning', 'mastered')),
    next_review timestamp with time zone,
    last_reviewed timestamp with time zone DEFAULT now(),
    PRIMARY KEY (user_id, card_id)
);

ALTER TABLE public.user_flashcards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can all flashcards" ON public.user_flashcards FOR ALL USING (user_id = auth.uid());

-- 4. Create User Seen Cards (Deterministic ID)
CREATE TABLE public.user_seen_cards (
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    card_srs_id text NOT NULL,
    seen_at timestamp with time zone DEFAULT now(),
    PRIMARY KEY (user_id, card_srs_id)
);

ALTER TABLE public.user_seen_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can all seen cards" ON public.user_seen_cards FOR ALL USING (user_id = auth.uid());

-- 5. Update Profiles (Add Columns)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS xp bigint DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS streak integer DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_seen timestamp with time zone DEFAULT now();

COMMIT;
