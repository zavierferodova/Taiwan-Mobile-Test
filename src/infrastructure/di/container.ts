import {
  AddToCartUseCase,
  LoadCartUseCase,
  RemoveFromCartUseCase,
  SetCartQuantityUseCase,
  UpdateCartQuantityUseCase,
} from "@/application/use-cases/cart-use-cases";
import { CheckoutCartUseCase } from "@/application/use-cases/checkout-cart";
import { GetProductsUseCase } from "@/application/use-cases/get-products";
import { SearchProductsUseCase } from "@/application/use-cases/search-products";
import { HttpCheckoutRepository } from "@/infrastructure/repositories/http-checkout-repository";
import { HttpProductRepository } from "@/infrastructure/repositories/http-product-repository";
import { LocalStorageCartRepository } from "@/infrastructure/repositories/local-storage-cart-repository";

const productRepository = new HttpProductRepository();
const cartRepository = new LocalStorageCartRepository();
const checkoutRepository = new HttpCheckoutRepository();

export const container = {
  getProductsUseCase: new GetProductsUseCase(productRepository),
  searchProductsUseCase: new SearchProductsUseCase(),
  loadCartUseCase: new LoadCartUseCase(cartRepository),
  addToCartUseCase: new AddToCartUseCase(cartRepository),
  updateCartQuantityUseCase: new UpdateCartQuantityUseCase(cartRepository),
  setCartQuantityUseCase: new SetCartQuantityUseCase(cartRepository),
  removeFromCartUseCase: new RemoveFromCartUseCase(cartRepository),
  checkoutCartUseCase: new CheckoutCartUseCase(
    checkoutRepository,
    cartRepository
  ),
} as const;
