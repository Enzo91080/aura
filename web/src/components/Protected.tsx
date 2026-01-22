import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../utils/auth';

/**
 * @file Protected.tsx
 * @description
 * Route guard component used to protect private routes.
 *
 * This component checks whether the user is authenticated
 * by verifying the presence of an authentication token.
 * If the user is not authenticated, they are redirected
 * to the login page.
 *
 * Intended to be used as a wrapper around protected routes.
 *
 * @example
 * <Protected>
 *   <AdminDashboard />
 * </Protected>
 */
export default function Protected({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
