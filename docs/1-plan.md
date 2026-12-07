# Iteration 1: Cart Confirmation Dialogs, Multiple Quantity Editing, and Top Toast Positioning

## Goal Description

Build on the initial Next.js Clean Architecture port documented in [0-plan.md](file:///Users/zavierferodova/Documents/Programming/Taiwan-Mobile-Test/docs/0-plan.md) by completing the remaining UX and cart-interaction requirements:

1. **Confirmation Dialogs (`AlertDialog`)**: Require explicit user confirmation before **checking out** or **removing an item** from the shopping cart (whether triggered via the delete button, decrementing from `1` → `0`, or entering `0` directly).
2. **Direct / Multiple Quantity Updates**: Allow users to update cart item quantities by arbitrary multiples in one step (e.g., typing `5` or `12`) via an editable numeric `<Input>`, backed by a dedicated Domain function and Application Use Case.
3. **Top Notification Positioning**: Move `sonner` toast notifications from `bottom-right` to `top-center` so add-to-cart, removal, and checkout feedback is immediately visible at the top of the viewport.

---

## Feature Verification & Delta Matrix

| # | Requirement | Before (`0-plan.md`) | After (`1-plan.md`) |
| --- | --- | --- | --- |
| 1 | Confirmation dialog for checkout & item removal | Executed immediately on click | shadcn/ui `<AlertDialog>` confirms both item removal and checkout summary |
| 2 | Add-to-cart notifications | `sonner` toast at `bottom-right` | `sonner` toast moved to `top-center` in `RootLayout` |
| 3 | Total quantity count in cart | Implemented (`totalItems` badge & sheet header) | Preserved; stays in sync with direct quantity edits |
| 4 | Product search box | Implemented (debounced `ProductSearch`) | Preserved |
| 5 | Update quantity by multiples | Only `+1` / `-1` buttons | Added `setItemQuantity`, `SetCartQuantityUseCase`, and numeric `<Input>` (`1`–`99`) |

---

## Architecture Flow

```mermaid
flowchart LR
    subgraph Presentation["Presentation Layer"]
        Row["CartItemRow (Numeric Input + +/- + Trash)"]
        Sheet["CartSheet (Remove & Checkout AlertDialogs)"]
        Hook["useCart (setQuantity / removeFromCart / checkout)"]
        Toaster["RootLayout Toaster (top-center)"]
    end

    subgraph Application["Application Layer"]
        SetUC["SetCartQuantityUseCase"]
        RemoveUC["RemoveFromCartUseCase"]
        CheckoutUC["CheckoutCartUseCase"]
    end

    subgraph Domain["Domain Layer"]
        SetFn["setItemQuantity(items, productId, qty)"]
        RemoveFn["removeItemFromCart(items, productId)"]
    end

    subgraph Infrastructure["Infrastructure Layer"]
        DI["container.ts"]
        Storage["LocalStorageCartRepository"]
    end

    Row --> Sheet
    Sheet --> Hook
    Hook --> DI
    Hook --> Toaster
    DI --> SetUC & RemoveUC & CheckoutUC
    SetUC --> SetFn & Storage
    RemoveUC --> RemoveFn & Storage
```

---

## Proposed Changes

### 1. UI Primitives (`src/components/ui/`)

#### [NEW] `src/components/ui/alert-dialog.tsx`

- Installed via `pnpm dlx shadcn@latest add alert-dialog -y` (`@base-ui/react/alert-dialog`).
- Provides accessible modal confirmation dialogs (`AlertDialog`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`).

---

### 2. Domain Layer (`src/domain/`)

#### [MODIFY] `src/domain/entities/cart.ts`

- Added `setItemQuantity(items, productId, quantity)`:
  - Floors the numeric input (`Math.floor(quantity)`).
  - Removes the item via `removeItemFromCart` if `<= 0` or non-finite.
  - Otherwise updates the matching item's `quantity` immutably.

---

### 3. Application & Infrastructure Layers (`src/application/`, `src/infrastructure/`)

#### [MODIFY] `src/application/use-cases/cart-use-cases.ts`

- Added `SetCartQuantityUseCase` delegating to `setItemQuantity` and persisting the updated cart through `CartRepository.save()`.

#### [MODIFY] `src/infrastructure/di/container.ts`

- Registered `setCartQuantityUseCase: new SetCartQuantityUseCase(cartRepository)` in the Composition Root.

---

### 4. Presentation Layer (`src/presentation/`, `src/app/`)

#### [MODIFY] `src/presentation/hooks/use-cart.ts`

- Added `setQuantity(productId, quantity)` invoking `container.setCartQuantityUseCase.execute(...)` and updating the `useSyncExternalStore` cart snapshot.

#### [MODIFY] `src/presentation/components/cart-item-row.tsx`

- Replaced the static quantity `<span>` with a controlled numeric `<Input>` (`min={0}`, `max={99}`) using a `draftQuantity` state (zero `useEffect` needed):
  - Commits on `Enter` or `onBlur`, reverts on `Escape`.
  - Clamps valid integers to `[1, 99]` and calls `onSetQuantity`.
  - Entering `0` or clicking `-` when `quantity <= 1` invokes `onRequestRemove` instead of silently deleting.

#### [MODIFY] `src/presentation/components/cart-sheet.tsx`

- Added **Remove Item Confirmation Dialog** (`pendingRemove` state): displays product name with `取消` and destructive `確認移除` actions.
- Added **Checkout Confirmation Dialog** (`isCheckoutConfirmOpen` state): displays `totalItems` and formatted `totalPrice` with `取消` and `確認結帳` (loading spinner & disabled state during submission).

#### [MODIFY] `src/presentation/components/storefront-view.tsx`

- Passed `setQuantity` from `useCart()` down to `<CartSheet />`.

#### [MODIFY] `src/app/layout.tsx`

- Changed `<Toaster richColors position="bottom-right" />` to `<Toaster richColors position="top-center" />`.

---

### 5. Unit Tests (`tests/`)

#### [MODIFY] `tests/domain/cart.test.ts`

- Added test verifying `setItemQuantity` updates by arbitrary multiples (`12`), floors decimals (`5.8` → `5`), and removes items when set to `0`.

#### [MODIFY] `tests/application/use-cases.test.ts`

- Extended cart mutation test to cover `SetCartQuantityUseCase` persistence via `InMemoryCartRepository`.

---

## Verification Plan

### Automated Tests

1. **Unit Tests (9 tests across Domain & Application)**:
   ```bash
   pnpm test
   ```
2. **TypeScript Type Check**:
   ```bash
   pnpm exec tsc --noEmit
   ```
3. **ESLint**:
   ```bash
   pnpm lint
   ```
4. **Production Build**:
   ```bash
   pnpm build
   ```

### Manual Verification

1. Add an item to the cart and verify the green `sonner` toast appears at the **top-center** of the page.
2. Open the cart `<Sheet>`, click into a product's quantity input, type `10`, press `Enter` (or blur), and verify the item subtotal, cart total, and header badge update immediately.
3. Click the trash icon (or click `-` at quantity `1`, or type `0`) and verify the **確認移除商品** dialog opens; verify `取消` keeps the item and `確認移除` removes it with a top toast.
4. Click **前往結帳** and verify the **確認結帳** dialog displays the item count and total amount; click **確認結帳** and verify loading state, success toast with order ID at top-center, and cart reset.
