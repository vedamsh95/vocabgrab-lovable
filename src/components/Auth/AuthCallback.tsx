import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../../lib/auth';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

/**
 * AuthCallback handles the redirect from Supabase email verification.
 * It processes the tokens in the URL and redirects to the appropriate page.
 */
const AuthCallback: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('Verifying your credentials...');

    useEffect(() => {
        const handleCallback = async () => {
            try {
                // Supabase automatically handles the tokens in the URL hash
                // when we call getSession after the redirect
                const { data: { session }, error } = await supabase.auth.getSession();

                if (error) {
                    console.error('Auth callback error:', error);
                    setStatus('error');
                    setMessage(error.message || 'Verification failed');
                    setTimeout(() => navigate('/login'), 3000);
                    return;
                }

                if (!session) {
                    // No session yet, try to exchange the code
                    const code = searchParams.get('code');
                    if (code) {
                        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
                        if (exchangeError) {
                            setStatus('error');
                            setMessage(exchangeError.message || 'Failed to verify email');
                            setTimeout(() => navigate('/login'), 3000);
                            return;
                        }
                    }
                }

                // Success! Check if onboarding is complete
                setStatus('success');
                setMessage('Email verified! Redirecting...');

                // Get the session again after exchange
                const { data: { session: newSession } } = await supabase.auth.getSession();

                if (newSession?.user) {
                    // Check if profile exists and onboarding is complete
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('onboarding_completed')
                        .eq('id', newSession.user.id)
                        .single();

                    if (!profile || !profile.onboarding_completed) {
                        navigate('/onboarding');
                    } else {
                        navigate('/dashboard');
                    }
                } else {
                    navigate('/onboarding');
                }
            } catch (err: any) {
                console.error('Callback error:', err);
                setStatus('error');
                setMessage('An unexpected error occurred');
                setTimeout(() => navigate('/login'), 3000);
            }
        };

        handleCallback();
    }, [navigate, searchParams]);

    return (
        <div className="min-h-screen w-full bg-[#0a0a0a] flex items-center justify-center">
            <div className="text-center">
                {status === 'loading' && (
                    <>
                        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                        <p className="text-text-muted font-mono text-sm">{message}</p>
                    </>
                )}
                {status === 'success' && (
                    <>
                        <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
                        <p className="text-emerald-400 font-mono text-sm">{message}</p>
                    </>
                )}
                {status === 'error' && (
                    <>
                        <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                        <p className="text-red-400 font-mono text-sm">{message}</p>
                        <p className="text-text-muted text-xs mt-2">Redirecting to login...</p>
                    </>
                )}
            </div>
        </div>
    );
};

export default AuthCallback;
