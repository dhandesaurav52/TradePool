import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/trading';

export default function ProtectedRoute({ roles, children }: { roles: UserRole[]; children: React.ReactElement }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/" replace />;
  if (!roles.includes(session.role)) return <Navigate to="/" replace />;
  return children;
}
