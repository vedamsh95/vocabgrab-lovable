-- Security Fix: Set search_path for RPC functions to prevent search path hijacking
ALTER FUNCTION public.get_or_create_usage() SET search_path = public;
ALTER FUNCTION public.check_and_increment_usage(text, int) SET search_path = public;

-- Performance Fix: Add index to foreign key in study_sets
CREATE INDEX IF NOT EXISTS idx_study_sets_user_id ON public.study_sets(user_id);
