export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type CouponType = 'percentage' | 'fixed';
export type AppRole = 'customer' | 'admin';
export type ProductGender = 'men' | 'women' | 'unisex';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: AppRole;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  sort_order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  details: string;
  category_id: string;
  gender: ProductGender;
  price: number;
  sale_price: number | null;
  is_on_sale: boolean;
  sizes: string[];
  colors: ProductColor[];
  stock_quantity: number;
  sku: string;
  is_published: boolean;
  is_new: boolean;
  is_best_seller: boolean;
  rating_avg: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
  category?: Category;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  author_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  address_line: string;
  city: string | null;
  postal_code: string | null;
  is_default: boolean;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  image_url: string | null;
  size: string | null;
  color: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface OrderStatusHistoryEntry {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  changed_by: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address_line: string;
  city: string | null;
  postal_code: string | null;
  subtotal: number;
  shipping_fee: number;
  discount_amount: number;
  total: number;
  coupon_code: string | null;
  payment_method: 'cod';
  status: OrderStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  history?: OrderStatusHistoryEntry[];
}

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  min_order_amount: number;
  expires_at: string | null;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
  created_at: string;
}

export interface Banner {
  id: string;
  image_url: string;
  title: string;
  subtitle: string;
  button_text: string;
  button_link: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface SiteSettings {
  id: 1;
  brand_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  whatsapp_number: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string;
  google_maps_link: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  announcement_text: string;
  announcement_enabled: boolean;
  free_shipping_min: number;
  shipping_fee: number;
  whatsapp_order_template: string;
  admin_whatsapp_number: string | null;
  updated_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  created_at: string;
}

export interface AdminCustomerSummary {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  orders_count: number;
  total_spent: number;
  joined_at: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  size: string;
  color: string;
  colorHex?: string;
  unitPrice: number;
  originalPrice?: number;
  quantity: number;
  stockQuantity: number;
}

export interface PlaceOrderPayload {
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  address_line: string;
  city: string;
  postal_code?: string | null;
  coupon_code?: string | null;
  notes?: string | null;
  items: Array<{
    product_id: string;
    size: string | null;
    color: string | null;
    quantity: number;
  }>;
}
