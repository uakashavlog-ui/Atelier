import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOrderByNumberForUser } from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { ORDER_STATUS_SEQUENCE } from '../../lib/constants';
import { formatDateTime, formatPKR } from '../../lib/format';
import { buildOrderConfirmationWhatsAppUrl } from '../../lib/whatsapp';
import { Order } from '../../types/database';
import { AccountLayout } from '../../components/account/AccountLayout';
import { StatusPill } from '../../components/common/StatusPill';
import { EmptyState, SafeImage, WhatsAppIcon } from '../../components/common/CommonUi';

export function CustomerOrderDetailPage() {
  const { orderNumber = '' } = useParams();
  const { settings, showToast } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
    fetchOrderByNumberForUser(orderNumber)
      .then(setOrder)
      .catch(() => {
        setLoadError(true);
        showToast('Order details could not be loaded. Refresh and try again.', 'error');
      })
      .finally(() => setLoading(false));
  }, [orderNumber, showToast]);

  const currentIdx =
    order && order.status !== 'cancelled' ? ORDER_STATUS_SEQUENCE.indexOf(order.status) : -1;

  return (
    <AccountLayout
      title={`Order #${orderNumber}`}
      subtitle="Full COD breakdown and status timeline"
    >
      {loading ? (
        <div className="h-64 rounded-xl skeleton-shimmer" />
      ) : !order ? (
        <EmptyState
          icon="receipt_long"
          title={loadError ? "Order details unavailable" : "Order not found"}
          description={loadError ? "We could not reach your order history. Refresh and try again." : "We could not locate this order under your account."}
          action={
            <Link
              to="/account/orders"
              className="px-5 py-2.5 rounded-lg bg-primary-container text-white text-sm font-semibold"
            >
              Back to My Orders
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted-text">Placed {formatDateTime(order.created_at)}</p>
                <h2 className="font-headline-md font-bold text-lg text-on-surface">
                  #{order.order_number}
                </h2>
              </div>
              <StatusPill status={order.status} />
            </div>

            {order.status !== 'cancelled' && (
              <div className="grid grid-cols-5 gap-2 text-center pt-2">
                {ORDER_STATUS_SEQUENCE.map((st, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div key={st} className="space-y-1.5">
                      <div
                        className={`h-2 rounded-full ${
                          done ? 'bg-primary-container' : 'bg-surface-container-low'
                        }`}
                      />
                      <p
                        className={`text-[11px] capitalize font-semibold ${
                          done ? 'text-primary-container' : 'text-muted-text'
                        }`}
                      >
                        {st}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-4">
            <h3 className="font-headline-sm font-bold text-base text-on-surface">Items</h3>
            <div className="divide-y divide-border-subtle">
              {(order.items || []).map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <div className="w-14 h-16 rounded-lg overflow-hidden bg-surface-container-low border border-border-subtle shrink-0">
                    <SafeImage
                      src={item.image_url}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-on-surface truncate">{item.product_name}</p>
                    <p className="text-xs text-muted-text">
                      Size: {item.size || 'Std'} • Color: {item.color || 'Default'} • Qty:{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">
                    {formatPKR(item.line_total)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border-subtle pt-4 space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-body-text">
                <span>Subtotal</span>
                <span>{formatPKR(order.subtotal)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-status-success">
                  <span>Discount</span>
                  <span>-{formatPKR(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-body-text">
                <span>Shipping</span>
                <span>{order.shipping_fee === 0 ? 'FREE' : formatPKR(order.shipping_fee)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-primary-container pt-1">
                <span>Total (Cash on Delivery)</span>
                <span>{formatPKR(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border-subtle p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-text">
                Shipping To
              </p>
              <p className="font-semibold text-on-surface mt-0.5">{order.customer_name}</p>
              <p className="text-xs text-body-text">
                {order.address_line}, {order.city} • {order.customer_phone}
              </p>
            </div>
            <a
              href={buildOrderConfirmationWhatsAppUrl(settings, order)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-lg bg-brand-whatsapp text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Support on WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </AccountLayout>
  );
}
