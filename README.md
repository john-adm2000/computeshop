# TechBazaar — Computer & Accessories Ecommerce (India)

A full-stack ecommerce storefront built with **Next.js 16 (App Router, Cache Components)**, **Prisma 7**, and **PostgreSQL** (local Prisma Postgres dev server — no Docker required).

## Features

- **Storefront**: home page, category browsing (nested categories), product detail pages, search, pagination
- **Filters**: brand checkboxes, price ranges, sorting (price, rating, newest, discount)
- **Cart**: persistent client-side cart (localStorage) with quantity management
- **Checkout**: Indian address form (state/pincode validation), Cash on Delivery, order creation with stock decrement and oversell protection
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

## Project structure

```
app/                  # App Router pages
  page.tsx            # Home
  category/[slug]/    # Category listing + filters
  product/[slug]/     # Product detail
  search/             # Search results
  cart/ checkout/     # Cart & checkout
  order-success/      # Order confirmation + tracking
  sitemap.ts robots.ts
components/           # UI components (cart, header, filters, checkout…)
lib/
  prisma.ts           # PrismaClient singleton (PrismaPg adapter)
  data.ts             # Cached data-access functions ('use cache')
  actions.ts          # Server actions (placeOrder)
  orders.ts           # Order lookups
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
