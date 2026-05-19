import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import { LoadingScreen } from './LoadingScreen.jsx';

export function ProtectedRoute({ roles }) {
  const { user, loading, token } = useAuthStore();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!token || !user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app/dashboard" replace />;

  return <Outlet />;
}
