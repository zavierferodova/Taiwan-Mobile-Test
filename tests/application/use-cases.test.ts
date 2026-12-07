import { describe, expect, it } from "vitest";
import {
  AddToCartUseCase,
  LoadCartUseCase,
  RemoveFromCartUseCase,
  SetCartQuantityUseCase,
  UpdateCartQuantityUseCase,
} from "@/application/use-cases/cart-use-cases";
import { CheckoutCartUseCase } from "@/application/use-cases/checkout-cart";
import { SearchProductsUseCase } from "@/application/use-cases/search-products";
import type { CartItem } from "@/domain/entities/cart";
import { EmptyCartError } from "@/domain/errors/domain-error";
import type { CartRepository } from "@/domain/repositories/cart-repository";
import type {
  CheckoutRepository,
  CheckoutResult,
} from "@/domain/repositories/checkout-repository";
import { MOCK_PRODUCTS } from "@/infrastructure/data/mock-products";

class InMemoryCartRepository implements CartRepository {
  private items: CartItem[] = [];

  load(): CartItem[] {
    return [...this.items];
  }

  save(items: readonly CartItem[]): void {
    this.items = [...items];
  }

  clear(): void {
    this.items = [];
  }
}

class StubCheckoutRepository implements CheckoutRepository {
  async checkout(items: readonly CartItem[]): Promise<CheckoutResult> {
    const totalPrice = items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    return {
      orderId: "ORD-TEST-001",
      totalPrice,
      itemCount,
    };
  }
}

describe("Application Use Cases", () => {
  it("filters products case-insensitively and ignores surrounding whitespace", () => {
    const searchUseCase = new SearchProductsUseCase();

    expect(searchUseCase.execute(MOCK_PRODUCTS, "")).toHaveLength(8);
    expect(searchUseCase.execute(MOCK_PRODUCTS, "  usb ")).toHaveLength(1);
    expect(searchUseCase.execute(MOCK_PRODUCTS, "無線")).toHaveLength(2);
    expect(searchUseCase.execute(MOCK_PRODUCTS, "不存在")).toHaveLength(0);
  });

  it("persists cart mutations through CartRepository", () => {
    const repo = new InMemoryCartRepository();
    const addUseCase = new AddToCartUseCase(repo);
    const updateUseCase = new UpdateCartQuantityUseCase(repo);
    const setUseCase = new SetCartQuantityUseCase(repo);
    const removeUseCase = new RemoveFromCartUseCase(repo);
    const loadUseCase = new LoadCartUseCase(repo);

    let items = addUseCase.execute([], MOCK_PRODUCTS[0]);
    expect(loadUseCase.execute()).toHaveLength(1);

    items = updateUseCase.execute(items, MOCK_PRODUCTS[0].id, 2);
    expect(loadUseCase.execute()[0].quantity).toBe(3);

    items = setUseCase.execute(items, MOCK_PRODUCTS[0].id, 10);
    expect(loadUseCase.execute()[0].quantity).toBe(10);

    items = removeUseCase.execute(items, MOCK_PRODUCTS[0].id);
    expect(items).toHaveLength(0);
    expect(loadUseCase.execute()).toHaveLength(0);
  });

  it("rejects empty cart checkout and clears cart on successful checkout", async () => {
    const cartRepo = new InMemoryCartRepository();
    const checkoutRepo = new StubCheckoutRepository();
    const addUseCase = new AddToCartUseCase(cartRepo);
    const checkoutUseCase = new CheckoutCartUseCase(checkoutRepo, cartRepo);

    await expect(checkoutUseCase.execute([])).rejects.toBeInstanceOf(
      EmptyCartError
    );

    const items = addUseCase.execute([], MOCK_PRODUCTS[1]);
    const result = await checkoutUseCase.execute(items);

    expect(result.orderId).toBe("ORD-TEST-001");
    expect(result.totalPrice).toBe(MOCK_PRODUCTS[1].price);
    expect(cartRepo.load()).toHaveLength(0);
  });
});
