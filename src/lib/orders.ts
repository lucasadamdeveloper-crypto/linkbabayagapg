import type { Pool } from "pg";
import { getPool } from "@/lib/store";
import { fetchMercadoPagoPayment } from "@/lib/mercadopago";
import { formatTicketCode, getTierForAmount, type SupportTierId } from "@/lib/tiers";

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
  ticket_number: number | null;
  ticket_code: string | null;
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

  await pool.query(`CREATE SEQUENCE IF NOT EXISTS support_ticket_seq START 1;`);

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
      ticket_number INTEGER UNIQUE,
      ticket_code TEXT UNIQUE,
      download_token TEXT UNIQUE,
      token_expires_at TIMESTAMPTZ,
      download_count INTEGER NOT NULL DEFAULT 0,
      email_sent_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      paid_at TIMESTAMPTZ
    );
  `);

  await pool.query(`
    ALTER TABLE support_orders
    ADD COLUMN IF NOT EXISTS supporter_name TEXT,
    ADD COLUMN IF NOT EXISTS message TEXT,
    ADD COLUMN IF NOT EXISTS ticket_number INTEGER UNIQUE,
    ADD COLUMN IF NOT EXISTS ticket_code TEXT UNIQUE;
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
 * Confirma o pagamento diretamente na API do Mercado Pago e atribui de forma atômica
 * o código sequencial (#001, #002...) com o prefixo do nível (ex: 1#001, 2#002).
 */
export async function verifyAndConfirmOrder(
  order: SupportOrderRow
): Promise<SupportOrderRow> {
  const pool = await ensurePaymentTables();

  if (order.status === "paid" && order.ticket_code) {
    return order;
  }

  if (order.status === "paid" && !order.ticket_code) {
    const seqRes = await pool.query<{ num: string }>(
      `SELECT nextval('support_ticket_seq')::text AS num`
    );
    const ticketNumber = Number(seqRes.rows[0].num);
    const ticketCode = formatTicketCode(ticketNumber, Number(order.amount));
    const fixRes = await pool.query<SupportOrderRow>(
      `UPDATE support_orders
       SET ticket_number = COALESCE(ticket_number, $2),
           ticket_code = COALESCE(ticket_code, $3)
       WHERE id = $1
       RETURNING *`,
      [order.id, ticketNumber, ticketCode]
    );
    return fixRes.rows[0] ?? order;
  }

  if (!order.mp_payment_id) {
    return order;
  }

  const mpInfo = await fetchMercadoPagoPayment(order.mp_payment_id);
  const expectedAmount = Number(order.amount);

  if (mpInfo.status !== "approved" || mpInfo.transactionAmount < expectedAmount) {
    if (mpInfo.status === "cancelled" || mpInfo.status === "rejected") {
      await pool.query(
        `UPDATE support_orders SET status = $2 WHERE id = $1 AND status = 'pending'`,
        [order.id, mpInfo.status]
      );
      return { ...order, status: mpInfo.status };
    }
    return order;
  }

  const seqRes = await pool.query<{ num: string }>(
    `SELECT nextval('support_ticket_seq')::text AS num`
  );
  const ticketNumber = Number(seqRes.rows[0].num);
  const ticketCode = formatTicketCode(ticketNumber, expectedAmount);

  const updateRes = await pool.query<SupportOrderRow>(
    `UPDATE support_orders
     SET status = 'paid',
         ticket_number = COALESCE(ticket_number, $2),
         ticket_code = COALESCE(ticket_code, $3),
         paid_at = COALESCE(paid_at, NOW())
     WHERE id = $1 AND status <> 'paid'
     RETURNING *`,
    [order.id, ticketNumber, ticketCode]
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
    ticketNumber: number | null;
    ticketCode: string | null;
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
      ticket_number: number | null;
      ticket_code: string | null;
      created_at: string;
      paid_at: string | null;
    }>(
      `SELECT id, supporter_name, message, email, amount, status, ticket_number, ticket_code, created_at, paid_at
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
      ticketNumber: r.ticket_number,
      ticketCode: r.ticket_code,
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
  tierId: SupportTierId;
  tierName: string;
  ticketNumber: number;
  ticketCode: string;
  paidAt: string;
}

export async function listPaidSupporters(
  limit = 100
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
      ticket_number: number | null;
      ticket_code: string | null;
      paid_at: string | null;
      created_at: string;
    }>(
      `SELECT id, supporter_name, message, amount, ticket_number, ticket_code, paid_at, created_at
       FROM support_orders
       WHERE status = 'paid'
       ORDER BY COALESCE(ticket_number, 0) DESC, COALESCE(paid_at, created_at) DESC
       LIMIT $1`,
      [limit]
    );

    return res.rows.map((r, idx) => {
      const amount = Number(r.amount);
      const tier = getTierForAmount(amount);
      const fallbackNum = r.ticket_number ?? res.rows.length - idx;
      return {
        id: r.id,
        supporterName: r.supporter_name?.trim() || "Apoiador da Tropa",
        message: r.message,
        tierId: tier.id,
        tierName: tier.name,
        ticketNumber: fallbackNum,
        ticketCode: r.ticket_code || formatTicketCode(fallbackNum, amount),
        paidAt: r.paid_at || r.created_at,
      };
    });
  } catch {
    return [];
  }
}
