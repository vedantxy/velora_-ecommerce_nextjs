# Velora — Full-Stack Next.js E-Commerce Storefront & Admin Platform

Velora is a full-stack e-commerce web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**. It unifies a curated editorial **Storefront** and a high-density **Admin Operations Console** in a single codebase.

---

## Features

### Storefront (Customer Side)
- **Editorial Home Showcase** (`/`): Featured highlights, new arrivals, curated categories, and Cash on Delivery trust pillars (Static / ISR 60s).
- **Advanced Catalog & Sidebar Filtering** (`/products`, `/categories/[...slug]`): Server-side pagination, keyword search, sort (`newest`, `price-asc`, `price-desc`, `rating`), category, subcategory, brand, and min/max price filtering.
- **Product Detail Experience** (`/products/[id]`): SSG (`generateStaticParams`) + ISR, variant selector, stock-clamped quantity selector, wishlist toggle, Suspense-streamed verified buyer reviews, and related products.
- **Guest & Synced Cart** (`/cart`): Persistent `localStorage` cart via Zustand for guests, automatically merged with MongoDB on login and kept synchronized across sessions.
- **Wishlist** (`/wishlist`): Persistent Zustand wishlist store synced with MongoDB for logged-in customers.
- **Cash on Delivery Checkout** (`/checkout`): React Hook Form + Zod validated shipping form, authoritative server-side price/stock verification, atomic inventory deduction, and Order Success confirmation (`/orders/[id]/success`).
- **Order Tracking, Cancellation & Returns** (`/orders`, `/orders/[id]`): Filterable order history, audit status timeline, customer cancel (`PENDING`/`CONFIRMED`), and 7-day return requests (`DELIVERED`).
- **Verified Buyer Reviews**: Only customers with a `DELIVERED` order containing the product can create, edit, or delete their review, updating product average ratings automatically.

### Admin Operations Console (Admin Side)
- **Role-Protected Layout** (`/admin`): Visually distinct dark-slate operations workspace enforcing `ADMIN` role in both the layout and every Server Action / Route Handler.
- **Live Analytics Dashboard** (`/admin`): MongoDB aggregation-powered order pipeline cards, net revenue ledger cards (**Today**, **Yesterday**, **This Week**, **Last Week**, **This Month**, **All-Time**), 7-day net revenue chart, recent orders table, and low-stock inventory alerts (`stock <= 5`).
- **Controlled Order Management** (`/admin/orders`, `/admin/orders/[id]`): Defaults to `PENDING` orders, status filter tabs, search by order number or customer email, and state-machine-enforced transition buttons with confirmation and required reason notes.
- **Product CRUD & Revalidation** (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`): React Hook Form + Zod + Server Actions (`updateProductAction.bind(null, id)`), safe soft-delete (`isActive: false`) when referenced by historical orders, and instant `revalidatePath()` / `revalidateTag()` updates.
- **Users & Reviews Moderation** (`/admin/users`, `/admin/reviews`): Customer directory with order counts and review moderation with automatic rating recalculation.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router only), TypeScript, Tailwind CSS v4
- **Database & ODM**: MongoDB with Mongoose
- **Authentication**: Auth.js (`next-auth@beta`) — Credentials (bcrypt) + Google OAuth
- **Client State**: Zustand (`persist` middleware with `localStorage`)
- **Forms & Validation**: React Hook Form, `@hookform/resolvers`, Zod, Server Actions
- **Backend**: Next.js Server Actions + App Router Route Handlers (`/api/*`) + shared Service Layer (`src/lib/services/*`)

---

## Setup Instructions

### 1. Environment Variables
Copy `.env.example` to `.env.local` and configure your values (no secrets are ever placed in `NEXT_PUBLIC_` variables):

```bash
cp .env.example .env.local
```

Variables in `.env.example`:
- `MONGODB_URI` — MongoDB connection string (local `mongodb://127.0.0.1:27017/velora_ecommerce` or MongoDB Atlas URI)
- `AUTH_SECRET` — Secret key for Auth.js JWT signing
- `AUTH_URL` — Base URL (`http://localhost:3000` in development)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Optional Google OAuth credentials
- `NEXT_PUBLIC_APP_NAME` — Public display name (`Velora`)

### 2. Install & Seed Database
```bash
npm install
npm run seed
```
The seed script (`scripts/seed.ts`) imports 20 products from `scripts/product.json`, creates the test Admin and Customer accounts, and seeds sample orders/revenue entries if the database has no orders yet.

### 3. Run Development & Production Builds
```bash
npm run dev
# or verify production build:
npm run build && npm start
```

---

## Test Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@velora.store` | `Admin@123` |
| **Customer** | `user@velora.store` | `User@123` |

*(There is no UI to elevate a user to Admin; admin accounts are seeded or updated directly in MongoDB.)*

---

## Order Status Transition Table

Defined once in `src/lib/order-status.ts` and enforced authoritatively on both the server and UI:

| Current Status | Allowed Next Status | Permitted Role | Reason Required | Side Effects |
| :--- | :--- | :--- | :--- | :--- |
| `PENDING` | `CONFIRMED` | `ADMIN` | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | `ADMIN` | Yes | Restores product stock |
| `PENDING` | `CANCELLED` | `USER` or `ADMIN` | Yes | Restores product stock |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes | Restores product stock |
| `CONFIRMED` | `CANCELLED` | `USER` or `ADMIN` | Yes | Restores product stock |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | Sets `deliveredAt`, creates `+total` `SALE` `RevenueEntry` |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (within 7 days of `deliveredAt`) | Yes | Appends `statusHistory` |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | No | Restores product stock, creates `-total` `REFUND` `RevenueEntry` |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes | Appends `statusHistory` |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) permit no further transitions. All transitions use an atomic conditional update (`findOneAndUpdate({ _id, status: currentStatus }, ...)`), returning `409 Conflict` if invalid or modified concurrently.

---

## Revenue Rules

Revenue is tracked via an immutable ledger (`RevenueEntry` model), never guessed from current order statuses:
1. When an order transitions to **`DELIVERED`** (COD settled), a `SALE` entry with `+order.total` is recorded.
2. When an order transitions to **`RETURNED`**, a `REFUND` entry with `-order.total` is recorded.
3. `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders contribute ₹0 to revenue.
4. Dashboard ranges (`src/lib/date-ranges.ts`) sum `RevenueEntry.amount` by `createdAt`:
   - **Today**: `00:00` today through now
   - **Yesterday**: `00:00` yesterday to `00:00` today
   - **This Week**: Monday `00:00` of current week through now
   - **Last Week**: Previous Monday `00:00` through this Monday `00:00`

---

## State Management & Cart Sync Architecture (Topic 14)

- **Why Zustand for Cart & Wishlist**: Cart and wishlist state must stay synchronized across the Navbar badge, Product Detail action panel, Cart page, and Wishlist page while persisting to `localStorage` for unauthenticated guests. Zustand's `persist` middleware provides lightweight selector-based subscriptions with zero boilerplate.
- **Why Local UI State Stays Local**: Ephemeral component state—such as selected product variant, quantity picker before adding to bag, modal open flags, filter input drafts, and form pending states—belongs strictly in React local state (`useState` / `useTransition` / `react-hook-form`).
- **Why No Provider Is Needed**: Zustand stores live outside the React component tree as module singletons, so components subscribe directly via hooks without wrapping the application in Context Providers or causing unnecessary subtree re-renders.
- **Why Backend Product Data Is Not the Source of Truth in the Client Store**: Prices, stock counts, and active status stored in `localStorage` can become stale. During checkout and cart sync, the server always queries MongoDB `Product` documents directly to validate `isActive`, clamp quantities against live `stock`, and compute authoritative `subtotal`, `shippingFee`, and `total` on the server.
- **How Cart Sync Works Across Login & Logout**:
  1. Guests shop with `localStorage` (`velora-cart-storage`).
  2. Immediately upon login (both in `LoginFormClient` before redirecting to `/checkout` and via `CartSyncManager` for OAuth/session refreshes), local cart items are pushed to the server (`syncCartAfterLoginAction` / `PUT /api/cart` with `mode: "merge"`).
  3. The server merges incoming guest items with the user's existing database `Cart` (summing matching `productId + variant` capped at available stock, dropping inactive/deleted products) and returns the authoritative cart to replace the Zustand store.
  4. While logged in, cart mutations update both Zustand and the MongoDB `Cart` collection.
  5. On logout, `resetLocalCartOnLogout()` clears only the client `localStorage` cache while leaving the user's database `Cart` intact for their next sign-in.
