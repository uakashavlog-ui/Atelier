import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/StoreContext';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { customer, adminStatusLoading } = useStore();
  const location = useLocation();

  if (adminStatusLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!customer) {
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }

  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { isAdminAuthenticated, adminStatusLoading, customer } = useStore();
  const location = useLocation();

  if (adminStatusLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (customer && !isAdminAuthenticated) return <Navigate to="/" replace />;

  if (!isAdminAuthenticated) {
    return (
      <Navigate
        to={`/admin/login?next=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  return <>{children}</>;
}
