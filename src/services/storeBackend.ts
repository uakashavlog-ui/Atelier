import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  Address,
  AdminCustomerSummary,
  Banner,
  Category,
  Coupon,
  Order,
  OrderStatus,
  PlaceOrderPayload,
  Product,
  Profile,
  Review,
  SiteSettings,
} from '../types/database';
import {
  calculateCartTotals,
  canTransitionOrderStatus,
  evaluateCoupon,
  getEffectiveUnitPrice,
} from '../lib/cartMath';
import { normalizePakistanPhone } from '../lib/phone';
import { slugify } from '../lib/format';
import {
  SEED_ADDRESSES,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_PROFILES,
  SEED_REVIEWS,
  SEED_SETTINGS,
} from './seedData';

const STORAGE_KEY = 'pk_fashion_store_db_v1';

interface LocalDbState {
  settings: SiteSettings;
  categories: Category[];
  banners: Banner[];
  products: Product[];
  reviews: Review[];
  coupons: Coupon[];
  orders: Order[];
  profiles: Profile[];
  addresses: Address[];
  wishlist: Array<{ id: string; user_id: string; product_id: string; created_at: string }>;
  newsletter: string[];
  orderSeq: number;
}

function getDefaultDb(): LocalDbState {
  return {
    settings: { ...SEED_SETTINGS },
    categories: structuredClone(SEED_CATEGORIES),
    banners: structuredClone(SEED_BANNERS),
    products: structuredClone(SEED_PRODUCTS),
    reviews: structuredClone(SEED_REVIEWS),
    coupons: structuredClone(SEED_COUPONS),
    orders: structuredClone(SEED_ORDERS),
    profiles: structuredClone(SEED_PROFILES),
    addresses: structuredClone(SEED_ADDRESSES),
    wishlist: [{ id: 'w-1', user_id: 'cust-1', product_id: 'prod-4', created_at: new Date().toISOString() }],
    newsletter: [],
    orderSeq: 848,
  };
}

function readDb(): LocalDbState {
  throw new Error('Supabase is not configured. Connect the Atelier Supabase project to load store data.');
}

function writeDb(_state: LocalDbState): void {
  throw new Error('Local mock storage is disabled. All store data must be saved to Supabase.');
}

function hydrateProducts(products: Product[], categories: Category[]): Product[] {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  return products.map((p) => ({
    ...p,
    category: catMap.get(p.category_id),
    images: [...(p.images || [])].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single();
  if (error) throw new Error(error.message);
  return data as SiteSettings;
}
export async function updateSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', 1)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  const db = readDb();
  db.settings = {
    ...db.settings,
    ...patch,
    id: 1,
    updated_at: new Date().toISOString(),
  };
  writeDb(db);
  return db.settings;
}

export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  let query = supabase.from('categories').select('*').order('sort_order', { ascending: true });
  if (!includeInactive) query = query.eq('is_active', true);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Category[];
}
export async function fetchBanners(includeInactive = false): Promise<Banner[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  let query = supabase.from('banners').select('*').order('sort_order', { ascending: true });
  if (!includeInactive) query = query.eq('is_active', true);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Banner[];
}
export interface ProductQueryParams {
  categorySlug?: string;
  search?: string;
  sizes?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popularity' | 'rating';
  includeUnpublished?: boolean;
}

export async function fetchProducts(params: ProductQueryParams = {}): Promise<Product[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  let query = supabase.from('products').select('*, images:product_images(*), category:categories(*)');
  if (!params.includeUnpublished) query = query.eq('is_published', true);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const categories = await fetchCategories(Boolean(params.includeUnpublished));
  return applyLocalProductFilters((data ?? []) as Product[], params, categories);
}
export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('products')
    .select('*, images:product_images(*), category:categories(*)')
    .eq('slug', slug).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Product | null) ?? null;
}
export async function fetchReviewsForProduct(productId: string): Promise<Review[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('reviews').select('*')
    .eq('product_id', productId).eq('is_approved', true).order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Review[];
}
export async function fetchRecentApprovedReviews(): Promise<Review[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('reviews').select('*')
    .eq('is_approved', true).order('created_at', { ascending: false }).limit(6);
  if (error) throw new Error(error.message);
  return (data ?? []) as Review[];
}
export async function submitProductReview(params: {
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        product_id: params.productId,
        user_id: params.userId,
        author_name: params.authorName,
        rating: params.rating,
        comment: params.comment,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Review;
  }
  const db = readDb();
  const review: Review = {
    id: `rev-${Date.now()}`,
    product_id: params.productId,
    user_id: params.userId,
    author_name: params.authorName,
    rating: params.rating,
    comment: params.comment,
    is_approved: true,
    created_at: new Date().toISOString(),
  };
  db.reviews.unshift(review);
  const prod = db.products.find((p) => p.id === params.productId);
  if (prod) {
    const productReviews = db.reviews.filter((r) => r.product_id === params.productId && r.is_approved);
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    prod.rating_count = productReviews.length;
    prod.rating_avg = Number((sum / Math.max(1, productReviews.length)).toFixed(1));
  }
  writeDb(db);
  return review;
}

export async function validateCouponRpc(code: string, subtotal: number) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { valid: false, discount: 0, message: 'Please enter a coupon code.' };
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.rpc('validate_coupon', {
    p_code: normalized, p_subtotal: subtotal,
  });
  if (error) throw new Error(error.message);
  return data as { valid: boolean; discount: number; message: string };
}
export async function placeOrderRpc(
  payload: PlaceOrderPayload,
  userId: string | null = null,
): Promise<Order> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('place_order', { payload });
    if (error) throw new Error(error.message);
    const orderResult = data as { order_number: string };
    const created = await fetchOrderPublic(orderResult.order_number, payload.customer_phone);
    if (!created) throw new Error('Order was created, but its confirmation could not be loaded.');
    return created;
  }

  const db = readDb();
  if (!payload.items || payload.items.length === 0) {
    throw new Error('Your cart is empty.');
  }

  const builtItems: NonNullable<Order['items']> = [];
  for (const line of payload.items) {
    const product = db.products.find((p) => p.id === line.product_id && p.is_published);
    if (!product) {
      throw new Error('One of the selected products is no longer available.');
    }
    if (product.stock_quantity < line.quantity) {
      throw new Error(`Insufficient stock for "${product.name}". Only ${product.stock_quantity} left.`);
    }
    const unitPrice = getEffectiveUnitPrice(product.price, product.sale_price, product.is_on_sale);
    builtItems.push({
      id: `oi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      order_id: '',
      product_id: product.id,
      product_name: product.name,
      image_url: product.images?.[0]?.url ?? null,
      size: line.size,
      color: line.color,
      quantity: line.quantity,
      unit_price: unitPrice,
      line_total: unitPrice * line.quantity,
    });
  }

  const subtotal = builtItems.reduce((sum, i) => sum + i.line_total, 0);
  let discountAmount = 0;
  let appliedCoupon: Coupon | undefined;
  if (payload.coupon_code?.trim()) {
    const coupon = db.coupons.find(
      (c) => c.code.toUpperCase() === payload.coupon_code!.trim().toUpperCase(),
    );
    const couponCheck = evaluateCoupon(coupon, subtotal);
    if (!couponCheck.valid) {
      throw new Error(couponCheck.message);
    }
    discountAmount = couponCheck.discount;
    appliedCoupon = coupon;
  }

  const totals = calculateCartTotals(
    builtItems.map((i) => ({ unitPrice: i.unit_price, quantity: i.quantity })),
    discountAmount,
    db.settings.free_shipping_min,
    db.settings.shipping_fee,
  );

  // Decrement stock & increment coupon
  for (const line of payload.items) {
    const prod = db.products.find((p) => p.id === line.product_id);
    if (prod) {
      prod.stock_quantity = Math.max(0, prod.stock_quantity - line.quantity);
    }
  }
  if (appliedCoupon) {
    appliedCoupon.used_count += 1;
  }

  const seq = db.orderSeq++;
  const year = new Date().getFullYear();
  const orderNumber = `PK-${year}-${String(seq).padStart(5, '0')}`;
  const orderId = `ord-${Date.now()}`;
  const now = new Date().toISOString();

  builtItems.forEach((item) => {
    item.order_id = orderId;
  });

  const newOrder: Order = {
    id: orderId,
    order_number: orderNumber,
    user_id: userId,
    customer_name: payload.customer_name.trim(),
    customer_phone: payload.customer_phone.trim(),
    customer_email: payload.customer_email?.trim() || null,
    address_line: payload.address_line.trim(),
    city: payload.city,
    postal_code: payload.postal_code?.trim() || null,
    subtotal: totals.subtotal,
    shipping_fee: totals.shippingFee,
    discount_amount: totals.discountAmount,
    total: totals.total,
    coupon_code: appliedCoupon ? appliedCoupon.code : null,
    payment_method: 'cod',
    status: 'pending',
    notes: payload.notes?.trim() || null,
    created_at: now,
    updated_at: now,
    items: builtItems,
    history: [
      {
        id: `oh-${Date.now()}`,
        order_id: orderId,
        status: 'pending',
        note: 'Cash on Delivery order placed via storefront checkout',
        changed_by: userId,
        created_at: now,
      },
    ],
  };

  db.orders.unshift(newOrder);
  writeDb(db);
  return newOrder;
}

export async function fetchOrderPublic(orderNumber: string, phone: string): Promise<Order | null> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.rpc('get_order_public', {
    p_order_number: orderNumber.trim(), p_phone: phone.trim(),
  });
  if (error) throw new Error(error.message);
  if (!data) return null;
  const result = data as { order?: Order; items?: Order['items']; history?: Order['history'] };
  if (!result.order) return null;
  return { ...result.order, items: result.items ?? [], history: result.history ?? [] };
}
export async function fetchCustomerOrders(userId: string): Promise<Order[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('orders')
    .select('*, items:order_items(*), history:order_status_history(*)')
    .eq('user_id', userId).order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Order[];
}
export async function fetchOrderByNumberForUser(orderNumber: string): Promise<Order | null> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const clean = orderNumber.replace(/^#/, '').toUpperCase();
  const { data, error } = await supabase.from('orders')
    .select('*, items:order_items(*), history:order_status_history(*)')
    .eq('order_number', clean).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Order | null) ?? null;
}
export async function subscribeNewsletter(email: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('newsletter_subscribers')
    .upsert({ email: email.trim().toLowerCase() }, { onConflict: 'email', ignoreDuplicates: true });
  if (error) throw new Error(error.message);
}
export async function fetchWishlistIds(userId: string): Promise<string[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('wishlist_items').select('product_id').eq('user_id', userId);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row: { product_id: string }) => row.product_id);
}
export async function toggleWishlistDb(userId: string, productId: string): Promise<string[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data: existing, error: lookupError } = await supabase.from('wishlist_items')
    .select('id').eq('user_id', userId).eq('product_id', productId).maybeSingle();
  if (lookupError) throw new Error(lookupError.message);
  const mutation = existing?.id
    ? await supabase.from('wishlist_items').delete().eq('id', existing.id)
    : await supabase.from('wishlist_items').insert({ user_id: userId, product_id: productId });
  if (mutation.error) throw new Error(mutation.error.message);
  return fetchWishlistIds(userId);
}
export async function fetchAddresses(userId: string): Promise<Address[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('addresses').select('*')
    .eq('user_id', userId).order('is_default', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Address[];
}
export async function upsertAddress(userId: string, address: Partial<Address> & { id?: string }): Promise<Address[]> {
  if (isSupabaseConfigured && supabase) {
    if (address.is_default) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
    }
    if (address.id) {
      const { error } = await supabase
        .from('addresses')
        .update({
          full_name: address.full_name,
          phone: address.phone,
          address_line: address.address_line,
          city: address.city,
          postal_code: address.postal_code ?? null,
          is_default: address.is_default ?? false,
        })
        .eq('id', address.id)
        .eq('user_id', userId);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase.from('addresses').insert({
        user_id: userId,
        full_name: address.full_name || '',
        phone: address.phone || '',
        address_line: address.address_line || '',
        city: address.city || 'Lahore',
        postal_code: address.postal_code ?? null,
        is_default: address.is_default ?? false,
      });
      if (error) throw new Error(error.message);
    }
    return fetchAddresses(userId);
  }
  const db = readDb();
  if (address.is_default) {
    db.addresses.forEach((a) => {
      if (a.user_id === userId) a.is_default = false;
    });
  }
  if (address.id) {
    const existing = db.addresses.find((a) => a.id === address.id && a.user_id === userId);
    if (existing) {
      Object.assign(existing, address);
    }
  } else {
    const hasAny = db.addresses.some((a) => a.user_id === userId);
    db.addresses.push({
      id: `addr-${Date.now()}`,
      user_id: userId,
      full_name: address.full_name || '',
      phone: address.phone || '',
      address_line: address.address_line || '',
      city: address.city || 'Lahore',
      postal_code: address.postal_code || null,
      is_default: address.is_default ?? !hasAny,
      created_at: new Date().toISOString(),
    });
  }
  writeDb(db);
  return db.addresses.filter((a) => a.user_id === userId);
}

export async function deleteAddress(userId: string, id: string): Promise<Address[]> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('addresses').delete().eq('id', id).eq('user_id', userId);
    if (error) throw new Error(error.message);
    return fetchAddresses(userId);
  }
  const db = readDb();
  db.addresses = db.addresses.filter((a) => !(a.id === id && a.user_id === userId));
  writeDb(db);
  return db.addresses.filter((a) => a.user_id === userId);
}

// Storage upload helper (5MB max, image MIME validation)
export type StorageBucketName = 'product-images' | 'banners' | 'branding' | 'avatars';

export async function uploadImageToBucket(
  bucket: StorageBucketName,
  file: File,
  ownerUid?: string,
): Promise<string> {
  const allowed =
    bucket === 'branding'
      ? ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
      : ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Please upload a valid JPEG, PNG, or WebP image (SVG allowed for branding).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be 5 MB or smaller.');
  }

  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const objectPath = bucket === 'avatars' && ownerUid ? `${ownerUid}/${fileName}` : fileName;
    const { error } = await supabase.storage.from(bucket).upload(objectPath, file, {
      cacheControl: '3600',
      upsert: true,
    });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
    return data.publicUrl;
  }

  throw new Error('Supabase Storage is not configured.');
}

// Admin operations
export async function fetchAllOrdersAdmin(): Promise<Order[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('orders')
    .select('*, items:order_items(*), history:order_status_history(*)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Order[];
}
export async function fetchOrderByIdAdmin(idOrNum: string): Promise<Order | null> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const clean = idOrNum.replace(/^#/, '').toUpperCase();
  const { data, error } = await supabase.from('orders')
    .select('*, items:order_items(*), history:order_status_history(*)')
    .or(`id.eq.${idOrNum},order_number.eq.${clean}`).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Order | null) ?? null;
}
export async function updateOrderStatusAdmin(
  orderId: string,
  nextStatus: OrderStatus,
  note?: string,
): Promise<Order> {
  if (isSupabaseConfigured && supabase) {
    if (nextStatus === 'cancelled') {
      const { error } = await supabase.rpc('cancel_order_restore_stock', { p_order_id: orderId });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase
        .from('orders')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId);
      if (error) throw new Error(error.message);
    }
    const updated = await fetchOrderByIdAdmin(orderId);
    if (updated) return updated;
  }

  const db = readDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found.');
  if (!canTransitionOrderStatus(order.status, nextStatus)) {
    throw new Error(`Cannot move order from ${order.status} to ${nextStatus}.`);
  }

  // Restore stock if newly cancelled
  if (nextStatus === 'cancelled' && order.status !== 'cancelled') {
    for (const item of order.items || []) {
      if (item.product_id) {
        const prod = db.products.find((p) => p.id === item.product_id);
        if (prod) prod.stock_quantity += item.quantity;
      }
    }
  }

  order.status = nextStatus;
  order.updated_at = new Date().toISOString();
  order.history = order.history || [];
  order.history.push({
    id: `oh-${Date.now()}`,
    order_id: order.id,
    status: nextStatus,
    note: note?.trim() || `Status updated to ${nextStatus}`,
    changed_by: 'admin',
    created_at: new Date().toISOString(),
  });

  writeDb(db);
  return order;
}

export async function saveProductAdmin(input: Partial<Product> & { imageUrls?: string[] }): Promise<Product> {
  if (isSupabaseConfigured && supabase) {
    const record = {
      name: input.name || 'New Product',
      slug: input.slug?.trim() || slugify(input.name || 'product'),
      description: input.description || '',
      details: input.details || '',
      category_id: input.category_id,
      gender: input.gender || 'unisex',
      price: Number(input.price || 0),
      sale_price: input.is_on_sale && input.sale_price ? Number(input.sale_price) : null,
      is_on_sale: Boolean(input.is_on_sale),
      sizes: input.sizes && input.sizes.length > 0 ? input.sizes : ['M', 'L'],
      colors: input.colors && input.colors.length > 0 ? input.colors : [{ name: 'Black', hex: '#0F172A' }],
      stock_quantity: Number(input.stock_quantity ?? 10),
      sku: input.sku || `ATP-${Date.now().toString().slice(-5)}`,
      is_published: input.is_published ?? true,
      is_new: input.is_new ?? true,
      is_best_seller: input.is_best_seller ?? false,
    };
    const { data, error } = input.id
      ? await supabase.from('products').update(record).eq('id', input.id).select().single()
      : await supabase.from('products').insert(record).select().single();
    if (error) throw new Error(error.message);
    if (input.imageUrls && data) {
      await supabase.from('product_images').delete().eq('product_id', data.id);
      if (input.imageUrls.length > 0) {
        await supabase.from('product_images').insert(
          input.imageUrls.map((url, idx) => ({
            product_id: data.id,
            url,
            sort_order: idx + 1,
          })),
        );
      }
    }
    return data as Product;
  }

  const db = readDb();
  const now = new Date().toISOString();
  const images = (input.imageUrls ?? input.images?.map((i) => i.url) ?? []).map((url, idx) => ({
    id: `img-${Date.now()}-${idx}`,
    product_id: input.id || '',
    url,
    sort_order: idx + 1,
  }));

  if (input.id) {
    const existing = db.products.find((p) => p.id === input.id);
    if (!existing) throw new Error('Product not found.');
    Object.assign(existing, {
      ...input,
      slug: input.slug?.trim() || slugify(input.name || existing.name),
      updated_at: now,
      images: images.length > 0 ? images.map((i) => ({ ...i, product_id: existing.id })) : existing.images,
    });
    writeDb(db);
    return existing;
  }

  const newId = `prod-${Date.now()}`;
  const product: Product = {
    id: newId,
    name: input.name || 'New Product',
    slug: input.slug?.trim() || `${slugify(input.name || 'product')}-${Date.now().toString().slice(-4)}`,
    description: input.description || '',
    details: input.details || '',
    category_id: input.category_id || db.categories[0]?.id || 'cat-hoodies',
    gender: input.gender || 'unisex',
    price: Number(input.price || 0),
    sale_price: input.is_on_sale && input.sale_price ? Number(input.sale_price) : null,
    is_on_sale: Boolean(input.is_on_sale),
    sizes: input.sizes && input.sizes.length > 0 ? input.sizes : ['M', 'L'],
    colors: input.colors && input.colors.length > 0 ? input.colors : [{ name: 'Black', hex: '#0F172A' }],
    stock_quantity: Number(input.stock_quantity ?? 10),
    sku: input.sku || `ATP-${Date.now().toString().slice(-5)}`,
    is_published: input.is_published ?? true,
    is_new: input.is_new ?? true,
    is_best_seller: input.is_best_seller ?? false,
    rating_avg: 5.0,
    rating_count: 1,
    created_at: now,
    updated_at: now,
    images: images.map((i) => ({ ...i, product_id: newId })),
  };
  db.products.unshift(product);
  writeDb(db);
  return product;
}

export async function deleteProductsAdmin(ids: string[]): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('products').delete().in('id', ids);
    if (error) throw new Error(error.message);
    return;
  }
  const db = readDb();
  const idSet = new Set(ids);
  db.products = db.products.filter((p) => !idSet.has(p.id));
  writeDb(db);
}

export async function saveCategoryAdmin(input: Partial<Category>): Promise<Category> {
  if (isSupabaseConfigured && supabase) {
    const record = {
      name: input.name || 'New Category',
      slug: input.slug?.trim() || slugify(input.name || 'category'),
      image_url: input.image_url || null,
      sort_order: Number(input.sort_order ?? 1),
      is_active: input.is_active ?? true,
    };
    const { data, error } = input.id
      ? await supabase.from('categories').update(record).eq('id', input.id).select().single()
      : await supabase.from('categories').insert(record).select().single();
    if (error) throw new Error(error.message);
    return data as Category;
  }
  const db = readDb();
  if (input.id) {
    const existing = db.categories.find((c) => c.id === input.id);
    if (!existing) throw new Error('Category not found.');
    Object.assign(existing, {
      ...input,
      slug: input.slug?.trim() || slugify(input.name || existing.name),
    });
    writeDb(db);
    return existing;
  }
  const cat: Category = {
    id: `cat-${Date.now()}`,
    name: input.name || 'New Category',
    slug: input.slug?.trim() || slugify(input.name || 'category'),
    image_url: input.image_url || null,
    sort_order: Number(input.sort_order ?? db.categories.length + 1),
    is_active: input.is_active ?? true,
    created_at: new Date().toISOString(),
  };
  db.categories.push(cat);
  writeDb(db);
  return cat;
}

export async function deleteCategoryAdmin(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = readDb();
  db.categories = db.categories.filter((c) => c.id !== id);
  writeDb(db);
}

export async function fetchCouponsAdmin(): Promise<Coupon[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Coupon[];
}
export async function saveCouponAdmin(input: Partial<Coupon>): Promise<Coupon> {
  const upperCode = (input.code || 'PROMO10').trim().toUpperCase();
  if (isSupabaseConfigured && supabase) {
    const record = {
      code: upperCode,
      type: input.type || 'percentage',
      value: Number(input.value || 10),
      min_order_amount: Number(input.min_order_amount || 0),
      expires_at: input.expires_at || null,
      usage_limit: input.usage_limit ?? null,
      is_active: input.is_active ?? true,
    };
    const { data, error } = input.id
      ? await supabase.from('coupons').update(record).eq('id', input.id).select().single()
      : await supabase.from('coupons').insert(record).select().single();
    if (error) throw new Error(error.message);
    return data as Coupon;
  }
  const db = readDb();
  if (input.id) {
    const existing = db.coupons.find((c) => c.id === input.id);
    if (!existing) throw new Error('Coupon not found.');
    Object.assign(existing, { ...input, code: upperCode });
    writeDb(db);
    return existing;
  }
  const coupon: Coupon = {
    id: `cpn-${Date.now()}`,
    code: upperCode,
    type: input.type || 'percentage',
    value: Number(input.value || 10),
    min_order_amount: Number(input.min_order_amount || 0),
    expires_at: input.expires_at || null,
    usage_limit: input.usage_limit ?? null,
    used_count: 0,
    is_active: input.is_active ?? true,
    created_at: new Date().toISOString(),
  };
  db.coupons.unshift(coupon);
  writeDb(db);
  return coupon;
}

export async function deleteCouponAdmin(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('coupons').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = readDb();
  db.coupons = db.coupons.filter((c) => c.id !== id);
  writeDb(db);
}

export async function saveBannerAdmin(input: Partial<Banner>): Promise<Banner> {
  if (isSupabaseConfigured && supabase) {
    const record = {
      image_url: input.image_url || null,
      title: input.title || 'New Collection',
      subtitle: input.subtitle || 'Delivered nationwide across Pakistan.',
      button_text: input.button_text || 'Shop Now',
      button_link: input.button_link || '/category/new-arrivals',
      sort_order: Number(input.sort_order ?? 1),
      is_active: input.is_active ?? true,
    };
    const { data, error } = input.id
      ? await supabase.from('banners').update(record).eq('id', input.id).select().single()
      : await supabase.from('banners').insert(record).select().single();
    if (error) throw new Error(error.message);
    return data as Banner;
  }
  const db = readDb();
  if (input.id) {
    const existing = db.banners.find((b) => b.id === input.id);
    if (!existing) throw new Error('Banner not found.');
    Object.assign(existing, input);
    writeDb(db);
    return existing;
  }
  const banner: Banner = {
    id: `ban-${Date.now()}`,
    image_url: input.image_url || SEED_BANNERS[0].image_url,
    title: input.title || 'New Collection',
    subtitle: input.subtitle || 'Delivered nationwide across Pakistan.',
    button_text: input.button_text || 'Shop Now',
    button_link: input.button_link || '/category/new-arrivals',
    sort_order: Number(input.sort_order ?? db.banners.length + 1),
    is_active: input.is_active ?? true,
    created_at: new Date().toISOString(),
  };
  db.banners.push(banner);
  writeDb(db);
  return banner;
}

export async function deleteBannerAdmin(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('banners').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = readDb();
  db.banners = db.banners.filter((b) => b.id !== id);
  writeDb(db);
}

export async function reorderBannerAdmin(id: string, direction: 'up' | 'down'): Promise<Banner[]> {
  if (isSupabaseConfigured && supabase) {
    const list = await fetchBanners(true);
    const idx = list.findIndex((b) => b.id === id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx >= 0 && swapIdx >= 0 && swapIdx < list.length) {
      await Promise.all([
        supabase.from('banners').update({ sort_order: list[swapIdx].sort_order }).eq('id', list[idx].id),
        supabase.from('banners').update({ sort_order: list[idx].sort_order }).eq('id', list[swapIdx].id),
      ]);
    }
    return fetchBanners(true);
  }
  const db = readDb();
  db.banners.sort((a, b) => a.sort_order - b.sort_order);
  const idx = db.banners.findIndex((b) => b.id === id);
  if (idx < 0) return db.banners;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= db.banners.length) return db.banners;
  const temp = db.banners[idx].sort_order;
  db.banners[idx].sort_order = db.banners[swapIdx].sort_order;
  db.banners[swapIdx].sort_order = temp;
  db.banners.sort((a, b) => a.sort_order - b.sort_order);
  writeDb(db);
  return db.banners;
}

export async function fetchCustomersAdmin(): Promise<AdminCustomerSummary[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('admin_customers_view').select('*');
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminCustomerSummary[];
}
export async function fetchDashboardAnalyticsAdmin() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const [statsRes, revRes, statusRes, ordersRes, productsRes] = await Promise.all([
    supabase.rpc('admin_dashboard_stats'), supabase.rpc('admin_revenue_last_30_days'),
    supabase.rpc('admin_order_status_counts'), fetchAllOrdersAdmin(),
    fetchProducts({ includeUnpublished: true }),
  ]);
  if (statsRes.error) throw new Error(statsRes.error.message);
  if (revRes.error) throw new Error(revRes.error.message);
  if (statusRes.error) throw new Error(statusRes.error.message);
  const stats = statsRes.data as {
    total_orders: number; total_revenue: number; total_products: number;
    total_customers: number; low_stock_count: number;
  };
  const statusCounts: Record<OrderStatus, number> = {
    pending: 0, confirmed: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0,
  };
  for (const row of (statusRes.data ?? []) as Array<{ status: OrderStatus; count: number }>) {
    statusCounts[row.status] = Number(row.count || 0);
  }
  const lowStockProducts = productsRes.filter((product) => product.stock_quantity <= 5);
  return {
    totalOrders: Number(stats.total_orders ?? 0), totalRevenue: Number(stats.total_revenue ?? 0),
    totalProducts: Number(stats.total_products ?? productsRes.length),
    totalCustomers: Number(stats.total_customers ?? 0),
    lowStockCount: Number(stats.low_stock_count ?? lowStockProducts.length),
    lowStockProducts, recentOrders: ordersRes.slice(0, 6),
    revenueSeries: (revRes.data ?? []) as Array<{ day: string; revenue: number }>, statusCounts,
  };
}
export async function changeCustomerPassword(newPassword: string): Promise<void> {
  if (newPassword.length < 6) throw new Error('New password must be at least 6 characters.');
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}
