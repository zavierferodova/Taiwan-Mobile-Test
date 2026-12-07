import type { Product } from "@/domain/entities/product";
import { ProductFetchError } from "@/domain/errors/domain-error";
import type { ProductRepository } from "@/domain/repositories/product-repository";

interface ProductsApiResponse {
  products: Product[];
}

export class HttpProductRepository implements ProductRepository {
  constructor(private readonly endpoint = "/api/products") {}

  async getAll(signal?: AbortSignal): Promise<Product[]> {
    try {
      const response = await fetch(this.endpoint, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal,
      });

      if (!response.ok) {
        throw new ProductFetchError(
          `載入商品失敗（HTTP ${response.status}），請稍後再試。`
        );
      }

      const data = (await response.json()) as ProductsApiResponse;
      if (!Array.isArray(data.products)) {
        throw new ProductFetchError("商品資料格式不正確。");
      }

      return data.products;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }
      if (error instanceof ProductFetchError) {
        throw error;
      }
      throw new ProductFetchError();
    }
  }
}
