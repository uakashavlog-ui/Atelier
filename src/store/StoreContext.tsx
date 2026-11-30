import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { calculateCartTotals, CartTotals } from '../lib/cartMath';
import {
  fetchSiteSettings,
  fetchWishlistIds,
  toggleWishlistDb,
  updateSiteSettings,
  validateCouponRpc,
} from '../services/storeBackend';
import { CartItem, Profile, SiteSettings } from '../types/database';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface AppliedCouponState {
  code: string;
  discount: number;
  message: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  brand_name: 'Atelier PK',
  logo_url: null,
  favicon_url: null,
  whatsapp_number: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  google_maps_link: '',
  instagram_url: '',
  facebook_url: '',
  tiktok_url: '',
  announcement_text: 'Free Delivery on Orders Above Rs. 2000 | Cash on Delivery Available | Nationwide Delivery Across Pakistan',
  announcement_enabled: true,
  free_shipping_min: 2000,
  shipping_fee: 200,
  whatsapp_order_template: 'Hello {brand_name}, I want to order:\\n{items}\\nTotal: {total}\\nName: {name}\\nPhone: {phone}\\nAddress: {address}, {city}',
  admin_whatsapp_number: '',
  updated_at: '',
};

const CART_KEY = 'pk_fashion_cart_v1';
const COUPON_KEY = 'pk_fashion_coupon_v1';

interface StoreContextValue {
  // Settings
  settings: SiteSettings;
  settingsLoading: boolean;
  refreshSettings: () => Promise<void>;
  saveSettings: (patch: Partial<SiteSettings>) => Promise<SiteSettings>;
  brandDisplayName: string;

  // Toasts
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType) => void;
  dismissToast: (id: string) => void;

  // Cart
  cartItems: CartItem[];
  cartCount: number;
  cartBounceKey: number;
  appliedCoupon: AppliedCouponState | null;
  cartTotals: CartTotals;
  addToCart: (item: CartItem) => void;
  updateCartQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  applyCouponCode: (code: string) => Promise<{ valid: boolean; message: string }>;
  removeCouponCode: () => void;

  // Customer Auth & Wishlist
  customer: Profile | null;
  wishlistIds: string[];
  wishlistBounceKey: number;
  pendingWishlistProductId: string | null;
  setPendingWishlistProductId: (id: string | null) => void;
  loginCustomer: (email: string, password?: string) => Promise<Profile>;
  registerCustomer: (params: {
    fullName: string;
    email: string;
    phone: string;
    password?: string;
  }) => Promise<Profile | null>;
  logoutCustomer: () => Promise<void>;
  updateCustomerProfile: (patch: Partial<Profile>) => Promise<Profile>;
  toggleWishlist: (productId: string) => Promise<{ added: boolean; requiresAuth: boolean }>;

  // Admin Auth (Supabase session + database role check)
  isAdminAuthenticated: boolean;
  adminStatusLoading: boolean;
  refreshAdminAuthStatus: () => Promise<{ needsSetup: boolean }>;
  loginAdmin: (password: string) => Promise<void>;
  logoutAdmin: () => void;

  // Global Modals / Drawers
  sizeGuideOpen: boolean;
  setSizeGuideOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [settingsLoading, setSettingsLoading] = useState(true);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStoredJson<CartItem[]>(CART_KEY, []),
  );
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponState | null>(() =>
    readStoredJson<AppliedCouponState | null>(COUPON_KEY, null),
  );
  const [cartBounceKey, setCartBounceKey] = useState(0);

  const [customer, setCustomer] = useState<Profile | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistBounceKey, setWishlistBounceKey] = useState(0);
  const [pendingWishlistProductId, setPendingWishlistProductId] = useState<string | null>(null);

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminStatusLoading, setAdminStatusLoading] = useState(true);

  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const brandDisplayName = useMemo(
    () => (settings.brand_name?.trim() ? settings.brand_name.trim() : 'Atelier PK'),
    [settings.brand_name],
  );

  // Sync document title & favicon whenever site_settings change
  useEffect(() => {
    document.title = `${brandDisplayName} — Contemporary Pakistani Streetwear & Fashion`;
    const link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
    if (settings.favicon_url?.trim()) {
      const favicon = link || document.createElement('link');
      favicon.rel = 'icon';
      favicon.href = settings.favicon_url.trim();
      if (!link) document.head.appendChild(favicon);
    } else {
      link?.remove();
    }
  }, [brandDisplayName, settings.favicon_url]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const latest = await fetchSiteSettings();
      setSettings(latest);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to load store settings.', 'error');
    } finally {
      setSettingsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const saveSettings = useCallback(async (patch: Partial<SiteSettings>) => {
    const updated = await updateSiteSettings(patch);
    setSettings(updated);
    return updated;
  }, []);

  // Persist cart & coupon
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_KEY);
      }
    } catch {
      // ignore
    }
  }, [appliedCoupon]);

  const cartTotals = useMemo(
    () =>
      calculateCartTotals(
        cartItems,
        appliedCoupon?.discount ?? 0,
        settings.free_shipping_min,
        settings.shipping_fee,
      ),
    [cartItems, appliedCoupon, settings.free_shipping_min, settings.shipping_fee],
  );

  // Revalidate active coupon when subtotal changes
  useEffect(() => {
    if (!appliedCoupon?.code) return;
    if (cartItems.length === 0) {
      setAppliedCoupon(null);
      return;
    }
    const subtotal = cartItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    validateCouponRpc(appliedCoupon.code, subtotal).then((res) => {
      if (res.valid) {
        if (res.discount !== appliedCoupon.discount) {
          setAppliedCoupon({
            code: appliedCoupon.code,
            discount: res.discount,
            message: res.message,
          });
        }
      } else {
        setAppliedCoupon(null);
      }
    });
  }, [cartItems, appliedCoupon?.code]);

  const addToCart = useCallback(
    (item: CartItem) => {
      setCartItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === item.productId && i.size === item.size && i.color === item.color,
        );
        if (idx >= 0) {
          const next = [...prev];
          const maxStock = Math.max(1, item.stockQuantity || 99);
          next[idx] = {
            ...next[idx],
            quantity: Math.min(maxStock, next[idx].quantity + item.quantity),
          };
          return next;
        }
        return [...prev, item];
      });
      setCartBounceKey((k) => k + 1);
      showToast(`Added ${item.name} (${item.size}) to your bag`, 'success');
    },
    [showToast],
  );

  const updateCartQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      setCartItems((prev) =>
        prev
          .map((item) => {
            if (item.productId === productId && item.size === size && item.color === color) {
              const clamped = Math.max(0, Math.min(Math.max(1, item.stockQuantity || 99), quantity));
              return { ...item, quantity: clamped };
            }
            return item;
          })
          .filter((item) => item.quantity > 0),
      );
    },
    [],
  );

  const removeFromCart = useCallback((productId: string, size: string, color: string) => {
    setCartItems((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size && item.color === color),
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);
  }, []);

  const applyCouponCode = useCallback(
    async (code: string) => {
      const subtotal = cartItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      try {
        const res = await validateCouponRpc(code, subtotal);
        if (res.valid) {
          setAppliedCoupon({
            code: code.trim().toUpperCase(),
            discount: res.discount,
            message: res.message,
          });
          showToast(res.message, 'success');
        } else {
          showToast(res.message, 'error');
        }
        return { valid: res.valid, message: res.message };
      } catch {
        const message = 'We could not check this coupon right now. Check your connection and try again.';
        showToast(message, 'error');
        return { valid: false, message };
      }
    },
    [cartItems, showToast],
  );

  const removeCouponCode = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Coupon removed.', 'info');
  }, [showToast]);

  // Customer Auth & Wishlist — Supabase is the sole identity source.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAdminStatusLoading(false);
      return;
    }
    const client = supabase;
    let active = true;
    const syncSession = async (session: import('@supabase/supabase-js').Session | null) => {
      if (!session?.user) {
        if (active) {
          setCustomer(null);
          setWishlistIds([]);
          setIsAdminAuthenticated(false);
        }
        return;
      }
      const [{ data: adminResult }, { data: profile }] = await Promise.all([
        client.rpc('is_admin'),
        client.from('profiles').select('*').eq('id', session.user.id).maybeSingle(),
      ]);
      if (!active) return;
      const admin = Boolean(adminResult);
      setIsAdminAuthenticated(admin);
      setCustomer(!admin && profile ? (profile as Profile) : null);
      if (!admin && profile) {
        const ids = await fetchWishlistIds(session.user.id);
        if (active) setWishlistIds(ids);
      } else {
        setWishlistIds([]);
      }
    };
    client.auth.getSession().then(({ data }) => syncSession(data.session))
      .finally(() => { if (active) setAdminStatusLoading(false); });
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      queueMicrotask(() => { void syncSession(session); });
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const loginCustomer = useCallback(async (email: string, password?: string) => {
    if (!isSupabaseConfigured || !supabase || !password) {
      throw new Error('Supabase is not configured. Customer login is unavailable.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Unable to sign in.');
    const { data: profile, error: profileError } = await supabase
      .from('profiles').select('*').eq('id', data.user.id).single();
    if (profileError || !profile) throw new Error(profileError?.message || 'Customer profile not found.');
    const customerProfile = profile as Profile;
    setCustomer(customerProfile);
    if (pendingWishlistProductId) {
      await toggleWishlistDb(customerProfile.id, pendingWishlistProductId);
      setPendingWishlistProductId(null);
      setWishlistIds(await fetchWishlistIds(customerProfile.id));
    }
    return customerProfile;
  }, [pendingWishlistProductId]);

  const registerCustomer = useCallback(async (params: {
    fullName: string; email: string; phone: string; password?: string;
  }): Promise<Profile | null> => {
    if (!isSupabaseConfigured || !supabase || !params.password) {
      throw new Error('Supabase is not configured. Registration is unavailable.');
    }
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: { data: { full_name: params.fullName, phone: params.phone } },
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Unable to create account.');
    if (!data.session) return null;
    const { data: profile, error: profileError } = await supabase
      .from('profiles').select('*').eq('id', data.user.id).maybeSingle();
    if (profileError) throw new Error(profileError.message);
    if (!profile) throw new Error('Your account was created, but the customer profile is not available yet.');
    const customerProfile = profile as Profile;
    setCustomer(customerProfile);
    if (pendingWishlistProductId) {
      await toggleWishlistDb(customerProfile.id, pendingWishlistProductId);
      setPendingWishlistProductId(null);
      setWishlistIds(await fetchWishlistIds(customerProfile.id));
    }
    return customerProfile;
  }, [pendingWishlistProductId]);

  const logoutCustomer = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setCustomer(null);
    setWishlistIds([]);
    setIsAdminAuthenticated(false);
    showToast('Signed out successfully.', 'info');
  }, [showToast]);

  const updateCustomerProfile = useCallback(async (patch: Partial<Profile>) => {
    if (!customer || !supabase) throw new Error('Please sign in first.');
    const update = { full_name: patch.full_name, phone: patch.phone, avatar_url: patch.avatar_url };
    const { data, error } = await supabase.from('profiles')
      .update(update).eq('id', customer.id).select('*').single();
    if (error) throw new Error(error.message);
    setCustomer(data as Profile);
    return data as Profile;
  }, [customer]);

  const toggleWishlist = useCallback(async (productId: string) => {
    if (!customer) {
      setPendingWishlistProductId(productId);
      return { added: false, requiresAuth: true };
    }
    const nextIds = await toggleWishlistDb(customer.id, productId);
    const added = nextIds.includes(productId);
    setWishlistIds(nextIds);
    setWishlistBounceKey((k) => k + 1);
    showToast(added ? 'Saved to your wishlist' : 'Removed from wishlist', 'success');
    return { added, requiresAuth: false };
  }, [customer, showToast]);

  const refreshAdminAuthStatus = useCallback(async () => {
    setAdminStatusLoading(true);
    try {
      if (!supabase) return { needsSetup: false };
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        setIsAdminAuthenticated(false);
        return { needsSetup: false };
      }
      const { data, error } = await supabase.rpc('is_admin');
      if (error) throw new Error(error.message);
      setIsAdminAuthenticated(Boolean(data));
      return { needsSetup: false };
    } finally {
      setAdminStatusLoading(false);
    }
  }, []);

  const loginAdmin = useCallback(async (password: string) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Could not reach the server. Please try again.');
    const email = import.meta.env.VITE_ADMIN_EMAIL?.trim();
    if (!email) {
      console.error('Admin sign-in configuration error: VITE_ADMIN_EMAIL is missing.');
      throw new Error('Could not reach the server. Please try again.');
    }
    let data;
    let error;
    try {
      const result = await supabase.auth.signInWithPassword({ email, password });
      data = result.data;
      error = result.error;
    } catch (requestError) {
      console.error('Admin sign-in network error:', requestError);
      throw new Error('Could not reach the server. Please try again.');
    }
    if (error) {
      console.error('Admin sign-in failed:', { message: error.message, status: error.status, code: error.code });
      if (error.status === 400 && error.code === 'invalid_credentials') throw new Error('Incorrect password');
      throw new Error('Could not reach the server. Please try again.');
    }
    if (!data.user) throw new Error('Could not reach the server. Please try again.');
    let isAdmin: boolean | null = null;
    let roleError: { message: string; code: string } | null = null;
    try {
      const roleResult = await supabase.rpc('is_admin');
      isAdmin = roleResult.data;
      roleError = roleResult.error;
    } catch (requestError) {
      console.error('Admin role verification network error:', requestError);
      await supabase.auth.signOut();
      setIsAdminAuthenticated(false);
      throw new Error('Could not reach the server. Please try again.');
    }
    if (roleError) {
      console.error('Admin role verification failed:', { message: roleError.message, code: roleError.code });
      await supabase.auth.signOut();
      setIsAdminAuthenticated(false);
      throw new Error('Could not reach the server. Please try again.');
    }
    if (!isAdmin) {
      await supabase.auth.signOut();
      setIsAdminAuthenticated(false);
      throw new Error('This account does not have admin access.');
    }
    setIsAdminAuthenticated(true);
    setCustomer(null);
  }, []);
  const logoutAdmin = useCallback(() => {
    if (supabase) void supabase.auth.signOut();
    setIsAdminAuthenticated(false);
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const value: StoreContextValue = {
    settings,
    settingsLoading,
    refreshSettings,
    saveSettings,
    brandDisplayName,

    toasts,
    showToast,
    dismissToast,

    cartItems,
    cartCount,
    cartBounceKey,
    appliedCoupon,
    cartTotals,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    applyCouponCode,
    removeCouponCode,

    customer,
    wishlistIds,
    wishlistBounceKey,
    pendingWishlistProductId,
    setPendingWishlistProductId,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    updateCustomerProfile,
    toggleWishlist,

    isAdminAuthenticated,
    adminStatusLoading,
    refreshAdminAuthStatus,
    loginAdmin,
    logoutAdmin,

    sizeGuideOpen,
    setSizeGuideOpen,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
