import { CartItem, Order, SiteSettings } from '../types/database';
import { formatPKR } from './format';
import { normalizePakistanPhone } from './phone';

export function buildWhatsAppHref(phoneDigitsOrLocal: string | null | undefined, message: string): string {
  const normalized = normalizePakistanPhone(phoneDigitsOrLocal);
  if (!normalized) return '';
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function interpolateWhatsAppTemplate(
  template: string,
  vars: Record<string, string>,
): string {
  let result = template;
  for (const [key, val] of Object.entries(vars)) {
    result = result.replaceAll(`{${key}}`, val);
  }
  return result;
}

export function buildProductWhatsAppUrl(
  settings: SiteSettings,
  params: {
    productName: string;
    size?: string | null;
    color?: string | null;
    quantity: number;
    unitPrice: number;
  },
): string {
  if (!settings.whatsapp_number?.trim()) return '';
  const brand = settings.brand_name?.trim() || 'Atelier PK';
  const variantBits = [params.size ? `Size: ${params.size}` : '', params.color ? `Color: ${params.color}` : '']
    .filter(Boolean)
    .join(', ');
  const itemLine = `• ${params.productName}${variantBits ? ` (${variantBits})` : ''} x${params.quantity} — ${formatPKR(params.unitPrice * params.quantity)}`;
  const total = formatPKR(params.unitPrice * params.quantity);
  const baseTemplate =
    settings.whatsapp_order_template?.trim() ||
    `Hello {brand_name}, I want to order:\n{items}\nTotal: {total}`;

  const text = interpolateWhatsAppTemplate(baseTemplate, {
    brand_name: brand,
    items: itemLine,
    total,
    name: '[Your Name]',
    phone: '[Your Phone]',
    address: '[Delivery Address]',
    city: '[City]',
    order_number: 'Direct Inquiry',
    product_name: params.productName,
    size: params.size || 'Standard',
    color: params.color || 'Default',
    price: String(params.unitPrice),
  });
  return buildWhatsAppHref(settings.whatsapp_number, text);
}

export function buildCartWhatsAppUrl(
  settings: SiteSettings,
  items: CartItem[],
  totalAmount: number,
): string {
  if (!settings.whatsapp_number?.trim() || items.length === 0) return '';
  const brand = settings.brand_name?.trim() || 'Atelier PK';
  const itemLines = items
    .map(
      (item) =>
        `• ${item.name} (${[item.size, item.color].filter(Boolean).join(', ')}) x${item.quantity} — ${formatPKR(item.unitPrice * item.quantity)}`,
    )
    .join('\n');
  const text = `Hello ${brand}, I want to order from my bag:\n${itemLines}\nTotal (incl. shipping/discounts): ${formatPKR(totalAmount)}\nPayment: Cash on Delivery`;
  return buildWhatsAppHref(settings.whatsapp_number, text);
}

export function buildOrderConfirmationWhatsAppUrl(
  settings: SiteSettings,
  order: Order,
): string {
  if (!settings.whatsapp_number?.trim()) return '';
  const brand = settings.brand_name?.trim() || 'Atelier PK';
  const itemLines = (order.items || [])
    .map(
      (item) =>
        `• ${item.product_name} (${[item.size, item.color].filter(Boolean).join(', ')}) x${item.quantity} — ${formatPKR(item.line_total)}`,
    )
    .join('\n');
  const text = `Hello ${brand}, please confirm my COD order:\nOrder #: ${order.order_number}\n${itemLines}\nTotal: ${formatPKR(order.total)}\nName: ${order.customer_name}\nPhone: ${order.customer_phone}\nAddress: ${order.address_line}, ${order.city}`;
  return buildWhatsAppHref(settings.whatsapp_number, text);
}

export function buildAdminStatusWhatsAppUrl(
  settings: SiteSettings,
  order: Order,
): string {
  if (!order.customer_phone?.trim()) return '';
  const brand = settings.brand_name?.trim() || 'Atelier PK';
  const statusUpper = order.status.toUpperCase();
  const text = `Assalam-o-Alaikum ${order.customer_name}, update from ${brand} regarding your COD order #${order.order_number}: Status is now ${statusUpper}. Total: ${formatPKR(order.total)}. Thank you for shopping with us!`;
  return buildWhatsAppHref(order.customer_phone, text);
}
