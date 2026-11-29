# Fashion E-Commerce — All 6 Project Documents (Combined)

Contents: 01 PRD · 02 TRD · 03 App Flow · 04 UI/UX Design Brief · 05 Backend Schema · 06 Implementation Plan

---

# 01_PRD.md — Product Requirements Document
**Project:** Premium Fashion E-Commerce Website (Pakistan) — brand name is a placeholder `[BRAND_NAME]`, editable by admin
**Document set:** 01_PRD · 02_TRD · 03_App_Flow · 04_UI_UX_Design_Brief · 05_Backend_Schema · 06_Implementation_Plan
**UI source of truth:** Google Drive Zip `[ProjectName]_UI_Stitch.zip` (Stitch export, 25 screens × Mobile + Desktop). See `04_UI_UX_Design_Brief.md`.

---

## 1. Purpose & Goals
An online clothing and accessories store for Pakistan. Customers browse, add to cart, and order online (Cash on Delivery) or by tapping a WhatsApp button. The shop owner confirms every order on WhatsApp. A separate admin panel lets the owner manage everything without touching code.

Goals:
1. Premium, fast, mobile-first shopping experience (white + blue, Nike/Apple-style).
2. Two ways to order: (a) website checkout (COD), (b) WhatsApp button (product page, cart, order confirmation).
3. Owner controls the whole site from the admin panel: brand name, logo, WhatsApp number, phone, email, location, social links, banners, announcement bar, shipping rules, products, orders, coupons.
4. Low running cost and simple deployment (Supabase + Cloudflare).

## 2. Target Users & Roles
| Role | Description | Access |
|---|---|---|
| Public Visitor / Guest | Anyone browsing; can check out **without an account** | Storefront, cart, guest checkout |
| Registered Customer | Email + password account | Everything above + order history, wishlist, profile, addresses |
| Admin | Shop owner. **Password-only login** (no email typed on the form) | Entire `/admin/*` panel |

## 3. Confirmed Decisions (from Prompt 1 discussion)
- Language: **English only**, LTR.
- Theme: **White + Blue (Fresh Modern)**, premium Nike/Apple feel. Fonts: Space Grotesk + Inter.
- Shipping: **Pakistan only** (nationwide).
- Order methods: website order **and** WhatsApp button.
- Payment: **Cash on Delivery only**; confirmation happens on WhatsApp. No online payment gateway.
- Admin login: **password only**.
- Customers: **guest checkout + optional account**; order history and wishlist required for account holders.
- Categories: Men's, Women's clothing; Caps/Hats; Shoes/Sneakers; Hoodies; Jackets; T-Shirts (+ Accessories, New Arrivals, Sale as collections).
- Brand name, logo, WhatsApp number etc. are **not fixed yet** → everything comes from admin settings; no hardcoded brand/number anywhere.
- Smooth animations are required (see `04` §7), including the hanger-style card effect.
- Admin must be able to change: WhatsApp number, brand name, logo, phone, email, location, social links, announcement text, and manage orders, products, stock, sales report.

## 4. Features

### 4.1 Storefront (Public)
1. **Home Page:** scrolling announcement bar, sticky navbar (logo, nav, search, wishlist, cart with count), hero (admin banners), category chips, New Arrivals, Best Sellers, promo banner, Women's/Men's collections, Shop by Category, customer reviews, newsletter, footer.
2. **Category Collection Page:** breadcrumb, filters (category, price range, size, color, rating), sort, results count, product grid, pagination/Load more; mobile uses a bottom-sheet filter.
3. **Product Detail Page:** gallery, name, rating, price/discount badge, stock badge, size chips, color swatches, quantity, size guide modal, Add to Cart, Buy Now, **Order via WhatsApp**, tabs (Description/Details/Size Guide), reviews, related products.
4. **Search Results Page** with filters and an empty state.
5. **Cart Page:** items, quantity, remove, coupon, summary (subtotal, shipping, discount, total), free-shipping badge, Proceed to Checkout, **WhatsApp order** button, empty state, recommendations.
6. **Checkout Page:** delivery form, COD payment card, order summary, Place Order.
7. **Order Confirmation Page:** order number, summary, estimated delivery, WhatsApp section.
8. **Customer Login / Register** (guest option on login).
9. **Customer Account:** Orders, Order Detail (status tracker), Wishlist, Profile (+ password change), Addresses.
10. Wishlist heart on cards (guests are asked to log in; or kept in local storage until login — see App Flow).
11. Floating WhatsApp button (z-40) on storefront pages.

### 4.2 Admin Panel
1. **Admin Login** (password only).
2. **Dashboard:** stat cards (orders, revenue, products, customers), 30-day revenue chart, order-status donut, recent orders, low-stock list, quick actions.
3. **Orders:** list, status filter, search, date filter, **Export CSV**; detail with status update, status history timeline, **Send Update on WhatsApp** button.
4. **Products:** list (search, category filter, bulk delete), Add/Edit form (basic info, pricing, sale, images upload, sizes, colors, stock, SKU, published toggle).
5. **Categories:** add/edit/delete with optional image.
6. **Coupons:** create/edit (percentage or fixed, min order, expiry, usage limit, active).
7. **Customers:** list with orders count and total spent; customer order history panel.
8. **Banners:** homepage banners (image, title, subtitle, button text/link, active, order/drag reorder, preview).
9. **Website Settings** (most important): brand & identity (name, logo, favicon), contact & location (WhatsApp, phone, email, address, Google Maps link, city), social links, announcement bar (text + show/hide), shipping (free-shipping minimum, standard fee), WhatsApp order message template and admin WhatsApp number. Live preview of header/footer.
10. **Sales report:** dashboard chart + Orders CSV export (see Open Items).

## 5. Business Rules
1. Currency PKR, displayed `Rs. 2,499`. Prices use tabular numerals.
2. Shipping fee = `shipping_fee` setting (default Rs. 200); **free** when subtotal after discount ≥ `free_shipping_min` (default Rs. 2000). Both editable.
3. Payment method is always `cod`.
4. Order statuses (fixed order): `pending → confirmed → processing → shipped → delivered`; `cancelled` can be set from any non-delivered status.
5. Order number format `PK-YYYY-NNNNN` (e.g. `PK-2026-00001`), unique, generated by the database.
6. Prices, discounts, shipping and totals are **always recalculated server-side** at order time; client totals are never trusted.
7. Stock: ordering reduces `stock_quantity`; order is rejected if stock is insufficient; cancelling an order restores stock. Stock ≤ 5 is "low stock"; 0 shows "Out of Stock" and disables Add to Cart.
8. Coupon valid only if: active, not expired, usage limit not reached, subtotal ≥ minimum order. `percentage` (1–100) or `fixed` (PKR). One coupon per order.
9. Guest orders require name, phone (`03XX-XXXXXXX`), address, city; email optional. Phone is normalised to `92XXXXXXXXXX` for WhatsApp links.
10. Cities offered: Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Peshawar, Quetta, Other.
11. WhatsApp links use `https://wa.me/<number>?text=<url-encoded message>`. The browser **cannot auto-send** a WhatsApp message; the customer taps Send. UI copy must say "Send your order details on WhatsApp", not "we have sent".
12. Admin-only data (all `/admin/*`) is protected by Supabase RLS, not just by hidden routes.

## 6. Functional Requirements (summary)
- Responsive: Mobile 390px and Desktop 1440px match Stitch; tablet interpolates.
- Product data, categories, banners, settings, orders all live in Supabase.
- Cart persists in local storage; merged order is created through one server function (`place_order`).
- All text/labels in English; brand name and contact info read from `site_settings`.

## 7. Non-Functional Requirements
- Performance: lazy-load images, skeleton shimmer loaders, code-split admin routes.
- Security: no secrets in frontend or repo, RLS on every table, server-side price calculation, input validation.
- Accessibility: visible focus, alt text, contrast AA, reduced-motion respected.
- SEO basics: page titles from brand name, meta descriptions, semantic headings.

## 8. Scope & Exclusions
**In scope:** everything above.
**Out of scope (v1):** online payments/cards, multi-language/RTL, international shipping, courier API integration, email notifications, product variants with separate stock per size, AI features (so no AI Gateway), inventory per warehouse, multiple admin users.

## 9. Open Items / Gaps Found While Reviewing Stitch
Stitch UI does not include these; defaults below are applied unless the owner changes them:
| # | Gap | Default applied |
|---|---|---|
| G1 | Forgot Password screen (link exists on login) | Simple `/forgot-password` page using Supabase reset email, same styling |
| G2 | Footer pages (About, Contact, FAQ, Terms) | Simple content pages `/about /contact /faq /terms`, styled like the site, text editable later |
| G3 | Guest "Track My Order" | `/track-order` form (order number + phone) reusing the order-detail layout |
| G4 | Reviews moderation | Only logged-in customers can post; no admin screen in v1 |
| G5 | Newsletter "10% off first order" | Stores email only (`newsletter_subscribers`); no automatic coupon |
| G6 | Sales report | Dashboard revenue chart + Orders CSV export |
| G7 | Size Guide modal | Static size chart table |
| G8 | Icons: prompt said Lucide, Stitch used Material Symbols Outlined | Follow Stitch (Material Symbols) |
| G9 | Hanger/flip animation not present in Stitch code | Implemented in React per `04` §7 |

---

# 02_TRD.md — Technical Requirements Document

## 1. Stack
| Layer | Choice |
|---|---|
| UI design source | Google Stitch export Zip (Google Drive: `[ProjectName]_UI_Stitch.zip`) — **UI source of truth** |
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS (compiled, same config as the Zip), Google Fonts Space Grotesk + Inter, Material Symbols Outlined |
| Routing | React Router v6 |
| Data/Auth/Storage | Supabase (PostgreSQL, Auth, Storage) via `@supabase/supabase-js` |
| State/data fetching | TanStack Query (server state) + small Zustand/Context stores (cart, auth, settings) |
| Forms | React Hook Form + Zod |
| Animation | `motion` (Framer Motion) + CSS |
| Charts (admin) | Recharts |
| Hosting | **Cloudflare Workers & Pages only** (deploy from GitHub `main`) |
| AI services | None → **no AI Gateway** |

> The earlier idea of Cloudflare D1/R2 is **not used**. Database, auth and file storage are Supabase. Do not use Vercel.

## 2. Architecture
Single-page app (SPA). The browser talks directly to Supabase using the **anon/publishable key**; security is enforced by RLS and `security definer` functions (see `05_Backend_Schema.md`). No custom server in v1. No secrets exist in the frontend or repo. The Supabase **service-role key must never be used or committed**.

## 3. UI Zip → React + TypeScript Conversion
1. Attach the Drive Zip. For each of the 25 screens read `<screen>_mobile/code.html`, `<screen>_desktop/code.html` and `screen.png`.
2. Copy the Zip's `tailwind.config` `theme.extend` (colors, fontFamily, borderRadius, spacing) into `tailwind.config.ts`; import the same Google Fonts.
3. Create one **responsive** component per screen (map in `04` §2): mobile markup below `lg`, desktop markup from `lg`. Extract shared pieces: `Navbar`, `AnnouncementBar`, `Footer`, `ProductCard`, `CategoryChip`, `PriceTag`, `StatusPill`, `FilterSidebar`, `FilterSheet`, `QuantityStepper`, `SizeSelector`, `ColorSwatches`, `WhatsAppButton`, `AdminSidebar`, `AdminTopBar`, `StatCard`, `DataTable`, `BottomSheet`, `ConfirmDialog`, `Toast`, `Skeleton`, `EmptyState`.
4. **Design, layout, colors, spacing, class names stay the same.** Only add data, routing, state, validation, and the animations in `04` §7.
5. Replace placeholder brand text, WhatsApp number, sample products/orders with live data; replace `href="#"` with routes.

## 4. Frontend Folder Structure
```
src/
  main.tsx, App.tsx, routes.tsx
  lib/            supabase.ts, format.ts (PKR, dates), whatsapp.ts, phone.ts, constants.ts
  services/       settings.ts, products.ts, categories.ts, banners.ts, cart.ts,
                  orders.ts, coupons.ts, wishlist.ts, addresses.ts, auth.ts, reviews.ts,
                  admin/{dashboard,orders,products,categories,coupons,customers,banners,settings,upload}.ts
  store/          cartStore.ts, authStore.ts, settingsStore.ts
  hooks/          useSettings, useAuth, useCart, useDebounce, useReducedMotion
  components/     common/, storefront/, account/, admin/
  pages/          (as mapped in 04 §2) + account/ + admin/ + NotFoundPage, ForgotPasswordPage, TrackOrderPage, static pages
  guards/         RequireAuth.tsx, RequireAdmin.tsx
  types/          database.ts (types matching 05_Backend_Schema)
  styles/         index.css
public/           _redirects
```

## 5. Supabase Integration
`src/lib/supabase.ts`:
```ts
import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = createClient(url, key);
```
- If env vars are missing, show a clear setup screen in dev instead of crashing.
- Service layer uses **exact** table/column names from `05_Backend_Schema.md`. Orders are created only with `supabase.rpc('place_order', { payload })`; coupons validated with `rpc('validate_coupon')`; guest tracking with `rpc('get_order_public')`; dashboard with `rpc('admin_dashboard_stats' | 'admin_revenue_last_30_days' | 'admin_order_status_counts')`.
- At this stage (AI Studio) the Supabase project does not exist yet. Code must be **Supabase-ready** and fail gracefully (error states, empty states) until ChatGPT creates the database. Do not fake a backend with localStorage except the cart.
- Settings are fetched once at startup (`site_settings` id=1) and drive brand name, logo, favicon (`<link rel=icon>`), document title, footer, announcement bar, WhatsApp number, shipping rules.

## 6. Authentication
- Customers: Supabase email + password (`signUp`, `signInWithPassword`, `resetPasswordForEmail`, `updateUser`). Profile row comes from the DB trigger.
- Admin: **password only form.** `signInWithPassword({ email: import.meta.env.VITE_ADMIN_EMAIL, password })`, then `rpc('is_admin')` must be true, otherwise sign out and show "Incorrect password". The admin email is not a secret; the password is never stored in code. `RequireAdmin` re-checks on each admin route load.
- Session persisted by supabase-js; auth state in `authStore`.

## 7. Storage Strategy
Buckets `product-images`, `banners`, `branding`, `avatars` (public read; admin write except avatars). Upload helper validates type/size (≤5 MB), generates unique file names, returns the public URL saved in the table. Client-side resize/compress optional (≤1600px).

## 8. Security Requirements
- RLS on all tables; no direct order insertion from the client; prices/stock/coupons computed in `place_order`.
- No service-role key, no secrets in code or GitHub. Only `VITE_` public variables.
- Validate all inputs with Zod (phone pattern `^03\d{2}-?\d{7}$`, email, required fields); escape/encode WhatsApp text with `encodeURIComponent`; never render user HTML (no `dangerouslySetInnerHTML` except none).
- Admin routes code-split and guarded; customer cannot reach admin data even by URL.
- Generic auth error messages; Supabase rate limiting relied upon.

## 9. API / Service Requirements
Each service function returns typed data and throws typed errors; UI shows toast + inline error. Pagination 12/page for products (24 for admin tables), server-side filtering/sorting for category and search (price range, sizes via `sizes @> ARRAY[..]`, colors, rating, sort: newest, price asc/desc, popularity). Search uses `ilike` / trigram on `name` and `description`.

## 10. Cloudflare Deployment Requirements
- Workers & Pages, GitHub repo, branch `main`.
- Build command `npm run build`, output directory `dist`, framework preset Vite/React.
- **SPA fallback:** `public/_redirects` containing `/* /index.html 200`.
- `package-lock.json` present; **no** `bun.lock` / `bun.lockb`; root `.npmrc` with exactly `legacy-peer-deps=true`.
- `package.json` scripts: `dev`, `build` (`tsc -b && vite build` or `vite build`), `preview`. Node version set via `engines`/`.nvmrc` (Node 20 or 22).
- Env vars set in Cloudflare **before** the build (Vite inlines them at build time).
- No dependency on Cloudflare Functions in v1.

## 11. Environment Variables (complete list)
| Name | Where from | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | Supabase → Project Settings → API → Project URL | public |
| `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`) | Supabase → API → anon / publishable key | public by design; RLS protects data |
| `VITE_ADMIN_EMAIL` | the admin auth user's email created by ChatGPT | public, not secret |
| `VITE_SITE_URL` (optional) | final Cloudflare/custom domain | used for password-reset redirect |
Provide `.env.example` with these names and **empty** values. `.env` is git-ignored.

## 12. Performance & Quality
Lazy routes (admin separate chunk), `loading="lazy"` + width/height on images, skeletons, memoised lists, debounce search (300 ms), TanStack Query caching (settings 5 min, products 1 min). Lint + `tsc` must pass; no `any` in service layer.

## 13. Notifications / Integrations
WhatsApp only through `wa.me` links (`lib/whatsapp.ts` builds messages from the template with `{brand_name} {items} {total} {name} {phone} {address} {city} {order_number}`). No WhatsApp Business API, no email service in v1.

---

# 03_App_Flow.md — User & Admin Experience
Screen/page names and routes match the Stitch Zip and `04_UI_UX_Design_Brief.md` §2 exactly.

## 1. Route Table
**Public:** `/` Home Page · `/category/:slug` Category Collection Page (slugs include `sale`, `new-arrivals`) · `/product/:slug` Product Detail Page · `/search?q=` Search Results Page · `/cart` Cart Page · `/checkout` Checkout Page · `/order-confirmation/:orderNumber` Order Confirmation Page · `/login` · `/register` · `/forgot-password` · `/track-order` · `/about` `/contact` `/faq` `/terms`
**Customer (login required):** `/account/orders` · `/account/orders/:orderNumber` · `/account/wishlist` · `/account/profile` · `/account/addresses`
**Admin (admin login required):** `/admin/login` · `/admin` Dashboard · `/admin/orders` · `/admin/orders/:id` · `/admin/products` · `/admin/products/new` · `/admin/products/:id/edit` · `/admin/categories` · `/admin/coupons` · `/admin/customers` · `/admin/banners` · `/admin/settings`

## 2. Guards & Roles
- Guest: public pages + checkout. Wishlist heart for a guest → redirect to `/login?next=<current>` (after login the item is added).
- `/account/*` without session → `/login?next=...`.
- `/admin/*` without admin session → `/admin/login`. A logged-in customer opening `/admin` is sent to `/` (not shown an error that reveals admin exists).
- Admin check = `is_admin()` from Supabase, verified on load; RLS is the real protection.
- Unknown route → simple 404 page in site style.

## 3. Customer Flows
### 3.1 Browse → Buy (website order)
Home → category chip/nav → **Category Collection Page** (filters, sort, pagination) → product card → **Product Detail Page** (choose size, color, qty; size required, color required if the product has colors) → **Add to Cart** (toast, cart badge bounce) or **Buy Now** (adds item, goes to `/checkout`) → **Cart Page** (quantity, remove, coupon, totals) → **Checkout Page** → **Place Order** → **Order Confirmation Page**.
Cart rules: stored in local storage (works for guests); out-of-stock/low items validated again at checkout.

### 3.2 WhatsApp Order
- Product page "Order via WhatsApp": opens `wa.me/<whatsapp_number>?text=...` with the product, selected size/color, qty and price (template from settings).
- Cart "Order via WhatsApp": same with all cart lines and total.
- Order Confirmation "View on WhatsApp": prefilled message with order number, items, total, name, phone, address. The customer taps Send. The owner confirms on WhatsApp (this is the COD confirmation step).
- If `whatsapp_number` is empty, WhatsApp buttons are hidden.

### 3.3 Checkout
Form: Full Name*, Phone* (`03XX-XXXXXXX`), Email (optional), Address*, City* (dropdown), Postal Code. Logged-in users get saved addresses to pick from and are pre-filled. Payment: Cash on Delivery card (only option). Mobile: order-summary accordion + sticky Place Order. On submit: validate → call `place_order` → clear cart → navigate to `/order-confirmation/:orderNumber` (data is passed in router state; a refresh falls back to `get_order_public` when logged in, or shows a short "Order placed" page with the number).
Errors: stock changed (message with the item, return to cart), coupon invalid, network error (retry button; the cart is kept).

### 3.4 Authentication
- **Login** (`/login`): email + password, show/hide, Forgot Password, Sign In → `next` param or `/account/orders`; Create Account → `/register`; **Continue as Guest** → `/checkout`.
- **Register:** name, email, phone, password, confirm, strength bar → success → `/account/orders`.
- **Forgot Password:** email → Supabase reset mail → set-new-password screen.
- Logout from account sidebar / navbar menu → `/`.
- Errors: invalid credentials, email already used, weak password, mismatch.

### 3.5 Account
- **Orders:** list (cards mobile / table desktop) with status pills; empty state "No orders yet".
- **Order Detail:** header, status tracker (Pending → Confirmed → Processing → Shipped → Delivered; Cancelled shows a red state), items, address, payment (COD), totals, Contact Support on WhatsApp.
- **Wishlist:** grid with filled hearts, Add to Cart, Remove; empty state.
- **Profile:** name, phone, read-only email, avatar upload, change password accordion, Save Changes.
- **Addresses:** cards, Default pill, Add/Edit (bottom sheet mobile / panel desktop), Delete with confirm, Set as default.
- **Track Order (guest):** order number + phone → order detail view.

### 3.6 Search
Navbar search (icon/overlay on mobile) → `/search?q=` → results with filters; no results → empty state with Browse All. Searches product name, description and category.

## 4. Admin Flows
### 4.1 Login
`/admin/login`: password field only → success `/admin`; wrong password → red border + "Incorrect password"; after 5 failures show a short wait message (relies on Supabase rate limits).
### 4.2 Dashboard
Stats (orders, revenue, products, customers), revenue chart (30 days), status donut, recent orders, low stock (≤5). Quick actions: Add Product, View Orders, Settings.
### 4.3 Orders
List with status chips, search (order # / customer), date range, pagination, Export CSV (filtered rows). Order Detail: change status via dropdown + Update (writes `order_status_history`), **Send Update to Customer on WhatsApp** (`wa.me/<customer phone>?text=<status message>`), customer info, address, items, price breakdown, timeline. Cancelling restores stock.
### 4.4 Products
List (search, category chips, stock/out-of-stock badge, bulk select + Delete Selected, pagination). Add/Edit: all form sections; image upload to `product-images` (multi, remove, reorder); sizes chips; colors (name + hex); Save → back to list with toast; Cancel → list. Delete shows confirm dialog (soft warning if product appears in orders; order history keeps snapshots).
### 4.5 Categories / Coupons / Banners
Simple CRUD with bottom sheet (mobile) or right panel (desktop). Coupons: auto-generate code button, type toggle, min order, expiry, usage limit, active toggle. Banners: image, title, subtitle, button text/link, active toggle, drag reorder, preview toggle.
### 4.6 Customers
Table/cards with orders count, total spent, joined; click opens a panel with that customer's orders.
### 4.7 Website Settings
Tabs (Brand · Contact · Social · Store · WhatsApp) on desktop, accordion on mobile, with a live preview of header/footer. Saving shows toast "Settings saved successfully". Changes reflect on the storefront immediately (settings loaded on app start and cached with a short TTL).

## 5. States (all screens)
- **Loading:** skeleton shimmer in the final layout shape.
- **Empty:** designed empty states (cart, wishlist, orders, search, admin lists).
- **Error:** inline field errors (red border + caption) and toast for server/network errors with Retry.
- **Success:** toast + green check animation (add to cart, save, order placed).
- Confirm dialogs for deletes and status → Cancelled.

## 6. Order Lifecycle
`pending` (placed) → owner confirms on WhatsApp → `confirmed` → `processing` → `shipped` → `delivered`; or `cancelled` (stock restored). Each change is timestamped in history and visible to the customer (account) and admin.

---

# 04_UI_UX_Design_Brief.md — Based on the Final Stitch Design

> ## ⚠️ MANDATORY — READ FIRST
> The Google Drive file **`[ProjectName]_UI_Stitch.zip`** (Stitch export) is the **single source of truth for the UI**.
> - **Use the Zip's code and design as-is.** Do NOT create a new design.
> - Do NOT change layout, colors, typography, spacing, radius, shadows, component styles or navigation structure.
> - Convert each `code.html` into React + TypeScript components, keeping the same markup structure, Tailwind classes and look. Only add: real data, routing, state, forms, auth, and the animations in §7.
> - Each screen exists twice: `<screen>_mobile` (390px) and `<screen>_desktop` (1440px). Build **one responsive component per screen** that renders the mobile design below the `lg` breakpoint and the desktop design from `lg` (1024px) up.
> - `pakistani_haute_commerce/DESIGN.md` in the Zip is the design-system reference; `<screen>/screen.png` is the visual reference for each screen.
> - If the Zip and these documents disagree, **the Zip wins for visuals; the documents win for data and behavior.**

---

## 1. Zip Structure
`stitch_follower_tracking_system/` contains 50 screen folders (`<name>_mobile`, `<name>_desktop`, each with `code.html` + `screen.png`), `pakistani_haute_commerce/DESIGN.md`, and `00_stitch_ui_prompts_1.md` (the original prompts).
Stitch code is plain HTML + **Tailwind via CDN** (`cdn.tailwindcss.com` with an inline `tailwind.config`) + Google Fonts + **Material Symbols Outlined** icons. In the React project, use real Tailwind (Vite + PostCSS) with the **same `theme.extend` config** (colors, fonts, radius, spacing copied from the Zip), and the same fonts/icons.

## 2. Screen → Route → Component Map
| # | Stitch folder (`_mobile` / `_desktop`) | Screen name | Route | React component |
|---|---|---|---|---|
| 1 | `home_page` | Home Page | `/` | `pages/HomePage` |
| 2 | `category_collection_page` | Category Collection Page | `/category/:slug` | `pages/CategoryPage` |
| 3 | `product_detail_page` | Product Detail Page | `/product/:slug` | `pages/ProductDetailPage` |
| 4 | `search_results_page` | Search Results Page | `/search` | `pages/SearchPage` |
| 5 | `cart_page` | Cart Page | `/cart` | `pages/CartPage` |
| 6 | `checkout_page` | Checkout Page | `/checkout` | `pages/CheckoutPage` |
| 7 | `order_confirmation_page` | Order Confirmation Page | `/order-confirmation/:orderNumber` | `pages/OrderConfirmationPage` |
| 8 | `customer_login_page` | Customer Login Page | `/login` | `pages/LoginPage` |
| 9 | `customer_register_page` | Customer Register Page | `/register` | `pages/RegisterPage` |
| 10 | `customer_account_orders` | Customer Account - Orders | `/account/orders` | `pages/account/OrdersPage` |
| 11 | `customer_account_order_detail` | Customer Account - Order Detail | `/account/orders/:orderNumber` | `pages/account/OrderDetailPage` |
| 12 | `customer_account_wishlist` | Customer Account - Wishlist | `/account/wishlist` | `pages/account/WishlistPage` |
| 13 | `customer_account_profile` | Customer Account - Profile | `/account/profile` | `pages/account/ProfilePage` |
| 14 | `customer_account_addresses` | Customer Account - Addresses | `/account/addresses` | `pages/account/AddressesPage` |
| 15 | `admin_login_page` | Admin Login Page | `/admin/login` | `pages/admin/AdminLoginPage` |
| 16 | `admin_dashboard` | Admin Dashboard | `/admin` | `pages/admin/DashboardPage` |
| 17 | `admin_orders_list` | Admin - Orders List | `/admin/orders` | `pages/admin/OrdersListPage` |
| 18 | `admin_order_detail` | Admin - Order Detail | `/admin/orders/:id` | `pages/admin/OrderDetailPage` |
| 19 | `admin_products_list` | Admin - Products List | `/admin/products` | `pages/admin/ProductsListPage` |
| 20 | `admin_add_edit_product` | Admin - Add/Edit Product | `/admin/products/new`, `/admin/products/:id/edit` | `pages/admin/ProductFormPage` |
| 21 | `admin_categories` | Admin - Categories | `/admin/categories` | `pages/admin/CategoriesPage` |
| 22 | `admin_coupons` | Admin - Coupons | `/admin/coupons` | `pages/admin/CouponsPage` |
| 23 | `admin_customers` | Admin - Customers | `/admin/customers` | `pages/admin/CustomersPage` |
| 24 | `admin_banners` | Admin - Banners | `/admin/banners` | `pages/admin/BannersPage` |
| 25 | `admin_website_settings` | Admin - Website Settings | `/admin/settings` | `pages/admin/SettingsPage` |

Extra pages not in Stitch (build in the same style, see PRD §9): `/forgot-password`, `/track-order`, `/about`, `/contact`, `/faq`, `/terms`.

## 3. Design Tokens (from Zip `DESIGN.md` — copy exactly)
**Colors:** primary `#2563EB` (hover `#1D4ED8`), sky `#0EA5E9`, light blue `#EFF6FF`, page bg `#F8FAFF`, surface `#FFFFFF`, text `#0F172A` / body `#334155` / muted `#64748B`, border `#E2E8F0`, success `#16A34A`, sale `#DC2626`, warning/stars `#F59E0B`, WhatsApp `#25D366` (WhatsApp buttons only). Admin sidebar `#0F172A`, active item `#2563EB`. Use the full Tailwind color map in the Zip's `tailwind.config` (surface-*, primary-*, etc.).
**Typography:** Space Grotesk (headings, prices, buttons; 600/700) + Inter (body/labels; 400/500/600). Hero 64/72 desktop, 36/44 mobile; prices `tabular-nums`; badges uppercase, +0.05em.
**Shape:** buttons/inputs 10px, cards 14px, pills 999px, circles 50%.
**Spacing/Layout:** max width 1280px; desktop 12-col, 20px gutters, 40px margins; mobile 16px margins, 12px gutters; section padding 80px desktop / 48px mobile; product grid 4-col desktop, 2-col mobile; PDP 55/45 split; cart/checkout 60/40 with sticky summary.
**Elevation:** hairline `1px #E2E8F0`; card shadow `0 4px 20px -2px rgba(37,99,235,.08)`; hover `0 12px 28px -4px rgba(37,99,235,.12)` + `translateY(-3px)`; header = white 85% + `backdrop-blur(12px)`.
**Components:** primary/secondary/WhatsApp buttons (press = `scale(.97)`), chips (selected = blue fill), size boxes 44×44, inputs 48px with blue focus ring, product cards (3:4 image, badges top-left, heart top-right), sale/new/stock badges, marquee announcement bar (blue), tables (admin: header `#EFF6FF`, alternate rows `#F8FAFF`), stat cards with 4px blue top border.
**Z-index:** content 0, sticky summaries 10, floating WhatsApp + sticky nav 40, drawers/sheets 50.
**Icons:** Material Symbols Outlined (as used in the Zip); WhatsApp = official filled brand icon; social icons filled.

## 4. Responsive Behavior
| Area | Mobile (<1024px) | Desktop (≥1024px) |
|---|---|---|
| Navbar | hamburger drawer, logo, search/heart/cart icons | center nav links + icons |
| Filters | bottom sheet | left sidebar 280px |
| PDP | stacked, swipe gallery, sticky actions | 55/45 split |
| Cart/Checkout | single column, collapsed summary accordion, sticky Place Order | 60/40, sticky summary |
| Account | horizontal tab strip | 260px sidebar |
| Admin | top bar + hamburger drawer, card lists | dark 260px sidebar, tables |
| Add/Edit sheets (addresses, categories, coupons, banners) | bottom sheet | inline right panel / slide-in |

## 5. What to Keep Identical vs. What to Wire
**Keep identical:** every layout, class, color, font, spacing, icon, illustration placement, empty-state design, and screen text style.
**Wire to real behavior:**
- Brand name/logo/footer/contact/social/announcement text ← `site_settings` (replace every `KINETIC PK`, `KINETIC LABS`, `ZAFER` or other placeholder brand text; show `[BRAND_NAME]` when the setting is empty).
- Placeholder WhatsApp number `923001234567` ← `site_settings.whatsapp_number`.
- Product/category/banner/review/order sample data ← Supabase data (Zip sample products, names, prices and order numbers are examples only).
- Links that are `href="#"` in the Zip ← proper routes from §2.
- Forms ← validation + Supabase calls (checkout via `place_order`).
- Order/coupon/stat numbers ← live queries.

## 6. Important UI Corrections / Notes
1. Order Confirmation text "We've sent your order details to WhatsApp" must read **"Send your order details on WhatsApp so we can confirm your order"** with the green button opening `wa.me` with the prefilled message (browsers cannot auto-send).
2. Home desktop product cards showed blank image areas in the Zip → render real images; use the 3:4 skeleton/placeholder when an image is missing.
3. Image placeholders in the Zip (hero, banners, category tiles, logo) are replaced by admin-uploaded images; until then keep neutral placeholders.
4. Checkout shows **only** Cash on Delivery.
5. Admin login shows **only** a password field.
6. Customer Login has a **Continue as Guest** button → `/checkout`.
7. Status pill colors: Pending yellow, Confirmed/Processing light blue, Shipped blue, Delivered green, Cancelled red.
8. Zip uses Material Symbols, although the original prompt mentioned Lucide: keep Material Symbols.
9. Phone placeholder `03XX-XXXXXXX`; prices `Rs. 2,499`.

## 7. Animations (add in React; Stitch HTML has none)
Respect `prefers-reduced-motion` (disable all below when set). Use CSS/Tailwind or the `motion` (Framer Motion) package.
1. **Page load:** fade + slide-up, opacity 0→1, `translateY(20px→0)`, 400ms ease-out; scroll-triggered fade-in-up for sections/product grids.
2. **Hero:** staggered text reveal (150ms per line) and a **curtain/reveal** transition between banner slides.
3. **Hanger effect (cards):** category tiles and product cards look like **clothes hanging on a hanger**: a small hanger graphic sits at the top center of the card; on hover/tap the card **swings like a pendulum** (rotate ±3–4°, pivot at top center, ~600ms damped) and the image does a subtle 3D **flip/reveal** on click to show a quick-view back face (name, price, sizes, Add to Cart, WhatsApp). Keep layout identical to the Stitch cards; this is an overlay effect only.
4. Card hover lift `-4px` + shadow deepen (200ms); image scale 1→1.04 (300ms).
5. Buttons: hover shadow, active `scale(.97)`; Add to Cart: pulse + green check flash; cart icon bounce when an item is added; wishlist heart fill with bounce.
6. Announcement bar: continuous marquee; navbar blur + shadow after scroll; skeleton shimmer loaders; toasts for add-to-cart/settings saved.
7. Drawers/bottom sheets: slide-up 250ms; modals fade/scale.
*(Note: the exact wording of the original Prompt 1 animation request was lost with the old chat history; items 2–3 are reconstructed from the previous conversation — adjust if the owner wants something different.)*

## 8. Image & Icon Direction
Fashion photography on white/clean backgrounds, 3:4 portrait for products, 16:9/21:9 for hero banners, square for category tiles. Logo: transparent PNG/SVG from admin. Icons are all vector (Material Symbols), no image icons needed. Detailed image list is produced later (Images workflow).

## 9. Accessibility
Visible focus ring (`0 0 0 3px rgba(37,99,235,.15)` + blue border), contrast AA, alt text for all images, labels for inputs, `aria-live` for toasts, keyboard-operable sheets/modals, touch targets ≥ 44px, disabled sizes shown with 0.4 opacity + slash.

## 10. Known Zip Gaps / Inconsistencies (for AI Studio)
- Tailwind CDN + inline config → migrate to compiled Tailwind with the same config.
- Multiple `href="#"` links → wire to routes.
- Hard-coded placeholder brand, WhatsApp number, sample data → dynamic.
- No animations, no loading/error states for most screens → add simple skeleton/error/empty states in the existing style.
- Screens missing from Stitch: see §2 extra pages.

---

# 05_Backend_Schema.md — Supabase Schema (Planning Document)
Planning only. Nothing is created from this file by AI Studio. ChatGPT later builds the real Supabase project from it, matching the actual code. **Table and column names below are the contract**; the frontend service layer must use exactly these names.

Conventions: snake_case, `uuid` primary keys (`gen_random_uuid()`), `created_at timestamptz default now()`, money as `numeric(10,2)` in PKR.

## 1. Enums
- `order_status`: `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`
- `coupon_type`: `percentage`, `fixed`
- `app_role`: `customer`, `admin`

## 2. Tables

### profiles (1:1 with auth.users)
`id uuid PK → auth.users(id) on delete cascade`, `full_name text`, `email text`, `phone text`, `avatar_url text`, `role app_role default 'customer'`, `created_at`.
Trigger `handle_new_user` inserts a profile on signup (role always `customer`; admin role is set manually only).

### categories
`id`, `name text unique not null`, `slug text unique not null`, `image_url text`, `sort_order int default 0`, `is_active bool default true`, `created_at`.
Seed: Men's, Women's, Caps, Shoes, Hoodies, Jackets, T-Shirts, Accessories, Sale (slug `sale`, virtual collection filter), New Arrivals (slug `new-arrivals`, virtual).

### products
`id`, `name`, `slug unique`, `description text`, `details text`, `category_id → categories`, `gender text check in ('men','women','unisex')`, `price numeric not null`, `sale_price numeric null`, `is_on_sale bool default false`, `sizes text[] default '{}'`, `colors jsonb default '[]'` (`[{"name":"Black","hex":"#111111"}]`), `stock_quantity int default 0 check >= 0`, `sku text`, `is_published bool default true`, `is_new bool default false`, `is_best_seller bool default false`, `rating_avg numeric(2,1) default 0`, `rating_count int default 0`, `created_at`, `updated_at`.
Indexes: `(category_id)`, `(slug)`, `(is_published, created_at desc)`, GIN trigram on `name` for search.

### product_images
`id`, `product_id → products on delete cascade`, `url text not null`, `sort_order int default 0`.

### reviews
`id`, `product_id → products`, `user_id → profiles`, `author_name text`, `rating int check 1..5`, `comment text`, `is_approved bool default true`, `created_at`. Trigger keeps `products.rating_avg/rating_count` updated.

### wishlist_items
`id`, `user_id → profiles`, `product_id → products`, `created_at`, **unique (user_id, product_id)**.

### addresses
`id`, `user_id → profiles`, `full_name`, `phone`, `address_line text`, `city text`, `postal_code text`, `is_default bool default false`, `created_at`. Only one default per user (trigger or partial unique index).

### orders
`id`, `order_number text unique not null` (`PK-YYYY-NNNNN`), `user_id uuid null → profiles` (null for guest), `customer_name`, `customer_phone`, `customer_email null`, `address_line`, `city`, `postal_code null`, `subtotal`, `shipping_fee`, `discount_amount default 0`, `total`, `coupon_code null`, `payment_method text default 'cod'`, `status order_status default 'pending'`, `notes text null`, `created_at`, `updated_at`.
Indexes: `(user_id, created_at desc)`, `(status, created_at desc)`, `(order_number)`.

### order_items
`id`, `order_id → orders on delete cascade`, `product_id → products on delete set null`, `product_name text`, `image_url text`, `size text null`, `color text null`, `quantity int check > 0`, `unit_price numeric`, `line_total numeric`. (Names/prices are snapshots.)

### order_status_history
`id`, `order_id → orders on delete cascade`, `status order_status`, `note text null`, `changed_by uuid null`, `created_at`. Trigger inserts a row on order insert and on every status change.

### coupons
`id`, `code text unique not null` (stored uppercase), `type coupon_type`, `value numeric not null`, `min_order_amount numeric default 0`, `expires_at timestamptz null`, `usage_limit int null`, `used_count int default 0`, `is_active bool default true`, `created_at`.

### banners
`id`, `image_url`, `title`, `subtitle`, `button_text`, `button_link`, `sort_order int default 0`, `is_active bool default true`, `created_at`.

### site_settings (single row, `id = 1`, check id = 1)
`brand_name text default '[BRAND_NAME]'`, `logo_url`, `favicon_url`, `whatsapp_number text` (digits, e.g. `923001234567`), `phone`, `email`, `address`, `city`, `google_maps_link`, `instagram_url`, `facebook_url`, `tiktok_url`, `announcement_text text default 'Free Delivery on Orders Above Rs. 2000 | Cash on Delivery Available | Nationwide Delivery Across Pakistan'`, `announcement_enabled bool default true`, `free_shipping_min numeric default 2000`, `shipping_fee numeric default 200`, `whatsapp_order_template text`, `admin_whatsapp_number text`, `updated_at`.
Default template: `Hello {brand_name}, I want to order:\n{items}\nTotal: {total}\nName: {name}\nPhone: {phone}\nAddress: {address}, {city}`.

### newsletter_subscribers
`id`, `email unique`, `created_at`.

## 3. Views
- `admin_customers_view`: profiles where role='customer' + `orders_count`, `total_spent` (excluding cancelled), `joined_at`. Admin only.

## 4. Functions (all `security definer`, `set search_path = public`)
| Function | Purpose |
|---|---|
| `is_admin()` returns bool | true if `profiles.role='admin'` for `auth.uid()` |
| `validate_coupon(p_code text, p_subtotal numeric)` | returns `{valid, discount, message}`; callable by anyone |
| `place_order(payload jsonb)` | **Only way to create orders** (guest + user). Payload: customer fields, `items[{product_id,size,color,quantity}]`, `coupon_code`. Re-reads prices from `products`, checks stock, applies coupon, computes shipping from `site_settings`, inserts order + items, decrements stock, increments coupon `used_count`, returns `{order_id, order_number, total}` |
| `get_order_public(p_order_number text, p_phone text)` | guest tracking: returns order + items + history only if number and phone match |
| `cancel_order_restore_stock(p_order_id uuid)` | admin; sets cancelled and restores stock (also run by status-change trigger) |
| `admin_dashboard_stats()` | totals: orders, revenue (excluding cancelled), products, customers, low-stock count |
| `admin_revenue_last_30_days()` | rows `{day, revenue}` |
| `admin_order_status_counts()` | rows `{status, count}` |
| `set_updated_at()` trigger fn | maintains `updated_at` |
| `generate_order_number()` | uses sequence `order_number_seq`: `'PK-' || to_char(now(),'YYYY') || '-' || lpad(nextval(...)::text,5,'0')` |

## 5. RLS (enable on every table)
| Table | anon | authenticated customer | admin |
|---|---|---|---|
| categories | select active | select active | all |
| products, product_images | select where published | same | all |
| reviews | select approved | insert own; select approved | all |
| wishlist_items | – | all on own rows | select |
| addresses | – | all on own rows | select |
| profiles | – | select/update own (cannot change `role`) | all |
| orders, order_items, order_status_history | **no direct access** (use `place_order`, `get_order_public`) | select own (`user_id = auth.uid()`) | all |
| coupons | no direct select (use `validate_coupon`) | same | all |
| banners | select active | select active | all |
| site_settings | select (public fields only are used by UI; no secrets stored) | select | update |
| newsletter_subscribers | insert only | insert only | select |
Rule: customers must never be able to update `profiles.role`; enforce with a column-level restriction or trigger.

## 6. Storage Buckets
| Bucket | Public read | Write |
|---|---|---|
| `product-images` | yes | admin only |
| `banners` | yes | admin only |
| `branding` (logo, favicon, category images) | yes | admin only |
| `avatars` | yes | owner writes `avatars/<uid>/*` |
Limits: images only (jpeg/png/webp/svg for logo), max 5 MB.

## 7. Auth Settings
- Email + password; email confirmation **off** for v1 (can be switched on later).
- **Admin account:** one Supabase Auth user created by ChatGPT with a fixed email; its password is set by the owner in Supabase (never in the repo). Its `profiles.role = 'admin'`. The admin login form shows only a password field and signs in with `VITE_ADMIN_EMAIL` + typed password, then verifies `is_admin()`.
- Password reset emails use the site URL from the deployment.

## 8. Seed Data
One `site_settings` row, the categories above, 2–3 sample banners, ~12 sample products with placeholder images (marked clearly so the owner replaces them), 1 sample coupon `WELCOME10` (10%, min Rs. 1500).

---

# 06_Implementation_Plan.md — Internal Build Plan for Google AI Studio
This is an execution plan for AI Studio to follow **in one run** after the message `Follow the plan`. It is not a set of user prompts.
Read all six files **and** the attached Google Drive Zip `[ProjectName]_UI_Stitch.zip` first. The Zip's code is the UI base (see `04_UI_UX_Design_Brief.md`, top banner).

## Ground Rules
1. Do not redesign. Convert the Zip's screens to React + TypeScript with identical look.
2. Table/column names exactly as in `05_Backend_Schema.md`; page names/routes exactly as in `03_App_Flow.md` / `04` §2.
3. Supabase-ready code only; no real project exists yet. No secrets, no hardcoded keys, env vars with `VITE_` prefix (`02_TRD.md` §11).
4. Brand name, logo, WhatsApp number, contact info always come from `site_settings` (never hardcoded).
5. Build all 25 screens (+ extra pages) — do not stop after a subset.

## Build Order
**Step 0 — Zip base:** read the Zip, list the 25 screens × 2 versions, read `DESIGN.md`.
**Step 1 — Project setup:** Vite + React + TS, Tailwind (config copied from Zip), fonts, Material Symbols, ESLint, `.npmrc` (`legacy-peer-deps=true`), `public/_redirects` (`/* /index.html 200`), `package-lock.json` (no bun lock), `.env.example`, `.gitignore`, folder structure from `02_TRD.md` §4.
**Step 2 — Foundations:** `lib/supabase.ts`, `types/database.ts`, formatters (`Rs. 2,499`), phone/WhatsApp helpers, stores (cart persisted in localStorage, auth, settings), React Query provider, routing with guards (`RequireAuth`, `RequireAdmin`), toast system, skeleton/empty/error components, reduced-motion hook.
**Step 3 — Layout & design system components:** `AnnouncementBar` (marquee, from settings), `Navbar` (mobile drawer + desktop), `Footer`, floating WhatsApp button, `ProductCard` (with hanger swing/flip effect), buttons, chips, inputs, badges, bottom sheet, modal, confirm dialog, pagination, admin shell (sidebar + top bar).
**Step 4 — Storefront pages:** Home, Category, Product Detail (gallery, selectors, size-guide modal, WhatsApp order, reviews, related), Search, Cart (coupon via `validate_coupon`, shipping rule from settings, WhatsApp order), Checkout (`place_order`), Order Confirmation (WhatsApp send button), 404.
**Step 5 — Auth & account:** Login (+guest), Register, Forgot Password, Orders, Order Detail (tracker), Wishlist, Profile (avatar upload, password change), Addresses (sheet/panel), Track Order (guest).
**Step 6 — Admin panel:** Admin Login (password only), Dashboard (stats RPCs + Recharts line/donut + low stock), Orders list (filters, CSV export), Order Detail (status update, history, WhatsApp update), Products list + Add/Edit (upload, sizes, colors, bulk delete), Categories, Coupons, Customers, Banners (reorder, preview), Website Settings (tabs, live preview, per-tab save).
**Step 7 — Static pages:** About, Contact (uses settings), FAQ, Terms.
**Step 8 — Animations:** apply `04` §7 across the site (page load, hero curtain reveal, hanger swing + flip cards, hover/press states, cart bounce, heart fill, marquee, shimmer).
**Step 9 — Polish:** responsive pass at 390 / 768 / 1440, accessibility pass, SEO titles from brand name, favicon from settings, loading/empty/error states on every data screen.
**Step 10 — QA:** run checklist below, fix everything found.

## Dependencies Between Steps
Settings store → Navbar/Footer/WhatsApp everywhere. Cart store → Cart/Checkout/Navbar badge. Auth store → guards/account/admin. Services → pages. Admin shell → all admin pages.

## Testing Checkpoints (AI Studio verifies before finishing)
- `npm run build` succeeds; `dist` is produced; `tsc` has no errors.
- Every route in `03_App_Flow.md` renders; refresh on a deep route works (SPA fallback).
- Each page visually matches its Zip `screen.png` at 390px and 1440px.
- Cart totals: free shipping at ≥ `free_shipping_min`, coupon discount, final total consistent.
- Checkout validation (phone format, required fields); COD is the only payment option.
- WhatsApp links open with correct encoded text; hidden when number empty.
- Admin routes unreachable without admin session; admin login has only a password field.
- No hardcoded brand/number/keys; no secrets; `.env.example` present.
- Missing env vars → friendly setup message, not a blank page.

## Final Checklist (Pass 2 re-verification)
- [ ] 25 screens implemented (+ forgot password, track order, 4 static pages)
- [ ] UI matches the Drive Zip (colors, fonts, spacing, components, mobile + desktop)
- [ ] All placeholder brand text (`KINETIC PK`, etc.) replaced by `site_settings.brand_name`
- [ ] Service layer matches `05_Backend_Schema.md` names exactly (tables, columns, RPCs)
- [ ] `place_order`, `validate_coupon`, `get_order_public`, dashboard RPCs used as specified
- [ ] Animations present and respect reduced motion
- [ ] Cloudflare-ready: `npm run build` → `dist`, `public/_redirects`, `package-lock.json`, no bun lock, `.npmrc`
- [ ] Env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_EMAIL`, optional `VITE_SITE_URL`
- [ ] No secrets/service-role key anywhere; README lists setup steps and env vars

## Handover Notes for Later Stages
- ChatGPT will create the Supabase project from `05_Backend_Schema.md` and compare it to this code; keep names consistent so mismatch is minimal.
- Later changes go directly to the `main` branch (no pull requests).
