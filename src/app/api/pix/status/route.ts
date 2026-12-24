import { NextResponse } from "next/server";
import { getOrderById, verifyAndConfirmOrder } from "@/lib/orders";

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
        { error: "Apoio não encontrado." },
        { status: 404 }
      );
    }

    const updatedOrder = await verifyAndConfirmOrder(order);

    return NextResponse.json({
      status: updatedOrder.status,
      amount: Number(updatedOrder.amount),
      supporterName: updatedOrder.supporter_name,
    });
  } catch (error) {
    console.error("Erro ao consultar status do Pix:", error);
    return NextResponse.json(
      { error: "Erro ao verificar status do pagamento." },
      { status: 500 }
    );
  }
}
