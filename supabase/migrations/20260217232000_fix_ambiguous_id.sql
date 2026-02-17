-- Fix for Ambiguous ID column in get_all_users_stats
-- The output parameter 'id' conflicts with 'id' in the WHERE clause

CREATE OR REPLACE FUNCTION public.get_all_users_stats()
RETURNS TABLE (
    id uuid,
    email varchar,
    role varchar,
    tier text,
    last_active text,
    total_generations int,
    created_at text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Fix: Qualify column names to avoid ambiguity with output param 'id'
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true) THEN
       RAISE EXCEPTION 'Access Denied: Admin only';
    END IF;

    RETURN QUERY
    SELECT 
        u.id,
        u.email::varchar,
        u.role::varchar,
        uu.tier,
        to_char(u.last_sign_in_at, 'YYYY-MM-DD HH24:MI') as last_active,
        (uu.ai_generations + uu.roleplay_turns + uu.roleplay_scenarios + uu.forensic_reports + uu.prosody_generations + uu.prosody_analysis)::int as total_generations,
        to_char(u.created_at, 'YYYY-MM-DD') as created_at
    FROM auth.users u
    LEFT JOIN public.user_usage uu ON u.id = uu.user_id
    ORDER BY u.last_sign_in_at DESC NULLS LAST;
END;
$$;

-- Apply same fix to reset credits just in case
CREATE OR REPLACE FUNCTION public.admin_reset_credits(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Fix: Qualify column names
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true) THEN
       RAISE EXCEPTION 'Access Denied: Admin only';
    END IF;
    
    UPDATE public.user_usage
    SET 
        ai_generations = 0,
        roleplay_turns = 0,
        roleplay_scenarios = 0,
        forensic_reports = 0,
        prosody_generations = 0,
        prosody_analysis = 0,
        last_reset_date = now()
    WHERE user_id = target_user_id;
END;
$$;
