import crypto from "crypto";
import type { Pool } from "pg";
import { getPool } from "@/lib/store";
import { computeWinningIndex, fetchFederalLottery } from "@/lib/lottery";
import { listMonthlyTickets } from "@/lib/orders";
import {
  formatPeriodMonthLabel,
  getCurrentPeriodMonth,
  type SupportTierId,
} from "@/lib/tiers";

export interface RaffleDrawItem {
  id: string;
  title: string;
  prize: string;
  periodMonth: string;
  concurso: number;
  concursoDate: string;
  federalNumbers: string[];
  winnerTicketCode: string;
  winnerName: string;
  winnerTierId: SupportTierId;
  winnerTierName: string;
  participantsCount: number;
  createdAt: string;
}

function requirePool(): Pool {
  const pool = getPool();
  if (!pool) {
    throw new Error("DATABASE_URL não configurada.");
  }
  return pool;
}

export async function ensureRaffleTable(): Promise<Pool> {
  const pool = requirePool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS raffle_draws (
      id UUID PRIMARY KEY,
      title TEXT NOT NULL,
      prize TEXT NOT NULL,
      period_month TEXT,
      concurso INTEGER NOT NULL,
      concurso_date TEXT,
      federal_numbers JSONB NOT NULL DEFAULT '[]'::jsonb,
      winner_ticket_code TEXT NOT NULL,
      winner_name TEXT NOT NULL,
      winner_tier_id TEXT NOT NULL,
      winner_tier_name TEXT NOT NULL,
      participants_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`
    ALTER TABLE raffle_draws
    ADD COLUMN IF NOT EXISTS period_month TEXT;
  `);
  return pool;
}

export async function listRaffleDraws(limit = 30): Promise<RaffleDrawItem[]> {
  const pool = getPool();
  if (!pool) return [];

  try {
    await ensureRaffleTable();
    const res = await pool.query<{
      id: string;
      title: string;
      prize: string;
      period_month: string | null;
      concurso: number;
      concurso_date: string | null;
      federal_numbers: string[];
      winner_ticket_code: string;
      winner_name: string;
      winner_tier_id: string;
      winner_tier_name: string;
      participants_count: number;
      created_at: string;
    }>(
      `SELECT * FROM raffle_draws ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );

    return res.rows.map((r) => ({
      id: r.id,
      title: r.title,
      prize: r.prize,
      periodMonth: r.period_month || getCurrentPeriodMonth(),
      concurso: r.concurso,
      concursoDate: r.concurso_date || "",
      federalNumbers: Array.isArray(r.federal_numbers) ? r.federal_numbers : [],
      winnerTicketCode: r.winner_ticket_code,
      winnerName: r.winner_name,
      winnerTierId: (r.winner_tier_id as SupportTierId) || "bronze",
      winnerTierName: r.winner_tier_name || "Bronze",
      participantsCount: r.participants_count,
      createdAt: r.created_at,
    }));
  } catch {
    return [];
  }
}

export async function runAndSaveRaffleDraw(params: {
  title: string;
  prize: string;
  periodMonth?: string;
  concurso?: number;
}): Promise<RaffleDrawItem> {
  const pool = await ensureRaffleTable();
  const targetMonth = params.periodMonth?.trim() || getCurrentPeriodMonth();

  const monthlyTickets = await listMonthlyTickets(targetMonth);
  if (monthlyTickets.length === 0) {
    throw new Error(
      `Ainda não há apoiadores confirmados em ${formatPeriodMonthLabel(targetMonth)} para realizar o sorteio.`
    );
  }

  const lottery = await fetchFederalLottery(params.concurso);
  if (!lottery || lottery.premios.length === 0) {
    throw new Error(
      "Não foi possível consultar o resultado da Loteria Federal agora. Tente novamente em instantes."
    );
  }

  const firstPrize = lottery.premios[0];
  const winnerIdx = computeWinningIndex(firstPrize, monthlyTickets.length);
  const winner = monthlyTickets[winnerIdx];

  const id = crypto.randomUUID();
  const res = await pool.query<{ created_at: string }>(
    `INSERT INTO raffle_draws (
       id, title, prize, period_month, concurso, concurso_date, federal_numbers,
       winner_ticket_code, winner_name, winner_tier_id, winner_tier_name,
       participants_count
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12)
     RETURNING created_at`,
    [
      id,
      params.title.trim(),
      params.prize.trim(),
      targetMonth,
      lottery.concurso,
      lottery.data,
      JSON.stringify(lottery.premios),
      winner.ticketCode,
      winner.supporterName,
      winner.tierId,
      winner.tierName,
      monthlyTickets.length,
    ]
  );

  return {
    id,
    title: params.title.trim(),
    prize: params.prize.trim(),
    periodMonth: targetMonth,
    concurso: lottery.concurso,
    concursoDate: lottery.data,
    federalNumbers: lottery.premios,
    winnerTicketCode: winner.ticketCode,
    winnerName: winner.supporterName,
    winnerTierId: winner.tierId,
    winnerTierName: winner.tierName,
    participantsCount: monthlyTickets.length,
    createdAt: res.rows[0].created_at,
  };
}

export async function deleteRaffleDraw(id: string): Promise<void> {
  const pool = await ensureRaffleTable();
  await pool.query(`DELETE FROM raffle_draws WHERE id = $1`, [id]);
}
