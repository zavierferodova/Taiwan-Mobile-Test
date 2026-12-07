import type { CartItem } from "../entities/cart";

export interface CartRepository {
  load(): CartItem[];
  save(items: readonly CartItem[]): void;
  clear(): void;
}
