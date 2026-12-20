# TechBazaar — Computer & Accessories Ecommerce (India)

A full-stack ecommerce storefront built with **Next.js 16 (App Router, Cache Components)**, **Prisma 7**, and **PostgreSQL** (local Prisma Postgres dev server — no Docker required).

## Features

- **Storefront**: home page, category browsing (nested categories), product detail pages, search, pagination
- **Filters**: brand checkboxes, price ranges, sorting (price, rating, newest, discount)
- **Cart**: persistent client-side cart (localStorage) with quantity management
- **Checkout**: Indian address form (state/pincode validation), Cash on Delivery, order creation with stock decrement and oversell protection
- **Customer accounts**: email + password signup/login (scrypt hashing), 30-day signed session cookie, order history with status tracking, saved addresses, profile editing; checkout prefills the default address and can save new ones to the account
- **Order success / tracking**: order confirmation page with order lookup
- **SEO**: per-page metadata, OpenGraph/Twitter cards, JSON-LD (Organization, WebSite + SearchAction, Product, BreadcrumbList), `sitemap.xml`, `robots.txt`, canonical URLs
- **Performance**: Partial Prerendering — static shell + cached product data (`use cache`, `cacheLife`, `cacheTag`)

## Tech stack

- Next.js 16.5, React 19, TypeScript, Tailwind CSS v4
- Prisma 7 + `@prisma/adapter-pg` (node-postgres driver adapter)
- Local Prisma Postgres via `prisma dev` (swap `DATABASE_URL` for any Postgres in production)

## Getting started

```bash
# 1. Start the local database server (keep this running)
npm run db:dev

# Copy the DATABASE_URL it prints into .env if it differs

# 2. Apply migrations + seed the catalogue
npx prisma migrate dev
npm run db:seed

# 3. Run the app
npm run dev
```

Open http://localhost:3000

### Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run db:dev` | Local Prisma Postgres server |
| `npm run db:migrate` | Create/apply migrations |
| `npm run db:seed` | Seed categories, brands, 69 products |
| `npm run db:reset` | Reset DB and re-run migrations + seed |

### Admin panel

The admin panel is hidden behind a secret URL for security. Set
`NEXT_PUBLIC_ADMIN_PATH` in `.env` to an unguessable path (e.g.
`ops-x7k2-qz94-mn`) — the panel is then reachable only at
`/<that-path>` and `/admin` returns 404 (handled by `proxy.ts`).

Sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values from `.env`.
Sessions last 8 hours via a signed HTTP-only cookie; set `ADMIN_SECRET`
in production. The path is obscurity, not real security — keep a strong
password and consider IP allowlisting at the reverse proxy.

- **Dashboard** — revenue, order counts, pending orders, low-stock alerts
- **Orders** — search/filter by status, view details, update order & payment
  status (cancelling an order restocks items automatically)
- **Products** — search, create/edit (price, stock, category, brand, specs,
  image), toggle active/featured, delete

### Customer accounts

Visit `/login` (or the account icon in the header) to sign up or sign in.
Passwords are hashed with scrypt; sessions use a signed HTTP-only cookie
lasting 30 days (`tb_customer`). Set `ADMIN_SECRET` in `.env` for production —
it is also used to sign customer sessions.

- **`/account`** — profile overview and quick stats
- **`/account/orders`** — order history with live status tracking
- **`/account/addresses`** — saved addresses (add/edit/delete, default address)
- **Checkout** — logged-in customers get their details/address prefilled;
  ticking "Save this address" stores it on the account, and placed orders are
  linked to the customer

## Project structure

```
app/                  # App Router pages
  page.tsx            # Home
  category/[slug]/    # Category listing + filters
  product/[slug]/     # Product detail
  search/             # Search results
  cart/ checkout/     # Cart & checkout flow
  login/ account/     # Customer auth + account area
  admin/              # Admin panel (login, dashboard, orders, products)
  order-success/      # Order confirmation + tracking
  sitemap.ts robots.ts
components/           # UI components (cart, header, filters, checkout, account…)
lib/
  prisma.ts           # PrismaClient singleton (PrismaPg adapter)
  data.ts             # Cached data-access functions ('use cache')
  actions.ts          # Server actions (placeOrder)
  orders.ts           # Order lookups
  customer-auth.ts    # Customer passwords (scrypt) + session cookie
  customer-actions.ts # Signup/login/logout/address server actions
  customer-data.ts    # Customer order/address queries
  admin-auth.ts       # Admin session check
  admin-data.ts       # Admin dashboard/order/product queries
  admin-actions.ts    # Admin server actions (orders, products)
prisma/
  schema.prisma       # DB schema
  seed.ts             # Catalogue seed data
  migrations/
scripts/gen-images.mjs# Generates category placeholder SVGs
public/images/categories/ # Product/category images (SVG placeholders)
```

## Payment integration (next step)

Checkout currently creates orders with `paymentMethod: COD` and
`paymentStatus: PENDING`. To add online payments later:

1. Add a payment gateway service in `lib/payments/` (e.g. Razorpay).
2. In `app/checkout`, add a "Pay Online" option that creates a payment order,
   opens the gateway checkout, and verifies the signature in a route handler
   or server action.
3. Update `Order.paymentStatus` to `PAID` on successful verification and set
   `paymentMethod` accordingly. The `ONLINE` enum value already exists.

## Notes

- Product/category images are local SVG placeholders — replace
  `ProductImage.url` values (or extend the seed) with real image URLs and add
  the host to `images.remotePatterns` in `next.config.ts`.
- `NEXT_PUBLIC_SITE_URL` controls canonical URLs, sitemap and OG tags — set it
  to the production domain before deploying.
