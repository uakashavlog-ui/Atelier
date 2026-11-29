import React, { useState } from 'react';
import { fetchOrderPublic } from '../services/storeBackend';
import { useStore } from '../store/StoreContext';
import { ORDER_STATUS_SEQUENCE } from '../lib/constants';
import { formatDateTime, formatPKR } from '../lib/format';
import { buildWhatsAppHref } from '../lib/whatsapp';
import { Order } from '../types/database';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { StatusPill } from '../components/common/StatusPill';
import { SafeImage, WhatsAppIcon } from '../components/common/CommonUi';

export function TrackOrderPage() {
  const { settings, brandDisplayName } = useStore();
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) return;
    setLoading(true);
    setSearched(true);
    setLookupError('');
    try {
      const found = await fetchOrderPublic(orderNumber, phone);
      setOrder(found);
    } catch {
      setOrder(null);
      setLookupError('We could not reach the order service. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentIdx =
    order && order.status !== 'cancelled' ? ORDER_STATUS_SEQUENCE.indexOf(order.status) : -1;

  const supportWa = buildWhatsAppHref(
    settings.whatsapp_number,
    `Assalam-o-Alaikum ${brandDisplayName}, I want an update on COD order #${order?.order_number || orderNumber}.`,
  );

  return (
    <StorefrontLayout>
      <div className="max-w-3xl mx-auto px-4 py-10 lg:py-14 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
            Track Your COD Order
          </h1>
          <p className="text-body-sm text-muted-text">
            Enter your Order Number and checkout phone number to view real-time status.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="bg-white rounded-2xl border border-border-subtle p-5 sm:p-6 shadow-xs grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Order Number
            </label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. PK-YYYY-00000"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03XX-XXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-[42px] px-6 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {loading ? 'Checking...' : 'Track Order'}
          </button>
        </form>

        {searched && !loading && !order && (
          <div className="bg-white rounded-xl border border-border-subtle p-6 text-center space-y-2">
            <p className="font-bold text-on-surface">{lookupError ? 'Unable to check your order' : 'No matching order found'}</p>
            <p className="text-xs text-muted-text">
              {lookupError || 'Double-check your order number and the mobile number used at checkout.'}
            </p>
          </div>
        )}

        {order && (
          <div className="bg-white rounded-2xl border border-border-subtle p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-subtle">
              <div>
                <p className="text-xs text-muted-text">Order #{order.order_number}</p>
                <p className="font-headline-md font-bold text-lg text-on-surface">
                  {order.customer_name} • {order.city}
                </p>
              </div>
              <StatusPill status={order.status} />
            </div>

            {order.status !== 'cancelled' && (
              <div className="grid grid-cols-5 gap-2 text-center">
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

            <div className="space-y-2.5">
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
                      Size: {item.size} • Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">
                    {formatPKR(item.line_total)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-subtle text-sm">
              <div className="text-xs text-muted-text">
                Last updated: {formatDateTime(order.updated_at)}
              </div>
              <div className="font-bold text-base text-primary-container tabular-nums">
                COD Total: {formatPKR(order.total)}
              </div>
            </div>

            {supportWa && (
              <a
                href={supportWa}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-lg bg-brand-whatsapp text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Ask Courier / Order Support on WhatsApp</span>
              </a>
            )}
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
