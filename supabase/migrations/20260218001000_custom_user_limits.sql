-- Migration: Custom User Limits
-- 1. Add Override Columns to user_usage
ALTER TABLE public.user_usage
ADD COLUMN IF NOT EXISTS limit_ai_generations int,
ADD COLUMN IF NOT EXISTS limit_roleplay_turns int,
ADD COLUMN IF NOT EXISTS limit_roleplay_scenarios int,
ADD COLUMN IF NOT EXISTS limit_forensic_reports int,
ADD COLUMN IF NOT EXISTS limit_prosody_generations int,
ADD COLUMN IF NOT EXISTS limit_prosody_analysis int;

-- 2. Update check_and_increment_usage to respect overrides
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
    
    -- 2. Check for Pro Reset (Monthly) - Keeping logic same
    IF is_pro THEN
        IF curr_usage.last_reset_date < (now() - interval '30 days') THEN
            UPDATE public.user_usage 
            SET ai_generations = 0,
                roleplay_turns = 0,
                roleplay_scenarios = 0,
                forensic_reports = 0,
                prosody_generations = 0,
                prosody_analysis = 0,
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

-- 3. RPC to Update Limits (Admin Only)
CREATE OR REPLACE FUNCTION public.admin_update_limit(
    target_user_id uuid,
    feature_name text,
    new_limit int -- NULL to reset to default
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
        ELSE
            RAISE EXCEPTION 'Invalid feature name: %', feature_name;
    END CASE;
END;
$$;
