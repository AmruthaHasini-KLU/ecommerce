import { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

/**
 * Authorization Guard (RBAC):
 * 1) Checks Authentication (`isAuthenticated`).
 * 2) Checks Authorization (`isAdmin`). Redirects unauthorized Customers to /.
 */
export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (isAuthenticated && !isAdmin && !notifiedRef.current) {
      notifiedRef.current = true;
      showToast('Admin privileges are required to access the dashboard.', 'error');
    }
  }, [isAuthenticated, isAdmin, showToast]);

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          reason: 'Admin Portal requires signing in with an Admin role account.',
        }}
      />
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
