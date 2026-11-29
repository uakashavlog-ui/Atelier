import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { fetchOrderByNumberForUser } from '../services/storeBackend';
import { useStore } from '../store/StoreContext';
import { formatPKR } from '../lib/format';
import { buildOrderConfirmationWhatsAppUrl } from '../lib/whatsapp';
import { Order } from '../types/database';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { EmptyState, SafeImage, WhatsAppIcon } from '../components/common/CommonUi';

export function OrderConfirmationPage() {
  const { orderNumber = '' } = useParams();
  const location = useLocation();
  const { settings, showToast } = useStore();

  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const [order, setOrder] = useState<Order | null>(stateOrder || null);
  const [loading, setLoading] = useState(!stateOrder);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (stateOrder) return;
    try {
      const cached = sessionStorage.getItem(`last_order_${orderNumber}`);
      if (cached) {
        setOrder(JSON.parse(cached) as Order);
        setLoading(false);
        return;
      }
    } catch {
      // ignore
    }
    fetchOrderByNumberForUser(orderNumber)
      .then((found) => setOrder(found))
      .catch(() => {
        setLoadError(true);
        showToast('Order confirmation details could not be loaded. Refresh and try again.', 'error');
      })
      .finally(() => setLoading(false));
  }, [orderNumber, stateOrder, showToast]);

  if (loading) {
    return (
      <StorefrontLayout>
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="h-64 rounded-2xl skeleton-shimmer" />
        </div>
      </StorefrontLayout>
    );
  }

  if (!order) {
    return (
      <StorefrontLayout>
        <div className="max-w-2xl mx-auto px-4 py-16">
          <EmptyState
            icon="receipt_long"
            title={loadError ? "Order details temporarily unavailable" : "Order details not found"}
            description={loadError ? "We could not load this order. Refresh and try again." : "Use our order tracker with your Order Number and mobile number to inspect status."}
            action={
              <Link
                to="/track-order"
                className="px-5 py-2.5 rounded-lg bg-primary-container text-white text-sm font-semibold"
              >
                Track My Order
              </Link>
            }
          />
        </div>
      </StorefrontLayout>
    );
  }

  const waConfirmUrl = buildOrderConfirmationWhatsAppUrl(settings, order);

  return (
    <StorefrontLayout>
      <div className="max-w-2xl mx-auto px-4 py-10 lg:py-14 space-y-6">
        {/* Celebratory Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-status-success text-white mx-auto flex items-center justify-center shadow-lg">
            <span className="material-symbols-outlined text-[34px]">check</span>
          </div>
          <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
            Order Placed Successfully!
          </h1>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-fixed text-primary-container text-xs font-bold tracking-wider uppercase tabular-nums">
            <span className="material-symbols-outlined text-[15px]">receipt_long</span>
            <span>ORDER #{order.order_number}</span>
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-2xl border border-border-subtle p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-md font-bold text-base text-on-surface">Order Summary</h2>
            <span className="text-xs text-muted-text tabular-nums">
              {(order.items || []).reduce((s, i) => s + i.quantity, 0)} Items
            </span>
          </div>

          <div className="space-y-3">
            {(order.items || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-surface-secondary"
              >
                <div className="w-12 h-14 rounded-lg overflow-hidden bg-white border border-border-subtle shrink-0">
                  <SafeImage
                    src={item.image_url}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-on-surface truncate">{item.product_name}</p>
                  <p className="text-xs text-muted-text">
                    Size: {item.size || 'Std'} • Qty: {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold text-on-surface tabular-nums shrink-0">
                  {formatPKR(item.line_total)}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border-subtle text-sm">
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-primary-container text-[20px] mt-0.5">
                location_on
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                  Delivery Address
                </p>
                <p className="font-semibold text-on-surface">{order.city}, Pakistan</p>
                <p className="text-xs text-body-text">{order.address_line}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-primary-container text-[20px] mt-0.5">
                local_shipping
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                  Estimated Delivery
                </p>
                <p className="font-semibold text-on-surface">3–5 business days</p>
                <p className="text-xs text-status-success font-medium">
                  {order.shipping_fee === 0
                    ? 'Free Nationwide Shipping'
                    : `Shipping: ${formatPKR(order.shipping_fee)}`}
                </p>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-secondary flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-status-success text-[20px]">
                payments
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                  Payment Method
                </p>
                <p className="text-xs sm:text-sm font-semibold text-on-surface">
                  Cash on Delivery — Pay when order arrives
                </p>
              </div>
            </div>
            <span className="font-price-md font-bold text-base text-primary-container tabular-nums">
              {formatPKR(order.total)}
            </span>
          </div>
        </div>

        {waConfirmUrl && (
          <div className="rounded-2xl bg-brand-whatsapp/10 border border-brand-whatsapp/30 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-whatsapp text-white flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-headline-sm font-bold text-sm text-on-surface">
                  Confirm via WhatsApp
                </h3>
                <p className="text-xs text-body-text mt-0.5">
                  Send your order details on WhatsApp so we can confirm your order
                </p>
              </div>
            </div>
            <a
              href={waConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-brand-whatsapp hover:opacity-95 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Send on WhatsApp</span>
            </a>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            to="/track-order"
            className="h-12 rounded-lg bg-primary-container hover:bg-primary-hover text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">track_changes</span>
            <span>Track My Order</span>
          </Link>
          <Link
            to="/"
            className="h-12 rounded-lg border border-border-subtle bg-white hover:bg-surface-secondary text-primary-container font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <span>Continue Shopping</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
      </div>
    </StorefrontLayout>
  );
}
