export class DomainError extends Error {
  constructor(
    message: string,
    public readonly code: string
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export class EmptyCartError extends DomainError {
  constructor(message = "購物車是空的，無法結帳。") {
    super(message, "EMPTY_CART");
    this.name = "EmptyCartError";
  }
}

export class ProductFetchError extends DomainError {
  constructor(message = "無法載入商品資料，請稍後再試。") {
    super(message, "PRODUCT_FETCH_FAILED");
    this.name = "ProductFetchError";
  }
}

export class CheckoutError extends DomainError {
  constructor(message = "結帳處理失敗，請稍後再試。") {
    super(message, "CHECKOUT_FAILED");
    this.name = "CheckoutError";
  }
}
