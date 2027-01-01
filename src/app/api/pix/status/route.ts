import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getOrderById, verifyAndConfirmOrder } from "@/lib/orders";
import { formatTicketCode, getCurrentPeriodMonth } from "@/lib/tiers";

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
    if (updatedOrder.status === "paid") {
      revalidatePath("/mural");
      revalidatePath("/sorteios");
    }
    const amount = Number(updatedOrder.amount);
    const ticketCode =
      updatedOrder.ticket_code ||
      (updatedOrder.ticket_number
        ? formatTicketCode(updatedOrder.ticket_number, amount)
        : null);

    return NextResponse.json({
      status: updatedOrder.status,
      amount,
      supporterName: updatedOrder.supporter_name,
      periodMonth: updatedOrder.period_month || getCurrentPeriodMonth(),
      ticketNumber: updatedOrder.ticket_number,
      ticketCode,
    });
  } catch (error) {
    console.error("Erro ao consultar status do Pix:", error);
    return NextResponse.json(
      { error: "Erro ao verificar status do pagamento." },
      { status: 500 }
    );
  }
}
