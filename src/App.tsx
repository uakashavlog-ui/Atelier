import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './store/StoreContext';
import { ToastContainer } from './components/common/ToastContainer';
import { RequireAdmin, RequireAuth } from './guards/RouteGuards';
import { isSupabaseConfigured } from './lib/supabase';

import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SearchPage } from './pages/SearchPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages';
import { TrackOrderPage } from './pages/TrackOrderPage';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  NotFoundPage,
  TermsPage,
} from './pages/StaticInfoPages';

import { OrdersPage } from './pages/account/OrdersPage';
import { CustomerOrderDetailPage } from './pages/account/OrderDetailPage';
import { WishlistPage } from './pages/account/WishlistPage';
import { ProfilePage } from './pages/account/ProfilePage';
import { AddressesPage } from './pages/account/AddressesPage';

// Lazy-loaded Admin routes
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const DashboardPage = lazy(() =>
  import('./pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const OrdersListPage = lazy(() =>
  import('./pages/admin/OrdersListPage').then((m) => ({ default: m.OrdersListPage })),
);
const AdminOrderDetailPage = lazy(() =>
  import('./pages/admin/OrderDetailPage').then((m) => ({ default: m.AdminOrderDetailPage })),
);
const ProductsListPage = lazy(() =>
  import('./pages/admin/ProductsListPage').then((m) => ({ default: m.ProductsListPage })),
);
const ProductFormPage = lazy(() =>
  import('./pages/admin/ProductFormPage').then((m) => ({ default: m.ProductFormPage })),
);
const CategoriesPage = lazy(() =>
  import('./pages/admin/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
);
const CouponsPage = lazy(() =>
  import('./pages/admin/CouponsPage').then((m) => ({ default: m.CouponsPage })),
);
const CustomersPage = lazy(() =>
  import('./pages/admin/CustomersPage').then((m) => ({ default: m.CustomersPage })),
);
const BannersPage = lazy(() =>
  import('./pages/admin/BannersPage').then((m) => ({ default: m.BannersPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/admin/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-text">
      Loading...
    </div>
  );
}

function SiteConfigurationMissing() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-6">
      <section role="alert" className="w-full max-w-md rounded-2xl border border-border-subtle bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-error-container text-on-error-container">
          <span className="material-symbols-outlined text-2xl">settings_alert</span>
        </div>
        <h1 className="font-headline-lg text-2xl font-bold text-on-surface">Site configuration missing</h1>
        <p className="mt-3 text-sm leading-6 text-muted-text">This site is not connected to its backend yet. Please try again later.</p>
      </section>
    </main>
  );
}

export default function App() {
  if (!isSupabaseConfigured) return <SiteConfigurationMissing />;
  return (
    <BrowserRouter>
      <StoreProvider>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            {/* Public Storefront */}
            <Route path="/" element={<HomePage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route
              path="/order-confirmation/:orderNumber"
              element={<OrderConfirmationPage />}
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Customer Account (Guarded) */}
            <Route
              path="/account/orders"
              element={
                <RequireAuth>
                  <OrdersPage />
                </RequireAuth>
              }
            />
            <Route
              path="/account/orders/:orderNumber"
              element={
                <RequireAuth>
                  <CustomerOrderDetailPage />
                </RequireAuth>
              }
            />
            <Route
              path="/account/wishlist"
              element={
                <RequireAuth>
                  <WishlistPage />
                </RequireAuth>
              }
            />
            <Route
              path="/account/profile"
              element={
                <RequireAuth>
                  <ProfilePage />
                </RequireAuth>
              }
            />
            <Route
              path="/account/addresses"
              element={
                <RequireAuth>
                  <AddressesPage />
                </RequireAuth>
              }
            />

            {/* Admin Panel */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <DashboardPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <RequireAdmin>
                  <OrdersListPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/orders/:id"
              element={
                <RequireAdmin>
                  <AdminOrderDetailPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/products"
              element={
                <RequireAdmin>
                  <ProductsListPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/products/new"
              element={
                <RequireAdmin>
                  <ProductFormPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/products/:id/edit"
              element={
                <RequireAdmin>
                  <ProductFormPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <RequireAdmin>
                  <CategoriesPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/coupons"
              element={
                <RequireAdmin>
                  <CouponsPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/customers"
              element={
                <RequireAdmin>
                  <CustomersPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/banners"
              element={
                <RequireAdmin>
                  <BannersPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <RequireAdmin>
                  <SettingsPage />
                </RequireAdmin>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <ToastContainer />
      </StoreProvider>
    </BrowserRouter>
  );
}
