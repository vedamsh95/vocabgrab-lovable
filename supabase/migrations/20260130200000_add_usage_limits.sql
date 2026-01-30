-- Migration: Add User Usage Limits
BEGIN;

-- 1. Create Usage Table
CREATE TABLE IF NOT EXISTS public.user_usage (
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    tier text DEFAULT 'free' CHECK (tier IN ('free', 'pro')),
    
    -- Feature Counters
    ai_generations int DEFAULT 0,
    roleplay_turns int DEFAULT 0,
    roleplay_scenarios int DEFAULT 0,
    forensic_reports int DEFAULT 0,
    prosody_generations int DEFAULT 0,
    prosody_analysis int DEFAULT 0,
    
    last_reset_date timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE public.user_usage ENABLE ROW LEVEL SECURITY;

-- 3. Policies
-- Users can view their own usage
CREATE POLICY "Users can view own usage" 
ON public.user_usage FOR SELECT 
USING (auth.uid() = user_id);

-- Only Postgres (Edge Functions) can update usage
-- (Users cannot reset their own limits via API)
CREATE POLICY "Service role can update usage" 
ON public.user_usage FOR ALL 
TO service_role 
USING (true) 
WITH CHECK (true);

-- 4. Auto-Create Entry on Profile Creation (Trigger)
-- We'll attach this to the existing on_auth_user_created trigger hierarchy if needed,
-- but for now, we'll handle creation lazily or via a separate trigger.
-- Let's add a function to ensure the row exists securely.

CREATE OR REPLACE FUNCTION public.get_or_create_usage()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.user_usage (user_id)
  VALUES (auth.uid())
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

-- 5. The Core Logic: Check & Increment RPC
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
    months_passed int;
BEGIN
    -- Mapping Feature Name to Column & Limit
    -- Usage: feature_name inputs: 'ai_generations', 'roleplay_turns', etc.
    
    -- 1. Get/Create Usage Record
    INSERT INTO public.user_usage (user_id) VALUES (auth.uid()) ON CONFLICT (user_id) DO NOTHING;
    
    SELECT * INTO curr_usage FROM public.user_usage WHERE user_id = auth.uid() FOR UPDATE;
    
    is_pro := (curr_usage.tier = 'pro');
    
    -- 2. Check for Pro Reset (Monthly)
    IF is_pro THEN
        -- Check if > 30 days have passed since last reset
        IF curr_usage.last_reset_date < (now() - interval '30 days') THEN
            -- Reset ALL counters
            UPDATE public.user_usage 
            SET ai_generations = 0,
                roleplay_turns = 0,
                roleplay_scenarios = 0,
                forensic_reports = 0,
                prosody_generations = 0,
                prosody_analysis = 0,
                last_reset_date = now()
            WHERE user_id = auth.uid();
            
            -- Refresh local record
            SELECT * INTO curr_usage FROM public.user_usage WHERE user_id = auth.uid();
        END IF;
    END IF;

    -- 3. Determine Limit based on Tier
    -- [Free Limit, Pro Limit]
    CASE feature_name
        WHEN 'ai_generations' THEN limit_val := CASE WHEN is_pro THEN 200 ELSE 20 END;
        WHEN 'roleplay_turns' THEN limit_val := CASE WHEN is_pro THEN 300 ELSE 30 END;
        WHEN 'roleplay_scenarios' THEN limit_val := CASE WHEN is_pro THEN 50 ELSE 5 END;
        WHEN 'forensic_reports' THEN limit_val := CASE WHEN is_pro THEN 50 ELSE 5 END;
        WHEN 'prosody_generations' THEN limit_val := CASE WHEN is_pro THEN 50 ELSE 5 END;
        WHEN 'prosody_analysis' THEN limit_val := CASE WHEN is_pro THEN 50 ELSE 5 END;
        ELSE RAISE EXCEPTION 'Unknown feature: %', feature_name;
    END CASE;

    -- 4. Check Limit
    -- Use dynamic SQL to get current value for the specific column
    -- Or simpler: just match the case again to get the current value.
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
             RAISE EXCEPTION 'Usage limit reached for % (Tier: %). Current: %, Limit: %', feature_name, curr_usage.tier, current_val, limit_val;
        END IF;
    END;

    -- 5. Increment
    -- Use dynamic SQL for the update to avoid massive CASE statement
    EXECUTE format('UPDATE public.user_usage SET %I = %I + $1 WHERE user_id = $2', feature_name, feature_name)
    USING increment_amount, auth.uid();

    RETURN true;
END;
$$;

COMMIT;
