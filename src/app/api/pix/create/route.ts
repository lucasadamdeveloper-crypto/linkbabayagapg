import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSiteConfig } from "@/lib/store";
import { createMercadoPagoPixPayment } from "@/lib/mercadopago";
import { attachMercadoPagoPixToOrder, createOrderRecord } from "@/lib/orders";
import { formatSupporterDisplay } from "@/lib/tiers";

function getOriginFromRequest(request: Request): string {
  const url = new URL(request.url);
  const proto =
    request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    url.host;
  return `${proto}://${host}`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      amount?: number | string;
      supporterName?: string;
      message?: string;
      email?: string;
    };

    const rawAmount =
      typeof body?.amount === "string"
        ? Number(body.amount.replace(",", "."))
        : Number(body?.amount);

    if (!Number.isFinite(rawAmount) || rawAmount < 1 || rawAmount > 10000) {
      return NextResponse.json(
        { error: "Digite um valor válido a partir de R$ 1,00." },
        { status: 400 }
      );
    }

    const amount = Math.round(rawAmount * 100) / 100;
    const rawName = (body?.supporterName || "").trim().slice(0, 60);
    const supporterName = rawName ? formatSupporterDisplay(rawName) : "";
    const message = (body?.message || "").trim().slice(0, 200);
    const rawEmail = (body?.email || "").trim().toLowerCase();

    const config = await getSiteConfig();
    if (config.gamesPack && !config.gamesPack.enabled) {
      return NextResponse.json(
        { error: "Esta página de apoio está temporariamente pausada." },
        { status: 400 }
      );
    }

    const orderId = crypto.randomUUID();
    // Mercado Pago exige payer.email válido e diferente do vendedor
    const payerEmail =
      rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
        ? rawEmail
        : `apoio.${orderId.slice(0, 8)}@linkbabayagapg.com`;

    const origin = getOriginFromRequest(request);
    const notificationUrl = `${origin}/api/pix/webhook`;

    await createOrderRecord({
      id: orderId,
      email: payerEmail,
      supporterName,
      message,
      amount,
    });

    const mpPix = await createMercadoPagoPixPayment({
      orderId,
      email: payerEmail,
      amount,
      description: `Apoio para ${config.profile.name} — Comunidade`.slice(0, 120),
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
