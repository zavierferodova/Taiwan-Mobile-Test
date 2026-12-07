import { NextResponse } from "next/server";
import { MOCK_PRODUCTS } from "@/infrastructure/data/mock-products";

const SIMULATED_DELAY_MS = 400;

export async function GET() {
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_DELAY_MS));
  return NextResponse.json({ products: MOCK_PRODUCTS });
}
