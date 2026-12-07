import { describe, expect, it } from "vitest";
import {
  addItemToCart,
  calculateCartSummary,
  removeItemFromCart,
  setItemQuantity,
  updateItemQuantity,
} from "@/domain/entities/cart";
import { formatTWD, type Product } from "@/domain/entities/product";

const sampleEarphones: Product = {
  id: 1,
  name: "無線藍牙耳機",
  price: 2999,
  image: "earphones.jpg",
  category: "audio",
};

const sampleMouse: Product = {
  id: 4,
  name: "無線滑鼠",
  price: 899,
  image: "mouse.jpg",
  category: "peripheral",
};

describe("Cart Domain Entities", () => {
  it("adds a new product and increments quantity on duplicate add", () => {
    const first = addItemToCart([], sampleEarphones);
    expect(first).toHaveLength(1);
    expect(first[0].quantity).toBe(1);

    const second = addItemToCart(first, sampleEarphones);
    expect(second).toHaveLength(1);
    expect(second[0].quantity).toBe(2);
  });

  it("updates quantity and removes item when quantity drops to 0 or below", () => {
    const initial = addItemToCart([], sampleEarphones);
    const incremented = updateItemQuantity(initial, sampleEarphones.id, 2);
    expect(incremented[0].quantity).toBe(3);

    const removed = updateItemQuantity(incremented, sampleEarphones.id, -3);
    expect(removed).toHaveLength(0);
  });

  it("sets quantity directly by multiples and removes when set to 0", () => {
    const initial = addItemToCart([], sampleEarphones);
    const updated = setItemQuantity(initial, sampleEarphones.id, 12);
    expect(updated[0].quantity).toBe(12);

    const floored = setItemQuantity(updated, sampleEarphones.id, 5.8);
    expect(floored[0].quantity).toBe(5);

    const removed = setItemQuantity(floored, sampleEarphones.id, 0);
    expect(removed).toHaveLength(0);
  });

  it("removes a specific item from cart", () => {
    const withTwo = addItemToCart(
      addItemToCart([], sampleEarphones),
      sampleMouse
    );
    const remaining = removeItemFromCart(withTwo, sampleEarphones.id);
    expect(remaining).toHaveLength(1);
    expect(remaining[0].product.id).toBe(sampleMouse.id);
  });

  it("calculates total items and total price accurately", () => {
    let items = addItemToCart([], sampleEarphones);
    items = addItemToCart(items, sampleEarphones);
    items = addItemToCart(items, sampleMouse);

    const summary = calculateCartSummary(items);
    expect(summary.totalItems).toBe(3);
    expect(summary.totalPrice).toBe(2999 * 2 + 899);
  });

  it("formats TWD prices with thousand separators", () => {
    expect(formatTWD(2999)).toBe("NT$ 2,999");
    expect(formatTWD(0)).toBe("NT$ 0");
  });
});
