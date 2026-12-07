"use client";

import { ShoppingCart, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductSearch } from "./product-search";

interface StoreHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  totalItems: number;
  onOpenCart: () => void;
}

export function StoreHeader({
  searchQuery,
  onSearchChange,
  totalItems,
  onOpenCart,
}: StoreHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Store className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight sm:text-xl">
                精品商店
              </h1>
              <p className="hidden text-xs text-muted-foreground sm:block">
                精選 3C 配件與智慧生活好物
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onOpenCart}
            aria-label={`開啟購物車，目前有 ${totalItems} 件商品`}
            className="relative sm:hidden"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            <span>購物車</span>
            {totalItems > 0 && (
              <Badge
                variant="destructive"
                className="ml-1 min-w-5 justify-center px-1.5"
              >
                {totalItems}
              </Badge>
            )}
          </Button>
        </div>

        <div className="flex items-center gap-3 sm:flex-1 sm:justify-end">
          <ProductSearch value={searchQuery} onChange={onSearchChange} />

          <Button
            type="button"
            onClick={onOpenCart}
            aria-label={`開啟購物車，目前有 ${totalItems} 件商品`}
            className="relative hidden shrink-0 sm:inline-flex"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            <span>購物車</span>
            {totalItems > 0 && (
              <Badge
                variant="secondary"
                className="ml-1 min-w-5 justify-center px-1.5 font-bold"
              >
                {totalItems}
              </Badge>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
