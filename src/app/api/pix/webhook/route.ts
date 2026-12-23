import { NextResponse } from "next/server";
import { fetchMercadoPagoPayment } from "@/lib/mercadopago";
import {
  getOrderById,
  getOrderByMpPaymentId,
  verifyAndFulfillOrder,
} from "@/lib/orders";

function getOriginFromRequest(request: Request): string {
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host;
  return `${proto}://${host}`;
}

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const queryDataId = url.searchParams.get("data.id") || url.searchParams.get("id");
    const queryTopic = url.searchParams.get("type") || url.searchParams.get("topic");

    let body: {
      type?: string;
      topic?: string;
      action?: string;
      data?: { id?: string | number };
      resource?: string;
    } = {};

    try {
      body = (await request.json()) as typeof body;
    } catch {
      // Alguns webhooks do Mercado Pago vêm apenas com query params
    }

    const topic = body.type || body.topic || queryTopic || "";
    const paymentId = body.data?.id ? String(body.data.id) : queryDataId;

    if (!paymentId || (topic && !topic.includes("payment") && !body.action?.includes("payment"))) {
      return NextResponse.json({ received: true, ignored: true });
    }

    // Sempre busca na API oficial do Mercado Pago (nunca confia só no payload do webhook)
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

    const origin = getOriginFromRequest(request);
    await verifyAndFulfillOrder({
      order,
      siteOrigin: origin,
    });

    return NextResponse.json({ received: true, processed: true });
  } catch (error) {
    console.error("Erro no webhook do Mercado Pago:", error);
    return NextResponse.json({ received: true, error: true }, { status: 200 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
