-- Migration: Blueprint Module Usage Limits
-- Adds blueprint-specific usage tracking columns and updates the check function

-- 1. Add new usage columns
ALTER TABLE public.user_usage
ADD COLUMN IF NOT EXISTS blueprint_archetype integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS blueprint_questions integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS blueprint_replace integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS blueprint_gauntlet integer DEFAULT 0;

-- 2. Add override limit columns (for admin custom limits)
ALTER TABLE public.user_usage
ADD COLUMN IF NOT EXISTS limit_blueprint_archetype int,
ADD COLUMN IF NOT EXISTS limit_blueprint_questions int,
ADD COLUMN IF NOT EXISTS limit_blueprint_replace int,
ADD COLUMN IF NOT EXISTS limit_blueprint_gauntlet int;

-- 3. Update check_and_increment_usage to include new features
CREATE OR REPLACE FUNCTION public.check_and_increment_usage(
    feature_name text, 
    increment_amount int DEFAULT 1
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    curr_usage RECORD;
    limit_val int;
    col_name text;
    is_pro boolean;
BEGIN
    -- 1. Get/Create Usage Record
    INSERT INTO public.user_usage (user_id) VALUES (auth.uid()) ON CONFLICT (user_id) DO NOTHING;
    
    SELECT * INTO curr_usage FROM public.user_usage WHERE user_id = auth.uid() FOR UPDATE;
    
    is_pro := (curr_usage.tier = 'pro');
    
    -- 2. Check for Pro Reset (Monthly)
    IF is_pro THEN
        IF curr_usage.last_reset_date < (now() - interval '30 days') THEN
            UPDATE public.user_usage 
            SET ai_generations = 0,
                roleplay_turns = 0,
                roleplay_scenarios = 0,
                forensic_reports = 0,
                prosody_generations = 0,
                prosody_analysis = 0,
                blueprint_archetype = 0,
                blueprint_questions = 0,
                blueprint_replace = 0,
                blueprint_gauntlet = 0,
                last_reset_date = now()
            WHERE user_id = auth.uid();
            
            SELECT * INTO curr_usage FROM public.user_usage WHERE user_id = auth.uid();
        END IF;
    END IF;

    -- 3. Determine Limit: Custom Override OR Tier Default
    CASE feature_name
        WHEN 'ai_generations' THEN 
            limit_val := COALESCE(curr_usage.limit_ai_generations, CASE WHEN is_pro THEN 200 ELSE 20 END);
        WHEN 'roleplay_turns' THEN 
            limit_val := COALESCE(curr_usage.limit_roleplay_turns, CASE WHEN is_pro THEN 300 ELSE 30 END);
        WHEN 'roleplay_scenarios' THEN 
            limit_val := COALESCE(curr_usage.limit_roleplay_scenarios, CASE WHEN is_pro THEN 50 ELSE 5 END);
        WHEN 'forensic_reports' THEN 
            limit_val := COALESCE(curr_usage.limit_forensic_reports, CASE WHEN is_pro THEN 50 ELSE 5 END);
        WHEN 'prosody_generations' THEN 
            limit_val := COALESCE(curr_usage.limit_prosody_generations, CASE WHEN is_pro THEN 50 ELSE 5 END);
        WHEN 'prosody_analysis' THEN 
            limit_val := COALESCE(curr_usage.limit_prosody_analysis, CASE WHEN is_pro THEN 50 ELSE 5 END);
        WHEN 'blueprint_archetype' THEN
            limit_val := COALESCE(curr_usage.limit_blueprint_archetype, CASE WHEN is_pro THEN 30 ELSE 6 END);
        WHEN 'blueprint_questions' THEN
            limit_val := COALESCE(curr_usage.limit_blueprint_questions, CASE WHEN is_pro THEN 100 ELSE 20 END);
        WHEN 'blueprint_replace' THEN
            limit_val := COALESCE(curr_usage.limit_blueprint_replace, CASE WHEN is_pro THEN 20 ELSE 4 END);
        WHEN 'blueprint_gauntlet' THEN
            limit_val := COALESCE(curr_usage.limit_blueprint_gauntlet, CASE WHEN is_pro THEN 20 ELSE 2 END);
        ELSE RAISE EXCEPTION 'Unknown feature: %', feature_name;
    END CASE;

    -- 4. Check Limit
    DECLARE
        current_val int;
    BEGIN
        CASE feature_name
            WHEN 'ai_generations' THEN current_val := curr_usage.ai_generations;
            WHEN 'roleplay_turns' THEN current_val := curr_usage.roleplay_turns;
            WHEN 'roleplay_scenarios' THEN current_val := curr_usage.roleplay_scenarios;
            WHEN 'forensic_reports' THEN current_val := curr_usage.forensic_reports;
            WHEN 'prosody_generations' THEN current_val := curr_usage.prosody_generations;
            WHEN 'prosody_analysis' THEN current_val := curr_usage.prosody_analysis;
            WHEN 'blueprint_archetype' THEN current_val := curr_usage.blueprint_archetype;
            WHEN 'blueprint_questions' THEN current_val := curr_usage.blueprint_questions;
            WHEN 'blueprint_replace' THEN current_val := curr_usage.blueprint_replace;
            WHEN 'blueprint_gauntlet' THEN current_val := curr_usage.blueprint_gauntlet;
        END CASE;

        IF (current_val + increment_amount) > limit_val THEN
             RAISE EXCEPTION 'Usage limit reached for % (Limit: %). Current: %', feature_name, limit_val, current_val;
        END IF;
    END;

    -- 5. Increment
    EXECUTE format('UPDATE public.user_usage SET %I = %I + $1 WHERE user_id = $2', feature_name, feature_name)
    USING increment_amount, auth.uid();

    RETURN true;
END;
$$;

-- 4. Update admin_update_limit to support new features
CREATE OR REPLACE FUNCTION public.admin_update_limit(
    target_user_id uuid,
    feature_name text,
    new_limit int
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Admin Check
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true) THEN
       RAISE EXCEPTION 'Access Denied: Admin only';
    END IF;

    -- Update specific limit column
    CASE feature_name
        WHEN 'ai_generations' THEN
            UPDATE public.user_usage SET limit_ai_generations = new_limit WHERE user_id = target_user_id;
        WHEN 'roleplay_turns' THEN
            UPDATE public.user_usage SET limit_roleplay_turns = new_limit WHERE user_id = target_user_id;
        WHEN 'roleplay_scenarios' THEN
            UPDATE public.user_usage SET limit_roleplay_scenarios = new_limit WHERE user_id = target_user_id;
        WHEN 'forensic_reports' THEN
             UPDATE public.user_usage SET limit_forensic_reports = new_limit WHERE user_id = target_user_id;
        WHEN 'prosody_generations' THEN
             UPDATE public.user_usage SET limit_prosody_generations = new_limit WHERE user_id = target_user_id;
        WHEN 'prosody_analysis' THEN
             UPDATE public.user_usage SET limit_prosody_analysis = new_limit WHERE user_id = target_user_id;
        WHEN 'blueprint_archetype' THEN
             UPDATE public.user_usage SET limit_blueprint_archetype = new_limit WHERE user_id = target_user_id;
        WHEN 'blueprint_questions' THEN
             UPDATE public.user_usage SET limit_blueprint_questions = new_limit WHERE user_id = target_user_id;
        WHEN 'blueprint_replace' THEN
             UPDATE public.user_usage SET limit_blueprint_replace = new_limit WHERE user_id = target_user_id;
        WHEN 'blueprint_gauntlet' THEN
             UPDATE public.user_usage SET limit_blueprint_gauntlet = new_limit WHERE user_id = target_user_id;
        ELSE
            RAISE EXCEPTION 'Invalid feature name: %', feature_name;
    END CASE;
END;
$$;

-- 5. Set search_path for security
ALTER FUNCTION public.check_and_increment_usage(text, int) SET search_path = public;
ALTER FUNCTION public.admin_update_limit(uuid, text, int) SET search_path = public;

-- 6. Update admin_update_usage to support new features
CREATE OR REPLACE FUNCTION public.admin_update_usage(
    target_user_id uuid,
    feature_name text,
    new_amount int
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- 1. Admin Check
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true) THEN
       RAISE EXCEPTION 'Access Denied: Admin only';
    END IF;

    -- 2. Validate inputs
    IF new_amount < 0 THEN
        RAISE EXCEPTION 'Amount cannot be negative';
    END IF;

    -- 3. Dynamic Update
    CASE feature_name
        WHEN 'ai_generations' THEN
            UPDATE public.user_usage SET ai_generations = new_amount WHERE user_id = target_user_id;
        WHEN 'roleplay_turns' THEN
            UPDATE public.user_usage SET roleplay_turns = new_amount WHERE user_id = target_user_id;
        WHEN 'roleplay_scenarios' THEN
            UPDATE public.user_usage SET roleplay_scenarios = new_amount WHERE user_id = target_user_id;
        WHEN 'forensic_reports' THEN
             UPDATE public.user_usage SET forensic_reports = new_amount WHERE user_id = target_user_id;
        WHEN 'prosody_generations' THEN
             UPDATE public.user_usage SET prosody_generations = new_amount WHERE user_id = target_user_id;
        WHEN 'prosody_analysis' THEN
             UPDATE public.user_usage SET prosody_analysis = new_amount WHERE user_id = target_user_id;
        WHEN 'blueprint_archetype' THEN
             UPDATE public.user_usage SET blueprint_archetype = new_amount WHERE user_id = target_user_id;
        WHEN 'blueprint_questions' THEN
             UPDATE public.user_usage SET blueprint_questions = new_amount WHERE user_id = target_user_id;
        WHEN 'blueprint_replace' THEN
             UPDATE public.user_usage SET blueprint_replace = new_amount WHERE user_id = target_user_id;
        WHEN 'blueprint_gauntlet' THEN
             UPDATE public.user_usage SET blueprint_gauntlet = new_amount WHERE user_id = target_user_id;
        ELSE
            RAISE EXCEPTION 'Invalid feature name: %', feature_name;
    END CASE;
END;
$$;

ALTER FUNCTION public.admin_update_usage(uuid, text, int) SET search_path = public;
