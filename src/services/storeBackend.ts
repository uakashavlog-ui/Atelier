import { supabase } from '../lib/supabase';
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
  Review,
  SiteSettings,
} from '../types/database';
import { canTransitionOrderStatus } from '../lib/cartMath';
import { slugify } from '../lib/format';

function hydrateProducts(products: Product[], categories: Category[]): Product[] {
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  return products.map((product) => ({
    ...product,
    category: product.category ?? categoryMap.get(product.category_id),
    images: [...(product.images || [])].sort((left, right) => left.sort_order - right.sort_order),
  }));
}

function applyLocalProductFilters(
  products: Product[],
  params: ProductQueryParams,
  categories: Category[],
): Product[] {
  let result = hydrateProducts(products, categories);
  if (params.categorySlug) {
    switch (params.categorySlug) {
      case 'all':
        // The all-collections route intentionally keeps the full published catalog.
        break;
      case 'best-sellers':
        result = result.filter((item) => item.is_best_seller);
        break;
      case 'new-arrivals':
        result = result.filter((item) => item.is_new);
        break;
      case 'sale':
        result = result.filter((item) => item.is_on_sale);
        break;
      case 'men':
      case 'mens':
        result = result.filter((item) => item.gender === 'men');
        break;
      case 'women':
      case 'womens':
        result = result.filter((item) => item.gender === 'women');
        break;
      default: {
        const category = categories.find((item) => item.slug === params.categorySlug);
        result = category ? result.filter((item) => item.category_id === category.id) : [];
      }
    }
  }
  if (params.search?.trim()) {
    const term = params.search.trim().toLowerCase();
    result = result.filter((item) =>
      item.name.toLowerCase().includes(term) ||
      (item.description || '').toLowerCase().includes(term) ||
      (item.sku || '').toLowerCase().includes(term),
    );
  }
  if (params.sizes?.length) result = result.filter((item) => params.sizes!.some((size) => item.sizes.includes(size)));
  if (params.colors?.length) result = result.filter((item) => params.colors!.some((color) =>
    item.colors.some((entry) => entry.name.toLowerCase() === color.toLowerCase()),
  ));
  if (params.minPrice !== undefined) result = result.filter((item) => Number(item.price) >= params.minPrice!);
  if (params.maxPrice !== undefined) result = result.filter((item) => Number(item.price) <= params.maxPrice!);
  if (params.minRating !== undefined) result = result.filter((item) => Number(item.rating_avg || 0) >= params.minRating!);
  switch (params.sort) {
    case 'price_asc': result.sort((a, b) => a.price - b.price); break;
    case 'price_desc': result.sort((a, b) => b.price - a.price); break;
    case 'popularity': result.sort((a, b) => Number(b.is_best_seller) - Number(a.is_best_seller) || b.rating_count - a.rating_count); break;
    case 'rating': result.sort((a, b) => b.rating_avg - a.rating_avg); break;
    case 'newest':
    default: result.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  }
  return result;
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single();
  if (error) throw new Error(error.message);
  return data as SiteSettings;
}
export async function updateSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('site_settings')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', 1).select('*').single();
  if (error) throw new Error(error.message);
  return data as SiteSettings;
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
  productId: string; userId: string; authorName: string; rating: number; comment: string;
}): Promise<Review> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('reviews').insert({
    product_id: params.productId, user_id: params.userId, author_name: params.authorName,
    rating: params.rating, comment: params.comment,
  }).select('*').single();
  if (error) throw new Error(error.message);
  return data as Review;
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
  _userId: string | null = null,
): Promise<Order> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (!payload.items?.length) throw new Error('Your cart is empty.');
  const { data, error } = await supabase.rpc('place_order', { payload });
  if (error) throw new Error(error.message);
  const orderResult = data as { order_number: string };
  const created = await fetchOrderPublic(orderResult.order_number, payload.customer_phone);
  if (!created) throw new Error('Order was created, but its confirmation could not be loaded.');
  return created;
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
    .insert({ email: email.trim().toLowerCase() });
  if (error && error.code !== '23505') throw new Error(error.message);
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
export async function upsertAddress(
  userId: string,
  address: Partial<Address> & { id?: string },
): Promise<Address[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (address.is_default) {
    const { error: resetError } = await supabase.from('addresses')
      .update({ is_default: false }).eq('user_id', userId);
    if (resetError) throw new Error(resetError.message);
  }
  const record = {
    user_id: userId,
    full_name: address.full_name || '',
    phone: address.phone || '',
    address_line: address.address_line || '',
    city: address.city || '',
    postal_code: address.postal_code ?? null,
    is_default: address.is_default ?? false,
  };
  const mutation = address.id
    ? await supabase.from('addresses').update(record).eq('id', address.id).eq('user_id', userId)
    : await supabase.from('addresses').insert(record);
  if (mutation.error) throw new Error(mutation.error.message);
  return fetchAddresses(userId);
}
export async function deleteAddress(userId: string, id: string): Promise<Address[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('addresses').delete().eq('id', id).eq('user_id', userId);
  if (error) throw new Error(error.message);
  return fetchAddresses(userId);
}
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

  if (supabase) {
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
  orderId: string, nextStatus: OrderStatus, note?: string,
): Promise<Order> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const current = await fetchOrderByIdAdmin(orderId);
  if (!current) throw new Error('Order not found.');
  if (!canTransitionOrderStatus(current.status, nextStatus)) {
    throw new Error(`Cannot move order from ${current.status} to ${nextStatus}.`);
  }
  if (nextStatus === 'cancelled') {
    const { error } = await supabase.rpc('cancel_order_restore_stock', { p_order_id: orderId });
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('orders')
      .update({ status: nextStatus, updated_at: new Date().toISOString() }).eq('id', orderId);
    if (error) throw new Error(error.message);
  }
  const updated = await fetchOrderByIdAdmin(orderId);
  if (!updated) throw new Error('Order updated but could not be reloaded.');
  return updated;
}
export async function saveProductAdmin(input: Partial<Product> & { imageUrls?: string[] }): Promise<Product> {
  if (!supabase) throw new Error('Supabase is not configured.');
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
    sizes: input.sizes?.length ? input.sizes : ['M', 'L'],
    colors: input.colors?.length ? input.colors : [{ name: 'Black', hex: '#0F172A' }],
    stock_quantity: Number(input.stock_quantity ?? 10),
    sku: input.sku || `ATP-${Date.now().toString().slice(-5)}`,
    is_published: input.is_published ?? true,
    is_new: input.is_new ?? true,
    is_best_seller: input.is_best_seller ?? false,
  };
  const mutation = input.id
    ? await supabase.from('products').update(record).eq('id', input.id).select('*').single()
    : await supabase.from('products').insert(record).select('*').single();
  if (mutation.error) throw new Error(mutation.error.message);
  const product = mutation.data as Product;
  if (input.imageUrls) {
    const { error: deleteError } = await supabase.from('product_images').delete().eq('product_id', product.id);
    if (deleteError) throw new Error(deleteError.message);
    if (input.imageUrls.length) {
      const { error: insertError } = await supabase.from('product_images').insert(
        input.imageUrls.map((url, index) => ({ product_id: product.id, url, sort_order: index + 1 })),
      );
      if (insertError) throw new Error(insertError.message);
    }
  }
  return product;
}
export async function deleteProductsAdmin(ids: string[]): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (!ids.length) return;
  const { error } = await supabase.from('products').delete().in('id', ids);
  if (error) throw new Error(error.message);
}
export async function saveCategoryAdmin(input: Partial<Category>): Promise<Category> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const record = {
    name: input.name || 'New Category',
    slug: input.slug?.trim() || slugify(input.name || 'category'),
    image_url: input.image_url || null,
    sort_order: Number(input.sort_order ?? 1),
    is_active: input.is_active ?? true,
  };
  const result = input.id
    ? await supabase.from('categories').update(record).eq('id', input.id).select('*').single()
    : await supabase.from('categories').insert(record).select('*').single();
  if (result.error) throw new Error(result.error.message);
  return result.data as Category;
}
export async function deleteCategoryAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
export async function fetchCouponsAdmin(): Promise<Coupon[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Coupon[];
}
export async function saveCouponAdmin(input: Partial<Coupon>): Promise<Coupon> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const record = {
    code: (input.code || 'PROMO10').trim().toUpperCase(),
    type: input.type || 'percentage',
    value: Number(input.value || 10),
    min_order_amount: Number(input.min_order_amount || 0),
    expires_at: input.expires_at || null,
    usage_limit: input.usage_limit ?? null,
    is_active: input.is_active ?? true,
  };
  const result = input.id
    ? await supabase.from('coupons').update(record).eq('id', input.id).select('*').single()
    : await supabase.from('coupons').insert(record).select('*').single();
  if (result.error) throw new Error(result.error.message);
  return result.data as Coupon;
}
export async function deleteCouponAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
export async function saveBannerAdmin(input: Partial<Banner>): Promise<Banner> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const record = {
    image_url: input.image_url || null,
    title: input.title || 'New Collection',
    subtitle: input.subtitle || 'Delivered nationwide across Pakistan.',
    button_text: input.button_text || 'Shop Now',
    button_link: input.button_link || '/category/new-arrivals',
    sort_order: Number(input.sort_order ?? 1),
    is_active: input.is_active ?? true,
  };
  const result = input.id
    ? await supabase.from('banners').update(record).eq('id', input.id).select('*').single()
    : await supabase.from('banners').insert(record).select('*').single();
  if (result.error) throw new Error(result.error.message);
  return result.data as Banner;
}
export async function deleteBannerAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('banners').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
export async function reorderBannerAdmin(id: string, direction: 'up' | 'down'): Promise<Banner[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const list = await fetchBanners(true);
  const index = list.findIndex((banner) => banner.id === id);
  const swapIndex = direction === 'up' ? index - 1 : index + 1;
  if (index >= 0 && swapIndex >= 0 && swapIndex < list.length) {
    const first = await supabase.from('banners').update({ sort_order: list[swapIndex].sort_order }).eq('id', list[index].id);
    if (first.error) throw new Error(first.error.message);
    const second = await supabase.from('banners').update({ sort_order: list[index].sort_order }).eq('id', list[swapIndex].id);
    if (second.error) throw new Error(second.error.message);
  }
  return fetchBanners(true);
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
