import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPKR, calcDiscountPercent, escapeCsvCell, slugify } from './format.ts';
import { isValidPakistanPhone, normalizePakistanPhone } from './phone.ts';
import {
  calculateCartTotals,
  canTransitionOrderStatus,
  evaluateCoupon,
  getEffectiveUnitPrice,
} from './cartMath.ts';
import { buildWhatsAppHref, interpolateWhatsAppTemplate } from './whatsapp.ts';
import type { Coupon } from '../types/database.ts';

test('formatPKR formats PKR integers cleanly', () => {
  assert.equal(formatPKR(2499), 'Rs. 2,499');
  assert.equal(formatPKR(0), 'Rs. 0');
  assert.equal(formatPKR(12500.4), 'Rs. 12,500');
});

test('calcDiscountPercent calculates rounded discount percentage', () => {
  assert.equal(calcDiscountPercent(4800, 3499), 27);
  assert.equal(calcDiscountPercent(2000, null), 0);
  assert.equal(calcDiscountPercent(2000, 2500), 0);
});

test('escapeCsvCell guards formula injection', () => {
  assert.equal(escapeCsvCell('=CMD()'), `"'=CMD()"`);
  assert.equal(escapeCsvCell('Hamza, "Lahore"'), `"Hamza, ""Lahore"""`);
});

test('slugify generates clean lowercase slugs', () => {
  assert.equal(slugify('Premium Heavyweight Hoodie!'), 'premium-heavyweight-hoodie');
});

test('Pakistani phone validation and normalization', () => {
  assert.equal(isValidPakistanPhone('0300-1234567'), true);
  assert.equal(isValidPakistanPhone('03219876543'), true);
  assert.equal(isValidPakistanPhone('042-1234567'), false);
  assert.equal(isValidPakistanPhone('+92 300 1234567'), false);
  assert.equal(normalizePakistanPhone('0300-1234567'), '923001234567');
  assert.equal(normalizePakistanPhone('+92 321 9876543'), '923219876543');
});

test('coupon evaluation supports percentage, fixed, expiry, min order, and usage limit', () => {
  const pctCoupon: Coupon = {
    id: '1',
    code: 'WELCOME10',
    type: 'percentage',
    value: 10,
    min_order_amount: 1500,
    expires_at: null,
    usage_limit: 100,
    used_count: 5,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  const validPct = evaluateCoupon(pctCoupon, 2000);
  assert.equal(validPct.valid, true);
  assert.equal(validPct.discount, 200);

  const belowMin = evaluateCoupon(pctCoupon, 1200);
  assert.equal(belowMin.valid, false);
  assert.equal(belowMin.discount, 0);

  const fixedCoupon: Coupon = {
    ...pctCoupon,
    code: 'FLAT500',
    type: 'fixed',
    value: 500,
  };
  const validFixed = evaluateCoupon(fixedCoupon, 2000);
  assert.equal(validFixed.valid, true);
  assert.equal(validFixed.discount, 500);

  const expired = evaluateCoupon(
    { ...pctCoupon, expires_at: '2020-01-01T00:00:00Z' },
    5000,
    new Date('2026-01-01T00:00:00Z'),
  );
  assert.equal(expired.valid, false);

  const maxed = evaluateCoupon({ ...pctCoupon, usage_limit: 5, used_count: 5 }, 5000);
  assert.equal(maxed.valid, false);
});

test('calculateCartTotals enforces free_shipping_min and shipping_fee correctly', () => {
  const lowCart = calculateCartTotals([{ unitPrice: 1500, quantity: 1 }], 0, 2000, 200);
  assert.equal(lowCart.subtotal, 1500);
  assert.equal(lowCart.shippingFee, 200);
  assert.equal(lowCart.total, 1700);
  assert.equal(lowCart.isFreeShipping, false);
  assert.equal(lowCart.amountToFreeShipping, 500);

  const freeCart = calculateCartTotals([{ unitPrice: 2500, quantity: 1 }], 0, 2000, 200);
  assert.equal(freeCart.shippingFee, 0);
  assert.equal(freeCart.total, 2500);
  assert.equal(freeCart.isFreeShipping, true);

  // Discount pushes net subtotal below 2000 threshold -> shipping fee applies
  const discountedBelowThreshold = calculateCartTotals([{ unitPrice: 2100, quantity: 1 }], 300, 2000, 200);
  assert.equal(discountedBelowThreshold.shippingFee, 200);
  assert.equal(discountedBelowThreshold.total, 2000);
});

test('getEffectiveUnitPrice picks valid sale_price only when on sale', () => {
  assert.equal(getEffectiveUnitPrice(4000, 2999, true), 2999);
  assert.equal(getEffectiveUnitPrice(4000, 2999, false), 4000);
});

test('order status transitions obey fixed forward sequence and cancellation rule', () => {
  assert.equal(canTransitionOrderStatus('pending', 'confirmed'), true);
  assert.equal(canTransitionOrderStatus('confirmed', 'shipped'), true);
  assert.equal(canTransitionOrderStatus('shipped', 'pending'), false);
  assert.equal(canTransitionOrderStatus('shipped', 'cancelled'), true);
  assert.equal(canTransitionOrderStatus('delivered', 'cancelled'), false);
});

test('WhatsApp href encodes normalized phone and template text', () => {
  const url = buildWhatsAppHref('0300-1234567', 'Hello World!');
  assert.equal(url, 'https://wa.me/923001234567?text=Hello%20World!');
  assert.equal(buildWhatsAppHref('', 'Hello World!'), '');
  const text = interpolateWhatsAppTemplate('Hi {brand_name}, {total}', {
    brand_name: 'ATELIER PK',
    total: 'Rs. 2,000',
  });
  assert.equal(text, 'Hi ATELIER PK, Rs. 2,000');
});
