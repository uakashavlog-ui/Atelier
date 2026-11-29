import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';
import { calcDiscountPercent, formatPKR } from '../../lib/format';
import { getEffectiveUnitPrice } from '../../lib/cartMath';
import { buildProductWhatsAppUrl } from '../../lib/whatsapp';
import { Product } from '../../types/database';
import { SafeImage, WhatsAppIcon } from '../common/CommonUi';

interface ProductCardProps {
  product: Product;
  showHanger?: boolean;
}

export function ProductCard({ product, showHanger = true }: ProductCardProps) {
  const navigate = useNavigate();
  const {
    settings,
    addToCart,
    wishlistIds,
    wishlistBounceKey,
    toggleWishlist,
    showToast,
  } = useStore();

  const [flipped, setFlipped] = useState(false);
  const [swinging, setSwinging] = useState(false);
  const [addPulseKey, setAddPulseKey] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors[0]?.name || 'Default',
  );

  const isWishlisted = wishlistIds.includes(product.id);
  const effectivePrice = getEffectiveUnitPrice(
    product.price,
    product.sale_price,
    product.is_on_sale,
  );
  const discountPct =
    product.is_on_sale && product.sale_price
      ? calcDiscountPercent(product.price, product.sale_price)
      : 0;
  const primaryImage = product.images?.[0]?.url || '';
  const isOutOfStock = product.stock_quantity <= 0;

  const triggerSwing = () => {
    setSwinging(true);
    window.setTimeout(() => setSwinging(false), 650);
  };

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(product.id);
    if (res.requiresAuth) {
      showToast('Sign in to save items to your wishlist.', 'info');
      navigate('/login?next=' + encodeURIComponent(window.location.pathname));
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) {
      showToast('Sorry, this item is currently out of stock.', 'error');
      return;
    }
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: primaryImage,
      size: selectedSize,
      color: selectedColor,
      colorHex: product.colors.find((c) => c.name === selectedColor)?.hex,
      unitPrice: effectivePrice,
      originalPrice: product.price,
      quantity: 1,
      stockQuantity: product.stock_quantity,
    });
    setAddPulseKey((key) => key + 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 850);
  };

  const waUrl = buildProductWhatsAppUrl(settings, {
    productName: product.name,
    size: selectedSize,
    color: selectedColor,
    quantity: 1,
    unitPrice: effectivePrice,
  });

  return (
    <div
      className="group relative flex flex-col items-center transition-transform duration-200 hover:-translate-y-1"
      onMouseEnter={triggerSwing}
    >
      {/* Top-center Hanger Hook SVG */}
      {showHanger && (
        <div
          className="relative z-10 -mb-2.5 flex flex-col items-center pointer-events-none"
          aria-hidden="true"
        >
          <svg
            width="44"
            height="22"
            viewBox="0 0 44 22"
            fill="none"
            className="text-outline-variant group-hover:text-primary-container transition-colors"
          >
            <path
              d="M22 2C24.2 2 26 3.7 26 5.8C26 7.4 24.7 8.4 23.1 9.1L22 9.6V12M22 12L4 20.5H40L22 12Z"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Pivoting Hanging Card Shell with 3D Flip */}
      <div
        className={`w-full hanger-card-pivot ${swinging ? 'is-swinging' : ''} perspective-1000`}
      >
        <div
          className={`relative w-full transition-transform duration-500 preserve-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT FACE */}
          <div
            className={`backface-hidden bg-white rounded-xl border border-border-subtle overflow-hidden shadow-xs group-hover:shadow-lg transition-shadow ${
              flipped ? 'pointer-events-none' : ''
            }`}
          >
            {/* 3:4 Portrait Image Area */}
            <div className="relative aspect-[3/4] bg-surface-container-low overflow-hidden">
              <Link to={`/product/${product.slug}`} className="block w-full h-full">
                <SafeImage
                  src={primaryImage}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  loading="lazy"
                />
              </Link>

              {/* Top-left Badges */}
              <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
                {discountPct > 0 && (
                  <span className="px-2 py-0.5 rounded bg-status-sale text-white text-[10px] font-bold uppercase tracking-wider">
                    SALE -{discountPct}%
                  </span>
                )}
                {product.is_new && discountPct === 0 && (
                  <span className="px-2 py-0.5 rounded bg-primary-container text-white text-[10px] font-bold uppercase tracking-wider">
                    NEW
                  </span>
                )}
                {product.is_best_seller && discountPct === 0 && !product.is_new && (
                  <span className="px-2 py-0.5 rounded bg-on-surface text-white text-[10px] font-bold uppercase tracking-wider">
                    BEST SELLER
                  </span>
                )}
                {isOutOfStock && (
                  <span className="px-2 py-0.5 rounded bg-on-surface/85 text-white text-[10px] font-bold uppercase tracking-wider">
                    OUT OF STOCK
                  </span>
                )}
              </div>

              {/* Top-right Wishlist Heart + Quick Flip Trigger */}
              <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={handleWishlistClick}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs shadow-sm flex items-center justify-center text-on-surface hover:scale-110 transition-transform"
                >
                  <span
                    key={wishlistBounceKey}
                    className={`material-symbols-outlined text-[18px] ${
                      isWishlisted ? 'material-symbols-filled text-status-sale animate-pop-bounce' : ''
                    }`}
                  >
                    favorite
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    triggerSwing();
                    setFlipped(true);
                  }}
                  aria-label={`Quick view ${product.name}`}
                  title="Quick View & Size Select"
                  className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs shadow-sm flex items-center justify-center text-on-surface hover:text-primary-container hover:scale-110 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">360</span>
                </button>
              </div>
            </div>

            {/* Product Details */}
            <div className="p-3 sm:p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-text">
                <span className="truncate uppercase tracking-wide font-medium">
                  {product.category?.name || product.gender}
                </span>
                <span className="inline-flex items-center gap-0.5 text-on-surface font-semibold shrink-0 tabular-nums">
                  <span className="material-symbols-outlined material-symbols-filled text-[13px] text-status-warning">
                    star
                  </span>
                  {product.rating_avg.toFixed(1)}
                  <span className="text-muted-text font-normal">({product.rating_count})</span>
                </span>
              </div>

              <Link
                to={`/product/${product.slug}`}
                className="block font-headline-sm text-sm font-semibold text-on-surface hover:text-primary-container transition-colors line-clamp-1"
              >
                {product.name}
              </Link>

              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-price-md text-base font-bold text-primary-container">
                  {formatPKR(effectivePrice)}
                </span>
                {discountPct > 0 && (
                  <span className="text-xs text-muted-text line-through">
                    {formatPKR(product.price)}
                  </span>
                )}
              </div>

              {/* Quick Actions */}
              <div className="pt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  disabled={isOutOfStock}
                  className={`flex-1 h-9 px-2.5 rounded-lg disabled:bg-muted-text/40 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                    justAdded ? 'bg-status-success hover:bg-status-success' : 'bg-primary-container hover:bg-primary-hover'
                  }`}
                >
                  <span
                    key={addPulseKey}
                    className={`material-symbols-outlined text-[15px] ${justAdded ? 'animate-add-success' : 'animate-add-cart-pulse'}`}
                  >
                    {justAdded ? 'check' : 'shopping_bag'}
                  </span>
                  <span>{isOutOfStock ? 'Sold Out' : justAdded ? 'Added' : 'Add'}</span>
                </button>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Order ${product.name} on WhatsApp`}
                    title="Order via WhatsApp"
                    className="h-9 w-9 rounded-lg bg-brand-whatsapp hover:opacity-90 text-white flex items-center justify-center shrink-0 transition-opacity"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* BACK FACE (3D Flip Quick View) */}
          <div
            className={`absolute inset-0 backface-hidden rotate-y-180 bg-white rounded-xl border-2 border-primary-container shadow-xl p-3.5 flex flex-col justify-between ${
              !flipped ? 'pointer-events-none' : ''
            }`}
          >
            <div className="space-y-3 overflow-y-auto">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-primary-container">
                    Quick Pick
                  </p>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface line-clamp-2">
                    {product.name}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  aria-label="Flip back to product image"
                  className="p-1 rounded-lg bg-surface-secondary text-muted-text hover:text-on-surface shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-base font-bold text-primary-container">
                  {formatPKR(effectivePrice)}
                </span>
                <span className="text-[11px] text-status-success font-medium">
                  {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}
                </span>
              </div>

              {/* Sizes */}
              <div>
                <p className="text-[11px] font-semibold text-muted-text uppercase mb-1.5">
                  Size: <span className="text-on-surface">{selectedSize}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[34px] h-8 px-2 rounded-md text-xs font-semibold border transition-colors ${
                        selectedSize === sz
                          ? 'border-primary-container bg-primary-container text-white'
                          : 'border-border-subtle bg-surface-secondary text-on-surface hover:border-primary-container'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              {product.colors.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-muted-text uppercase mb-1.5">
                    Color: <span className="text-on-surface">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        title={c.name}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          selectedColor === c.name
                            ? 'border-primary-container scale-110 ring-2 ring-primary-fixed'
                            : 'border-white shadow-xs'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-border-subtle">
              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={isOutOfStock}
                key={addPulseKey}
                className="w-full h-9 rounded-lg bg-primary-container hover:bg-primary-hover disabled:bg-muted-text/40 text-white text-xs font-semibold transition-colors animate-add-cart-pulse"
              >
                Add {selectedSize} to Bag
              </button>
              <Link
                to={`/product/${product.slug}`}
                className="w-full h-8 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-secondary flex items-center justify-center"
              >
                Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
