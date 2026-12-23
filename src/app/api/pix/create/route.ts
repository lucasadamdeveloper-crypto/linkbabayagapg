import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSiteConfig } from "@/lib/store";
import { createMercadoPagoPixPayment } from "@/lib/mercadopago";
import { attachMercadoPagoPixToOrder, createOrderRecord } from "@/lib/orders";

function getOriginFromRequest(request: Request): string {
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host;
  return `${proto}://${host}`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = (body?.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Digite um e-mail válido para receber o PDF." },
        { status: 400 }
      );
    }

    const config = await getSiteConfig();
    const gamesPack = config.gamesPack;
    if (!gamesPack?.enabled) {
      return NextResponse.json(
        { error: "Esta página de apoio está temporariamente pausada." },
        { status: 400 }
      );
    }

    const amount = Number(gamesPack.price || 2.99);
    const orderId = crypto.randomUUID();
    const origin = getOriginFromRequest(request);
    const notificationUrl = `${origin}/api/pix/webhook`;

    await createOrderRecord({
      id: orderId,
      email,
      amount,
    });

    const mpPix = await createMercadoPagoPixPayment({
      orderId,
      email,
      amount,
      description: `${config.profile.name} — ${gamesPack.title}`.slice(0, 120),
      notificationUrl,
    });

    await attachMercadoPagoPixToOrder({
      orderId,
      mpPaymentId: mpPix.mpPaymentId,
      qrCode: mpPix.qrCode,
      qrCodeBase64: mpPix.qrCodeBase64,
    });

    return NextResponse.json({
      orderId,
      amount,
      qrCode: mpPix.qrCode,
      qrCodeBase64: mpPix.qrCodeBase64,
    });
  } catch (error) {
    console.error("Erro ao gerar Pix:", error);
    const msg =
      error instanceof Error ? error.message : "Erro interno ao gerar Pix.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
