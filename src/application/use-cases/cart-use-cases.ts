import {
  addItemToCart,
  removeItemFromCart,
  setItemQuantity,
  updateItemQuantity,
  type CartItem,
} from "@/domain/entities/cart";
import type { Product } from "@/domain/entities/product";
import type { CartRepository } from "@/domain/repositories/cart-repository";

export class LoadCartUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(): CartItem[] {
    return this.cartRepository.load();
  }
}

export class AddToCartUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(currentItems: readonly CartItem[], product: Product): CartItem[] {
    const nextItems = addItemToCart(currentItems, product);
    this.cartRepository.save(nextItems);
    return nextItems;
  }
}

export class UpdateCartQuantityUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(
    currentItems: readonly CartItem[],
    productId: number,
    delta: number
  ): CartItem[] {
    const nextItems = updateItemQuantity(currentItems, productId, delta);
    this.cartRepository.save(nextItems);
    return nextItems;
  }
}

export class SetCartQuantityUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(
    currentItems: readonly CartItem[],
    productId: number,
    quantity: number
  ): CartItem[] {
    const nextItems = setItemQuantity(currentItems, productId, quantity);
    this.cartRepository.save(nextItems);
    return nextItems;
  }
}

export class RemoveFromCartUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(currentItems: readonly CartItem[], productId: number): CartItem[] {
    const nextItems = removeItemFromCart(currentItems, productId);
    this.cartRepository.save(nextItems);
    return nextItems;
  }
}
