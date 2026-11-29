import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { fetchAddresses, placeOrderRpc } from '../services/storeBackend';
import { useStore } from '../store/StoreContext';
import { PAKISTAN_CITIES } from '../lib/constants';
import { formatPKR } from '../lib/format';
import { isValidPakistanPhone } from '../lib/phone';
import { Address } from '../types/database';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { EmptyState, SafeImage } from '../components/common/CommonUi';

const checkoutSchema = z.object({
  customer_name: z.string().trim().min(2, 'Please enter your full name.'),
  customer_phone: z
    .string()
    .trim()
    .refine(isValidPakistanPhone, 'Enter a valid Pakistani mobile (e.g. 0300-1234567).'),
  customer_email: z
    .string()
    .trim()
    .email('Enter a valid email address.')
    .optional()
    .or(z.literal('')),
  address_line: z.string().trim().min(8, 'Enter your complete street, house, and sector/block.'),
  city: z.string().min(2, 'Please select your city.'),
  postal_code: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    customer,
    cartItems,
    cartTotals,
    appliedCoupon,
    clearCart,
    showToast,
  } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [summaryOpenMobile, setSummaryOpenMobile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customer_name: customer?.full_name || '',
      customer_phone: customer?.phone || '',
      customer_email: customer?.email || '',
      address_line: '',
      city: 'Other',
      postal_code: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (!customer?.id) return;
    fetchAddresses(customer.id).then((list) => {
      setSavedAddresses(list);
      const def = list.find((a) => a.is_default) || list[0];
      if (def) {
        setValue('customer_name', def.full_name);
        setValue('customer_phone', def.phone || '');
        setValue('address_line', def.address_line);
        setValue('city', def.city || '');
        setValue('postal_code', def.postal_code || '');
      }
    }).catch(() => {
      showToast('Saved addresses could not be loaded. You can still enter your delivery details.', 'info');
    });
  }, [customer?.id, setValue, showToast]);

  const applySavedAddress = (addr: Address) => {
    setValue('customer_name', addr.full_name);
    setValue('customer_phone', addr.phone || '');
    setValue('address_line', addr.address_line);
    setValue('city', addr.city || '');
    setValue('postal_code', addr.postal_code || '');
    showToast('Address filled into form.', 'info');
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    if (cartItems.length === 0) return;
    setSubmitting(true);
    try {
      const order = await placeOrderRpc(
        {
          customer_name: values.customer_name,
          customer_phone: values.customer_phone,
          customer_email: values.customer_email || null,
          address_line: values.address_line,
          city: values.city,
          postal_code: values.postal_code || null,
          coupon_code: appliedCoupon?.code || null,
          notes: values.notes || null,
          items: cartItems.map((i) => ({
            product_id: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        },
        customer?.id || null,
      );

      try {
        sessionStorage.setItem(`last_order_${order.order_number}`, JSON.stringify(order));
      } catch {
        // ignore
      }
      clearCart();
      showToast(`Order #${order.order_number} placed!`, 'success');
      navigate(`/order-confirmation/${order.order_number}`, { state: { order } });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      const normalized = message.toLowerCase();
      if (/stock|insufficient/.test(normalized)) {
        showToast('An item in your bag no longer has enough stock. Update your quantities and try again.', 'error');
      } else if (/coupon|minimum order|expired|usage limit/.test(normalized)) {
        showToast('Your coupon is no longer valid for this order. Remove it or try another code.', 'error');
      } else if (/network|fetch|timeout|connection/.test(normalized) || !navigator.onLine) {
        showToast('Connection problem. Check your internet and try placing the order again.', 'error');
      } else if (/phone/.test(normalized)) {
        showToast('Please enter a valid Pakistani mobile number in 03XX-XXXXXXX format.', 'error');
      } else {
        showToast('We could not place your order. Please review your details and try again.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <StorefrontLayout>
        <div className="max-w-7xl mx-auto px-4 py-16">
          <EmptyState
            icon="shopping_cart"
            title="Your bag is empty"
            description="Add items to your bag before checking out."
            action={
              <Link
                to="/category/all"
                className="px-6 py-3 rounded-lg bg-primary-container text-white text-sm font-semibold"
              >
                Browse Collection
              </Link>
            }
          />
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 lg:px-10 py-6 lg:py-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div>
            <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
              Cash on Delivery Checkout
            </h1>
            <p className="text-body-sm text-muted-text mt-0.5">
              Fast nationwide dispatch across Pakistan — pay cash upon doorstep delivery.
            </p>
          </div>
          {!customer && (
            <Link to="/login?next=/checkout" className="text-xs font-semibold text-primary-container hover:underline">
              Have an account? Sign in for saved addresses
            </Link>
          )}
        </div>

        {/* Mobile Order Summary Accordion */}
        <div className="lg:hidden mb-6 bg-white rounded-xl border border-border-subtle overflow-hidden">
          <button
            type="button"
            onClick={() => setSummaryOpenMobile((v) => !v)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-semibold text-on-surface"
          >
            <span className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary-container">
                shopping_bag
              </span>
              <span>
                {summaryOpenMobile ? 'Hide' : 'Show'} Order Summary ({cartItems.length} items)
              </span>
            </span>
            <span className="font-bold text-primary-container tabular-nums">
              {formatPKR(cartTotals.total)}
            </span>
          </button>
          {summaryOpenMobile && (
            <div className="px-4 pb-4 pt-2 border-t border-border-subtle space-y-3 text-sm">
              {cartItems.map((i) => (
                <div
                  key={`${i.productId}-${i.size}-${i.color}`}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="text-body-text truncate">
                    {i.name} ({i.size}) × {i.quantity}
                  </span>
                  <span className="font-semibold tabular-nums shrink-0">
                    {formatPKR(i.unitPrice * i.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.85fr] gap-8 items-start"
        >
          {/* Left Delivery Details */}
          <div className="space-y-6">
            {savedAddresses.length > 0 && (
              <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-3">
                <h2 className="font-headline-sm font-bold text-sm uppercase tracking-wider text-muted-text">
                  Saved Pakistan Addresses
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="text-left p-3.5 rounded-lg border border-border-subtle hover:border-primary-container bg-surface-secondary transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-on-surface">{addr.full_name}</span>
                        {addr.is_default && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-primary-fixed text-primary-container">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-body-text mt-1 line-clamp-1">{addr.address_line}</p>
                      <p className="text-xs text-muted-text mt-0.5">
                        {addr.city} • {addr.phone}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl border border-border-subtle p-5 sm:p-6 space-y-4">
              <h2 className="font-headline-md font-bold text-lg text-on-surface">
                1. Delivery Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Full Name *
                  </label>
                  <input
                    {...register('customer_name')}
                    placeholder="e.g. Ayesha Khan"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                  {errors.customer_name && (
                    <p className="text-xs text-status-sale mt-1">{errors.customer_name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Mobile Number (WhatsApp / Courier) *
                  </label>
                  <input
                    {...register('customer_phone')}
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                  {errors.customer_phone && (
                    <p className="text-xs text-status-sale mt-1">{errors.customer_phone.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Email Address (Optional, for order receipt)
                </label>
                <input
                  type="email"
                  {...register('customer_email')}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                {errors.customer_email && (
                  <p className="text-xs text-status-sale mt-1">{errors.customer_email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Complete Street Address *
                </label>
                <input
                  {...register('address_line')}
                  placeholder="House / Flat #, Street, Block / Phase / Sector"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                {errors.address_line && (
                  <p className="text-xs text-status-sale mt-1">{errors.address_line.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    City *
                  </label>
                  <select
                    {...register('city')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  >
                    {PAKISTAN_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Postal Code (Optional)
                  </label>
                  <input
                    {...register('postal_code')}
                    placeholder="e.g. 54792"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  {...register('notes')}
                  placeholder="e.g. Call before delivery, or deliver after 2 PM"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
            </div>

            {/* Payment Method: COD Only */}
            <div className="bg-white rounded-xl border border-border-subtle p-5 sm:p-6 space-y-3">
              <h2 className="font-headline-md font-bold text-lg text-on-surface">
                2. Payment Method
              </h2>
              <div className="p-4 rounded-xl border-2 border-primary-container bg-primary-fixed/25 flex items-start gap-3">
                <span className="material-symbols-outlined text-primary-container text-[24px] mt-0.5">
                  payments
                </span>
                <div>
                  <p className="font-bold text-sm text-on-surface">
                    Cash on Delivery (COD) — Pay When Order Arrives
                  </p>
                  <p className="text-xs text-body-text mt-0.5">
                    Pay in PKR directly to your courier partner upon doorstep delivery. Delivery timing varies by destination.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Summary */}
          <aside className="bg-white rounded-xl border border-border-subtle p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-headline-md font-bold text-lg text-on-surface">
              Order Summary
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center gap-3"
                >
                  <div className="w-12 h-14 rounded-lg overflow-hidden bg-surface-container-low border border-border-subtle shrink-0">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-on-surface truncate">{item.name}</p>
                    <p className="text-[11px] text-muted-text">
                      Size: {item.size} • Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-on-surface tabular-nums shrink-0">
                    {formatPKR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm border-t border-border-subtle pt-4 tabular-nums">
              <div className="flex justify-between text-body-text">
                <span>Subtotal</span>
                <span>{formatPKR(cartTotals.subtotal)}</span>
              </div>
              {cartTotals.discountAmount > 0 && (
                <div className="flex justify-between text-status-success">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-{formatPKR(cartTotals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-body-text">
                <span>Shipping</span>
                <span>
                  {cartTotals.shippingFee === 0 ? (
                    <span className="text-status-success font-semibold">FREE</span>
                  ) : (
                    formatPKR(cartTotals.shippingFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between items-baseline border-t border-border-subtle pt-3">
                <span className="font-bold text-on-surface">Total (COD)</span>
                <span className="font-price-lg text-xl font-bold text-primary-container">
                  {formatPKR(cartTotals.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-lg bg-primary-container hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              <span>{submitting ? 'Placing COD Order...' : 'Place Order (Cash on Delivery)'}</span>
            </button>
          </aside>
        </form>
      </div>
    </StorefrontLayout>
  );
}
