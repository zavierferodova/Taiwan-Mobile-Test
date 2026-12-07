"use client";

import { useState } from "react";
import { Loader2, ShoppingBag } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { CartItem } from "@/domain/entities/cart";
import { formatTWD } from "@/domain/entities/product";
import { CartItemRow } from "./cart-item-row";

interface PendingRemove {
  productId: number;
  productName: string;
}

interface CartSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly CartItem[];
  totalItems: number;
  totalPrice: number;
  isCheckingOut: boolean;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onSetQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number, productName: string) => void;
  onCheckout: () => Promise<boolean>;
}

export function CartSheet({
  open,
  onOpenChange,
  items,
  totalItems,
  totalPrice,
  isCheckingOut,
  onUpdateQuantity,
  onSetQuantity,
  onRemove,
  onCheckout,
}: CartSheetProps) {
  const [pendingRemove, setPendingRemove] = useState<PendingRemove | null>(
    null
  );
  const [isCheckoutConfirmOpen, setIsCheckoutConfirmOpen] = useState(false);

  const handleConfirmRemove = () => {
    if (!pendingRemove) return;
    onRemove(pendingRemove.productId, pendingRemove.productName);
    setPendingRemove(null);
  };

  const handleConfirmCheckout = async () => {
    const succeeded = await onCheckout();
    if (succeeded) {
      setIsCheckoutConfirmOpen(false);
      onOpenChange(false);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
          <SheetHeader className="border-b pb-4">
            <SheetTitle>購物車</SheetTitle>
            <SheetDescription>
              {totalItems > 0
                ? `目前已選購 ${totalItems} 件商品`
                : "目前購物車內沒有商品"}
            </SheetDescription>
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                <ShoppingBag
                  className="size-7 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                購物車是空的
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                繼續逛逛
              </Button>
            </div>
          ) : (
            <ScrollArea className="flex-1 px-4">
              <div className="divide-y">
                {items.map((item) => (
                  <CartItemRow
                    key={item.product.id}
                    item={item}
                    disabled={isCheckingOut}
                    onUpdateQuantity={onUpdateQuantity}
                    onSetQuantity={onSetQuantity}
                    onRequestRemove={(productId, productName) =>
                      setPendingRemove({ productId, productName })
                    }
                  />
                ))}
              </div>
            </ScrollArea>
          )}

          <SheetFooter className="border-t pt-4">
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between text-base font-bold">
                <span>總計</span>
                <span className="text-xl text-rose-600 tabular-nums dark:text-rose-400">
                  {formatTWD(totalPrice)}
                </span>
              </div>
              <Separator />
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={items.length === 0 || isCheckingOut}
                onClick={() => setIsCheckoutConfirmOpen(true)}
              >
                {isCheckingOut ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    結帳處理中...
                  </>
                ) : (
                  "前往結帳"
                )}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Confirm Remove Item Dialog */}
      <AlertDialog
        open={pendingRemove !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPendingRemove(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認移除商品</AlertDialogTitle>
            <AlertDialogDescription>
              確定要將「{pendingRemove?.productName}」從購物車中移除嗎？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmRemove}
            >
              確認移除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Checkout Dialog */}
      <AlertDialog
        open={isCheckoutConfirmOpen}
        onOpenChange={(nextOpen) => {
          if (!isCheckingOut) {
            setIsCheckoutConfirmOpen(nextOpen);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認結帳</AlertDialogTitle>
            <AlertDialogDescription>
              您即將結帳共 {totalItems} 件商品，總金額為{" "}
              <span className="font-semibold text-foreground">
                {formatTWD(totalPrice)}
              </span>
              。確定要送出訂單嗎？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCheckingOut}>取消</AlertDialogCancel>
            <AlertDialogAction
              disabled={isCheckingOut}
              onClick={() => void handleConfirmCheckout()}
            >
              {isCheckingOut ? (
                <>
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  處理中...
                </>
              ) : (
                "確認結帳"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
