import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/StoreContext';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { customer } = useStore();
  const location = useLocation();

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
  const { isAdminAuthenticated } = useStore();
  const location = useLocation();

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
