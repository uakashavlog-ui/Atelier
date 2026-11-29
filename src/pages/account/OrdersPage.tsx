import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCustomerOrders } from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { formatPKR, formatShortDate } from '../../lib/format';
import { Order } from '../../types/database';
import { AccountLayout } from '../../components/account/AccountLayout';
import { EmptyState } from '../../components/common/CommonUi';
import { StatusPill } from '../../components/common/StatusPill';

export function OrdersPage() {
  const { customer, showToast } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!customer?.id) return;
    fetchCustomerOrders(customer.id)
      .then(setOrders)
      .catch(() => {
        setLoadError(true);
        showToast('Your orders could not be loaded. Refresh and try again.', 'error');
      })
      .finally(() => setLoading(false));
  }, [customer?.id, showToast]);

  return (
    <AccountLayout
      title="My Orders"
      subtitle="Track your Cash on Delivery shipments and review past purchases."
    >
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon="receipt_long"
          title={loadError ? "Orders temporarily unavailable" : "No orders yet"}
          description={loadError ? "We could not load your order history. Refresh and try again." : "Your future Cash on Delivery orders will appear here."}
          action={
            <Link
              to="/category/new-arrivals"
              className="px-5 py-2.5 rounded-lg bg-primary-container text-white text-sm font-semibold"
            >
              Start Shopping
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/account/orders/${order.order_number}`}
              className="block bg-white rounded-xl border border-border-subtle hover:border-primary-container p-5 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-subtle">
                <div>
                  <p className="font-headline-sm font-bold text-sm text-on-surface">
                    Order #{order.order_number}
                  </p>
                  <p className="text-xs text-muted-text mt-0.5">
                    Placed {formatShortDate(order.created_at)} • {order.city}
                  </p>
                </div>
                <StatusPill status={order.status} />
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="text-body-text">
                  {(order.items || []).reduce((s, i) => s + i.quantity, 0)} item(s) • Cash on Delivery
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-price-md font-bold text-primary-container tabular-nums">
                    {formatPKR(order.total)}
                  </span>
                  <span className="material-symbols-outlined text-[18px] text-muted-text">
                    chevron_right
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AccountLayout>
  );
}
