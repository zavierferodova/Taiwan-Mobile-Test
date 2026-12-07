import type { CartItem } from "../entities/cart";

export interface CheckoutResult {
  readonly orderId: string;
  readonly totalPrice: number;
  readonly itemCount: number;
}

export interface CheckoutRepository {
  checkout(items: readonly CartItem[]): Promise<CheckoutResult>;
}
