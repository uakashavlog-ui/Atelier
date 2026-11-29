import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', icon: 'dashboard', exact: true },
  { label: 'Orders', to: '/admin/orders', icon: 'shopping_cart' },
  { label: 'Products', to: '/admin/products', icon: 'inventory_2' },
  { label: 'Categories', to: '/admin/categories', icon: 'category' },
  { label: 'Coupons', to: '/admin/coupons', icon: 'confirmation_number' },
  { label: 'Customers', to: '/admin/customers', icon: 'group' },
  { label: 'Banners', to: '/admin/banners', icon: 'view_carousel' },
  { label: 'Settings', to: '/admin/settings', icon: 'settings' },
];

export function AdminLayout({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { brandDisplayName, logoutAdmin, showToast } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logoutAdmin();
    showToast('Logged out of Admin Panel.', 'info');
    navigate('/admin/login');
  };

  const renderNavLinks = () => (
    <nav aria-label="Admin navigation" className="space-y-1 px-3 py-4">
      {ADMIN_NAV.map((item) => {
        const active = item.exact
          ? location.pathname === item.to
          : location.pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setDrawerOpen(false)}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              active
                ? 'bg-primary-container text-white font-semibold shadow-sm'
                : 'text-inverse-on-surface/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface-secondary flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-inverse-surface text-white sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-primary-fixed-dim font-semibold">
              Admin Console
            </p>
            <p className="font-headline-md font-bold text-base truncate">{brandDisplayName}</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-primary-container text-white flex items-center justify-center font-bold text-xs">
            PK
          </span>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-inverse-on-surface/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>View Live Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-red-300 hover:bg-red-500/15 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[70] lg:hidden bg-on-surface/60 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[82vw] h-full bg-inverse-surface text-white flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <span className="font-headline-md font-bold text-base">{brandDisplayName} Admin</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close admin menu"
                  className="p-1 rounded text-white/70 hover:text-white"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              {renderNavLinks()}
            </div>
            <div className="p-4 border-t border-white/10 space-y-2">
              <Link
                to="/"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white/80 hover:bg-white/10"
              >
                <span className="material-symbols-outlined text-[18px]">storefront</span>
                <span>View Live Storefront</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-500/15"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-border-subtle px-4 lg:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-on-surface hover:bg-surface-secondary"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline-md font-bold text-lg lg:text-xl text-on-surface truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-muted-text truncate">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
