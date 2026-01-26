import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { auth } from '../../lib/auth';
import { Loader2 } from 'lucide-react';

const ProtectedRoute: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [session, setSession] = useState<any>(null);

    useEffect(() => {
        const checkSession = async () => {
            try {
                const { data } = await auth.getSession();
                setSession(data);
            } catch (e) {
                console.error("Session check failed", e);
            } finally {
                setIsLoading(false);
            }
        };
        checkSession();
    }, []);

    if (isLoading) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-bg-base text-text-primary gap-4">
                <Loader2 className="animate-spin text-primary" size={32} />
                <p className="text-sm font-mono text-text-muted animate-pulse">Verifying Credentials...</p>
            </div>
        );
    }

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
