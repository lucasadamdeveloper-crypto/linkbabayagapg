import type { Pool } from "pg";
import { getPool } from "@/lib/store";
import { fetchMercadoPagoPayment } from "@/lib/mercadopago";

export interface SupportOrderRow {
  id: string;
  email: string;
  supporter_name: string | null;
  message: string | null;
  amount: string;
  status: string;
  mp_payment_id: string | null;
  qr_code: string | null;
  qr_code_base64: string | null;
  created_at: string;
  paid_at: string | null;
}

function requirePool(): Pool {
  const pool = getPool();
  if (!pool) {
    throw new Error(
      "DATABASE_URL não configurada. O Pix dinâmico exige o banco PostgreSQL."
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
      supporter_name TEXT,
      message TEXT,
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

  // Migração segura caso a tabela já exista sem supporter_name / message
  await pool.query(`
    ALTER TABLE support_orders
    ADD COLUMN IF NOT EXISTS supporter_name TEXT,
    ADD COLUMN IF NOT EXISTS message TEXT;
  `);

  return pool;
}

export async function createOrderRecord(params: {
  id: string;
  email: string;
  supporterName?: string;
  message?: string;
  amount: number;
}): Promise<void> {
  const pool = await ensurePaymentTables();
  await pool.query(
    `INSERT INTO support_orders (id, email, supporter_name, message, amount, status)
     VALUES ($1, $2, $3, $4, $5, 'pending')`,
    [
      params.id,
      params.email,
      params.supporterName || null,
      params.message || null,
      params.amount,
    ]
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
 * Confirma o pagamento diretamente na API oficial do Mercado Pago e atualiza o status no banco.
 */
export async function verifyAndConfirmOrder(
  order: SupportOrderRow
): Promise<SupportOrderRow> {
  if (order.status === "paid") {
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
  const updateRes = await pool.query<SupportOrderRow>(
    `UPDATE support_orders
     SET status = 'paid',
         paid_at = COALESCE(paid_at, NOW())
     WHERE id = $1 AND status <> 'paid'
     RETURNING *`,
    [order.id]
  );

  return updateRes.rows[0] ?? (await getOrderById(order.id)) ?? order;
}

export async function listRecentOrders(limit = 20): Promise<
  Array<{
    id: string;
    supporterName: string | null;
    message: string | null;
    email: string;
    amount: number;
    status: string;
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
      supporter_name: string | null;
      message: string | null;
      email: string;
      amount: string;
      status: string;
      created_at: string;
      paid_at: string | null;
    }>(
      `SELECT id, supporter_name, message, email, amount, status, created_at, paid_at
       FROM support_orders
       ORDER BY created_at DESC
       LIMIT $1`,
      [limit]
    );

    return res.rows.map((r) => ({
      id: r.id,
      supporterName: r.supporter_name,
      message: r.message,
      email: r.email,
      amount: Number(r.amount),
      status: r.status,
      createdAt: r.created_at,
      paidAt: r.paid_at,
    }));
  } catch {
    return [];
  }
}

export interface PublicSupporterItem {
  id: string;
  supporterName: string;
  message: string | null;
  amount: number;
  paidAt: string;
}

export async function listPaidSupporters(
  limit = 60
): Promise<PublicSupporterItem[]> {
  const pool = getPool();
  if (!pool) return [];

  try {
    await ensurePaymentTables();
    const res = await pool.query<{
      id: string;
      supporter_name: string | null;
      message: string | null;
      amount: string;
      paid_at: string | null;
      created_at: string;
    }>(
      `SELECT id, supporter_name, message, amount, paid_at, created_at
       FROM support_orders
       WHERE status = 'paid'
       ORDER BY COALESCE(paid_at, created_at) DESC
       LIMIT $1`,
      [limit]
    );

    return res.rows.map((r) => ({
      id: r.id,
      supporterName: r.supporter_name?.trim() || "Apoiador da Tropa",
      message: r.message,
      amount: Number(r.amount),
      paidAt: r.paid_at || r.created_at,
    }));
  } catch {
    return [];
  }
}
