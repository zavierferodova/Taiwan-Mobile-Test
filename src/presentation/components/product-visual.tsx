"use client";

import {
  BatteryCharging,
  Camera,
  HardDrive,
  Headphones,
  Keyboard,
  Mouse,
  Speaker,
  Watch,
} from "lucide-react";
import type { Product } from "@/domain/entities/product";

interface ProductVisualProps {
  product: Product;
  size?: "card" | "thumb";
}

const CATEGORY_STYLES: Record<Product["category"], string> = {
  audio: "from-sky-50 to-indigo-100 text-indigo-600",
  wearable: "from-emerald-50 to-teal-100 text-teal-600",
  power: "from-amber-50 to-orange-100 text-amber-600",
  peripheral: "from-slate-100 to-zinc-200 text-slate-700",
  camera: "from-violet-50 to-purple-100 text-purple-600",
  storage: "from-rose-50 to-pink-100 text-rose-600",
};

function renderProductIcon(product: Product, className: string) {
  switch (product.id) {
    case 1:
      return <Headphones className={className} aria-hidden="true" />;
    case 2:
      return <Watch className={className} aria-hidden="true" />;
    case 3:
      return <BatteryCharging className={className} aria-hidden="true" />;
    case 4:
      return <Mouse className={className} aria-hidden="true" />;
    case 5:
      return <Keyboard className={className} aria-hidden="true" />;
    case 6:
      return <Camera className={className} aria-hidden="true" />;
    case 7:
      return <HardDrive className={className} aria-hidden="true" />;
    case 8:
      return <Speaker className={className} aria-hidden="true" />;
    default:
      return <Headphones className={className} aria-hidden="true" />;
  }
}

export function ProductVisual({ product, size = "card" }: ProductVisualProps) {
  const gradient = CATEGORY_STYLES[product.category];

  if (size === "thumb") {
    return (
      <div
        className={`flex size-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${gradient}`}
        role="img"
        aria-label={product.name}
      >
        {renderProductIcon(product, "size-7")}
      </div>
    );
  }

  return (
    <div
      className={`flex h-44 w-full items-center justify-center rounded-lg bg-gradient-to-br ${gradient}`}
      role="img"
      aria-label={product.name}
    >
      {renderProductIcon(product, "size-14 transition-transform duration-200 group-hover:scale-105")}
    </div>
  );
}
