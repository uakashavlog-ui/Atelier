import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';
import { StorefrontLayout } from '../storefront/StorefrontLayout';

const ACCOUNT_TABS = [
  { label: 'My Orders', to: '/account/orders', icon: 'receipt_long' },
  { label: 'Wishlist', to: '/account/wishlist', icon: 'favorite' },
  { label: 'Profile', to: '/account/profile', icon: 'person' },
  { label: 'Addresses', to: '/account/addresses', icon: 'location_on' },
];

export function AccountLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { customer, logoutCustomer } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const initials = (customer?.full_name || customer?.email || 'U')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logoutCustomer();
    navigate('/');
  };

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 lg:px-10 py-6 lg:py-10">
        {/* Mobile Horizontal Tabs */}
        <div className="lg:hidden mb-6 overflow-x-auto pb-1">
          <div className="flex items-center gap-2 min-w-max">
            {ACCOUNT_TABS.map((tab) => {
              const active = location.pathname.startsWith(tab.to);
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-primary-container text-white border-primary-container'
                      : 'bg-white text-body-text border-border-subtle'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                  <span>{tab.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-border-subtle bg-white text-status-sale"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block bg-white rounded-xl border border-border-subtle p-5 sticky top-24">
            <div className="flex items-center gap-3 pb-4 border-b border-border-subtle">
              <div className="w-11 h-11 rounded-full bg-primary-container text-white flex items-center justify-center font-headline-md font-bold text-sm shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="font-headline-sm font-bold text-sm text-on-surface truncate">
                  {customer?.full_name || 'Customer'}
                </p>
                <p className="text-xs text-muted-text truncate">{customer?.email}</p>
              </div>
            </div>

            <nav aria-label="Account sections" className="mt-4 space-y-1">
              {ACCOUNT_TABS.map((tab) => {
                const active = location.pathname.startsWith(tab.to);
                return (
                  <Link
                    key={tab.to}
                    to={tab.to}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-primary-fixed text-primary-container font-semibold'
                        : 'text-body-text hover:bg-surface-secondary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-status-sale hover:bg-status-sale/5 transition-colors mt-2"
              >
                <span className="material-symbols-outlined text-[20px]">logout</span>
                <span>Sign Out</span>
              </button>
            </nav>
          </aside>

          {/* Content Area */}
          <section className="min-w-0">
            <div className="mb-6">
              <h1 className="font-headline-lg text-headline-lg text-on-surface">{title}</h1>
              {subtitle && <p className="text-body-sm text-muted-text mt-1">{subtitle}</p>}
            </div>
            {children}
          </section>
        </div>
      </div>
    </StorefrontLayout>
  );
}
