-- RPC: Admin Update Usage
-- Allows admins to set a specific usage counter to a specific value.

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
    -- We map the feature_name to the actual column to be safe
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
        ELSE
            RAISE EXCEPTION 'Invalid feature name: %', feature_name;
    END CASE;
END;
$$;
