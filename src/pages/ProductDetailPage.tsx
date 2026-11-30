import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  fetchProductBySlug,
  fetchProducts,
  fetchReviewsForProduct,
  submitProductReview,
} from '../services/storeBackend';
import { useStore } from '../store/StoreContext';
import { calcDiscountPercent, formatPKR, formatShortDate } from '../lib/format';
import { getEffectiveUnitPrice } from '../lib/cartMath';
import { buildProductWhatsAppUrl } from '../lib/whatsapp';
import { Product, Review } from '../types/database';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { ProductCard } from '../components/storefront/ProductCard';
import { EmptyState, SafeImage, WhatsAppIcon } from '../components/common/CommonUi';

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const {
    settings,
    customer,
    wishlistIds,
    wishlistBounceKey,
    toggleWishlist,
    addToCart,
    setSizeGuideOpen,
    showToast,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [addPulseKey, setAddPulseKey] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'desc' | 'fabric' | 'cod'>('desc');

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    setActiveImageIdx(0);
    setQuantity(1);

    fetchProductBySlug(slug)
      .then(async (prod) => {
        if (!active) return;
        setProduct(prod);
        if (prod) {
          setSelectedSize(prod.sizes[0] || 'M');
          setSelectedColor(prod.colors[0]?.name || 'Default');
          const [revList, allProds] = await Promise.all([
            fetchReviewsForProduct(prod.id),
            fetchProducts(),
          ]);
          if (!active) return;
          setReviews(revList);
          setRelated(allProds.filter((p) => p.id !== prod.id).slice(0, 4));
        }
      })
      .catch(() => {
        if (active) {
          setProduct(null);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <StorefrontLayout>
        <div className="max-w-7xl mx-auto px-4 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-[3/4] rounded-2xl skeleton-shimmer" />
          <div className="space-y-4">
            <div className="h-6 w-1/3 rounded skeleton-shimmer" />
            <div className="h-10 w-3/4 rounded skeleton-shimmer" />
            <div className="h-8 w-1/4 rounded skeleton-shimmer" />
            <div className="h-32 w-full rounded skeleton-shimmer" />
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  if (!product) {
    return (
      <StorefrontLayout>
        <div className="max-w-7xl mx-auto px-4 py-16">
          <EmptyState
            icon="checkroom"
            title={loadError ? "Unable to load product" : "Product not found"}
            description={loadError ? "The product service is temporarily unavailable. Refresh and try again." : "This piece may have sold out or moved to a new collection."}
            action={
              <Link
                to="/category/all"
                className="px-5 py-2.5 rounded-lg bg-primary-container text-white text-sm font-semibold"
              >
                Browse All Products
              </Link>
            }
          />
        </div>
      </StorefrontLayout>
    );
  }

  const images = product.images?.length
    ? product.images
    : [{ id: 'fallback', product_id: product.id, url: '', sort_order: 1 }];
  const currentImg = images[activeImageIdx]?.url || images[0]?.url || '';
  const effectivePrice = getEffectiveUnitPrice(
    product.price,
    product.sale_price,
    product.is_on_sale,
  );
  const discountPct =
    product.is_on_sale && product.sale_price
      ? calcDiscountPercent(product.price, product.sale_price)
      : 0;
  const savings = product.price - effectivePrice;
  const isOutOfStock = product.stock_quantity <= 0;
  const isWishlisted = wishlistIds.includes(product.id);

  const handleAddToCart = () => {
    if (isOutOfStock) {
      showToast('This item is currently out of stock.', 'error');
      return false;
    }
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: images[0]?.url || '',
      size: selectedSize || 'M',
      color: selectedColor || 'Default',
      colorHex: product.colors.find((c) => c.name === selectedColor)?.hex,
      unitPrice: effectivePrice,
      originalPrice: product.price,
      quantity,
      stockQuantity: product.stock_quantity,
    });
    setAddPulseKey((key) => key + 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
    return true;
  };

  const handleBuyNow = () => {
    if (handleAddToCart()) {
      navigate('/checkout');
    }
  };

  const handleWishlist = async () => {
    const res = await toggleWishlist(product.id);
    if (res.requiresAuth) {
      showToast('Please sign in to save items to your wishlist.', 'info');
      navigate('/login?next=' + encodeURIComponent(window.location.pathname));
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) {
      navigate('/login?next=' + encodeURIComponent(window.location.pathname));
      return;
    }
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const created = await submitProductReview({
        productId: product.id,
        userId: customer.id,
        authorName: customer.full_name || 'Verified Buyer',
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviews((prev) => [created, ...prev]);
      setReviewComment('');
      showToast('Thank you! Your review has been published.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const waUrl = buildProductWhatsAppUrl(settings, {
    productName: product.name,
    size: selectedSize,
    color: selectedColor,
    quantity,
    unitPrice: effectivePrice,
  });

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 lg:px-10 py-6 lg:py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted-text flex items-center gap-1.5 mb-5 flex-wrap">
          <Link to="/" className="hover:text-primary-container">Home</Link>
          <span>/</span>
          {product.category && (
            <>
              <Link to={`/category/${product.category.slug}`} className="hover:text-primary-container">
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-on-surface font-medium truncate">{product.name}</span>
        </nav>

        {/* Main 55 / 45 Split */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-start">
          {/* Left Gallery */}
          <div className="space-y-4">
            <div className="product-gallery-stage relative aspect-[3/4] rounded-2xl overflow-hidden bg-surface-container-low border border-border-subtle group">
              <SafeImage
                key={images[activeImageIdx]?.id || activeImageIdx}
                src={currentImg}
                alt={product.name}
                className="product-stage-image w-full h-full object-cover group-hover:scale-[1.035] transition-transform duration-700 ease-out"
              />
              <span className="gallery-wash" aria-hidden="true" />
              {discountPct > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded bg-status-sale text-white text-xs font-bold uppercase tracking-wider">
                  SALE -{discountPct}%
                </span>
              )}
              <button
                type="button"
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:scale-110 transition-transform"
              >
                <span
                  key={wishlistBounceKey}
                  className={`material-symbols-outlined text-[20px] ${
                    isWishlisted ? 'material-symbols-filled text-status-sale animate-pop-bounce' : 'text-on-surface'
                  }`}
                >
                  favorite
                </span>
              </button>
            </div>

            {images.length > 1 && (
              <div className="product-thumb-rail grid grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-current={idx === activeImageIdx ? 'true' : undefined}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-colors ${
                      idx === activeImageIdx
                        ? 'border-primary-container'
                        : 'border-border-subtle hover:border-outline-variant'
                    }`}
                  >
                    <SafeImage
                      src={img.url}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Strip */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-white rounded-xl border border-border-subtle p-3 flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary-container text-[20px]">
                  payments
                </span>
                <div>
                  <p className="text-xs font-bold text-on-surface">Cash on Delivery</p>
                  <p className="text-[11px] text-muted-text">Verified nationwide COD</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-border-subtle p-3 flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary-container text-[20px]">
                  swap_horiz
                </span>
                <div>
                  <p className="text-xs font-bold text-on-surface">7-Day Exchange</p>
                  <p className="text-[11px] text-muted-text">Easy size swap across PK</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-border-subtle p-3 flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary-container text-[20px]">
                  local_shipping
                </span>
                <div>
                  <p className="text-xs font-bold text-on-surface">Fast Dispatch</p>
                  <p className="text-[11px] text-muted-text">3–5 business days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Purchase Info */}
          <div className="space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-primary-container">
                SKU: {product.sku}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-success/10 text-status-success font-semibold">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                Verified COD Available
              </span>
            </div>

            <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1 text-status-warning font-bold">
                <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                  star
                </span>
                <span className="text-on-surface tabular-nums">{product.rating_avg.toFixed(1)}</span>
              </div>
              <span className="text-muted-text">({product.rating_count} reviews)</span>
            </div>

            {/* Price Box */}
            <div className="p-4 rounded-xl bg-surface-secondary border border-border-subtle space-y-1.5">
              <div className="flex items-baseline gap-3 tabular-nums flex-wrap">
                <span className="font-price-lg text-3xl font-bold text-primary-container">
                  {formatPKR(effectivePrice)}
                </span>
                {discountPct > 0 && (
                  <>
                    <span className="text-base text-muted-text line-through">
                      {formatPKR(product.price)}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-status-sale/10 text-status-sale text-xs font-bold">
                      Save {formatPKR(savings)}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs font-medium text-status-success flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-status-success" />
                {isOutOfStock
                  ? 'Currently out of stock'
                  : `In Stock (${product.stock_quantity} left) — Dispatches within 24h`}
              </p>
            </div>

            {/* Color Swatches */}
            {product.colors.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-text mb-2">
                  Color: <span className="text-on-surface">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      title={c.name}
                      className={`w-9 h-9 rounded-full border-2 transition-all ${
                        selectedColor === c.name
                          ? 'border-primary-container ring-2 ring-primary-fixed scale-105'
                          : 'border-white shadow-sm'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-text">
                  Select Size: <span className="text-on-surface">{selectedSize}</span>
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary-container hover:underline"
                  >
                    <span className="material-symbols-outlined text-[15px]">straighten</span>
                    <span>Size Guide</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[44px] h-11 px-3 rounded-lg text-sm font-semibold border transition-colors ${
                      isOutOfStock
                        ? 'opacity-40 line-through cursor-not-allowed bg-surface-secondary'
                        : selectedSize === sz
                          ? 'border-primary-container bg-primary-container text-white shadow-xs'
                          : 'border-border-subtle bg-white text-on-surface hover:border-primary-container'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-text">Quantity</p>
                <p className="text-[11px] text-muted-text">COD nationwide dispatch</p>
              </div>
              <div className="inline-flex items-center border border-border-subtle rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-on-surface hover:bg-surface-secondary"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stock_quantity), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-on-surface hover:bg-surface-secondary"
                >
                  +
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`w-full h-12 rounded-lg disabled:bg-muted-text/40 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors ${
                  justAdded ? 'bg-status-success hover:bg-status-success' : 'bg-primary-container hover:bg-primary-hover'
                }`}
              >
                <span
                  key={addPulseKey}
                  className={`material-symbols-outlined text-[20px] ${justAdded ? 'animate-add-success' : 'animate-add-cart-pulse'}`}
                >
                  {justAdded ? 'check' : 'shopping_bag'}
                </span>
                <span>
                  {isOutOfStock
                    ? 'Out of Stock'
                    : justAdded
                      ? 'Added to Cart'
                      : `Add to Cart — ${formatPKR(effectivePrice * quantity)}`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="w-full h-12 rounded-lg border-2 border-primary-container text-primary-container hover:bg-primary-fixed/40 disabled:opacity-40 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">local_shipping</span>
                <span>Buy Now — Cash on Delivery</span>
              </button>

              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 rounded-lg bg-brand-whatsapp hover:opacity-95 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-opacity"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>Order via WhatsApp</span>
                </a>
              )}
            </div>

            {/* Accordions */}
            <div className="border border-border-subtle rounded-xl divide-y divide-border-subtle bg-white overflow-hidden">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'desc' ? 'fabric' : 'desc')}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left font-semibold text-sm text-on-surface"
                >
                  <span>Product Description</span>
                  <span className="material-symbols-outlined text-[20px]">
                    {openAccordion === 'desc' ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {openAccordion === 'desc' && (
                  <div className="px-4 pb-4 text-sm text-body-text leading-relaxed">
                    {product.description}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'fabric' ? 'desc' : 'fabric')}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left font-semibold text-sm text-on-surface"
                >
                  <span>Fabric & Care Details</span>
                  <span className="material-symbols-outlined text-[20px]">
                    {openAccordion === 'fabric' ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {openAccordion === 'fabric' && (
                  <div className="px-4 pb-4 text-sm text-body-text leading-relaxed">
                    {product.details || '100% Combed Pakistani Cotton • Pre-shrunk'}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'cod' ? 'desc' : 'cod')}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left font-semibold text-sm text-on-surface"
                >
                  <span>Pakistan Delivery & COD Policy</span>
                  <span className="material-symbols-outlined text-[20px]">
                    {openAccordion === 'cod' ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {openAccordion === 'cod' && (
                  <div className="px-4 pb-4 text-sm text-body-text leading-relaxed">
                    Free nationwide shipping on orders above {formatPKR(settings.free_shipping_min)}; flat{' '}
                    {formatPKR(settings.shipping_fee)} otherwise. Delivered via TCS / Leopards COD in 3–5 business days across Karachi, Lahore, Islamabad, and all major cities.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Verified Reviews + Write Review */}
        <section className="mt-14 pt-10 border-t border-border-subtle">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
            <div className="space-y-4">
              <h2 className="font-headline-lg text-headline-lg text-on-surface">
                Customer Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-muted-text">
                  No reviews yet. Be the first verified buyer to review this item.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white rounded-xl border border-border-subtle p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-on-surface">{rev.author_name}</span>
                        <span className="text-xs text-muted-text">
                          {formatShortDate(rev.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 text-status-warning">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <span
                            key={idx}
                            className="material-symbols-outlined material-symbols-filled text-[15px]"
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <p className="text-sm text-body-text">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-4">
              <h3 className="font-headline-sm font-bold text-base text-on-surface">
                Write a Review
              </h3>
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-text mb-1">
                    Rating
                  </label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1"
                        aria-label={`Rate ${star} stars`}
                      >
                        <span
                          className={`material-symbols-outlined text-[22px] ${
                            star <= reviewRating
                              ? 'material-symbols-filled text-status-warning'
                              : 'text-outline-variant'
                          }`}
                        >
                          star
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-text mb-1">
                    Your Feedback
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share how the fabric, sizing, and COD delivery felt..."
                    className="w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {customer
                    ? submittingReview
                      ? 'Submitting...'
                      : 'Submit Review'
                    : 'Sign In to Review'}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Complete the Look */}
        {related.length > 0 && (
          <section className="mt-14 pt-10 border-t border-border-subtle">
            <div className="flex items-end justify-between mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
                  Curated Ensemble
                </p>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">
                  Complete the Look
                </h2>
              </div>
              <Link
                to="/category/all"
                className="text-sm font-semibold text-primary-container hover:underline"
              >
                Explore All
              </Link>
            </div>
            <div className="grid product-grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </StorefrontLayout>
  );
}
