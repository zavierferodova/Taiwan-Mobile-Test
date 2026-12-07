import { NextResponse } from "next/server";
import { MOCK_PRODUCTS } from "@/infrastructure/data/mock-products";

interface CheckoutRequestItem {
  productId: number;
  quantity: number;
}

interface CheckoutRequestBody {
  items?: CheckoutRequestItem[];
}

const SIMULATED_CHECKOUT_DELAY_MS = 800;

export async function POST(request: Request) {
  let body: CheckoutRequestBody;
  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json(
      { error: "無效的請求格式。" },
      { status: 400 }
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "購物車是空的，無法結帳。" },
      { status: 400 }
    );
  }

  const productMap = new Map(MOCK_PRODUCTS.map((p) => [p.id, p]));
  let totalPrice = 0;
  let itemCount = 0;

  for (const item of body.items) {
    const product = productMap.get(item.productId);
    if (!product || typeof item.quantity !== "number" || item.quantity <= 0) {
      return NextResponse.json(
        { error: "包含無效的商品或數量。" },
        { status: 400 }
      );
    }
    totalPrice += product.price * item.quantity;
    itemCount += item.quantity;
  }

  await new Promise((resolve) =>
    setTimeout(resolve, SIMULATED_CHECKOUT_DELAY_MS)
  );

  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

  return NextResponse.json({
    orderId,
    totalPrice,
    itemCount,
    status: "confirmed",
  });
}
