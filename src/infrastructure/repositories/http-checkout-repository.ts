import type { CartItem } from "@/domain/entities/cart";
import { CheckoutError } from "@/domain/errors/domain-error";
import type {
  CheckoutRepository,
  CheckoutResult,
} from "@/domain/repositories/checkout-repository";

export class HttpCheckoutRepository implements CheckoutRepository {
  constructor(private readonly endpoint = "/api/checkout") {}

  async checkout(items: readonly CartItem[]): Promise<CheckoutResult> {
    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | (CheckoutResult & { error?: string })
        | null;

      if (!response.ok) {
        throw new CheckoutError(
          payload?.error ?? `結帳失敗（HTTP ${response.status}），請稍後再試。`
        );
      }

      if (!payload?.orderId) {
        throw new CheckoutError("結帳回應格式異常，請聯繫客服。");
      }

      return {
        orderId: payload.orderId,
        totalPrice: payload.totalPrice,
        itemCount: payload.itemCount,
      };
    } catch (error) {
      if (error instanceof CheckoutError) {
        throw error;
      }
      throw new CheckoutError();
    }
  }
}
