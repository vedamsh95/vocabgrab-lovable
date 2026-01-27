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
    // Start true, but we try to flip it fast
    const [isLoading, setIsLoading] = useState(true);
    const [session, setSession] = useState<Session | null>(null);
    const [profileStatus, setProfileStatus] = useState<ProfileStatus | null>(null);
    const location = useLocation();

    useEffect(() => {
        let mounted = true;

        const checkAuth = async () => {
            try {
                // 1. Check session (Fast, local storage)
                const { data: { session: currentSession } } = await supabase.auth.getSession();

                if (!mounted) return;

                if (currentSession?.user) {
                    setSession(currentSession);

                    // OPTIMIZATION: Check Metadata FIRST (Zero Latency)
                    const metadata = currentSession.user.user_metadata;
                    if (metadata?.onboarding_completed) {
                        setProfileStatus({
                            exists: true,
                            onboardingCompleted: true,
                            emailVerified: currentSession.user.email_confirmed_at != null
                        });
                        setIsLoading(false);
                        return; // Exit early, no DB call needed
                    }

                    // Fallback: Check Profile DB (Only if metadata is missing/stale)
                    console.log("Metadata missing flag, checking DB...");
                    const { data: profile, error } = await supabase
                        .from('profiles')
                        .select('onboarding_completed')
                        .eq('id', currentSession.user.id)
                        .maybeSingle();

                    if (error) console.error('Profile fetch error:', error);

                    if (mounted) {
                        const isCompleted = profile?.onboarding_completed ?? false;
                        setProfileStatus({
                            exists: !!profile,
                            onboardingCompleted: isCompleted,
                            emailVerified: currentSession.user.email_confirmed_at != null
                        });

                        // Sync Metadata for next time if DB says complete
                        if (isCompleted) {
                            supabase.auth.updateUser({ data: { onboarding_completed: true } });
                        }
                    }
                } else {
                    if (mounted) setSession(null);
                }
            } catch (e) {
                console.error("Auth check failed", e);
            } finally {
                if (mounted) setIsLoading(false);
            }
        };

        checkAuth();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
            if (!mounted) return;
            setSession(newSession);
            setIsLoading(false); // Auth state change means we know who they are
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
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

    // Safety check: if we have a session but profileStatus is null (shouldn't happen due to logic above, but typescript), assume not complete
    const isOnboardingCompleted = profileStatus?.onboardingCompleted || session.user.user_metadata?.onboarding_completed;

    if (!isOnboardingRoute && !isOnboardingCompleted) {
        return <Navigate to="/onboarding" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
