import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';

export function MobileBottomNav() {
  const location = useLocation();
  const { cartCount, cartBounceKey, wishlistIds, customer } = useStore();

  const items = [
    { label: 'Home', to: '/', icon: 'home' },
    { label: 'Shop', to: '/category/all', icon: 'grid_view' },
    {
      label: 'Wishlist',
      to: customer ? '/account/wishlist' : '/login',
      icon: 'favorite',
      badge: wishlistIds.length,
    },
    {
      label: 'Bag',
      to: '/cart',
      icon: 'shopping_bag',
      badge: cartCount,
      bounceKey: cartBounceKey,
    },
    {
      label: 'Account',
      to: customer ? '/account/orders' : '/login',
      icon: 'person',
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-border-subtle pb-safe"
    >
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const active =
            item.to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.to.split('?')[0]);
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-primary-container' : 'text-muted-text hover:text-on-surface'
              }`}
            >
              <div className="relative">
                <span
                  className={`material-symbols-outlined text-[22px] ${
                    active ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    key={item.bounceKey}
                    className={`${
                      item.bounceKey ? 'animate-pop-bounce' : ''
                    } absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-primary-container text-white text-[10px] font-bold flex items-center justify-center tabular-nums`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
