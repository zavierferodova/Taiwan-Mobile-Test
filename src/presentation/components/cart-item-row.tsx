"use client";

import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CartItem } from "@/domain/entities/cart";
import { formatTWD } from "@/domain/entities/product";
import { ProductVisual } from "./product-visual";

const MAX_ITEM_QUANTITY = 99;

interface CartItemRowProps {
  item: CartItem;
  disabled: boolean;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onSetQuantity: (productId: number, quantity: number) => void;
  onRequestRemove: (productId: number, productName: string) => void;
}

export function CartItemRow({
  item,
  disabled,
  onUpdateQuantity,
  onSetQuantity,
  onRequestRemove,
}: CartItemRowProps) {
  const { product, quantity } = item;
  const [draftQuantity, setDraftQuantity] = useState<string | null>(null);

  const commitDraftQuantity = () => {
    if (draftQuantity === null) return;

    const trimmed = draftQuantity.trim();
    setDraftQuantity(null);

    if (trimmed === "") return;

    const parsed = Number.parseInt(trimmed, 10);
    if (Number.isNaN(parsed)) return;

    if (parsed <= 0) {
      onRequestRemove(product.id, product.name);
      return;
    }

    const clamped = Math.min(parsed, MAX_ITEM_QUANTITY);
    if (clamped !== quantity) {
      onSetQuantity(product.id, clamped);
    }
  };

  const handleDecrement = () => {
    if (quantity <= 1) {
      onRequestRemove(product.id, product.name);
      return;
    }
    onUpdateQuantity(product.id, -1);
  };

  return (
    <div className="flex items-start gap-3 py-4">
      <ProductVisual product={product} size="thumb" />

      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-sm font-medium text-foreground">
            {product.name}
          </h3>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled}
            onClick={() => onRequestRemove(product.id, product.name)}
            aria-label={`移除 ${product.name}`}
            className="size-7 shrink-0 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
          {formatTWD(product.price)}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={disabled}
              onClick={handleDecrement}
              aria-label={`減少 ${product.name} 數量`}
              className="size-7"
            >
              <Minus className="size-3.5" aria-hidden="true" />
            </Button>

            <Input
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_ITEM_QUANTITY}
              disabled={disabled}
              value={draftQuantity ?? String(quantity)}
              onFocus={() => setDraftQuantity(String(quantity))}
              onChange={(e) => setDraftQuantity(e.target.value)}
              onBlur={commitDraftQuantity}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.currentTarget.blur();
                } else if (e.key === "Escape") {
                  setDraftQuantity(null);
                  e.currentTarget.blur();
                }
              }}
              aria-label={`${product.name} 數量`}
              className="h-7 w-14 px-1.5 text-center text-sm font-medium tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={disabled || quantity >= MAX_ITEM_QUANTITY}
              onClick={() => onUpdateQuantity(product.id, 1)}
              aria-label={`增加 ${product.name} 數量`}
              className="size-7"
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </Button>
          </div>

          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            小計 {formatTWD(product.price * quantity)}
          </span>
        </div>
      </div>
    </div>
  );
}
