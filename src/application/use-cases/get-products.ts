import type { Product } from "@/domain/entities/product";
import type { ProductRepository } from "@/domain/repositories/product-repository";

export class GetProductsUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(signal?: AbortSignal): Promise<Product[]> {
    return this.productRepository.getAll(signal);
  }
}
