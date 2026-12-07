# Porting Legacy Storefront (`index.html`) to Next.js with Clean Architecture

## Goal Description

Port the single-file Traditional Chinese storefront ([index.html](file:///Users/zavierferodova/Documents/Programming/Taiwan-Mobile-Test/index.html) — "精品商店") into a modern **Next.js (App Router, TypeScript)** application structured with **Clean Architecture** (`domain` → `application` → `infrastructure` → `presentation`), styled with **Tailwind CSS** and **shadcn/ui** components.

The migration will preserve all existing store functionality (8 tech products, product grid, cart sidebar, quantity controls, checkout flow) while resolving all **16 explicitly commented issues (`問題1`–`問題16`)** and all **unmarked bugs** discovered during analysis (detached-DOM outside-click bug, dead search/remove functions, XSS via `innerHTML`, missing accessibility, broken SVG fallback, and lack of cart persistence).

---

## User Review Required

> [!IMPORTANT]
> Please review the following architectural choices before I begin scaffolding and writing code:
>
> 1. **Project Root & Legacy File**: Scaffold Next.js directly in `/Users/zavierferodova/Documents/Programming/Taiwan-Mobile-Test` and move the original file to `legacy/index.html` for reference (instead of deleting it).
> 2. **Package Manager**: Use `pnpm` (`v12.15.0` is installed locally) for faster installs and clean lockfile management.
> 3. **API & Persistence**: Implement Next.js Route Handlers (`/api/products`, `/api/checkout`) backed by the 8 mock products, accessed through Infrastructure repositories (`HttpProductRepository`, `HttpCheckoutRepository`), plus `LocalStorageCartRepository` for SSR-safe cart persistence.
> 4. **Product Images**: Since no `.jpg` assets exist in the workspace, render clean, styled category-specific SVG/Lucide icon placeholders inside `<Card>` (with an `imageUrl` field ready to swap in real images later).

## Open Questions

> [!NOTE]
> Let me know if you prefer any alternative to the defaults above:
>
> - Would you prefer **npm** instead of **pnpm**?
> - Should we keep `legacy/index.html`, delete it, or place the Next.js app in a subfolder (e.g., `app/` or `web/`)?
> - Do you want any additional features beyond the ported scope (e.g., product category filter, sort by price, or dark mode toggle)?

---

## Architecture Overview

Strict **Clean Architecture** dependency rule: inner layers (`domain`, `application`) have **zero** dependencies on Next.js, React, Tailwind, or browser APIs.

```mermaid
flowchart TD
    subgraph Presentation["Presentation Layer (Next.js App Router + React + shadcn/ui)"]
        Pages["app/page.tsx & layout.tsx"]
        UI["Components (StoreHeader, ProductGrid, ProductCard, CartSheet)"]
        Hooks["Hooks (useProducts, useCart, useDebounce)"]
    end

    subgraph Application["Application Layer (Pure TypeScript Use Cases)"]
        UC1["GetProductsUseCase"]
        UC2["SearchProductsUseCase"]
        UC3["Cart Use Cases (Add / Update / Remove)"]
        UC4["CheckoutCartUseCase"]
    end

    subgraph Domain["Domain Layer (Enterprise Business Rules)"]
        Entities["Entities (Product, CartItem, CartSummary)"]
        Ports["Repository Interfaces (ProductRepo, CartRepo, CheckoutRepo)"]
        Errors["Domain Errors"]
    end

    subgraph Infrastructure["Infrastructure Layer (Adapters & Frameworks)"]
        API["Next.js Route Handlers (/api/products, /api/checkout)"]
        HttpRepos["HttpProductRepository & HttpCheckoutRepository"]
        StorageRepo["LocalStorageCartRepository"]
        DI["DI Container (src/infrastructure/di/container.ts)"]
    end

    Pages --> UI
    UI --> Hooks
    Hooks --> DI
    DI --> Application
    DI --> Infrastructure
    Application --> Domain
    HttpRepos -.implements.-> Ports
    StorageRepo -.implements.-> Ports
    HttpRepos --> API
```

---

## Issue Resolution Matrix

| Legacy Issue                | Root Cause in `index.html`                                                   | Fix in Next.js Clean Architecture                                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `問題1`–`問題4`             | Fixed `1200px` container, `float: right` header, 4-col grid, `400px` sidebar | Responsive Tailwind (`max-w-7xl mx-auto`, `flex`, `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`), shadcn `<Sheet>` (`w-full sm:max-w-md`) |
| `問題5`                     | Deeply nested CSS selector & clipped SVG                                     | Utility-first Tailwind classes + clean React placeholder component                                                                                     |
| `問題6`                     | Global `var` state & functions                                               | TypeScript ES modules, Clean Architecture layers, React hooks + DI container                                                                           |
| `問題7`, `問題12`, `問題15` | No error handling or checkout loading state                                  | Typed `DomainError`, `try/catch`, error banner with Retry button, disabled checkout `<Button>` with spinner                                            |
| `問題8`, `問題11`, `問題13` | Repeated DOM queries, loop `appendChild`, inline `onclick`                   | Declarative React reconciliation & memoized derived state                                                                                              |
| `問題9`, `問題14`           | Unthrottled search & `resize` listener                                       | `useDebounce` hook (300ms) wired to `<Input>`; CSS responsive breakpoints replace `resize` listener                                                    |
| `問題10`                    | No add-to-cart feedback                                                      | `sonner` toast notifications on add/remove/checkout                                                                                                    |
| `問題16`                    | Uncleaned anonymous listeners                                                | Proper `useEffect` cleanup & `AbortController` cancellation                                                                                            |
| Detached-DOM click bug      | Removing item detached button before `document` click bubbled                | Handled natively by Radix/shadcn `<Sheet>` portal & overlay                                                                                            |
| Dead search & remove code   | `searchProducts` & `removeFromCart` had no UI                                | Wired to `ProductSearch` input and per-item Trash button in `CartItemRow`                                                                              |
| XSS via `innerHTML`         | Raw string concatenation                                                     | Safe JSX text interpolation                                                                                                                            |
| Accessibility               | `<div class="cart-icon">`, no `Escape`/focus trap                            | Semantic `<header>`, `<Button>`, ARIA labels, keyboard-accessible `<Sheet>`                                                                            |

---

## Proposed Changes

### 1. Project Scaffolding & Tooling

Initialize Next.js (App Router, TypeScript, Tailwind CSS, ESLint, `src/` directory) and configure **shadcn/ui** + **Vitest** for unit testing.

#### [MODIFY] Workspace Layout

- Archive existing [index.html](file:///Users/zavierferodova/Documents/Programming/Taiwan-Mobile-Test/index.html) → `legacy/index.html`.
- Initialize Next.js project in workspace root via `pnpm create next-app` (or equivalent setup) with TypeScript, Tailwind CSS, ESLint, and `@/*` path alias mapped to `./src/*`.
- Initialize shadcn/ui (`pnpm dlx shadcn@latest init`) and add components:
  - `button`, `card`, `sheet`, `badge`, `input`, `skeleton`, `separator`, `scroll-area`, `sonner`
- Install `lucide-react` (icons) and `vitest` (unit testing).

---

### 2. Domain Layer (`src/domain/`)

Pure TypeScript models, business rules, and repository interfaces (ports). Zero framework imports.

#### [NEW] `src/domain/entities/product.ts`

- Defines `Product` (`id`, `name`, `price`, `image`, `category`) and currency formatter helper `formatTWD(amount: number)` using `Intl.NumberFormat('zh-TW')`.

#### [NEW] `src/domain/entities/cart.ts`

- Defines `CartItem` (`product`, `quantity`) and `CartSummary` (`items`, `totalItems`, `totalPrice`).
- Pure domain functions: `addItemToCart`, `updateItemQuantity`, `removeItemFromCart`, `calculateCartSummary`.

#### [NEW] `src/domain/errors/domain-error.ts`

- Custom error classes: `DomainError`, `EmptyCartError`, `ProductFetchError`, `CheckoutError`.

#### [NEW] `src/domain/repositories/product-repository.ts`

- `ProductRepository` interface: `getAll(signal?: AbortSignal): Promise<Product[]>`.

#### [NEW] `src/domain/repositories/cart-repository.ts`

- `CartRepository` interface: `load(): CartItem[]`, `save(items: CartItem[]): void`, `clear(): void`.

#### [NEW] `src/domain/repositories/checkout-repository.ts`

- `CheckoutRepository` interface: `checkout(items: CartItem[]): Promise<{ orderId: string }>`.

---

### 3. Application Layer (`src/application/`)

Single-responsibility use cases depending only on `src/domain/`.

#### [NEW] `src/application/use-cases/get-products.ts`

- `GetProductsUseCase`: calls `ProductRepository.getAll(signal)`.

#### [NEW] `src/application/use-cases/search-products.ts`

- `SearchProductsUseCase`: case-insensitive, trimmed filtering of `Product[]` by `name` (fixes case-sensitivity bug in legacy `indexOf`).

#### [NEW] `src/application/use-cases/cart-use-cases.ts`

- `LoadCartUseCase`, `AddToCartUseCase`, `UpdateCartQuantityUseCase`, `RemoveFromCartUseCase` — orchestrate domain functions and persist via `CartRepository`.

#### [NEW] `src/application/use-cases/checkout-cart.ts`

- `CheckoutCartUseCase`: validates non-empty cart (throws `EmptyCartError`), calls `CheckoutRepository.checkout(items)`, clears `CartRepository` on success.

---

### 4. Infrastructure Layer (`src/infrastructure/`)

Concrete implementations of Domain ports, mock data, and the Composition Root.

#### [NEW] `src/infrastructure/data/mock-products.ts`

- Stores the 8 original products (`無線藍牙耳機`, `智慧手錶`, `便攜式充電器`, `無線滑鼠`, `機械鍵盤`, `網路攝影機`, `USB隨身碟`, `桌面擴音器`) with original NT$ pricing and icon/category keys.

#### [NEW] `src/infrastructure/repositories/http-product-repository.ts`

- Implements `ProductRepository` via `fetch('/api/products', { signal })` with HTTP status validation and `ProductFetchError` wrapping.

#### [NEW] `src/infrastructure/repositories/http-checkout-repository.ts`

- Implements `CheckoutRepository` via `POST /api/checkout` with JSON validation and `CheckoutError` wrapping.

#### [NEW] `src/infrastructure/repositories/local-storage-cart-repository.ts`

- Implements `CartRepository` with `typeof window === 'undefined'` SSR guard and safe `JSON.parse` fallback.

#### [NEW] `src/infrastructure/di/container.ts`

- Instantiates repositories and wires them into Application Use Cases, exporting a clean typed `container` object for hooks/components.

---

### 5. Presentation Layer (`src/app/` & `src/presentation/`)

Next.js App Router endpoints, pages, custom hooks, and shadcn/ui components.

#### [NEW] `src/app/api/products/route.ts`

- `GET` handler returning the 8 products from `mock-products.ts` (with a short realistic simulated delay or optional `?delay=` param).

#### [NEW] `src/app/api/checkout/route.ts`

- `POST` handler validating non-empty `items` payload and returning `{ orderId, status: 'confirmed' }`.

#### [NEW] `src/app/layout.tsx`

- Root layout with `lang="zh-TW"`, metadata (`商品展示頁面 | 精品商店`), and `<Toaster />` from shadcn `sonner`.

#### [NEW] `src/app/page.tsx`

- Main storefront page composing `StorefrontView`.

#### [NEW] `src/presentation/hooks/use-debounce.ts`

- Generic `useDebounce<T>(value, delayMs)` hook with proper `clearTimeout` cleanup.

#### [NEW] `src/presentation/hooks/use-products.ts`

- Manages `products`, `filteredProducts`, `searchQuery`, `isLoading`, `error`, and `retry()` using `GetProductsUseCase`, `SearchProductsUseCase`, and `AbortController` cleanup.

#### [NEW] `src/presentation/hooks/use-cart.ts`

- Manages cart state (`items`, `totalItems`, `totalPrice`, `isCheckingOut`) using Cart & Checkout Use Cases, triggering `sonner` toast feedback on add, remove, and checkout success/failure.

#### [NEW] `src/presentation/components/store-header.tsx`

- Semantic `<header>` with brand title ("精品商店"), integrated `ProductSearch`, and accessible Cart `<Button>` with item count `<Badge>`.

#### [NEW] `src/presentation/components/product-search.tsx`

- Debounced search `<Input>` with search icon and clear (`×`) button.

#### [NEW] `src/presentation/components/product-card.tsx`

- shadcn `<Card>` displaying category icon visual placeholder, product title, formatted `NT$` price, and "加入購物車" `<Button>`.

#### [NEW] `src/presentation/components/product-grid.tsx`

- Responsive grid (`1` → `2` → `3` → `4` columns) handling loading (`<Skeleton>` cards), error (with Retry button), and empty search states.

#### [NEW] `src/presentation/components/cart-sheet.tsx` & `cart-item-row.tsx`

- shadcn `<Sheet>` + `<ScrollArea>` displaying cart items, `-`/`+` quantity controls, explicit delete `<Button>`, formatted total, and checkout `<Button>` with loading state.

---

### 6. Unit Tests (`tests/`)

#### [NEW] `vitest.config.ts`

- Configures Vitest with `@/*` alias resolution.

#### [NEW] `tests/domain/cart.test.ts`

- Tests `addItemToCart`, `updateItemQuantity` (including removal at `<= 0`), `removeItemFromCart`, and `calculateCartSummary`.

#### [NEW] `tests/application/use-cases.test.ts`

- Tests `SearchProductsUseCase` (case-insensitive & empty queries), `AddToCartUseCase` / `RemoveFromCartUseCase` with in-memory mock repository, and `CheckoutCartUseCase` (empty cart rejection & successful checkout clearing cart).

---

## Verification Plan

### Automated Tests

1. **Unit Tests (Domain + Application layers)**:
   ```bash
   pnpm test
   ```
2. **TypeScript Type Checking**:
   ```bash
   pnpm exec tsc --noEmit
   ```
3. **Linting**:
   ```bash
   pnpm lint
   ```
4. **Production Build**:
   ```bash
   pnpm build
   ```

### Manual Verification

1. Start the dev server (`pnpm dev`) and inspect `http://localhost:3000`:
   - Verify loading skeletons render while `/api/products` loads, followed by all 8 products.
   - Verify responsive layout at desktop (`1280px`), tablet (`768px`), and mobile (`375px`) widths with zero horizontal overflow.
   - Type into the search bar (e.g., `"無線"` or `"usb"`) and verify debounced, case-insensitive filtering and empty-state messaging.
   - Click "加入購物車" and verify toast feedback + badge increment.
   - Open the cart `<Sheet>`, adjust quantities (`+`/`-`), decrement an item from `1` to `0` (confirming the Sheet stays open — fixing the legacy bug), remove an item via the trash button, and reload the page to verify `localStorage` persistence.
   - Click "結帳" and verify disabled loading state during submission, success toast, cart reset, and Sheet close.
