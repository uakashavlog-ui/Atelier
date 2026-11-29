import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';
import { AnnouncementBar } from './AnnouncementBar';
import { SafeImage } from '../common/CommonUi';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Men', to: '/category/men' },
  { label: 'Women', to: '/category/women' },
  { label: 'Caps', to: '/category/caps' },
  { label: 'Shoes', to: '/category/shoes' },
  { label: 'Hoodies', to: '/category/hoodies' },
  { label: 'Jackets', to: '/category/jackets' },
  { label: 'Sale', to: '/category/sale', highlight: true },
];

export function Navbar() {
  const {
    settings,
    brandDisplayName,
    cartCount,
    cartBounceKey,
    wishlistIds,
    wishlistBounceKey,
    customer,
    openAiStylist,
  } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      <AnnouncementBar />

      <div
        className={`w-full bg-white/95 backdrop-blur-md border-b border-border-subtle transition-shadow ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-10 h-14 lg:h-16 flex items-center justify-between gap-3">
          {/* Left: Mobile menu + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-on-surface hover:bg-surface-secondary"
            >
              <span className="material-symbols-outlined text-[24px]">menu</span>
            </button>

            <Link
              to="/"
              className="flex items-center gap-2.5 group min-w-0"
              aria-label={`${brandDisplayName} Home`}
            >
              {settings.logo_url ? (
                <SafeImage
                  src={settings.logo_url}
                  alt={brandDisplayName}
                  className="h-8 w-auto max-w-[120px] object-contain"
                />
              ) : (
                <span className="w-8 h-8 rounded-lg bg-primary-container text-white flex items-center justify-center font-headline-md font-bold text-sm shrink-0">
                  {brandDisplayName.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="font-headline-md font-bold text-base lg:text-lg tracking-tight text-on-surface truncate">
                {brandDisplayName}
              </span>
            </Link>
          </div>

          {/* Center: Desktop Nav Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-sm font-medium transition-colors whitespace-nowrap ${
                    item.highlight
                      ? 'text-status-sale font-semibold hover:opacity-80'
                      : active
                        ? 'text-primary-container font-semibold'
                        : 'text-body-text hover:text-primary-container'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => openAiStylist()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary-container text-xs font-semibold transition-colors"
              title="AI Fit & Styling Advisor"
            >
              <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
              <span>Fit Advisor</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search products"
              className="p-2 rounded-lg text-on-surface hover:bg-surface-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]">search</span>
            </button>

            <Link
              to={customer ? '/account/wishlist' : '/login'}
              aria-label="Wishlist"
              className="relative p-2 rounded-lg text-on-surface hover:bg-surface-secondary transition-colors hidden sm:inline-flex"
            >
              <span
                key={wishlistBounceKey}
                className={`material-symbols-outlined text-[22px] ${
                  wishlistBounceKey > 0 ? 'animate-pop-bounce text-status-sale' : ''
                }`}
              >
                favorite
              </span>
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-status-sale text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping Bag (${cartCount} items)`}
              className="relative p-2 rounded-lg text-on-surface hover:bg-surface-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
              {cartCount > 0 && (
                <span
                  key={cartBounceKey}
                  className="animate-pop-bounce absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary-container text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              to={customer ? '/account/orders' : '/login'}
              aria-label={customer ? 'My Account' : 'Sign In'}
              className="p-1.5 rounded-full bg-primary-container text-white hover:bg-primary-hover transition-colors flex items-center justify-center w-8 h-8 ml-0.5"
              title={customer?.full_name || 'Account'}
            >
              {customer?.full_name ? (
                <span className="text-xs font-bold uppercase">
                  {customer.full_name.slice(0, 2)}
                </span>
              ) : (
                <span className="material-symbols-outlined text-[19px]">person</span>
              )}
            </Link>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-border-subtle bg-surface-secondary px-4 lg:px-10 py-3">
            <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex gap-2">
              <div className="relative flex-1">
                <span className="material-symbols-outlined text-[20px] text-muted-text absolute left-3 top-1/2 -translate-y-1/2">
                  search
                </span>
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hoodies, cargos, sneakers, caps..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-border-subtle text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2.5 rounded-lg border border-border-subtle bg-white text-muted-text hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Slide-out Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[70] lg:hidden bg-on-surface/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
                <span className="font-headline-md font-bold text-lg text-on-surface">
                  {brandDisplayName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 rounded-lg text-muted-text hover:bg-surface-secondary"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="p-4 space-y-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center justify-between px-3 py-3 rounded-lg text-base font-medium ${
                      item.highlight
                        ? 'text-status-sale bg-status-sale/5'
                        : 'text-on-surface hover:bg-surface-secondary'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="material-symbols-outlined text-[18px] text-muted-text">
                      chevron_right
                    </span>
                  </Link>
                ))}
                <Link
                  to="/track-order"
                  className="flex items-center justify-between px-3 py-3 rounded-lg text-base font-medium text-on-surface hover:bg-surface-secondary"
                >
                  <span>Track COD Order</span>
                  <span className="material-symbols-outlined text-[18px] text-muted-text">
                    local_shipping
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAiStylist();
                  }}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-base font-medium text-primary-container bg-primary-fixed/35 hover:bg-primary-fixed/60"
                >
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                    AI Fit & Styling Advisor
                  </span>
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-border-subtle bg-surface-secondary space-y-2 text-xs text-muted-text">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-status-success">
                  verified
                </span>
                <span>Cash on Delivery Nationwide across Pakistan</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <Link to="/about" className="hover:text-primary-container">
                  About Us
                </Link>
                <Link to="/contact" className="hover:text-primary-container">
                  Contact
                </Link>
                <Link to="/faq" className="hover:text-primary-container">
                  FAQ
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
