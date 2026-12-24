import type { Pool } from "pg";
import { getPool } from "@/lib/store";
import { fetchMercadoPagoPayment } from "@/lib/mercadopago";
import {
  formatTicketCode,
  getCurrentPeriodMonth,
  getTierForAmount,
  normalizeSupporterHandle,
  type SupportTierId,
} from "@/lib/tiers";

export interface SupportOrderRow {
  id: string;
  email: string;
  supporter_name: string | null;
  supporter_handle: string | null;
  message: string | null;
  amount: string;
  status: string;
  mp_payment_id: string | null;
  qr_code: string | null;
  qr_code_base64: string | null;
  period_month: string | null;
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

  await pool.query(`
    CREATE TABLE IF NOT EXISTS monthly_ticket_counters (
      period_month TEXT PRIMARY KEY,
      last_number INTEGER NOT NULL DEFAULT 0
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS support_orders (
      id UUID PRIMARY KEY,
      email TEXT NOT NULL,
      supporter_name TEXT,
      supporter_handle TEXT,
      message TEXT,
      amount NUMERIC(10, 2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      mp_payment_id TEXT UNIQUE,
      qr_code TEXT,
      qr_code_base64 TEXT,
      period_month TEXT,
      ticket_number INTEGER,
      ticket_code TEXT,
      download_token TEXT UNIQUE,
      token_expires_at TIMESTAMPTZ,
      download_count INTEGER NOT NULL DEFAULT 0,
      email_sent_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      paid_at TIMESTAMPTZ
    );
  `);

  // Remove eventual índice único global antigo de ticket_number/ticket_code caso exista
  await pool.query(`
    ALTER TABLE support_orders
    DROP CONSTRAINT IF EXISTS support_orders_ticket_number_key,
    DROP CONSTRAINT IF EXISTS support_orders_ticket_code_key;
  `);

  await pool.query(`
    ALTER TABLE support_orders
    ADD COLUMN IF NOT EXISTS supporter_name TEXT,
    ADD COLUMN IF NOT EXISTS supporter_handle TEXT,
    ADD COLUMN IF NOT EXISTS message TEXT,
    ADD COLUMN IF NOT EXISTS period_month TEXT,
    ADD COLUMN IF NOT EXISTS ticket_number INTEGER,
    ADD COLUMN IF NOT EXISTS ticket_code TEXT;
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_support_orders_month_paid
    ON support_orders (period_month, status, ticket_number);
  `);

  return pool;
}

async function allocateMonthlyTicketNumber(
  pool: Pool,
  periodMonth: string
): Promise<number> {
  const res = await pool.query<{ last_number: number }>(
    `INSERT INTO monthly_ticket_counters (period_month, last_number)
     VALUES ($1, 1)
     ON CONFLICT (period_month)
     DO UPDATE SET last_number = monthly_ticket_counters.last_number + 1
     RETURNING last_number`,
    [periodMonth]
  );
  return Number(res.rows[0].last_number);
}

export async function createOrderRecord(params: {
  id: string;
  email: string;
  supporterName?: string;
  message?: string;
  amount: number;
}): Promise<void> {
  const pool = await ensurePaymentTables();
  const periodMonth = getCurrentPeriodMonth();
  const normalizedHandle = normalizeSupporterHandle(params.supporterName);

  await pool.query(
    `INSERT INTO support_orders (
       id, email, supporter_name, supporter_handle, message, amount, status, period_month
     )
     VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7)`,
    [
      params.id,
      params.email,
      params.supporterName || null,
      normalizedHandle || null,
      params.message || null,
      params.amount,
      periodMonth,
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
 * o código sequencial mensal (#001, #002...) com o prefixo do nível (ex: 1#001, 2#002).
 */
export async function verifyAndConfirmOrder(
  order: SupportOrderRow
): Promise<SupportOrderRow> {
  const pool = await ensurePaymentTables();
  const periodMonth = order.period_month || getCurrentPeriodMonth();

  if (order.status === "paid" && order.ticket_code && order.period_month) {
    return order;
  }

  if (order.status === "paid" && !order.ticket_code) {
    const ticketNumber = await allocateMonthlyTicketNumber(pool, periodMonth);
    const ticketCode = formatTicketCode(ticketNumber, Number(order.amount));
    const fixRes = await pool.query<SupportOrderRow>(
      `UPDATE support_orders
       SET period_month = COALESCE(period_month, $2),
           ticket_number = COALESCE(ticket_number, $3),
           ticket_code = COALESCE(ticket_code, $4)
       WHERE id = $1
       RETURNING *`,
      [order.id, periodMonth, ticketNumber, ticketCode]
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

  const ticketNumber = await allocateMonthlyTicketNumber(pool, periodMonth);
  const ticketCode = formatTicketCode(ticketNumber, expectedAmount);

  const updateRes = await pool.query<SupportOrderRow>(
    `UPDATE support_orders
     SET status = 'paid',
         period_month = COALESCE(period_month, $2),
         ticket_number = COALESCE(ticket_number, $3),
         ticket_code = COALESCE(ticket_code, $4),
         paid_at = COALESCE(paid_at, NOW())
     WHERE id = $1 AND status <> 'paid'
     RETURNING *`,
    [order.id, periodMonth, ticketNumber, ticketCode]
  );

  return updateRes.rows[0] ?? (await getOrderById(order.id)) ?? order;
}

export async function listRecentOrders(limit = 25): Promise<
  Array<{
    id: string;
    supporterName: string | null;
    message: string | null;
    email: string;
    amount: number;
    status: string;
    periodMonth: string | null;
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
      period_month: string | null;
      ticket_number: number | null;
      ticket_code: string | null;
      created_at: string;
      paid_at: string | null;
    }>(
      `SELECT id, supporter_name, message, email, amount, status, period_month, ticket_number, ticket_code, created_at, paid_at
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
      periodMonth: r.period_month,
      ticketNumber: r.ticket_number,
      ticketCode: r.ticket_code,
      createdAt: r.created_at,
      paidAt: r.paid_at,
    }));
  } catch {
    return [];
  }
}

export interface MonthlyTicketItem {
  id: string;
  supporterName: string;
  supporterHandle: string;
  amount: number;
  tierId: SupportTierId;
  tierName: string;
  ticketNumber: number;
  ticketCode: string;
  periodMonth: string;
  paidAt: string;
}

export async function listMonthlyTickets(
  periodMonth: string
): Promise<MonthlyTicketItem[]> {
  const pool = getPool();
  if (!pool) return [];

  try {
    await ensurePaymentTables();
    const res = await pool.query<{
      id: string;
      supporter_name: string | null;
      supporter_handle: string | null;
      amount: string;
      period_month: string | null;
      ticket_number: number | null;
      ticket_code: string | null;
      paid_at: string | null;
      created_at: string;
    }>(
      `SELECT id, supporter_name, supporter_handle, amount, period_month, ticket_number, ticket_code, paid_at, created_at
       FROM support_orders
       WHERE status = 'paid'
         AND COALESCE(period_month, to_char(COALESCE(paid_at, created_at) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM')) = $1
       ORDER BY COALESCE(ticket_number, 0) ASC, COALESCE(paid_at, created_at) ASC`,
      [periodMonth]
    );

    return res.rows.map((r, idx) => {
      const amount = Number(r.amount);
      const tier = getTierForAmount(amount);
      const num = r.ticket_number ?? idx + 1;
      const handle =
        r.supporter_handle ||
        normalizeSupporterHandle(r.supporter_name) ||
        `@${r.id.slice(0, 6)}`;
      return {
        id: r.id,
        supporterName: r.supporter_name?.trim() || "Apoiador da Tropa",
        supporterHandle: handle,
        amount,
        tierId: tier.id,
        tierName: tier.name,
        ticketNumber: num,
        ticketCode: r.ticket_code || formatTicketCode(num, amount),
        periodMonth: r.period_month || periodMonth,
        paidAt: r.paid_at || r.created_at,
      };
    });
  } catch {
    return [];
  }
}

export interface MuralSupporterGroup {
  key: string;
  supporterName: string;
  message: string | null;
  tierId: SupportTierId;
  tierName: string;
  supportCount: number;
  ticketCodes: string[];
  latestPaidAt: string;
}

/**
 * Agrupa apoios pelo @ normalizado para calcular upgrade de selo acumulado
 * e exibir badge de recorrência (2x, 3x...). Nunca expõe valores R$ em público.
 */
export async function listGroupedMuralSupporters(
  periodMonth?: string
): Promise<MuralSupporterGroup[]> {
  const pool = getPool();
  if (!pool) return [];

  try {
    await ensurePaymentTables();
    const params: string[] = [];
    let monthFilter = "";
    if (periodMonth) {
      params.push(periodMonth);
      monthFilter = `AND COALESCE(period_month, to_char(COALESCE(paid_at, created_at) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM')) = $1`;
    }

    const res = await pool.query<{
      id: string;
      supporter_name: string | null;
      supporter_handle: string | null;
      message: string | null;
      amount: string;
      ticket_number: number | null;
      ticket_code: string | null;
      paid_at: string | null;
      created_at: string;
    }>(
      `SELECT id, supporter_name, supporter_handle, message, amount, ticket_number, ticket_code, paid_at, created_at
       FROM support_orders
       WHERE status = 'paid' ${monthFilter}
       ORDER BY COALESCE(paid_at, created_at) DESC`,
      params
    );

    const groups = new Map<
      string,
      {
        key: string;
        supporterName: string;
        message: string | null;
        totalAmount: number;
        supportCount: number;
        ticketCodes: string[];
        latestPaidAt: string;
      }
    >();

    for (const row of res.rows) {
      const amount = Number(row.amount);
      const handle =
        row.supporter_handle ||
        normalizeSupporterHandle(row.supporter_name) ||
        row.id;
      const displayName = row.supporter_name?.trim() || "Apoiador da Tropa";
      const code =
        row.ticket_code ||
        (row.ticket_number ? formatTicketCode(row.ticket_number, amount) : "");
      const paidAt = row.paid_at || row.created_at;

      const existing = groups.get(handle);
      if (!existing) {
        groups.set(handle, {
          key: handle,
          supporterName: displayName,
          message: row.message?.trim() || null,
          totalAmount: amount,
          supportCount: 1,
          ticketCodes: code ? [code] : [],
          latestPaidAt: paidAt,
        });
      } else {
        existing.totalAmount += amount;
        existing.supportCount += 1;
        if (code) existing.ticketCodes.push(code);
        if (!existing.message && row.message?.trim()) {
          existing.message = row.message.trim();
        }
      }
    }

    return Array.from(groups.values())
      .sort((a, b) => {
        if (b.totalAmount !== a.totalAmount) return b.totalAmount - a.totalAmount;
        return new Date(b.latestPaidAt).getTime() - new Date(a.latestPaidAt).getTime();
      })
      .map((g) => {
        const tier = getTierForAmount(g.totalAmount);
        return {
          key: g.key,
          supporterName: g.supporterName,
          message: g.message,
          tierId: tier.id,
          tierName: tier.name,
          supportCount: g.supportCount,
          ticketCodes: g.ticketCodes,
          latestPaidAt: g.latestPaidAt,
        };
      });
  } catch {
    return [];
  }
}
