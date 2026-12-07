export type ProductCategory =
  | "audio"
  | "wearable"
  | "power"
  | "peripheral"
  | "camera"
  | "storage";

export interface Product {
  readonly id: number;
  readonly name: string;
  readonly price: number;
  readonly image: string;
  readonly category: ProductCategory;
}

const twdFormatter = new Intl.NumberFormat("zh-TW", {
  maximumFractionDigits: 0,
});

export function formatTWD(amount: number): string {
  return `NT$ ${twdFormatter.format(amount)}`;
}
