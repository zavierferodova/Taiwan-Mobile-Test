# 精品商店 (Taiwan Mobile Store)

A modern e-commerce storefront ported from a legacy single-file HTML prototype (`legacy/index.html`) to **Next.js 16 (App Router + TypeScript)** using **Clean Architecture**, **Tailwind CSS v4**, and **shadcn/ui**.

## Features

- **Responsive Storefront**: Adaptive 1/2/3/4-column product grid with loading skeletons, error state with retry, and empty search states.
- **Debounced Product Search**: Case-insensitive search box with clear button and 250ms debounce.
- **Shopping Cart Drawer (`Sheet`)**:
  - Live total item count badge in header and cart drawer.
  - Formatted `NT$` pricing with item subtotals and cart total.
  - Increment/decrement (`+` / `-`) controls **and** direct numeric input (`1`–`99`) to update quantities by multiples in one step.
  - Persistent cart state via `localStorage` with SSR-safe hydration and cross-tab synchronization (`useSyncExternalStore`).
- **Confirmation Dialogs (`AlertDialog`)**: Confirmation prompts before removing an item (via delete button, decrementing from `1` → `0`, or entering `0`) and before submitting checkout.
- **Top Toast Notifications (`Sonner`)**: Immediate top-center feedback for adding/removing items and checkout results.
- **Next.js API Route Handlers**: `GET /api/products` and `POST /api/checkout` with server-side validation.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript 5
- **Styling & UI**: Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide Icons, Sonner
- **Testing & Quality**: Vitest, ESLint, TypeScript (`tsc --noEmit`)

## Project Structure (Clean Architecture)

```text
├── docs/                           # Development plans & records
│   ├── 0-plan.md                   # Initial migration plan
│   └── 1-plan.md                   # Confirmation dialogs, multiple qty & top toast plan
├── legacy/
│   └── index.html                  # Original single-file storefront reference
├── src/
│   ├── domain/                     # Pure TypeScript entities, errors & repository ports
│   │   ├── entities/               # Product, CartItem, CartSummary, formatTWD
│   │   ├── errors/                 # DomainError, EmptyCartError, ProductFetchError, CheckoutError
│   │   └── repositories/           # ProductRepository, CartRepository, CheckoutRepository
│   ├── application/                # Framework-agnostic use cases
│   │   └── use-cases/              # GetProducts, SearchProducts, Cart & Checkout use cases
│   ├── infrastructure/             # Concrete adapters, mock data & DI container
│   │   ├── data/                   # Mock product catalog
│   │   ├── di/                     # Composition Root (container.ts)
│   │   └── repositories/           # HTTP & LocalStorage repository implementations
│   ├── presentation/               # React hooks & UI components
│   │   ├── components/             # StoreHeader, ProductSearch, ProductGrid, ProductCard, CartSheet, CartItemRow
│   │   └── hooks/                  # useProducts, useCart, useDebounce
│   ├── components/ui/              # shadcn/ui primitives
│   └── app/                        # Next.js App Router pages, layout & API routes
│       └── api/                    # /api/products & /api/checkout
└── tests/                          # Vitest unit tests (domain & application layers)
```

## Prerequisites

- **Node.js** `>= 20.x`
- **pnpm** `>= 10.x` (project uses `pnpm@12.15.0`)

> If you don't have `pnpm` installed, you can enable it via Corepack:
> ```bash
> corepack enable
> corepack prepare pnpm@latest --activate
> ```

## Installation

1. Clone the repository and enter the project directory:
   ```bash
   git clone <repository-url>
   cd Taiwan-Mobile-Test
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

## Usage

### Development Server

Start the local development server:
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Start

Build and run the optimized production bundle:
```bash
pnpm build
pnpm start
```

### Testing & Code Quality

| Command | Description |
| --- | --- |
| `pnpm test` | Run Vitest unit tests for Domain and Application layers |
| `pnpm exec tsc --noEmit` | Run TypeScript type checking |
| `pnpm lint` | Run ESLint checks |
| `pnpm build` | Build the production Next.js app |

## API Endpoints

- **`GET /api/products`**: Returns the list of available store products (`{ products: Product[] }`).
- **`POST /api/checkout`**: Validates `{ items: [{ productId, quantity }] }` server-side against catalog prices and returns `{ orderId, totalPrice, itemCount, status }`.

## Development Records

- [docs/0-plan.md](docs/0-plan.md) — Initial Clean Architecture migration plan from `legacy/index.html`.
- [docs/1-plan.md](docs/1-plan.md) — Iteration 1: checkout & removal confirmation dialogs, direct/multiple quantity updates, and top toast positioning.
