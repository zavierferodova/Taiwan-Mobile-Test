"use client";

import { useState } from "react";
import { useCart } from "@/presentation/hooks/use-cart";
import { useProducts } from "@/presentation/hooks/use-products";
import { CartSheet } from "./cart-sheet";
import { ProductGrid } from "./product-grid";
import { StoreHeader } from "./store-header";

export function StorefrontView() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  const {
    filteredProducts,
    searchQuery,
    setSearchQuery,
    isLoading,
    error,
    retry,
  } = useProducts();

  const {
    items,
    totalItems,
    totalPrice,
    isCheckingOut,
    addToCart,
    updateQuantity,
    setQuantity,
    removeFromCart,
    checkout,
  } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <StoreHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalItems={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight">精選商品</h2>
          {!isLoading && !error && (
            <p className="text-sm text-muted-foreground">
              共 {filteredProducts.length} 項商品
            </p>
          )}
        </div>

        <ProductGrid
          products={filteredProducts}
          isLoading={isLoading}
          error={error}
          searchQuery={searchQuery}
          onRetry={retry}
          onClearSearch={() => setSearchQuery("")}
          onAddToCart={addToCart}
        />
      </main>

      <footer className="border-t bg-background py-6 text-center text-xs text-muted-foreground">
        精品商店 — Next.js Clean Architecture
      </footer>

      <CartSheet
        open={isCartOpen}
        onOpenChange={setIsCartOpen}
        items={items}
        totalItems={totalItems}
        totalPrice={totalPrice}
        isCheckingOut={isCheckingOut}
        onUpdateQuantity={updateQuantity}
        onSetQuantity={setQuantity}
        onRemove={removeFromCart}
        onCheckout={checkout}
      />
    </div>
  );
}
