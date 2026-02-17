-- Migration: Activity Logs
-- 1. Create Table
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    action_type text NOT NULL, -- 'SEARCH', 'ROLEPLAY_START', 'ERROR', etc.
    entity_id text, -- Optional ID of the thing being interacted with (e.g., scenario_id)
    details jsonb DEFAULT '{}'::jsonb, -- Flexible metadata
    created_at timestamp with time zone DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- 3. Policies

-- Allow Authenticated Users to Insert their own logs
CREATE POLICY "Users can insert their own logs" 
ON public.activity_logs FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Allow Admins to View All Logs
CREATE POLICY "Admins can view all logs" 
ON public.activity_logs FOR SELECT 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = auth.uid() 
        AND profiles.is_admin = true
    )
);

-- Allow Users to View their own logs? (Maybe for "History" feature later, keeping generic for now)
CREATE POLICY "Users can view own logs" 
ON public.activity_logs FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- Index for faster querying by user or action
CREATE INDEX idx_activity_logs_user_id ON public.activity_logs(user_id);
CREATE INDEX idx_activity_logs_action_type ON public.activity_logs(action_type);
CREATE INDEX idx_activity_logs_created_at ON public.activity_logs(created_at DESC);
