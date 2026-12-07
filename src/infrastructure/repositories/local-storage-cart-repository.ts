import type { CartItem } from "@/domain/entities/cart";
import type { CartRepository } from "@/domain/repositories/cart-repository";

const STORAGE_KEY = "taiwan-mobile-store.cart.v1";

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  const product = candidate.product as Record<string, unknown> | undefined;

  return (
    typeof candidate.quantity === "number" &&
    candidate.quantity > 0 &&
    !!product &&
    typeof product.id === "number" &&
    typeof product.name === "string" &&
    typeof product.price === "number"
  );
}

export class LocalStorageCartRepository implements CartRepository {
  load(): CartItem[] {
    if (typeof window === "undefined") {
      return [];
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isValidCartItem);
    } catch {
      return [];
    }
  }

  save(items: readonly CartItem[]): void {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota / private-mode storage errors gracefully
    }
  }

  clear(): void {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors gracefully
    }
  }
}
