import type { Product } from "@/domain/entities/product";

export class SearchProductsUseCase {
  execute(products: readonly Product[], keyword: string): Product[] {
    const normalized = keyword.trim().toLowerCase();
    if (!normalized) {
      return [...products];
    }

    return products.filter((product) =>
      product.name.toLowerCase().includes(normalized)
    );
  }
}
