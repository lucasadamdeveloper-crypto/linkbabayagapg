import {
  INITIAL_BROWSER_GAMES,
  INITIAL_GAME_SITES,
  type BrowserGameItem,
  type BrowserGameSite,
} from "@/data/gamesCatalog";
import { getPool, normalizeUrl } from "@/lib/store";

export interface GamesCatalogData {
  games: BrowserGameItem[];
  sites: BrowserGameSite[];
}

function sanitizeCatalog(input: Partial<GamesCatalogData>): GamesCatalogData {
  const games = Array.isArray(input.games)
    ? input.games
        .filter((g) => g && g.title?.trim() && g.url?.trim())
        .map((g, idx) => ({
          id: g.id || `game-${idx}-${Date.now()}`,
          title: g.title.trim(),
          console: g.console?.trim() || "Navegador",
          tags: Array.isArray(g.tags)
            ? g.tags.map((t) => t.trim()).filter(Boolean)
            : [],
          status:
            g.status === "Em desenvolvimento"
              ? ("Em desenvolvimento" as const)
              : ("Jogável" as const),
          url: normalizeUrl(g.url),
          cover: g.cover?.trim() || "/avatar.jpg",
          notes: g.notes?.trim() || undefined,
        }))
        .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"))
    : INITIAL_BROWSER_GAMES;

  const sites = Array.isArray(input.sites)
    ? input.sites
        .filter((s) => s && s.name?.trim() && s.url?.trim())
        .map((s, idx) => ({
          id: s.id || `site-${idx}`,
          name: s.name.trim(),
          url: normalizeUrl(s.url),
          description: s.description?.trim() || "",
        }))
    : INITIAL_GAME_SITES;

  return { games, sites };
}

export async function getGamesCatalog(): Promise<GamesCatalogData> {
  const pool = getPool();
  if (!pool) {
    return { games: INITIAL_BROWSER_GAMES, sites: INITIAL_GAME_SITES };
  }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS games_catalog (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const res = await pool.query<{ data: Partial<GamesCatalogData> }>(
      `SELECT data FROM games_catalog WHERE id = 'default' LIMIT 1`
    );

    if (res.rows[0]?.data) {
      return sanitizeCatalog(res.rows[0].data);
    }

    const initial: GamesCatalogData = {
      games: INITIAL_BROWSER_GAMES,
      sites: INITIAL_GAME_SITES,
    };

    await pool.query(
      `INSERT INTO games_catalog (id, data, updated_at)
       VALUES ('default', $1::jsonb, NOW())
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(initial)]
    );

    return initial;
  } catch (err) {
    console.error("Erro ao carregar catálogo de jogos:", err);
    return { games: INITIAL_BROWSER_GAMES, sites: INITIAL_GAME_SITES };
  }
}

export async function saveGamesCatalog(
  input: Partial<GamesCatalogData>
): Promise<GamesCatalogData> {
  const pool = getPool();
  if (!pool) {
    throw new Error("DATABASE_URL não configurada.");
  }

  const sanitized = sanitizeCatalog(input);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS games_catalog (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(
    `INSERT INTO games_catalog (id, data, updated_at)
     VALUES ('default', $1::jsonb, NOW())
     ON CONFLICT (id)
     DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
    [JSON.stringify(sanitized)]
  );

  return sanitized;
}
