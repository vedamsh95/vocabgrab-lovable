import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/auth';
import { Loader2 } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';

interface ProfileStatus {
    exists: boolean;
    onboardingCompleted: boolean;
    emailVerified: boolean;
}

const ProtectedRoute: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [session, setSession] = useState<Session | null>(null);
    const [profileStatus, setProfileStatus] = useState<ProfileStatus | null>(null);
    const location = useLocation();

    useEffect(() => {
        const checkAuth = async () => {
            try {
                // 1. Check session
                const { data: { session } } = await supabase.auth.getSession();
                setSession(session);

                if (session?.user) {
                    // 2. Check if email is verified
                    const emailVerified = session.user.email_confirmed_at != null;

                    // 3. Check profile and onboarding status
                    const { data: profile, error } = await supabase
                        .from('profiles')
                        .select('onboarding_completed')
                        .eq('id', session.user.id)
                        .single();

                    if (error && error.code !== 'PGRST116') {
                        // PGRST116 = "no rows returned" which is expected for new users
                        console.error('Profile fetch error:', error);
                    }

                    setProfileStatus({
                        exists: !!profile,
                        onboardingCompleted: profile?.onboarding_completed ?? false,
                        emailVerified
                    });
                }
            } catch (e) {
                console.error("Auth check failed", e);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
            setSession(session);
            if (session?.user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('onboarding_completed')
                    .eq('id', session.user.id)
                    .single();

                setProfileStatus({
                    exists: !!profile,
                    onboardingCompleted: profile?.onboarding_completed ?? false,
                    emailVerified: session.user.email_confirmed_at != null
                });
            } else {
                setProfileStatus(null);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    if (isLoading) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-bg-base text-text-primary gap-4">
                <Loader2 className="animate-spin text-primary" size={32} />
                <p className="text-sm font-mono text-text-muted animate-pulse">Verifying Credentials...</p>
            </div>
        );
    }

    // No session → redirect to login
    if (!session) {
        return <Navigate to="/login" replace />;
    }

    // Email not verified → show verification message (but allow access for now, check comes later)
    // For strict verification, uncomment below:
    // if (!profileStatus?.emailVerified) {
    //     return <Navigate to="/verify-email" replace />;
    // }

    // Session exists but onboarding not complete → redirect to onboarding
    // Exception: if already on /onboarding, don't redirect (avoid loop)
    const isOnboardingRoute = location.pathname.startsWith('/onboarding');
    if (!isOnboardingRoute && profileStatus && !profileStatus.onboardingCompleted) {
        return <Navigate to="/onboarding" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
