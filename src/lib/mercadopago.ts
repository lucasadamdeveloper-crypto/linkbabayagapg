export interface MercadoPagoPixResult {
  mpPaymentId: string;
  status: string;
  qrCode: string;
  qrCodeBase64: string;
  ticketUrl?: string;
}

export interface MercadoPagoPaymentInfo {
  id: string;
  status: string;
  statusDetail?: string;
  transactionAmount: number;
  externalReference?: string;
}

function getMercadoPagoToken(): string {
  const raw = process.env.MERCADOPAGO_ACCESS_TOKEN;
  const token = raw?.trim().replace(/^["']|["']$/g, "");
  if (!token) {
    throw new Error(
      "MERCADOPAGO_ACCESS_TOKEN não configurada. Adicione nas variáveis de ambiente da Vercel."
    );
  }
  return token;
}

export async function createMercadoPagoPixPayment(params: {
  orderId: string;
  email: string;
  amount: number;
  description: string;
  notificationUrl?: string;
}): Promise<MercadoPagoPixResult> {
  const token = getMercadoPagoToken();
  const expirationIso = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  const payload: Record<string, unknown> = {
    transaction_amount: Number(params.amount.toFixed(2)),
    description: params.description,
    payment_method_id: "pix",
    external_reference: params.orderId,
    date_of_expiration: expirationIso,
    payer: {
      email: params.email,
    },
  };

  if (params.notificationUrl && params.notificationUrl.startsWith("https://")) {
    payload.notification_url = params.notificationUrl;
  }

  const res = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": params.orderId,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await res.json()) as {
    id?: number | string;
    status?: string;
    message?: string;
    cause?: Array<{ description?: string }>;
    point_of_interaction?: {
      transaction_data?: {
        qr_code?: string;
        qr_code_base64?: string;
        ticket_url?: string;
      };
    };
  };

  if (!res.ok || !data.id) {
    const detail =
      data.cause?.[0]?.description || data.message || `HTTP ${res.status}`;
    throw new Error(`Mercado Pago recusou a criação do Pix: ${detail}`);
  }

  const txData = data.point_of_interaction?.transaction_data;
  if (!txData?.qr_code || !txData?.qr_code_base64) {
    throw new Error(
      "Mercado Pago não retornou o QR Code Pix. Verifique se sua conta possui chave Pix cadastrada."
    );
  }

  return {
    mpPaymentId: String(data.id),
    status: data.status || "pending",
    qrCode: txData.qr_code,
    qrCodeBase64: txData.qr_code_base64,
    ticketUrl: txData.ticket_url,
  };
}

export async function fetchMercadoPagoPayment(
  mpPaymentId: string
): Promise<MercadoPagoPaymentInfo> {
  const token = getMercadoPagoToken();

  const res = await fetch(
    `https://api.mercadopago.com/v1/payments/${encodeURIComponent(mpPaymentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  const data = (await res.json()) as {
    id?: number | string;
    status?: string;
    status_detail?: string;
    transaction_amount?: number;
    external_reference?: string;
    message?: string;
  };

  if (!res.ok || !data.id) {
    throw new Error(
      `Falha ao consultar pagamento ${mpPaymentId} no Mercado Pago (${res.status}).`
    );
  }

  return {
    id: String(data.id),
    status: data.status || "pending",
    statusDetail: data.status_detail,
    transactionAmount: Number(data.transaction_amount ?? 0),
    externalReference: data.external_reference,
  };
}
