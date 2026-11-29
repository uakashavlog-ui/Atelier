# 00_Stitch_UI_Prompts.md
## Google Stitch UI Design Prompts
### Premium Fashion E-Commerce Website

---

## A. Project Overview

**Website:** Premium Fashion E-Commerce Store (Pakistan)
**Purpose:** Online shopping for clothing, caps, shoes, hoodies, jackets, t-shirts
**Target Users:** Pakistani shoppers (men & women)
**Roles:** Public Visitor / Registered Customer / Admin
**Language:** English
**Direction:** LTR
**Delivery:** Pakistan nationwide — Cash on Delivery + WhatsApp order confirmation

---

## B. Global Design Direction
*(Include this block in EVERY batch prompt — keeps all screens consistent)*

```
GLOBAL DESIGN SYSTEM — USE FOR ALL SCREENS:

Color Palette:
- Primary Background: #FFFFFF (pure white)
- Secondary Background: #F8FAFF (very light blue-white)
- Primary Blue: #2563EB (buttons, links, accents)
- Light Blue: #EFF6FF (chip backgrounds, tags, hover states)
- Sky Blue: #0EA5E9 (secondary accent, hover)
- Dark Text: #0F172A (headings, main text)
- Body Text: #334155 (paragraphs, descriptions)
- Muted Text: #64748B (labels, captions, placeholders)
- Border: #E2E8F0 (cards, inputs, dividers)
- Success Green: #16A34A (in-stock, success badges)
- Sale Red: #DC2626 (sale badges, out-of-stock)
- WhatsApp Green: #25D366 (WhatsApp button only)
- Shadow: rgba(37, 99, 235, 0.08) (card shadows)

Typography:
- Display/Headings: Space Grotesk — Bold (700), SemiBold (600)
- Body/UI: Inter — Regular (400), Medium (500)
- Price/Numbers: Space Grotesk — Bold with tabular-nums
- Labels/Tags: Inter — Medium (500), letter-spacing 0.04em uppercase

Component Styles:
- Primary Button: bg #2563EB, white text, border-radius 10px, padding 12px 24px, font Space Grotesk SemiBold, hover bg #1D4ED8 with subtle shadow, smooth 200ms transition
- Secondary Button: border 1.5px #2563EB, text #2563EB, bg white, same radius, hover bg #EFF6FF
- WhatsApp Button: bg #25D366, white text, with WhatsApp icon, border-radius 10px
- Cards: white bg, 1px border #E2E8F0, border-radius 14px, subtle shadow, hover: lift + shadow deepen (transform translateY -3px)
- Input Fields: border 1.5px #E2E8F0, border-radius 10px, padding 12px 16px, focus border #2563EB with glow ring
- Badges/Tags: border-radius 999px (pill), small padding 4px 10px
- Sale Badge: bg #DC2626, white text, pill shape
- New Badge: bg #2563EB, white text, pill shape
- Rating Stars: filled #F59E0B (amber)

Spacing & Layout:
- Section padding: 80px top/bottom desktop, 48px mobile
- Card gap: 20px desktop, 12px mobile
- Max content width: 1280px centered
- Side gutter: 16px minimum on mobile, 40px desktop

Animations & Micro-interactions:
- Page load: fade-in + subtle slide-up (opacity 0→1, translateY 20px→0, 400ms ease-out)
- Hero banner: staggered text reveal (each line 150ms delay)
- Product cards: hover lift (translateY -4px) + shadow deepen, 200ms ease
- Images: scale 1→1.04 on hover, 300ms ease
- Buttons: scale 0.97 on click, shadow on hover
- Announcement bar: smooth horizontal scroll/marquee for text
- Navigation: backdrop-blur when scrolled, smooth shadow appearance
- Skeleton loaders: shimmer animation (light sweep) while loading
- Cart icon: bounce animation when item added
- Add to cart: button pulse + success state (green checkmark flash)
- Wishlist: heart fill animation (scale bounce)
- Section entrance: scroll-triggered fade-in-up for product grids

Icon Style:
- Lucide icons — stroke style, 1.5px weight, consistent 20-24px size
- WhatsApp: official brand icon (filled)
- Social icons: filled style

Mood: Premium, clean, modern — like a high-end fashion brand (Nike/Apple aesthetic)
```

---

## C. Total Screens Table

| # | Screen Name | Role | Purpose | Batch |
|---|-------------|------|---------|-------|
| 1 | Home Page | Public | Main landing page with hero, collections, products | 1 |
| 2 | Category Collection Page | Public | Browse products by category with filters | 1 |
| 3 | Product Detail Page | Public | Full product info, gallery, size/color picker | 1 |
| 4 | Search Results Page | Public | Search results with filters sidebar | 1 |
| 5 | Cart Page | Public | Shopping cart with items, totals, coupon | 1 |
| 6 | Checkout Page | Public/User | Delivery form, order summary, COD | 2 |
| 7 | Order Confirmation Page | Public/User | Order number, details, WhatsApp message sent | 2 |
| 8 | Customer Login Page | Public | Email + password login | 2 |
| 9 | Customer Register Page | Public | Sign up form | 2 |
| 10 | Customer Account - Orders | User | Order history list | 2 |
| 11 | Customer Account - Order Detail | User | Single order full detail + status | 3 |
| 12 | Customer Account - Wishlist | User | Saved products grid | 3 |
| 13 | Customer Account - Profile | User | Edit name, email, phone, password | 3 |
| 14 | Customer Account - Addresses | User | Saved delivery addresses | 3 |
| 15 | Admin Login Page | Admin | Password-only secure login | 3 |
| 16 | Admin Dashboard | Admin | Stats overview: orders, revenue, products | 4 |
| 17 | Admin - Orders List | Admin | All orders with status filter | 4 |
| 18 | Admin - Order Detail | Admin | Full order info + status update + WhatsApp | 4 |
| 19 | Admin - Products List | Admin | All products table with search/filter | 4 |
| 20 | Admin - Add/Edit Product | Admin | Product form with image upload | 4 |
| 21 | Admin - Categories | Admin | Manage categories list | 5 |
| 22 | Admin - Coupons | Admin | Manage discount coupon codes | 5 |
| 23 | Admin - Customers | Admin | Customer list with order count | 5 |
| 24 | Admin - Banners | Admin | Homepage banner management | 5 |
| 25 | Admin - Website Settings | Admin | WhatsApp no, phone, email, location, logo, name | 5 |

**Total: 25 screens × 2 (Mobile + Desktop) = 50 designs**

---

## D. Batch-wise Prompts

---

### BATCH 1 — Screens 1 to 5

```
Design these 5 screens for a PREMIUM FASHION E-COMMERCE WEBSITE (Pakistan). Generate BOTH Mobile (390×844px) and Desktop (1440×900px) versions for every screen.

---
[GLOBAL DESIGN SYSTEM]

GLOBAL DESIGN SYSTEM — USE FOR ALL SCREENS:

Color Palette:
- Primary Background: #FFFFFF (pure white)
- Secondary Background: #F8FAFF (very light blue-white)
- Primary Blue: #2563EB (buttons, links, accents)
- Light Blue: #EFF6FF (chip backgrounds, tags, hover states)
- Sky Blue: #0EA5E9 (secondary accent, hover)
- Dark Text: #0F172A (headings, main text)
- Body Text: #334155 (paragraphs, descriptions)
- Muted Text: #64748B (labels, captions, placeholders)
- Border: #E2E8F0 (cards, inputs, dividers)
- Success Green: #16A34A (in-stock, success badges)
- Sale Red: #DC2626 (sale badges, out-of-stock)
- WhatsApp Green: #25D366 (WhatsApp button only)

Typography: Space Grotesk (headings, prices, buttons) + Inter (body, labels)

Component Styles:
- Primary Button: bg #2563EB, white text, border-radius 10px, hover bg #1D4ED8
- Cards: white bg, 1px border #E2E8F0, border-radius 14px, hover: lift shadow
- Inputs: border 1.5px #E2E8F0, border-radius 10px, focus border #2563EB
- Sale Badge: bg #DC2626, white pill. New Badge: bg #2563EB, white pill.
- WhatsApp Button: bg #25D366, white text + WhatsApp icon

Animation notes (show as static hover/active states in design):
- Cards lift on hover, images scale slightly
- Buttons show pressed/hover state
- Hearts show filled/unfilled states
- Skeleton shimmer loaders shown as grey placeholder blocks

Mood: Premium, clean, Nike/Apple aesthetic — white dominant, blue accents

---

SCREEN 1 — Home Page

MOBILE (390px wide):
- Announcement bar: scrolling text "Free Delivery on Orders Above Rs. 2000 | Cash on Delivery Available | Nationwide Delivery Across Pakistan" — #2563EB bg, white text, small
- Sticky navbar: [Brand Logo placeholder left] [Search icon, Wishlist icon (heart), Cart icon (bag with count badge)] right — white bg, subtle bottom border
- Hamburger menu icon on mobile (left of logo)
- Hero Section: Full-width image placeholder (fashion model/clothing), overlay gradient bottom, big bold headline "Shop the Latest Fashion" in white Space Grotesk, subtext "New arrivals every week — delivered across Pakistan", two buttons: [Shop Now] (white) [WhatsApp Order] (#25D366)
- Featured Categories row: horizontal scroll chips — Men's | Women's | Caps | Shoes | Hoodies | Jackets | T-Shirts | Sale — pill chips, #EFF6FF bg, #2563EB text, active chip #2563EB bg white text
- Section: "New Arrivals" heading with "View All" link — 2-column grid of 4 product cards. Each card: image placeholder top (rounded top corners), product name, price in PKR (Rs. 2,499), original crossed-out price (Rs. 3,500), Sale badge, heart wishlist icon top-right, star rating (4.5 ★), [Add to Cart] blue button, [WhatsApp] green small button below
- Section: "Best Sellers" — same 2-column grid of 4 cards
- Full-width promo banner: blue gradient bg, white text "Shop Men's Collection", CTA button
- Section: "Women's Collection" — 2-column grid 4 cards
- Section: "Shop by Category" — 2×2 image grid: Caps/Shoes/Hoodies/Jackets — each with category name overlay
- Customer Reviews section: 3 review cards (name, stars, text, date)
- Newsletter: centered, "Get 10% Off Your First Order", email input + Subscribe button
- Footer: logo, tagline, navigation links (About, Contact, Track Order, FAQ), social icons (Instagram, Facebook, TikTok), WhatsApp number, copyright

DESKTOP (1440px wide):
- Announcement bar: same scrolling text, full width
- Sticky navbar: Logo left, navigation center [Home | Men | Women | Caps | Shoes | Hoodies | Jackets | Sale], icons right [Search | Wishlist | Cart (count badge)] — white bg, 1px bottom border #E2E8F0
- Hero: Full-width tall banner (600px height), split layout — left: headline + subtext + 2 buttons, right: large fashion image placeholder. Headline "New Season. New Style." Space Grotesk 64px bold
- Featured Categories: 7 horizontal chips, centered row
- "New Arrivals": 4-column product grid (8 products). Cards with image, name, prices, badges, wishlist, stars, [Add to Cart] + [WhatsApp Order] buttons
- "Best Sellers": same 4-column grid 8 products
- Promo banner: split — left image placeholder, right blue bg with text + button
- "Women's Collection": 4-column grid 8 products
- "Men's Collection": 4-column grid 4 products (teaser)
- Shop by Category: 4-column image grid (Caps, Shoes, Hoodies, Jackets)
- Reviews: 3-column review cards
- Newsletter: centered wide section
- Footer: 4-column layout (Brand info | Shop Links | Customer | Contact)

Navigation: Clicking category chip/nav → goes to Category Collection Page (Screen 2). Clicking product card → Product Detail Page (Screen 3). Clicking Search → Search Results Page (Screen 4). Clicking Cart → Cart Page (Screen 5).

---

SCREEN 2 — Category Collection Page (example: "Men's Clothing")

MOBILE (390px):
- Same sticky navbar
- Breadcrumb: Home > Men's Clothing
- Page title: "Men's Clothing" (Space Grotesk Bold 28px)
- Filter bar: horizontal scroll — Sort by [Newest ▼] | Filter icon button → opens bottom sheet filter
- Bottom sheet filter (show as overlay): Price Range slider (Rs. 500 — Rs. 15,000), Size chips (XS S M L XL XXL), Color swatches (dots), Category check list, [Apply Filters] blue button, [Clear] link
- Results count: "24 products found"
- 2-column product grid (show 6 products) — same card style as homepage
- Pagination: … or Load More button at bottom

DESKTOP (1440px):
- Same navbar
- Breadcrumb below navbar
- Two-column layout: Left sidebar (280px) + Right product grid
- Sidebar filters: Category (checkboxes), Price range slider, Size chips, Color swatches, Rating filter, [Apply] button, [Clear All] link
- Right: Sort dropdown top-right, "24 products" count, 4-column grid (8 products shown)
- Pagination bar bottom

Navigation: Product card → Screen 3. Cart icon → Screen 5.

---

SCREEN 3 — Product Detail Page

MOBILE (390px):
- Same sticky navbar (back arrow left)
- Image gallery: main image large, 4 thumbnail dots below (swipeable)
- Product info below image:
  - Breadcrumb: Home > Men's > Product Name
  - Product name: "Premium Cotton Hoodie" (Space Grotesk Bold 24px)
  - Rating row: ★★★★☆ 4.2 (38 reviews) — link scrolls to reviews
  - Price row: Rs. 2,499 (bold blue) | Rs. 3,500 (grey strikethrough) | -28% badge red
  - In Stock badge: green pill "In Stock (12 left)"
  - Size selector: label "Select Size" + horizontal chips (XS S M L XL XXL) — selected chip: #2563EB bg white text, unselected: border #E2E8F0
  - Color selector: label "Color" + color dot swatches (selected: ring around)
  - Quantity: − [2] + with styled counter
  - Size Guide link (opens modal)
  - Two primary buttons stacked: [Add to Cart] full-width blue | [Buy Now] full-width white/border
  - WhatsApp button: full-width green "Order via WhatsApp"
  - Divider
  - Product description tabs: Description | Details | Size Guide
  - Reviews section: overall rating + 3 individual reviews
  - Related Products: horizontal scroll row of 4 cards

DESKTOP (1440px):
- Same navbar
- Breadcrumb
- Two-column layout: Left (images 55%) | Right (product info 45%)
- Left: main large image + 4 thumbnail strip below (vertical left column option)
- Right: all product info, selectors, buttons (same content, wider layout)
- Description/Details as tabs below the two columns
- Reviews section: 2-column review cards
- Related Products: 4-column grid

Navigation: Add to Cart → updates cart icon count + toast notification. Buy Now → Checkout Page (Screen 6). WhatsApp → opens wa.me link.

---

SCREEN 4 — Search Results Page

MOBILE (390px):
- Same sticky navbar, search bar at top (active/focused state, blue border, magnifier icon)
- Search query shown: "Results for 'hoodie'" (italic muted)
- Filter bar: same as Category page (Sort | Filter button)
- 2-column grid results (show 6 product cards, same style)
- Empty state (also design): centered icon + "No products found for 'xyz'" + suggestion text + [Browse All] button

DESKTOP (1440px):
- Search bar prominent at top (centered, 600px wide, active state)
- "12 results for 'hoodie'"
- Left sidebar filters + 4-column product grid
- Empty state: centered illustration placeholder + message

Navigation: Product card → Screen 3. Clear search → Home.

---

SCREEN 5 — Cart Page

MOBILE (390px):
- Same sticky navbar
- Page title: "My Cart (3 items)"
- Cart items list (3 items):
  Each item card: product thumbnail left, name + size + color right, quantity −[1]+ controls, price, remove (trash icon)
- Coupon section: input field "Enter coupon code" + [Apply] button
- Order summary card:
  - Subtotal: Rs. 7,497
  - Shipping: Free (or Rs. 200)
  - Discount: −Rs. 750 (if coupon)
  - Divider
  - Total: Rs. 6,747 (bold large)
- [Proceed to Checkout] full-width blue button
- [Continue Shopping] link
- Empty cart state (also design): bag icon, "Your cart is empty", [Shop Now] button

DESKTOP (1440px):
- Two-column layout: Left (cart items 60%) | Right (order summary sidebar 40%)
- Left: cart items list with same controls
- Right: sticky summary card + coupon + checkout button
- Recommended products strip below cart (4 cards "You might also like")

Navigation: Checkout button → Screen 6. Continue shopping → Home.
```

---

### BATCH 2 — Screens 6 to 10

```
Design these 5 screens for the same PREMIUM FASHION E-COMMERCE WEBSITE. Generate BOTH Mobile (390×844px) and Desktop (1440×900px) versions for every screen. Continue the same design system from Batch 1.

---
[GLOBAL DESIGN SYSTEM — same as Batch 1, paste the full block here]
---

SCREEN 6 — Checkout Page

MOBILE (390px):
- Simple navbar (logo + secure lock icon — no cart/search during checkout)
- Progress indicator: [Cart] → [Details] → [Confirm] — step 2 active (blue)
- Form sections with clear headings:
  DELIVERY INFORMATION
  - Full Name (input)
  - Phone Number (input, placeholder: 03XX-XXXXXXX)
  - Email Address (input)
  - Delivery Address (textarea)
  - City (dropdown: Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Peshawar, Quetta, Other)
  - Postal Code (input)
  PAYMENT METHOD
  - Single option shown (selected): Cash on Delivery — card with COD icon, "Pay when your order arrives at your doorstep"
- Order Summary (collapsed accordion, tap to expand): shows item count + total
- [Place Order] full-width blue button (bottom, sticky)
- Note below: "By placing order you agree to our Terms"

DESKTOP (1440px):
- Two-column: Left form (60%) | Right sticky order summary sidebar (40%)
- Progress bar at top
- Full form on left
- Right sidebar: order items list (name, size, qty, price), subtotal, shipping, total — always visible
- [Place Order] button at bottom of sidebar

Navigation: Place Order → Screen 7 (Order Confirmation).

---

SCREEN 7 — Order Confirmation Page

MOBILE (390px):
- Simple navbar (logo only)
- Large centered success: animated checkmark circle (green, #16A34A), animated confetti dots around
- Heading: "Order Placed Successfully! 🎉" Space Grotesk Bold
- Order number: "Order #PK-2024-00847" (blue pill badge)
- Summary card: items ordered, delivery address, estimated delivery "3-5 business days"
- WhatsApp section: green card "We've sent your order details to WhatsApp. Our team will confirm your order shortly." — [View on WhatsApp] green button
- Payment info: "Cash on Delivery — Pay when order arrives"
- Two buttons: [Track My Order] blue | [Continue Shopping] white/border
- Footer note: "Questions? Contact us on WhatsApp"

DESKTOP (1440px):
- Centered layout, max 680px wide
- Same content, more spacious
- Confetti animation shown in hero area

Navigation: Track Order → Screen 11. Continue Shopping → Home.

---

SCREEN 8 — Customer Login Page

MOBILE (390px):
- Simple centered card layout
- Brand logo top center
- Heading: "Welcome Back" Space Grotesk Bold 28px
- Subtext: "Sign in to view your orders and wishlist"
- Form: Email input, Password input (show/hide toggle eye icon)
- [Forgot Password?] link right-aligned
- [Sign In] full-width blue button
- Divider: "or"
- [Continue as Guest] white/border button (for guest checkout)
- Bottom: "Don't have an account? Create Account" link

DESKTOP (1440px):
- Split layout: Left — large fashion image placeholder with brand overlay | Right — login form card centered (450px wide)
- Same form content on right

Navigation: Sign In → Account Orders (Screen 10). Create Account → Screen 9. Guest → Checkout (Screen 6).

---

SCREEN 9 — Customer Register Page

MOBILE (390px):
- Same simple centered card layout
- Logo top
- Heading: "Create Your Account"
- Form: Full Name, Email, Phone Number (03XX-), Password, Confirm Password
- Password strength indicator bar (shown at 'Strong' state)
- [Create Account] full-width blue button
- Already have account? Sign In link

DESKTOP (1440px):
- Same split layout as login (image left, form right)

Navigation: Create Account → Account Orders (Screen 10). Sign In → Screen 8.

---

SCREEN 10 — Customer Account — Orders

MOBILE (390px):
- Navbar with back arrow, "My Orders" title centered
- Account sidebar tabs (horizontal scroll): Orders (active) | Wishlist | Profile | Addresses
- Orders list (3 orders):
  Each order card: Order number + date, status pill (Pending/Shipped/Delivered — colored pills), items count + total price, [View Details] link arrow
- Empty state: package icon, "No orders yet", [Start Shopping] button

DESKTOP (1440px):
- Two-column: Left sidebar (account menu, 260px) | Right content area
- Sidebar: avatar/name, menu items [Orders | Wishlist | Profile | Addresses | Logout] — Orders active/highlighted
- Right: "My Orders" heading, orders list as table (Order # | Date | Items | Total | Status | Action)
- Status pills colored: Pending=yellow, Shipped=blue, Delivered=green, Cancelled=red

Navigation: View Details → Screen 11. Wishlist tab → Screen 12. Profile → Screen 13. Addresses → Screen 14.
```

---

### BATCH 3 — Screens 11 to 15

```
Design these 5 screens for the same PREMIUM FASHION E-COMMERCE WEBSITE. Generate BOTH Mobile (390×844px) and Desktop (1440×900px) versions. Continue the same design system from previous batches.

---
[GLOBAL DESIGN SYSTEM — same block, paste here]
---

SCREEN 11 — Customer Account — Order Detail

MOBILE (390px):
- Back arrow + "Order Detail" title
- Order header card: Order #PK-2024-00847, Date: 15 Nov 2024, Status: "Shipped" (blue pill)
- Order status tracker: horizontal steps — Pending ✓ → Confirmed ✓ → Processing ✓ → Shipped (active) → Delivered — with connecting line, completed steps filled blue dots, active pulsing
- Items section: each item card (image + name + size + color + qty + price)
- Delivery address card
- Payment: Cash on Delivery
- Price breakdown: subtotal, shipping, total
- [Contact Support on WhatsApp] green button bottom

DESKTOP (1440px):
- Same sidebar account menu
- Right: order header top, status tracker horizontal, two-column (items left, summary right)

---

SCREEN 12 — Customer Account — Wishlist

MOBILE (390px):
- "My Wishlist" title with item count
- 2-column product grid — same cards but with filled red heart, [Add to Cart] button, [Remove] X icon top-right
- Empty state: heart icon, "Your wishlist is empty", [Browse Products] button

DESKTOP (1440px):
- Sidebar + 4-column product grid

---

SCREEN 13 — Customer Account — Profile

MOBILE (390px):
- "My Profile" title
- Avatar circle (initials or photo) with camera icon to change
- Form: Full Name, Email (readonly + "Change Email" link), Phone Number, sections divided by thin lines
- Password Change section (collapsed accordion): Current Password, New Password, Confirm Password, [Update Password] button
- [Save Changes] blue button bottom

DESKTOP (1440px):
- Sidebar + right form (max 580px wide)

---

SCREEN 14 — Customer Account — Addresses

MOBILE (390px):
- "My Addresses" title + [+ Add New Address] blue button
- Address cards (2 addresses): name, full address, city, phone, [Edit] link, [Delete] link, "Default" pill badge on first
- Add/Edit Address bottom sheet (show overlay): Name, Phone, Address, City dropdown, Postal Code, [Set as Default] toggle, [Save] button

DESKTOP (1440px):
- Sidebar + right: 2-column address cards grid + add button

---

SCREEN 15 — Admin Login Page

MOBILE (390px):
- Dark/professional feel — white bg but more serious than customer login
- Centered card, padded
- Lock shield icon at top (blue, large)
- Heading: "Admin Access" Space Grotesk Bold
- Subtext: "Enter your admin password to continue"
- Password input (large, with show/hide toggle)
- [Login to Admin Panel] full-width blue button
- Security note: "This area is restricted to authorized personnel only"
- Brand logo bottom small

DESKTOP (1440px):
- Centered card (480px) on a subtle dark-pattern or gradient background
- Same content, more elevated shadow on card

Navigation: Correct password → Admin Dashboard (Screen 16). Wrong password → error state shown (red border on input, error message).
```

---

### BATCH 4 — Screens 16 to 20

```
Design these 5 screens for the ADMIN PANEL of a premium fashion e-commerce website. Generate BOTH Mobile (390×844px) and Desktop (1440×900px) versions. Same global design system — but admin panel uses a slightly more professional/data-focused layout.

---
[GLOBAL DESIGN SYSTEM — same block, paste here]

Admin Panel Additional Styles:
- Admin sidebar bg: #0F172A (dark navy) with white text/icons
- Admin active menu item: #2563EB bg
- Admin content area bg: #F8FAFF (very light blue-white)
- Stat cards: white bg, blue top-border accent (4px)
- Tables: white bg, alternating row #F8FAFF, header bg #EFF6FF
---

SCREEN 16 — Admin Dashboard

MOBILE (390px):
- Top bar: hamburger menu left, "Admin Dashboard" title center, logout icon right
- 4 stat tiles in 2×2 grid:
  - Total Orders: 1,247 (blue icon)
  - Total Revenue: Rs. 8,45,000 (green icon)
  - Total Products: 186 (purple icon)
  - Total Customers: 423 (orange icon)
  Each tile: white card, top-left colored icon, big number Space Grotesk Bold, label small muted text, +12% green growth badge bottom
- Recent Orders section: last 5 orders list (Order#, customer name, total, status pill)
- Quick Actions row: [+ Add Product] [View Orders] [Settings] icon buttons
- Low Stock Alert: 3 product names in red warning card

DESKTOP (1440px):
- Left sidebar (dark navy, 260px): logo top, menu items [Dashboard | Orders | Products | Categories | Coupons | Customers | Banners | Settings | Logout] with icons, active = blue highlight
- Right content: "Dashboard" heading + date
- 4 stat cards in a row (each 1/4 width)
- Two-column below: Left — Revenue chart (line chart, last 30 days, blue line) | Right — Order status donut chart
- Recent Orders table: columns (Order # | Customer | Date | Items | Total | Status | Action)
- Low Stock Products table: (Product | Category | Stock | Action)

Navigation: Menu items → respective screens. Add Product → Screen 20.

---

SCREEN 17 — Admin — Orders List

MOBILE (390px):
- Top bar: back arrow + "Orders" title + filter icon
- Status filter chips: All | Pending | Confirmed | Processing | Shipped | Delivered | Cancelled — horizontal scroll, active = blue
- Search bar: "Search by order # or customer..."
- Orders list: each order card — Order #, customer name + city, date, total, status pill, arrow to detail
- Pull to refresh indicator at top

DESKTOP (1440px):
- Sidebar + right content
- "Orders" heading + total count + [Export CSV] button top right
- Status filter tabs row
- Search + date range filter row
- Table: Order # | Customer | City | Date | Items | Total | Status | Action(View button)
- Pagination bottom

Navigation: View → Screen 18. Status chips filter the list.

---

SCREEN 18 — Admin — Order Detail

MOBILE (390px):
- Back + "Order #PK-2024-00847"
- Status update section: current status pill + dropdown to change status + [Update] button
- WhatsApp button: [Send Update to Customer on WhatsApp] green button
- Customer info card: name, phone, email
- Delivery address card
- Order items: each item image + name + size + color + qty + price
- Price breakdown
- Order timeline at bottom: status history with timestamps

DESKTOP (1440px):
- Sidebar + right: two-column layout (order info left, status/actions right sidebar within content)
- Status update card prominent top-right: dropdown + Update button
- WhatsApp button green prominent

Navigation: Update status → refreshes status. WhatsApp → opens wa.me link. Back → Screen 17.

---

SCREEN 19 — Admin — Products List

MOBILE (390px):
- Top bar + "Products" title + [+ Add Product] blue button
- Search bar: "Search products..."
- Category filter chips: horizontal scroll
- Products list (cards): image thumbnail left, name + category + price + stock count, Edit icon, Delete icon (red)
- Out of stock shown with red "Out of Stock" badge
- Floating [+ Add] blue circle button bottom right

DESKTOP (1440px):
- Sidebar + right
- "Products" heading + count + [+ Add Product] button top right
- Search + category filter row
- Table: Image | Name | Category | Price | Stock | Status | Actions (Edit/Delete icons)
- Bulk actions: select checkboxes + [Delete Selected] button
- Pagination

Navigation: Edit → Screen 20 (pre-filled). Add Product → Screen 20 (empty). Delete → confirm dialog shown.

---

SCREEN 20 — Admin — Add/Edit Product

MOBILE (390px):
- Top bar: back arrow + "Add Product" (or "Edit Product") title + [Save] button top right
- Form sections:
  BASIC INFO: Product Name input, Description textarea, Category dropdown
  PRICING: Price (PKR) input, Sale Price input (optional), toggle "On Sale?"
  IMAGES: Image upload area (dashed border, cloud upload icon, "+ Upload Images"), uploaded image thumbnails with × to remove (show 3 thumbnails)
  VARIANTS:
    Sizes: chip checkboxes (XS S M L XL XXL) — tap to select
    Colors: color swatch picker + "Add Color" option (name + hex)
  INVENTORY: Stock Quantity input, SKU input (optional)
  VISIBILITY: toggle "Published" (blue when on)
- [Save Product] full-width blue button bottom

DESKTOP (1440px):
- Sidebar + right: two-column form layout
- Left column: Basic Info + Description + Images
- Right column: Pricing + Variants + Inventory + Visibility
- [Save Product] + [Cancel] buttons top right

Navigation: Save → Products List (Screen 19). Cancel → Screen 19.
```

---

### BATCH 5 — Screens 21 to 25

```
Design these 5 final screens for the ADMIN PANEL of a premium fashion e-commerce website. Generate BOTH Mobile (390×844px) and Desktop (1440×900px) versions. Same design system and admin styles as Batch 4.

---
[GLOBAL DESIGN SYSTEM — same block + Admin Additional Styles, paste here]
---

SCREEN 21 — Admin — Categories

MOBILE (390px):
- Top bar: "Categories" + [+ Add Category] button
- Categories list (cards): category name, product count, Edit icon, Delete icon
- Add/Edit Category bottom sheet overlay: Name input, (optional) Image upload, [Save] button
- Empty state if no categories

DESKTOP (1440px):
- Sidebar + right
- Two-column: Left list/table | Right add/edit form panel (inline)
- Table: Category Name | Products | Action (Edit/Delete)
- Right panel form slides in when Add/Edit clicked

---

SCREEN 22 — Admin — Coupons

MOBILE (390px):
- "Coupons" title + [+ Create Coupon] button
- Coupons list (cards): Code (bold monospace), Type (% or fixed), Discount value, Min order, Expiry date, Usage count, Active toggle, Edit/Delete icons
- Create/Edit Coupon bottom sheet:
  Code input (auto-generate button), Type toggle (Percentage / Fixed Amount), Discount value, Minimum order amount, Expiry date picker, Usage limit, Active toggle, [Save] button

DESKTOP (1440px):
- Table: Code | Type | Discount | Min Order | Expiry | Used | Active | Actions
- Right panel for create/edit form

---

SCREEN 23 — Admin — Customers

MOBILE (390px):
- "Customers" title, search bar
- Customer list (cards): name + email + phone, total orders count, total spent, join date, [View Orders] link

DESKTOP (1440px):
- Table: Name | Email | Phone | Orders | Total Spent | Joined | Actions
- Click customer → slide-in panel showing their order history

---

SCREEN 24 — Admin — Banners

MOBILE (390px):
- "Homepage Banners" title + [+ Add Banner] button
- Banner list: image thumbnail preview, title text, active/inactive toggle, order/position number, Edit/Delete icons
- Drag handle to reorder
- Add/Edit Banner sheet: Image upload, Title input, Subtitle input, Button Text input, Button Link input, Active toggle, [Save]

DESKTOP (1440px):
- Left: banner list with previews + reorder handles
- Right: edit form panel
- Preview mode toggle to see how banner looks on homepage

---

SCREEN 25 — Admin — Website Settings

This is the most important admin screen. ALL website-wide settings managed from one place.

MOBILE (390px):
- Top bar: "Website Settings" title + [Save All Changes] blue button
- Settings sections (accordion or separate cards):

  BRAND & IDENTITY:
  - Website/Brand Name (text input) — "This name appears in browser tab and footer"
  - Logo Upload (image upload, shows current logo preview + change button)
  - Favicon Upload (small icon preview)

  CONTACT & LOCATION:
  - WhatsApp Number (input, with WhatsApp icon, placeholder: 923001234567 — "Orders will be sent here")
  - Phone Number (input)
  - Email Address (input)
  - Business Address / Location (textarea)
  - Google Maps Link (input, optional)
  - City (input)

  SOCIAL MEDIA LINKS:
  - Instagram URL input
  - Facebook URL input
  - TikTok URL input

  ANNOUNCEMENT BAR:
  - Announcement Text (textarea — "Free Delivery on Orders Above Rs. 2000 | Cash on Delivery Available")
  - Toggle: Show/Hide announcement bar

  SHIPPING SETTINGS:
  - Free Shipping Minimum (Rs. input, default 2000)
  - Standard Shipping Fee (Rs. input, default 200)

  WHATSAPP ORDER SETTINGS:
  - Auto-message template for order (textarea, pre-filled with template)
  - Admin WhatsApp number (same as above or different)

- [Save All Changes] full-width blue button bottom
- [Cancel] link

DESKTOP (1440px):
- Sidebar + right
- Right: settings in organized sections with tab navigation at top (Brand | Contact | Social | Store | WhatsApp)
- Each tab shows relevant settings with Save button
- Preview panel on right: shows how header/footer looks with current settings (live preview card)

Navigation: Save → success toast notification "Settings saved successfully". Each section saves independently on desktop.
```

---

## E. استعمال کی ہدایات (آپ کے لیے)

### Stitch میں کیسے استعمال کریں:

**Batch ترتیب:** پہلے Batch 1 (Screens 1-5) → پھر Batch 2 (6-10) → Batch 3 (11-15) → Batch 4 (16-20) → Batch 5 (21-25)

**اہم بات:** ہر Batch prompt میں `[GLOBAL DESIGN SYSTEM — same block, paste here]` لکھا ہے — وہاں اوپر سے **Section B کا پورا Global Design System block** copy کر کے paste کریں۔ یہ ضروری ہے تاکہ تمام screens کا ڈیزائن ایک جیسا رہے۔

**Mobile + Desktop دونوں:**
- Stitch میں ہر screen کے دونوں versions بنوائیں
- Google Stitch میں device toggle ہوتا ہے — Mobile اور Desktop الگ الگ generate کریں

**Screen نام وہی رکھیں** جو اس فائل کی Table C میں ہیں (جیسے "Home Page", "Cart Page", "Admin Dashboard") تاکہ بعد میں routes match ہوں۔

**Consistency check:** ہر Batch کے بعد دیکھیں کہ:
- رنگ وہی ہیں (#2563EB blue، white bg)
- کارڈز کا style وہی ہے
- Navbar consistent ہے

**UI Zip export:** سب screens بن جانے کے بعد:
1. تمام screens select کریں
2. "Export" یا "Download Code" آپشن سے Zip download کریں
3. فائل نام رکھیں: `[YourBrandName]_UI_Stitch.zip`

**پھر:** وہ Zip مجھے (Claude کو) دیں — میں review کروں گا اور confirm کروں گا کہ سب ٹھیک ہے، پھر آپ اسے Google Drive پر upload کریں گے۔

---

**کل Screens:** 25 screens × 2 (Mobile + Desktop) = **50 designs**
**Batches:** 5 batches (ہر batch میں 5 screens)
