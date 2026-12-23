import { NextResponse } from "next/server";
import { getOrderById, verifyAndFulfillOrder } from "@/lib/orders";

function getOriginFromRequest(request: Request): string {
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host;
  return `${proto}://${host}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = (searchParams.get("orderId") || "").trim();

    if (!orderId) {
      return NextResponse.json(
        { error: "orderId obrigatório." },
        { status: 400 }
      );
    }

    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json(
        { error: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    const origin = getOriginFromRequest(request);
    const updatedOrder = await verifyAndFulfillOrder({
      order,
      siteOrigin: origin,
    });

    const isPaid = updatedOrder.status === "paid" && Boolean(updatedOrder.download_token);

    return NextResponse.json({
      status: updatedOrder.status,
      downloadUrl: isPaid
        ? `/api/download?token=${updatedOrder.download_token}`
        : null,
      emailSent: Boolean(updatedOrder.email_sent_at),
    });
  } catch (error) {
    console.error("Erro ao consultar status do Pix:", error);
    return NextResponse.json(
      { error: "Erro ao verificar status do pagamento." },
      { status: 500 }
    );
  }
}
