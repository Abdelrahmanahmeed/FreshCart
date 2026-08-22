# FreshCart

FreshCart is a modern e-commerce storefront for groceries, fashion, electronics, and more. Built with **Next.js 16** and **TypeScript**, it connects to the [Route Misr E-Commerce API](https://ecommerce.routemisr.com) for products, cart, orders, and user data. The app supports guest shopping with a local cart, authenticated checkout, order tracking, and an in-app shopping assistant.

**Live Demo:** [https://fresh-cart-flame-nine.vercel.app](https://fresh-cart-flame-nine.vercel.app)

**Repository:** [https://github.com/Abdelrahmanahmeed/FreshCart](https://github.com/Abdelrahmanahmeed/FreshCart)

---

## Overview

FreshCart is a **portfolio / educational frontend application** that demonstrates a full shopping experience on top of a third-party REST API. It is not a standalone backend product — all product and account data comes from Route Misr's API, while the Next.js app handles routing, UI, session management, guest cart persistence, and client-side commerce flows.

The project uses the **Next.js App Router** with a mix of Server Components (data fetching, metadata) and Client Components (forms, cart controls, interactive UI).

---

## Features

### Authentication

- Email and password login via **NextAuth.js** (Credentials provider)
- User registration with **Zod** validation and password strength feedback
- Password reset flow: forgot password → verify reset code → set new password
- JWT-based session handling with protected routes (`/checkout`, `/orders`, `/profile`, `/wishlist`)
- Profile updates and password change for logged-in users

### Catalog & Search

- Home page with hero carousel, category grid, featured products, and promo sections
- Product catalog with keyword search, category/brand filters, price presets, and sorting
- Dedicated search page with grid/list view modes
- Category, subcategory, and brand listing pages
- Product detail pages with image gallery, pricing, stock info, related products, and share action

### Cart & Checkout

- **Guest cart** stored in `localStorage` for unauthenticated users
- **Authenticated cart** synced with the Route Misr API
- Quantity controls, coupon application, and cart clearing
- Checkout with saved or new shipping addresses (Egyptian phone validation)
- Cash on delivery and online card payment (via checkout session API)
- Standard and express delivery options with shipping fee calculation (free shipping over 500 EGP)

### Orders & Account

- Order history and order detail views
- Address book management (add, edit, delete)
- Wishlist synced with the API for authenticated users

### Reviews

- View product reviews and ratings
- Submit reviews when logged in

### Shopping Assistant

- Floating chat widget available across the app
- Intent-based product search, recommendations, and cart summaries
- Optional OpenAI reply polish when `OPENAI_API_KEY` and `ASSISTANT_OPENAI_POLISH=1` are configured

### UI / UX

- Responsive layouts using Tailwind CSS breakpoints (`sm`, `md`, `lg`, `xl`)
- Route-level loading skeletons and a global error boundary
- Toast notifications (Sonner) and a top navigation progress bar
- Empty states for cart, wishlist, orders, and search results
- Optimized remote images (AVIF/WebP) via `next/image`

### SEO

- Page metadata, Open Graph, and Twitter cards
- Dynamic `sitemap.xml` and `robots.txt`

---

## Tech Stack

| Category | Technologies |
|----------|-------------|
| Framework | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Authentication | NextAuth.js |
| Forms & Validation | React Hook Form, Zod |
| UI | shadcn/ui, Base UI, Embla Carousel |
| Icons | Lucide React, React Icons |
| Notifications | Sonner |
| API | Native `fetch` to Route Misr REST API |
| Deployment | Vercel |

---

## Project Structure

```text
fresh_cart/
├── app/                    # App Router pages, layouts, API routes, SEO files
│   ├── api/                # NextAuth and shopping assistant endpoints
│   ├── cart/               # Shopping cart
│   ├── checkout/           # Checkout and success pages
│   ├── orders/             # Order history and details
│   ├── products/           # Catalog and product detail
│   ├── categories/         # Category listings
│   ├── brands/               # Brand listings
│   ├── search/               # Search results
│   ├── profile/              # Account settings and addresses
│   └── ...                   # Auth, wishlist, loading & error states
├── components/             # Feature and shared UI components
│   ├── Assistant/          # Shopping assistant chat
│   ├── Auth/               # Login, register, password reset forms
│   ├── Cart/               # Cart page
│   ├── Checkout/           # Checkout flow
│   ├── Orders/             # Order views
│   ├── Profile/            # Account forms
│   └── ui/                 # Reusable UI primitives (shadcn)
├── Services/               # API client modules (auth, cart, orders, etc.)
├── lib/                    # Auth config, guest cart, wishlist, assistant logic
├── schemas/                # Zod validation schemas
├── types/                  # TypeScript declarations (e.g. NextAuth)
├── public/                 # Static assets
├── proxy.ts                # Route protection for authenticated areas
├── next.config.ts
└── package.json
```

| Directory | Purpose |
|-----------|---------|
| `app/` | Routes, server-side data fetching, metadata, and API handlers |
| `components/` | Reusable and feature-specific React components |
| `Services/` | Thin API layer — one module per domain (cart, orders, reviews, etc.) |
| `lib/` | Shared utilities, auth options, local storage helpers, assistant engine |
| `schemas/` | Form validation rules shared between client forms |

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Abdelrahmanahmeed/FreshCart.git
cd FreshCart
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```env
# Required — generate with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
NEXTAUTH_SECRET=your-secret-here

# Local development
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional — enable OpenAI reply polish in the shopping assistant
# OPENAI_API_KEY=
# OPENAI_MODEL=gpt-4o-mini
# ASSISTANT_OPENAI_POLISH=1
```

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXTAUTH_SECRET` | Yes | Secret for signing JWT sessions |
| `NEXTAUTH_URL` | Yes | Canonical app URL for NextAuth |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site URL used in metadata and sitemap |
| `OPENAI_API_KEY` | No | Enables optional assistant reply polish |
| `OPENAI_MODEL` | No | OpenAI model name (defaults to `gpt-4o-mini`) |
| `ASSISTANT_OPENAI_POLISH` | No | Set to `1` to enable OpenAI polish |

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint |

---

## API / Data Sources

All product and commerce data is provided by the **Route Misr E-Commerce API**.

| Base URL | Usage |
|----------|-------|
| `https://ecommerce.routemisr.com/api/v1` | Products, categories, brands, auth, orders, reviews, wishlist, addresses |
| `https://ecommerce.routemisr.com/api/v2` | Cart operations |

Authenticated requests send a Bearer token obtained during login. Guest cart data is stored locally and is not sent to the API until the user signs in.

The shopping assistant uses a local `/api/assistant` route that fetches the product catalog and optionally calls OpenAI for reply polish.

---

## Architecture / Technical Notes

- **App Router** — Server Components fetch catalog data with `revalidate` caching; interactive pages use Client Components.
- **Service layer** — `Services/` modules wrap `fetch` calls to the Route Misr API, keeping components free of endpoint details.
- **Authentication** — NextAuth Credentials provider stores the API JWT in the session; `proxy.ts` guards protected routes at the edge.
- **Dual cart model** — Guests use `localStorage` (`lib/guestCart.ts`); authenticated users sync through the cart API (`Services/Cart/`).
- **Form validation** — Zod schemas in `schemas/` are used with React Hook Form on registration and profile forms.
- **Assistant engine** — `lib/assistant/` parses user intent, filters products locally, and builds replies without requiring OpenAI.

---

## Responsive Design

Layouts adapt across screen sizes using Tailwind CSS utility breakpoints:

- **Mobile** — single-column grids, collapsible navigation menu, stacked checkout sections
- **Tablet (`sm`/`md`)** — multi-column product grids, expanded filter panels
- **Desktop (`lg`/`xl`)** — full navigation bar, sidebar filters, wider product grids (up to 5–6 columns)

---

## Accessibility

The project includes several accessibility practices:

- Semantic HTML elements (`main`, `section`, `nav`, form labels)
- `aria-label` attributes on icon-only buttons (cart, wishlist, search, quantity controls)
- `alt` text on product and brand images
- Visible focus styles on interactive elements (e.g. shadcn button `focus-visible` rings)
- Decorative icons marked with `aria-hidden="true"`

Accessibility has not been formally audited against WCAG standards.

---

## Screenshots

<!-- Add screenshots here when available -->
<!-- Example: ![Home page](./docs/screenshots/home.png) -->

Screenshots are not included in the repository yet. Add them to a `docs/screenshots/` folder and reference them here.

---

## Deployment

The project is deployed on **Vercel**:

**URL:** [https://fresh-cart-flame-nine.vercel.app](https://fresh-cart-flame-nine.vercel.app)

Make sure all required environment variables (`NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_SITE_URL`) are set in the Vercel project settings before deploying.

---

## Project Status

FreshCart is a **completed portfolio / educational project** built as part of the Route Front-End curriculum. It is actively maintained for deployment and demonstrates a production-style e-commerce frontend on top of a public training API.
