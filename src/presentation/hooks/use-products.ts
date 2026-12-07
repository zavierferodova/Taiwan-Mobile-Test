"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Product } from "@/domain/entities/product";
import { container } from "@/infrastructure/di/container";
import { useDebounce } from "./use-debounce";

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const debouncedQuery = useDebounce(searchQuery, 250);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      setIsLoading(true);
      setError(null);

      try {
        const loaded = await container.getProductsUseCase.execute(
          controller.signal
        );
        if (!controller.signal.aborted) {
          setProducts(loaded);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error ? err.message : "無法載入商品資料，請稍後再試。";
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void fetchProducts();

    return () => {
      controller.abort();
    };
  }, [reloadTick]);

  const filteredProducts = useMemo(
    () => container.searchProductsUseCase.execute(products, debouncedQuery),
    [products, debouncedQuery]
  );

  const retry = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  return {
    products,
    filteredProducts,
    searchQuery,
    setSearchQuery,
    isLoading,
    error,
    retry,
  };
}
