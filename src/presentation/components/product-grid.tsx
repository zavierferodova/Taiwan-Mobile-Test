"use client";

import { AlertCircle, RefreshCw, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@/domain/entities/product";
import { ProductCard } from "./product-card";

interface ProductGridProps {
  products: readonly Product[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  onRetry: () => void;
  onClearSearch: () => void;
  onAddToCart: (product: Product) => void;
}

export function ProductGrid({
  products,
  isLoading,
  error,
  searchQuery,
  onRetry,
  onClearSearch,
  onAddToCart,
}: ProductGridProps) {
  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-4 rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center"
      >
        <AlertCircle className="size-10 text-destructive" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            載入商品失敗
          </h2>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
        <Button type="button" variant="outline" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden="true" />
          重新載入
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="載入商品中"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {Array.from({ length: 8 }).map((_, idx) => (
          <Card key={idx} className="flex flex-col justify-between">
            <CardHeader className="pb-3">
              <Skeleton className="h-44 w-full rounded-lg" />
            </CardHeader>
            <CardContent className="space-y-2 pb-4">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-9 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed px-6 py-16 text-center">
        <SearchX
          className="size-10 text-muted-foreground"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h2 className="text-base font-semibold">找不到符合的商品</h2>
          <p className="text-sm text-muted-foreground">
            沒有符合「{searchQuery}」的商品，請嘗試其他關鍵字。
          </p>
        </div>
        {searchQuery && (
          <Button type="button" variant="outline" onClick={onClearSearch}>
            顯示全部商品
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}
