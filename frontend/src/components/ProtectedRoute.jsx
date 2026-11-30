import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

// ProtectedRoute wraps pages that require authentication
// Props:
//   children  — the page component to render
//   role      — "customer" | "restaurantOwner" (optional, checks specific role)
//   redirectTo — where to redirect if not authorized (default: /login)
const ProtectedRoute = ({ children, role, redirectTo = '/login' }) => {
  const { user, loading } = useAuth();

  // While we're checking localStorage for a saved token, show a loader
  if (loading) return <Loader />;

  // If not logged in at all, redirect to login
  if (!user) return <Navigate to={redirectTo} replace />;

  // If a specific role is required but the user has a different role, redirect
  if (role && user.role !== role) {
    // Customers trying to access restaurant pages → go to customer home
    if (user.role === 'customer') return <Navigate to="/home" replace />;
    // Restaurant owners trying to access customer pages → go to dashboard
    if (user.role === 'restaurantOwner') return <Navigate to="/dashboard" replace />;
  }

  // All checks passed — render the protected page
  return children;
};

export default ProtectedRoute;

