import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { fetchMercadoPagoPayment } from "@/lib/mercadopago";
import {
  getOrderById,
  getOrderByMpPaymentId,
  verifyAndConfirmOrder,
} from "@/lib/orders";

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const queryDataId =
      url.searchParams.get("data.id") || url.searchParams.get("id");
    const queryTopic =
      url.searchParams.get("type") || url.searchParams.get("topic");

    let body: {
      type?: string;
      topic?: string;
      action?: string;
      data?: { id?: string | number };
    } = {};

    try {
      body = (await request.json()) as typeof body;
    } catch {
      // Alguns webhooks do Mercado Pago vêm apenas com query params
    }

    const topic = body.type || body.topic || queryTopic || "";
    const paymentId = body.data?.id ? String(body.data.id) : queryDataId;

    if (
      !paymentId ||
      (topic && !topic.includes("payment") && !body.action?.includes("payment"))
    ) {
      return NextResponse.json({ received: true, ignored: true });
    }

    let order = await getOrderByMpPaymentId(paymentId);

    if (!order) {
      const mpInfo = await fetchMercadoPagoPayment(paymentId);
      if (mpInfo.externalReference) {
        order = await getOrderById(mpInfo.externalReference);
      }
    }

    if (!order) {
      return NextResponse.json({ received: true, orderFound: false });
    }

    const confirmed = await verifyAndConfirmOrder(order);
    if (confirmed.status === "paid") {
      revalidatePath("/mural");
      revalidatePath("/sorteios");
    }

    return NextResponse.json({ received: true, processed: true });
  } catch (error) {
    console.error("Erro no webhook do Mercado Pago:", error);
    return NextResponse.json({ received: true, error: true }, { status: 200 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
