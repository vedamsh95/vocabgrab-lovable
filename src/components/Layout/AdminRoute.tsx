import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { supabase } from '../../lib/auth';
import { Loader2 } from 'lucide-react';

const AdminRoute: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();

                if (session?.user) {
                    // Check metadata - FAST
                    const isMetadataAdmin = session.user.user_metadata?.is_admin === true;
                    if (isMetadataAdmin) {
                        setIsAdmin(true);
                        setIsLoading(false);
                        return;
                    }

                    // Double check DB (in case metadata is stale, though new policy makes admins table truth)
                    // But for routing, metadata is faster. If critical, we check admins table.
                    // Let's check admins table for truth.
                    const { data: adminRecord } = await supabase
                        .from('admins')
                        .select('user_id')
                        .eq('user_id', session.user.id)
                        .maybeSingle();

                    if (adminRecord) {
                        setIsAdmin(true);
                    }
                }
            } catch (error) {
                console.error("Admin check failed", error);
            } finally {
                setIsLoading(false);
            }
        };

        checkAdmin();
    }, []);

    if (isLoading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-bg-base">
                <Loader2 className="animate-spin text-primary" size={32} />
            </div>
        );
    }

    if (!isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
};

export default AdminRoute;
