import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts } from '../services/storeBackend';
import { useStore } from '../store/StoreContext';
import { formatPKR } from '../lib/format';
import { buildCartWhatsAppUrl } from '../lib/whatsapp';
import { Product } from '../types/database';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { ProductCard } from '../components/storefront/ProductCard';
import { EmptyState, SafeImage, WhatsAppIcon } from '../components/common/CommonUi';

export function CartPage() {
  const {
    settings,
    cartItems,
    cartTotals,
    appliedCoupon,
    updateCartQuantity,
    removeFromCart,
    applyCouponCode,
    removeCouponCode,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [suggested, setSuggested] = useState<Product[]>([]);

  useEffect(() => {
    fetchProducts({ sort: 'popularity' }).then((all) => setSuggested(all.slice(0, 4))).catch(() => setSuggested([]));
  }, []);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await applyCouponCode(couponInput);
      if (res.valid) setCouponInput('');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const whatsappCartUrl = buildCartWhatsAppUrl(settings, cartItems, cartTotals.total);

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 lg:px-10 py-6 lg:py-10">
        <div className="mb-6">
          <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
            Your Shopping Bag
          </h1>
          <p className="text-body-sm text-muted-text mt-1 tabular-nums">
            {cartItems.length === 0
              ? 'Your bag is currently empty'
              : `${cartItems.reduce((s, i) => s + i.quantity, 0)} items ready for Cash on Delivery`}
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="py-8">
            <EmptyState
              icon="shopping_bag"
              title="Your bag is empty"
              description="Explore our latest Pakistani streetwear, heavyweight hoodies, and tactical cargos."
              action={
                <Link
                  to="/category/new-arrivals"
                  className="px-6 py-3 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
                >
                  Shop New Arrivals
                </Link>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr] gap-8 items-start">
            {/* Left Items + Free Shipping Progress */}
            <div className="space-y-4">
              {/* Free Shipping Progress Bar */}
              <div className="bg-white rounded-xl border border-border-subtle p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                  <span className="flex items-center gap-1.5 text-on-surface">
                    <span className="material-symbols-outlined text-[18px] text-primary-container">
                      local_shipping
                    </span>
                    {cartTotals.isFreeShipping ? (
                      <span className="text-status-success">
                        You unlocked FREE Nationwide Shipping!
                      </span>
                    ) : (
                      <span>
                        Add{' '}
                        <span className="text-primary-container tabular-nums">
                          {formatPKR(cartTotals.amountToFreeShipping)}
                        </span>{' '}
                        more for FREE shipping
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-text tabular-nums">
                    {cartTotals.freeShippingProgressPct}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      cartTotals.isFreeShipping ? 'bg-status-success' : 'bg-primary-container'
                    }`}
                    style={{ width: `${cartTotals.freeShippingProgressPct}%` }}
                  />
                </div>
              </div>

              {/* Cart Items */}
              <div className="bg-white rounded-xl border border-border-subtle divide-y divide-border-subtle">
                {cartItems.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="p-4 sm:p-5 flex gap-4"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      className="w-20 h-24 sm:w-24 sm:h-28 rounded-lg overflow-hidden bg-surface-container-low shrink-0 border border-border-subtle"
                    >
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-headline-sm font-bold text-sm sm:text-base text-on-surface hover:text-primary-container line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-muted-text mt-1">
                            Size: <span className="font-semibold text-on-surface">{item.size}</span>
                            {item.color && (
                              <>
                                {' '}
                                • Color:{' '}
                                <span className="font-semibold text-on-surface">{item.color}</span>
                              </>
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.size, item.color)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 rounded-lg text-muted-text hover:text-status-sale hover:bg-status-sale/10 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3">
                        <div className="inline-flex items-center border border-border-subtle rounded-lg bg-surface-secondary">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.size,
                                item.color,
                                item.quantity - 1,
                              )
                            }
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-white rounded-l-lg"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.size,
                                item.color,
                                item.quantity + 1,
                              )
                            }
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-white rounded-r-lg"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right tabular-nums">
                          <p className="font-price-md font-bold text-sm sm:text-base text-on-surface">
                            {formatPKR(item.unitPrice * item.quantity)}
                          </p>
                          <p className="text-[11px] text-muted-text">
                            {formatPKR(item.unitPrice)} each
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Sticky Order Summary */}
            <aside className="bg-white rounded-xl border border-border-subtle p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
              <h2 className="font-headline-md font-bold text-lg text-on-surface">
                Order Summary
              </h2>

              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="block text-xs font-semibold text-muted-text uppercase tracking-wider">
                  Promo Code
                </label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-status-success/10 border border-status-success/25 text-xs">
                    <div>
                      <span className="font-bold text-status-success">{appliedCoupon.code}</span>
                      <span className="text-body-text ml-2">
                        (-{formatPKR(cartTotals.discountAmount)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCouponCode}
                      className="text-status-sale font-semibold hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Try WELCOME10 or FIRST500"
                      className="flex-1 px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <button
                      type="submit"
                      disabled={applyingCoupon}
                      className="px-4 py-2 rounded-lg bg-inverse-surface text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60"
                    >
                      {applyingCoupon ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
              </form>

              {/* Breakdown */}
              <div className="space-y-2.5 text-sm border-t border-border-subtle pt-4 tabular-nums">
                <div className="flex justify-between text-body-text">
                  <span>Subtotal</span>
                  <span className="font-semibold text-on-surface">
                    {formatPKR(cartTotals.subtotal)}
                  </span>
                </div>
                {cartTotals.discountAmount > 0 && (
                  <div className="flex justify-between text-status-success">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-semibold">-{formatPKR(cartTotals.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-body-text">
                  <span>Shipping (Pakistan COD)</span>
                  <span className="font-semibold text-on-surface">
                    {cartTotals.shippingFee === 0 ? (
                      <span className="text-status-success">FREE</span>
                    ) : (
                      formatPKR(cartTotals.shippingFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-baseline border-t border-border-subtle pt-3">
                  <span className="font-bold text-on-surface text-base">Total Payable (COD)</span>
                  <span className="font-price-lg font-bold text-xl text-primary-container">
                    {formatPKR(cartTotals.total)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <Link
                  to="/checkout"
                  className="w-full h-12 rounded-lg bg-primary-container hover:bg-primary-hover text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <span>Proceed to Checkout</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>

                {whatsappCartUrl && (
                  <a
                    href={whatsappCartUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 rounded-lg bg-brand-whatsapp hover:opacity-95 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-opacity"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Order Cart via WhatsApp</span>
                  </a>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* You Might Also Like */}
        {suggested.length > 0 && (
          <section className="mt-14 pt-10 border-t border-border-subtle">
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-6">
              You Might Also Like
            </h2>
            <div className="grid product-grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {suggested.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </StorefrontLayout>
  );
}
