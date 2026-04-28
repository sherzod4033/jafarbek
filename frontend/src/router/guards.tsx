import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../state/auth/useAuth';
import type { UserRole } from '../types/auth';

interface RequireRolesProps {
  roles: UserRole[];
}

export function RequireAuth(): JSX.Element {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="centered">Loading session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export function RequireRoles({ roles }: RequireRolesProps): JSX.Element {
  const { isLoading, session } = useAuth();

  if (isLoading) {
    return <div className="centered">Loading session...</div>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(session.user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
