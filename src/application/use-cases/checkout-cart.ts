import type { CartItem } from "@/domain/entities/cart";
import { EmptyCartError } from "@/domain/errors/domain-error";
import type { CartRepository } from "@/domain/repositories/cart-repository";
import type {
  CheckoutRepository,
  CheckoutResult,
} from "@/domain/repositories/checkout-repository";

export class CheckoutCartUseCase {
  constructor(
    private readonly checkoutRepository: CheckoutRepository,
    private readonly cartRepository: CartRepository
  ) {}

  async execute(items: readonly CartItem[]): Promise<CheckoutResult> {
    if (items.length === 0) {
      throw new EmptyCartError();
    }

    const result = await this.checkoutRepository.checkout(items);
    this.cartRepository.clear();
    return result;
  }
}
