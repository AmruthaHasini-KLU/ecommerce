import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Authentication Guard:
 * Checks WHO the user is (`isAuthenticated`). Redirects guests to /login.
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          reason: 'Please sign in to access your profile and order history.',
        }}
      />
    );
  }

  return children;
}
