import fs from "fs/promises";
import path from "path";
import { Pool } from "pg";
import {
  siteConfig,
  type GamesPackConfig,
  type GamesSectionHeader,
  type SiteConfig,
} from "@/data/config";

const LOCAL_CONFIG_PATH = path.join(process.cwd(), "data", "site-config.json");

declare global {
  // eslint-disable-next-line no-var
  var __sitePgPool: Pool | undefined;
}

export function getPool(): Pool | null {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) return null;

  const databaseUrl = rawUrl.trim().replace(/^["']|["']$/g, "");
  if (!databaseUrl) return null;

  if (!globalThis.__sitePgPool) {
    const isLocal =
      databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1");

    globalThis.__sitePgPool = new Pool({
      connectionString: databaseUrl,
      max: 3,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }

  return globalThis.__sitePgPool;
}

async function ensureTable(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      config JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

export function normalizeUrl(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const defaultGamesPack: GamesPackConfig = siteConfig.gamesPack!;
export const defaultGamesSection: GamesSectionHeader = siteConfig.gamesSection!;

export function sanitizeSiteConfig(input: Partial<SiteConfig>): SiteConfig {
  const rawPrice = Number(input.gamesPack?.price);
  const validPrice =
    Number.isFinite(rawPrice) && rawPrice >= 1 && rawPrice <= 999
      ? Math.round(rawPrice * 100) / 100
      : defaultGamesPack.price;

  return {
    metadata: {
      title: input.metadata?.title?.trim() || siteConfig.metadata.title,
      description:
        input.metadata?.description?.trim() || siteConfig.metadata.description,
    },
    profile: {
      name: input.profile?.name?.trim() || siteConfig.profile.name,
      handle: input.profile?.handle?.trim() ?? siteConfig.profile.handle,
      verified:
        typeof input.profile?.verified === "boolean"
          ? input.profile.verified
          : siteConfig.profile.verified,
      bio: input.profile?.bio?.trim() ?? siteConfig.profile.bio,
      avatarUrl: input.profile?.avatarUrl?.trim() || siteConfig.profile.avatarUrl,
      avatarAlt: input.profile?.avatarAlt?.trim() || siteConfig.profile.avatarAlt,
      status: {
        enabled:
          typeof input.profile?.status?.enabled === "boolean"
            ? input.profile.status.enabled
            : siteConfig.profile.status.enabled,
        label:
          input.profile?.status?.label?.trim() ||
          siteConfig.profile.status.label,
        mode: input.profile?.status?.mode || siteConfig.profile.status.mode,
        url: input.profile?.status?.url
          ? normalizeUrl(input.profile.status.url)
          : undefined,
      },
    },
    socials: Array.isArray(input.socials)
      ? input.socials
          .filter((s) => s && s.url?.trim())
          .map((s, idx) => ({
            id: s.id || `social-${idx}`,
            label: s.label?.trim() || "Link",
            url: normalizeUrl(s.url),
            icon: s.icon || "globe",
            accent: s.accent === "yellow" ? "yellow" : "blue",
          }))
      : siteConfig.socials,
    featured: {
      enabled:
        typeof input.featured?.enabled === "boolean"
          ? input.featured.enabled
          : siteConfig.featured.enabled,
      badge: input.featured?.badge?.trim() || siteConfig.featured.badge,
      title: input.featured?.title?.trim() || siteConfig.featured.title,
      subtitle:
        input.featured?.subtitle?.trim() ?? siteConfig.featured.subtitle,
      ctaLabel:
        input.featured?.ctaLabel?.trim() || siteConfig.featured.ctaLabel,
      url: normalizeUrl(input.featured?.url || siteConfig.featured.url),
      icon: input.featured?.icon || siteConfig.featured.icon,
      imageUrl: input.featured?.imageUrl?.trim()
        ? normalizeUrl(input.featured.imageUrl)
        : undefined,
      accent: input.featured?.accent === "blue" ? "blue" : "yellow",
      meta: input.featured?.meta?.trim() || undefined,
    },
    links: Array.isArray(input.links)
      ? input.links
          .filter((l) => l && l.title?.trim() && l.url?.trim())
          .map((l, idx) => ({
            id: l.id || `link-${idx}-${Date.now()}`,
            title: l.title.trim(),
            subtitle: l.subtitle?.trim() || undefined,
            url: normalizeUrl(l.url),
            icon: l.icon || "globe",
            imageUrl: l.imageUrl?.trim() ? normalizeUrl(l.imageUrl) : undefined,
            accent: l.accent === "yellow" ? "yellow" : "blue",
            badge: l.badge?.trim() || undefined,
            section: l.section === "games" ? "games" : "main",
          }))
      : siteConfig.links,
    gamesSection: {
      title:
        input.gamesSection?.title?.trim() || defaultGamesSection.title,
      subtitle:
        input.gamesSection?.subtitle?.trim() ?? defaultGamesSection.subtitle,
      badge:
        input.gamesSection?.badge?.trim() || defaultGamesSection.badge,
    },
    gamesPack: {
      enabled:
        typeof input.gamesPack?.enabled === "boolean"
          ? input.gamesPack.enabled
          : defaultGamesPack.enabled,
      badge: input.gamesPack?.badge?.trim() || defaultGamesPack.badge,
      title: input.gamesPack?.title?.trim() || defaultGamesPack.title,
      subtitle:
        input.gamesPack?.subtitle?.trim() ?? defaultGamesPack.subtitle,
      supportNote:
        input.gamesPack?.supportNote?.trim() ?? defaultGamesPack.supportNote,
      price: validPrice,
      buttonLabel:
        input.gamesPack?.buttonLabel?.trim() || defaultGamesPack.buttonLabel,
      highlights:
        Array.isArray(input.gamesPack?.highlights) &&
        input.gamesPack.highlights.some((h) => h?.trim())
          ? input.gamesPack.highlights
              .map((h) => h.trim())
              .filter(Boolean)
              .slice(0, 8)
          : defaultGamesPack.highlights,
      fallbackPdfUrl: input.gamesPack?.fallbackPdfUrl?.trim()
        ? normalizeUrl(input.gamesPack.fallbackPdfUrl)
        : undefined,
    },
    footer: {
      copyrightName:
        input.footer?.copyrightName?.trim() || siteConfig.footer.copyrightName,
      tagline: input.footer?.tagline?.trim() ?? siteConfig.footer.tagline,
      businessButtonLabel:
        input.footer?.businessButtonLabel?.trim() ||
        siteConfig.footer.businessButtonLabel,
      businessEmail:
        input.footer?.businessEmail?.trim() || siteConfig.footer.businessEmail,
      businessSubject:
        input.footer?.businessSubject?.trim() ||
        siteConfig.footer.businessSubject,
    },
  };
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const pool = getPool();

  if (pool) {
    try {
      await ensureTable(pool);
      const result = await pool.query<{ config: SiteConfig }>(
        "SELECT config FROM site_settings WHERE id = 'default' LIMIT 1"
      );

      if (result.rows.length > 0 && result.rows[0]?.config) {
        return sanitizeSiteConfig(result.rows[0].config);
      }

      // Primeira execução: grava a configuração padrão inicial no banco
      const initial = sanitizeSiteConfig(siteConfig);
      await pool.query(
        `INSERT INTO site_settings (id, config, updated_at)
         VALUES ('default', $1::jsonb, NOW())
         ON CONFLICT (id) DO NOTHING`,
        [JSON.stringify(initial)]
      );
      return initial;
    } catch (error) {
      console.error("Erro ao ler configuração do PostgreSQL:", error);
    }
  }

  // Fallback local caso DATABASE_URL não esteja definido
  try {
    const raw = await fs.readFile(LOCAL_CONFIG_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return sanitizeSiteConfig(parsed);
  } catch {
    return sanitizeSiteConfig(siteConfig);
  }
}

export async function saveSiteConfig(
  nextConfig: Partial<SiteConfig>
): Promise<{ config: SiteConfig; storage: "postgres" | "local" }> {
  const sanitized = sanitizeSiteConfig(nextConfig);
  const pool = getPool();

  if (pool) {
    await ensureTable(pool);
    await pool.query(
      `INSERT INTO site_settings (id, config, updated_at)
       VALUES ('default', $1::jsonb, NOW())
       ON CONFLICT (id)
       DO UPDATE SET config = EXCLUDED.config, updated_at = NOW()`,
      [JSON.stringify(sanitized)]
    );
    return { config: sanitized, storage: "postgres" };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL não encontrada no ambiente da Vercel. Verifique Settings -> Environment Variables e faça um Redeploy."
    );
  }

  await fs.mkdir(path.dirname(LOCAL_CONFIG_PATH), { recursive: true });
  await fs.writeFile(
    LOCAL_CONFIG_PATH,
    JSON.stringify(sanitized, null, 2),
    "utf8"
  );
  return { config: sanitized, storage: "local" };
}
