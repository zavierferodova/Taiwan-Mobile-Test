import type { Product } from "../entities/product";

export interface ProductRepository {
  getAll(signal?: AbortSignal): Promise<Product[]>;
}
