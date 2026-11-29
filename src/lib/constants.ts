import { OrderStatus } from '../types/database';

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Peshawar',
  'Quetta',
  'Other',
] as const;

export const ORDER_STATUS_SEQUENCE: Exclude<OrderStatus, 'cancelled'>[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
];

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  pending: {
    label: 'Pending',
    badgeClass: 'bg-status-warning/15 text-status-warning',
    dotClass: 'bg-status-warning',
  },
  confirmed: {
    label: 'Confirmed',
    badgeClass: 'bg-secondary-container/25 text-secondary',
    dotClass: 'bg-secondary',
  },
  processing: {
    label: 'Processing',
    badgeClass: 'bg-secondary-fixed text-on-secondary-fixed-variant',
    dotClass: 'bg-secondary',
  },
  shipped: {
    label: 'Shipped',
    badgeClass: 'bg-primary-fixed text-primary-container',
    dotClass: 'bg-primary-container',
  },
  delivered: {
    label: 'Delivered',
    badgeClass: 'bg-status-success/15 text-status-success',
    dotClass: 'bg-status-success',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-status-sale/15 text-status-sale',
    dotClass: 'bg-status-sale',
  },
};

export const LOCAL_IMAGES = {
  heroCampaign: '/src/assets/images/hero_streetwear_campaign_1795971341887.jpg',
  hoodieCobalt: '/src/assets/images/product_cobalt_hoodie_1795971341793.jpg',
  cargoCharcoal: '/src/assets/images/product_charcoal_cargo_1795971342519.jpg',
  capTwill: '/src/assets/images/product_twill_cap_1795971342173.jpg',
  sneakersRunner: '/src/assets/images/product_runner_sneakers_1795971342999.jpg',
  bomberBlack: '/src/assets/images/product_bomber_jacket_1795971343715.jpg',
} as const;

export const DEFAULT_SIZE_GUIDE = [
  { size: 'XS', chest: '36"', length: '26"', shoulder: '17"' },
  { size: 'S', chest: '38"', length: '27"', shoulder: '18"' },
  { size: 'M', chest: '40"', length: '28"', shoulder: '19"' },
  { size: 'L', chest: '42"', length: '29"', shoulder: '20"' },
  { size: 'XL', chest: '44"', length: '30"', shoulder: '21"' },
  { size: 'XXL', chest: '46"', length: '31"', shoulder: '22"' },
];
