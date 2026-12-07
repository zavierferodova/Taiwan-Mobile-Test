"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { calculateCartSummary, type CartItem } from "@/domain/entities/cart";
import type { Product } from "@/domain/entities/product";
import { container } from "@/infrastructure/di/container";

const EMPTY_CART: readonly CartItem[] = [];

type Listener = () => void;

const listeners = new Set<Listener>();
let cachedItems: readonly CartItem[] | null = null;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function getClientSnapshot(): readonly CartItem[] {
  if (cachedItems === null) {
    cachedItems = container.loadCartUseCase.execute();
  }
  return cachedItems;
}

function getServerSnapshot(): readonly CartItem[] {
  return EMPTY_CART;
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);

  const handleStorage = () => {
    cachedItems = container.loadCartUseCase.execute();
    emitChange();
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function setCartSnapshot(nextItems: readonly CartItem[]) {
  cachedItems = nextItems;
  emitChange();
}

export function useCart() {
  const items = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const summary = useMemo(() => calculateCartSummary(items), [items]);

  const addToCart = useCallback((product: Product) => {
    const next = container.addToCartUseCase.execute(
      getClientSnapshot(),
      product
    );
    setCartSnapshot(next);
    toast.success(`已將「${product.name}」加入購物車`);
  }, []);

  const updateQuantity = useCallback((productId: number, delta: number) => {
    const next = container.updateCartQuantityUseCase.execute(
      getClientSnapshot(),
      productId,
      delta
    );
    setCartSnapshot(next);
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    const next = container.setCartQuantityUseCase.execute(
      getClientSnapshot(),
      productId,
      quantity
    );
    setCartSnapshot(next);
  }, []);

  const removeFromCart = useCallback(
    (productId: number, productName?: string) => {
      const next = container.removeFromCartUseCase.execute(
        getClientSnapshot(),
        productId
      );
      setCartSnapshot(next);
      if (productName) {
        toast.info(`已從購物車移除「${productName}」`);
      }
    },
    []
  );

  const checkout = useCallback(async (): Promise<boolean> => {
    if (isCheckingOut) return false;

    setIsCheckingOut(true);
    try {
      const result = await container.checkoutCartUseCase.execute(
        getClientSnapshot()
      );
      setCartSnapshot([]);
      toast.success(`結帳成功！訂單編號：${result.orderId}`);
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "結帳失敗，請稍後再試。";
      toast.error(message);
      return false;
    } finally {
      setIsCheckingOut(false);
    }
  }, [isCheckingOut]);

  return {
    items: summary.items,
    totalItems: summary.totalItems,
    totalPrice: summary.totalPrice,
    isCheckingOut,
    addToCart,
    updateQuantity,
    setQuantity,
    removeFromCart,
    checkout,
  };
}
