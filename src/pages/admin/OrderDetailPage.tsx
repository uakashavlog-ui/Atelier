import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOrderByIdAdmin, updateOrderStatusAdmin } from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { ALL_ORDER_STATUSES } from '../../lib/constants';
import { canTransitionOrderStatus } from '../../lib/cartMath';
import { formatDateTime, formatPKR } from '../../lib/format';
import { buildAdminStatusWhatsAppUrl } from '../../lib/whatsapp';
import { Order, OrderStatus } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatusPill } from '../../components/common/StatusPill';
import { SafeImage, WhatsAppIcon } from '../../components/common/CommonUi';

export function AdminOrderDetailPage() {
  const { id = '' } = useParams();
  const { settings, showToast } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [nextStatus, setNextStatus] = useState<OrderStatus>('confirmed');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoadError(false);
    fetchOrderByIdAdmin(id)
      .then((o) => {
        setOrder(o);
        if (o) setNextStatus(o.status);
      })
      .catch(() => {
        setLoadError(true);
        showToast('Order details could not be loaded. Refresh and try again.', 'error');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setSaving(true);
    try {
      const updated = await updateOrderStatusAdmin(order.id, nextStatus, note);
      setOrder({ ...updated });
      setNote('');
      showToast(`Order #${updated.order_number} updated to ${updated.status}.`, 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Order Details">
        <div className="h-64 rounded-xl skeleton-shimmer" />
      </AdminLayout>
    );
  }

  if (!order) {
    return (
      <AdminLayout title={loadError ? "Unable to Load Order" : "Order Not Found"}>
        <div className="bg-white rounded-xl border border-border-subtle p-8 text-center space-y-3">
          <p className="font-bold">{loadError ? "Order details are temporarily unavailable." : "Order not found."}</p>
          <Link to="/admin/orders" className="text-sm font-semibold text-primary-container">
            ← Back to Orders
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const customerWaUrl = buildAdminStatusWhatsAppUrl(settings, order);

  return (
    <AdminLayout
      title={`Order #${order.order_number}`}
      subtitle={`Placed ${formatDateTime(order.created_at)} • ${order.city}`}
      actions={
        <Link
          to="/admin/orders"
          className="px-3.5 py-2 rounded-lg border border-border-subtle bg-white text-xs font-semibold text-on-surface"
        >
          ← Back to Orders
        </Link>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr] gap-6 items-start">
        <div className="space-y-6">
          {/* Items Card */}
          <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-md font-bold text-base text-on-surface">
                Order Items
              </h2>
              <StatusPill status={order.status} />
            </div>

            <div className="divide-y divide-border-subtle">
              {(order.items || []).map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <div className="w-12 h-14 rounded-lg overflow-hidden bg-surface-container-low border border-border-subtle shrink-0">
                    <SafeImage
                      src={item.image_url}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-on-surface">{item.product_name}</p>
                    <p className="text-xs text-muted-text">
                      Size: {item.size || 'Std'} • Color: {item.color || 'Default'} • Qty:{' '}
                      {item.quantity} × {formatPKR(item.unit_price)}
                    </p>
                  </div>
                  <span className="font-bold text-sm tabular-nums">
                    {formatPKR(item.line_total)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border-subtle pt-4 space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted-text">Subtotal</span>
                <span>{formatPKR(order.subtotal)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-status-success">
                  <span>Discount ({order.coupon_code})</span>
                  <span>-{formatPKR(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-text">Shipping</span>
                <span>{order.shipping_fee === 0 ? 'FREE' : formatPKR(order.shipping_fee)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-primary-container pt-1">
                <span>COD Total</span>
                <span>{formatPKR(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-4">
            <h2 className="font-headline-md font-bold text-base text-on-surface">
              Status History Timeline
            </h2>
            <div className="space-y-3">
              {(order.history || []).map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 text-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-container mt-1.5 shrink-0" />
                  <div>
                    <p className="font-semibold capitalize text-on-surface">
                      {entry.status}{' '}
                      <span className="text-xs font-normal text-muted-text">
                        • {formatDateTime(entry.created_at)}
                      </span>
                    </p>
                    {entry.note && <p className="text-xs text-body-text">{entry.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-3 text-sm">
            <h2 className="font-headline-md font-bold text-base text-on-surface">
              Customer & Shipping
            </h2>
            <p className="font-bold text-on-surface">{order.customer_name}</p>
            <p className="text-body-text">{order.customer_phone}</p>
            {order.customer_email && <p className="text-muted-text text-xs">{order.customer_email}</p>}
            <p className="text-body-text pt-1">
              {order.address_line}, {order.city} {order.postal_code || ''}
            </p>
            {order.notes && (
              <p className="p-2.5 rounded-lg bg-surface-secondary text-xs text-body-text">
                Note: {order.notes}
              </p>
            )}
            {customerWaUrl && (
              <a
                href={customerWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-lg bg-brand-whatsapp text-white text-xs font-semibold flex items-center justify-center gap-2 mt-2"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Send Update on WhatsApp</span>
              </a>
            )}
          </div>

          <form
            onSubmit={handleStatusUpdate}
            className="bg-white rounded-xl border border-border-subtle p-5 space-y-4"
          >
            <h2 className="font-headline-md font-bold text-base text-on-surface">
              Update Order Status
            </h2>

            <div>
              <label className="block text-xs font-semibold mb-1">Next Status</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm capitalize"
              >
                {ALL_ORDER_STATUSES.map((st) => (
                  <option
                    key={st}
                    value={st}
                    disabled={!canTransitionOrderStatus(order.status, st)}
                  >
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {nextStatus === 'cancelled' && order.status !== 'cancelled' && (
              <div className="p-3 rounded-lg bg-status-warning/15 text-xs text-on-surface">
                Cancelling this order will automatically restore product stock quantities.
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">Courier / Status Note</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Dispatched via TCS Tracking #PK9921"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving || nextStatus === order.status}
              className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover disabled:opacity-50 text-white text-sm font-semibold"
            >
              {saving ? 'Updating...' : 'Save Status Update'}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
