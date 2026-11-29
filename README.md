# Pakistani Fashion E-Commerce Storefront & Admin

A responsive, Cash-on-Delivery (COD) fashion e-commerce platform built for Pakistan with live store branding controls, WhatsApp commerce links, customer accounts, and an admin management console.

## Setup Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values.
3. **Run development server:**
   ```bash
   npm run dev
   ```
4. **Verify types, unit tests, and production build:**
   ```bash
   npm run lint
   npx tsx --test src/lib/businessLogic.test.ts
   npm run build
   ```

## Environment Variables

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL (`Project Settings -> API`) |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon / publishable key (RLS enforces data access) |
| `VITE_ADMIN_EMAIL` | Admin account email used with the password-only `/admin/login` form |
| `VITE_SITE_URL` | Optional deployed URL used for password-reset redirect links |
| `GEMINI_API_KEY` | Server-side API key for `/api/ai/*` endpoints (never exposed to browser) |
| `GEMINI_AI_MODEL` | Optional server-side model override |
| `ADMIN_PASSWORD` | Optional server-side passcode for Admin Panel preview authentication |
| `SESSION_SECRET` | Optional HMAC signing secret for admin session Bearer tokens |
| `APP_URL` | Hosted application URL |

## Cloudflare Workers / Pages Deployment

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **SPA fallback:** Configured via `wrangler.jsonc` (`"not_found_handling": "single-page-application"`), compatible with `npx wrangler deploy` without triggering `_redirects` infinite-loop validation errors
- **NPM config:** `.npmrc` includes `legacy-peer-deps=true`
- Set all `VITE_*` environment variables in Cloudflare **before** triggering a build.
