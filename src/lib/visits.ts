import fs from "fs/promises";
import path from "path";
import type { Pool } from "pg";
import { getPool } from "@/lib/store";

const LOCAL_VISITS_PATH = path.join(process.cwd(), "data", "page-visits.json");
const COUNTER_ID = "home_visits";

export interface VisitStats {
  count: number;
  updatedAt: string;
}

let tableEnsured = false;

async function ensureVisitsTable(pool: Pool): Promise<void> {
  if (tableEnsured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_counters (
      id TEXT PRIMARY KEY,
      total_count BIGINT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  tableEnsured = true;
}

async function readLocalVisits(): Promise<VisitStats> {
  try {
    const raw = await fs.readFile(LOCAL_VISITS_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<VisitStats>;
    return {
      count: typeof parsed.count === "number" && parsed.count >= 0 ? parsed.count : 0,
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return { count: 0, updatedAt: new Date().toISOString() };
  }
}

async function writeLocalVisits(stats: VisitStats): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_VISITS_PATH), { recursive: true });
  await fs.writeFile(LOCAL_VISITS_PATH, JSON.stringify(stats, null, 2), "utf8");
}

export async function getVisitCount(): Promise<VisitStats> {
  const pool = getPool();

  if (pool) {
    try {
      await ensureVisitsTable(pool);
      const res = await pool.query<{ total_count: string; updated_at: Date }>(
        "SELECT total_count, updated_at FROM site_counters WHERE id = $1 LIMIT 1",
        [COUNTER_ID]
      );

      if (res.rows.length > 0 && res.rows[0]) {
        return {
          count: Number(res.rows[0].total_count) || 0,
          updatedAt: res.rows[0].updated_at.toISOString(),
        };
      }

      return { count: 0, updatedAt: new Date().toISOString() };
    } catch (error) {
      console.error("Erro ao ler contador de visitas:", error);
    }
  }

  return readLocalVisits();
}

export async function incrementVisitCount(): Promise<VisitStats> {
  const pool = getPool();

  if (pool) {
    try {
      await ensureVisitsTable(pool);
      const res = await pool.query<{ total_count: string; updated_at: Date }>(
        `INSERT INTO site_counters (id, total_count, updated_at)
         VALUES ($1, 1, NOW())
         ON CONFLICT (id)
         DO UPDATE SET total_count = site_counters.total_count + 1, updated_at = NOW()
         RETURNING total_count, updated_at`,
        [COUNTER_ID]
      );

      const row = res.rows[0];
      return {
        count: Number(row?.total_count) || 1,
        updatedAt: row?.updated_at
          ? row.updated_at.toISOString()
          : new Date().toISOString(),
      };
    } catch (error) {
      console.error("Erro ao incrementar contador de visitas:", error);
    }
  }

  const current = await readLocalVisits();
  const next: VisitStats = {
    count: current.count + 1,
    updatedAt: new Date().toISOString(),
  };
  await writeLocalVisits(next);
  return next;
}
