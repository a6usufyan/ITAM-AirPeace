//unauthenticated users redirected to login
//authenticated users restricted to pages their roles are permitted to access.
import {
    Navigate,
    Outlet,
    useLocation,
} from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
    allowedRoles?: Array<
        'Admin' | 'Department Officer' | 'Staff'
    >;
}

export default function ProtectedRoute({
    allowedRoles,
}: ProtectedRouteProps) {
    const { user, loading } = useAuth();
    const location = useLocation();

    // Wait until the existing session has been checked.
    if (loading) {
        return <div className="auth-loading">Loading...</div>;
    }

    // Redirect unauthenticated users to login.
    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    } //Session still loading --> Displays loading screen
    //No authenticated user	--> Redirects to login

    // Restrict access based on user role.
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }
//User has permitted role --> Allows access
//User has an unpermitted role --> Redirects to unauthorized page
    return <Outlet />;
}
