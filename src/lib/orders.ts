import crypto from "crypto";
import type { Pool } from "pg";
import { getPool, getSiteConfig } from "@/lib/store";
import { fetchMercadoPagoPayment } from "@/lib/mercadopago";
import { sendPdfDeliveryEmail } from "@/lib/email";

export interface SupportOrderRow {
  id: string;
  email: string;
  amount: string;
  status: string;
  mp_payment_id: string | null;
  qr_code: string | null;
  qr_code_base64: string | null;
  download_token: string | null;
  token_expires_at: string | null;
  download_count: number;
  email_sent_at: string | null;
  created_at: string;
  paid_at: string | null;
}

export interface PdfMetadata {
  exists: boolean;
  filename?: string;
  sizeBytes?: number;
  updatedAt?: string;
}

function requirePool(): Pool {
  const pool = getPool();
  if (!pool) {
    throw new Error(
      "DATABASE_URL não configurada. O pagamento Pix e a entrega exigem o banco PostgreSQL."
    );
  }
  return pool;
}

export async function ensurePaymentTables(): Promise<Pool> {
  const pool = requirePool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS support_orders (
      id UUID PRIMARY KEY,
      email TEXT NOT NULL,
      amount NUMERIC(10, 2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      mp_payment_id TEXT UNIQUE,
      qr_code TEXT,
      qr_code_base64 TEXT,
      download_token TEXT UNIQUE,
      token_expires_at TIMESTAMPTZ,
      download_count INTEGER NOT NULL DEFAULT 0,
      email_sent_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      paid_at TIMESTAMPTZ
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS product_files (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT 'application/pdf',
      size_bytes INTEGER NOT NULL,
      data BYTEA NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  return pool;
}

export async function createOrderRecord(params: {
  id: string;
  email: string;
  amount: number;
}): Promise<void> {
  const pool = await ensurePaymentTables();
  await pool.query(
    `INSERT INTO support_orders (id, email, amount, status)
     VALUES ($1, $2, $3, 'pending')`,
    [params.id, params.email, params.amount]
  );
}

export async function attachMercadoPagoPixToOrder(params: {
  orderId: string;
  mpPaymentId: string;
  qrCode: string;
  qrCodeBase64: string;
}): Promise<void> {
  const pool = await ensurePaymentTables();
  await pool.query(
    `UPDATE support_orders
     SET mp_payment_id = $2,
         qr_code = $3,
         qr_code_base64 = $4
     WHERE id = $1`,
    [params.orderId, params.mpPaymentId, params.qrCode, params.qrCodeBase64]
  );
}

export async function getOrderById(
  orderId: string
): Promise<SupportOrderRow | null> {
  const pool = await ensurePaymentTables();
  const res = await pool.query<SupportOrderRow>(
    `SELECT * FROM support_orders WHERE id = $1 LIMIT 1`,
    [orderId]
  );
  return res.rows[0] ?? null;
}

export async function getOrderByMpPaymentId(
  mpPaymentId: string
): Promise<SupportOrderRow | null> {
  const pool = await ensurePaymentTables();
  const res = await pool.query<SupportOrderRow>(
    `SELECT * FROM support_orders WHERE mp_payment_id = $1 LIMIT 1`,
    [mpPaymentId]
  );
  return res.rows[0] ?? null;
}

/**
 * Verifica o pagamento diretamente na API do Mercado Pago e, se aprovado,
 * libera o token de download de forma atômica e dispara o e-mail uma única vez.
 */
export async function verifyAndFulfillOrder(params: {
  order: SupportOrderRow;
  siteOrigin: string;
}): Promise<SupportOrderRow> {
  const { order, siteOrigin } = params;
  if (order.status === "paid" && order.download_token) {
    return order;
  }
  if (!order.mp_payment_id) {
    return order;
  }

  const mpInfo = await fetchMercadoPagoPayment(order.mp_payment_id);
  const expectedAmount = Number(order.amount);

  if (mpInfo.status !== "approved" || mpInfo.transactionAmount < expectedAmount) {
    if (mpInfo.status === "cancelled" || mpInfo.status === "rejected") {
      const pool = await ensurePaymentTables();
      await pool.query(
        `UPDATE support_orders SET status = $2 WHERE id = $1 AND status = 'pending'`,
        [order.id, mpInfo.status]
      );
      return { ...order, status: mpInfo.status };
    }
    return order;
  }

  const pool = await ensurePaymentTables();
  const downloadToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

  // Atualização atômica: apenas a primeira chamada que mudar de pending -> paid envia o e-mail
  const updateRes = await pool.query<SupportOrderRow>(
    `UPDATE support_orders
     SET status = 'paid',
         download_token = COALESCE(download_token, $2),
         token_expires_at = COALESCE(token_expires_at, $3::timestamptz),
         paid_at = COALESCE(paid_at, NOW())
     WHERE id = $1 AND status <> 'paid'
     RETURNING *`,
    [order.id, downloadToken, expiresAt]
  );

  const paidOrder = updateRes.rows[0] ?? (await getOrderById(order.id));
  if (!paidOrder) return order;

  // Apenas quem acabou de transicionar para 'paid' dispara o e-mail
  if (updateRes.rows[0] && paidOrder.download_token) {
    try {
      const siteConfig = await getSiteConfig();
      const downloadUrl = `${siteOrigin}/api/download?token=${paidOrder.download_token}`;
      const mailResult = await sendPdfDeliveryEmail({
        toEmail: paidOrder.email,
        creatorName: siteConfig.profile.name,
        packTitle:
          siteConfig.gamesPack?.title ||
          "Pacote de Jogos Clássicos no Navegador",
        downloadUrl,
      });

      if (mailResult.sent) {
        await pool.query(
          `UPDATE support_orders SET email_sent_at = NOW() WHERE id = $1`,
          [paidOrder.id]
        );
        paidOrder.email_sent_at = new Date().toISOString();
      }
    } catch (err) {
      console.error("Erro no disparo pós-pagamento:", err);
    }
  }

  return paidOrder;
}

export async function savePdfFile(params: {
  filename: string;
  buffer: Buffer;
}): Promise<PdfMetadata> {
  const pool = await ensurePaymentTables();
  const safeName =
    params.filename.replace(/[^a-zA-Z0-9._-]/g, "_") || "jogos-navegador.pdf";

  const res = await pool.query<{
    filename: string;
    size_bytes: number;
    updated_at: string;
  }>(
    `INSERT INTO product_files (id, filename, mime_type, size_bytes, data, updated_at)
     VALUES ('games-pack', $1, 'application/pdf', $2, $3, NOW())
     ON CONFLICT (id)
     DO UPDATE SET filename = EXCLUDED.filename,
                   size_bytes = EXCLUDED.size_bytes,
                   data = EXCLUDED.data,
                   updated_at = NOW()
     RETURNING filename, size_bytes, updated_at`,
    [safeName, params.buffer.length, params.buffer]
  );

  return {
    exists: true,
    filename: res.rows[0].filename,
    sizeBytes: res.rows[0].size_bytes,
    updatedAt: res.rows[0].updated_at,
  };
}

export async function getPdfMetadata(): Promise<PdfMetadata> {
  const pool = getPool();
  if (!pool) return { exists: false };

  try {
    await ensurePaymentTables();
    const res = await pool.query<{
      filename: string;
      size_bytes: number;
      updated_at: string;
    }>(
      `SELECT filename, size_bytes, updated_at FROM product_files WHERE id = 'games-pack' LIMIT 1`
    );

    if (res.rows.length === 0) return { exists: false };
    return {
      exists: true,
      filename: res.rows[0].filename,
      sizeBytes: res.rows[0].size_bytes,
      updatedAt: res.rows[0].updated_at,
    };
  } catch {
    return { exists: false };
  }
}

export async function getPdfFileBinary(): Promise<{
  filename: string;
  data: Buffer;
} | null> {
  const pool = await ensurePaymentTables();
  const res = await pool.query<{ filename: string; data: Buffer }>(
    `SELECT filename, data FROM product_files WHERE id = 'games-pack' LIMIT 1`
  );
  return res.rows[0] ?? null;
}

export async function consumeDownloadToken(token: string): Promise<{
  valid: boolean;
  reason?: string;
}> {
  const pool = await ensurePaymentTables();
  const res = await pool.query<{
    id: string;
    status: string;
    token_expires_at: string | null;
    download_count: number;
  }>(
    `SELECT id, status, token_expires_at, download_count
     FROM support_orders
     WHERE download_token = $1
     LIMIT 1`,
    [token]
  );

  const row = res.rows[0];
  if (!row || row.status !== "paid") {
    return { valid: false, reason: "Token inválido ou pagamento não confirmado." };
  }
  if (row.token_expires_at && new Date(row.token_expires_at).getTime() < Date.now()) {
    return {
      valid: false,
      reason: "Este link de download expirou (validade de 48h).",
    };
  }
  if (row.download_count >= 25) {
    return {
      valid: false,
      reason: "Limite de downloads atingido para este link.",
    };
  }

  await pool.query(
    `UPDATE support_orders SET download_count = download_count + 1 WHERE id = $1`,
    [row.id]
  );

  return { valid: true };
}

export async function listRecentOrders(limit = 20): Promise<
  Array<{
    id: string;
    email: string;
    amount: number;
    status: string;
    emailSent: boolean;
    downloadCount: number;
    createdAt: string;
    paidAt: string | null;
  }>
> {
  const pool = getPool();
  if (!pool) return [];

  try {
    await ensurePaymentTables();
    const res = await pool.query<{
      id: string;
      email: string;
      amount: string;
      status: string;
      email_sent_at: string | null;
      download_count: number;
      created_at: string;
      paid_at: string | null;
    }>(
      `SELECT id, email, amount, status, email_sent_at, download_count, created_at, paid_at
       FROM support_orders
       ORDER BY created_at DESC
       LIMIT $1`,
      [limit]
    );

    return res.rows.map((r) => ({
      id: r.id,
      email: r.email,
      amount: Number(r.amount),
      status: r.status,
      emailSent: Boolean(r.email_sent_at),
      downloadCount: r.download_count,
      createdAt: r.created_at,
      paidAt: r.paid_at,
    }));
  } catch {
    return [];
  }
}
