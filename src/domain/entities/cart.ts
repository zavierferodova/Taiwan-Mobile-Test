import type { Product } from "./product";

export interface CartItem {
  readonly product: Product;
  readonly quantity: number;
}

export interface CartSummary {
  readonly items: readonly CartItem[];
  readonly totalItems: number;
  readonly totalPrice: number;
}

export function addItemToCart(
  items: readonly CartItem[],
  product: Product
): CartItem[] {
  const existingIndex = items.findIndex((item) => item.product.id === product.id);
  if (existingIndex === -1) {
    return [...items, { product, quantity: 1 }];
  }

  return items.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
  );
}

export function updateItemQuantity(
  items: readonly CartItem[],
  productId: number,
  delta: number
): CartItem[] {
  return items
    .map((item) =>
      item.product.id === productId
        ? { ...item, quantity: item.quantity + delta }
        : item
    )
    .filter((item) => item.quantity > 0);
}

export function setItemQuantity(
  items: readonly CartItem[],
  productId: number,
  quantity: number
): CartItem[] {
  const normalized = Math.floor(quantity);
  if (!Number.isFinite(normalized) || normalized <= 0) {
    return removeItemFromCart(items, productId);
  }

  return items.map((item) =>
    item.product.id === productId ? { ...item, quantity: normalized } : item
  );
}

export function removeItemFromCart(
  items: readonly CartItem[],
  productId: number
): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

export function calculateCartSummary(items: readonly CartItem[]): CartSummary {
  let totalItems = 0;
  let totalPrice = 0;

  for (const item of items) {
    totalItems += item.quantity;
    totalPrice += item.product.price * item.quantity;
  }

  return {
    items,
    totalItems,
    totalPrice,
  };
}
