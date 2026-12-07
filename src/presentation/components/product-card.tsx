"use client";

import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatTWD, type Product } from "@/domain/entities/product";
import { ProductVisual } from "./product-visual";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <Card className="group flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="pb-3">
        <ProductVisual product={product} size="card" />
      </CardHeader>

      <CardContent className="space-y-1.5 pb-4">
        <CardTitle className="line-clamp-1 text-base font-semibold">
          {product.name}
        </CardTitle>
        <p className="text-lg font-bold text-rose-600 dark:text-rose-400">
          {formatTWD(product.price)}
        </p>
      </CardContent>

      <CardFooter>
        <Button
          type="button"
          className="w-full"
          onClick={() => onAddToCart(product)}
        >
          <ShoppingCart className="size-4" aria-hidden="true" />
          加入購物車
        </Button>
      </CardFooter>
    </Card>
  );
}
