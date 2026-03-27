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
    let mounted = true;

    /**
     * Helper: once we have a session, resolve onboarding status.
     * Uses user_metadata first (zero latency), falls back to DB.
     */
    const resolveProfile = async (currentSession: Session) => {
      const metadata = currentSession.user.user_metadata;
      if (metadata?.onboarding_completed) {
        if (mounted) {
          setProfileStatus({
            exists: true,
            onboardingCompleted: true,
            emailVerified: currentSession.user.email_confirmed_at != null,
          });
        }
        return;
      }

      // Fallback: Check Profile DB (only if metadata is missing/stale)
      console.log('ProtectedRoute: metadata flag missing, checking DB…');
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
          emailVerified: currentSession.user.email_confirmed_at != null,
        });

        // Sync metadata for next time if DB says complete
        if (isCompleted) {
          supabase.auth.updateUser({ data: { onboarding_completed: true } });
        }
      }
    };

    /**
     * Use onAuthStateChange as the SINGLE source of truth.
     *
     * The Supabase SDK fires INITIAL_SESSION after it finishes
     * restoring the session from localStorage. This eliminates
     * the race condition where getSession() returns null before
     * the SDK has hydrated.
     */
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;

      console.log('ProtectedRoute: auth event', event, newSession?.user?.id ?? 'none');

      setSession(newSession);

      if (newSession) {
        await resolveProfile(newSession);
      } else {
        setProfileStatus(null);
      }

      if (mounted) setIsLoading(false);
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
  const isOnboardingCompleted =
    profileStatus?.onboardingCompleted || session.user.user_metadata?.onboarding_completed;

  if (!isOnboardingRoute && !isOnboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
