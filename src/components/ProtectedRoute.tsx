import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminService } from '../features/admin/adminService';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requireAdmin?: boolean;
}

export const ProtectedRoute = ({ children, requireAdmin = false }: ProtectedRouteProps) => {
    const { user, loading } = useAuth();
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
    const [checking, setChecking] = useState(requireAdmin);

    useEffect(() => {
        const checkAdmin = async () => {
            if (user && requireAdmin) {
                const adminStatus = await AdminService.isAdmin(user.uid);
                setIsAdmin(adminStatus);
                setChecking(false);
            }
        };
        checkAdmin();
    }, [user, requireAdmin]);

    if (loading || checking) return <div className="p-4">Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (requireAdmin && isAdmin === false) return <Navigate to="/access-denied" replace />;

    return <>{children}</>;
};
