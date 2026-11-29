import { CartItem, Coupon, OrderStatus } from '../types/database';
import { ORDER_STATUS_SEQUENCE } from './constants';

export interface CouponValidationResult {
  valid: boolean;
  discount: number;
  message: string;
}

export function getEffectiveUnitPrice(price: number, salePrice: number | null, isOnSale: boolean): number {
  if (isOnSale && salePrice !== null && salePrice > 0 && salePrice < price) {
    return salePrice;
  }
  return price;
}

export function evaluateCoupon(
  coupon: Coupon | null | undefined,
  subtotal: number,
  now: Date = new Date(),
): CouponValidationResult {
  if (!coupon) {
    return { valid: false, discount: 0, message: 'Coupon code not found.' };
  }
  if (!coupon.is_active) {
    return { valid: false, discount: 0, message: 'This coupon is currently inactive.' };
  }
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now.getTime()) {
    return { valid: false, discount: 0, message: 'This coupon has expired.' };
  }
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
    return { valid: false, discount: 0, message: 'This coupon usage limit has been reached.' };
  }
  if (subtotal < coupon.min_order_amount) {
    return {
      valid: false,
      discount: 0,
      message: `Minimum order of Rs. ${coupon.min_order_amount.toLocaleString('en-PK')} required.`,
    };
  }

  let discount = 0;
  if (coupon.type === 'percentage') {
    const pct = Math.min(100, Math.max(0, coupon.value));
    discount = Math.round((subtotal * pct) / 100);
  } else {
    discount = Math.round(Math.min(subtotal, Math.max(0, coupon.value)));
  }

  return {
    valid: true,
    discount,
    message: `Coupon ${coupon.code} applied! You saved Rs. ${discount.toLocaleString('en-PK')}.`,
  };
}

export interface CartTotals {
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  amountToFreeShipping: number;
  freeShippingProgressPct: number;
  isFreeShipping: boolean;
}

export function calculateCartTotals(
  items: Pick<CartItem, 'unitPrice' | 'quantity'>[],
  discountAmount: number,
  freeShippingMin: number,
  standardShippingFee: number,
): CartTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPrice) * Math.max(0, item.quantity),
    0,
  );
  const clampedDiscount = Math.max(0, Math.min(subtotal, Math.round(discountAmount)));
  const netSubtotal = Math.max(0, subtotal - clampedDiscount);
  const isFreeShipping = subtotal === 0 || netSubtotal >= freeShippingMin;
  const shippingFee = subtotal === 0 ? 0 : isFreeShipping ? 0 : Math.max(0, standardShippingFee);
  const total = netSubtotal + shippingFee;
  const amountToFreeShipping = isFreeShipping ? 0 : Math.max(0, freeShippingMin - netSubtotal);
  const freeShippingProgressPct =
    freeShippingMin <= 0 ? 100 : Math.min(100, Math.round((netSubtotal / freeShippingMin) * 100));

  return {
    subtotal,
    discountAmount: clampedDiscount,
    shippingFee,
    total,
    amountToFreeShipping,
    freeShippingProgressPct,
    isFreeShipping,
  };
}

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return true;
  if (from === 'delivered' || from === 'cancelled') return false;
  if (to === 'cancelled') return true;
  const fromIdx = ORDER_STATUS_SEQUENCE.indexOf(from);
  const toIdx = ORDER_STATUS_SEQUENCE.indexOf(to);
  return fromIdx >= 0 && toIdx > fromIdx;
}
