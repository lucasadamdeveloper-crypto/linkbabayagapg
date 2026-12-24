export type SupportTierId =
  | "bronze"
  | "prata"
  | "ouro"
  | "platina"
  | "esmeralda"
  | "diamante";

export interface SupportTier {
  id: SupportTierId;
  tierNumber: 1 | 2 | 3 | 4 | 5 | 6;
  name: string;
  minAmount: number;
  maxAmount: number | null;
  primaryHex: string;
  secondaryHex: string;
  glowRgba: string;
  badgeClasses: string;
  borderClasses: string;
  tagline: string;
}

export const SUPPORT_TIERS: SupportTier[] = [
  {
    id: "bronze",
    tierNumber: 1,
    name: "Bronze",
    minAmount: 1,
    maxAmount: 4.99,
    primaryHex: "#CD7F32",
    secondaryHex: "#F0A868",
    glowRgba: "rgba(205, 127, 50, 0.35)",
    badgeClasses: "border-[#CD7F32]/50 bg-[#CD7F32]/15 text-[#F0A868]",
    borderClasses: "border-[#CD7F32]/40",
    tagline: "Escudo Forjado • Apoiador da Tropa",
  },
  {
    id: "prata",
    tierNumber: 2,
    name: "Prata",
    minAmount: 5,
    maxAmount: 9.99,
    primaryHex: "#94A3B8",
    secondaryHex: "#F1F5F9",
    glowRgba: "rgba(203, 213, 225, 0.35)",
    badgeClasses: "border-slate-300/50 bg-slate-300/15 text-slate-100",
    borderClasses: "border-slate-300/40",
    tagline: "Asas de Prata • Aliado Fiel",
  },
  {
    id: "ouro",
    tierNumber: 3,
    name: "Ouro",
    minAmount: 10,
    maxAmount: 24.99,
    primaryHex: "#F59E0B",
    secondaryHex: "#FFD600",
    glowRgba: "rgba(255, 214, 0, 0.38)",
    badgeClasses: "border-[#FFD600]/55 bg-[#FFD600]/15 text-[#FFD600]",
    borderClasses: "border-[#FFD600]/45",
    tagline: "Coroa Solar • Veterano de Ouro",
  },
  {
    id: "platina",
    tierNumber: 4,
    name: "Platina",
    minAmount: 25,
    maxAmount: 49.99,
    primaryHex: "#06B6D4",
    secondaryHex: "#67E8F9",
    glowRgba: "rgba(34, 211, 238, 0.38)",
    badgeClasses: "border-cyan-400/55 bg-cyan-400/15 text-cyan-200",
    borderClasses: "border-cyan-400/45",
    tagline: "Estrela Orbital • Guardião Platina",
  },
  {
    id: "esmeralda",
    tierNumber: 5,
    name: "Esmeralda",
    minAmount: 50,
    maxAmount: 99.99,
    primaryHex: "#10B981",
    secondaryHex: "#6EE7B7",
    glowRgba: "rgba(16, 185, 129, 0.4)",
    badgeClasses: "border-emerald-400/55 bg-emerald-500/15 text-emerald-300",
    borderClasses: "border-emerald-400/45",
    tagline: "Relíquia Cristalina • Mestre Esmeralda",
  },
  {
    id: "diamante",
    tierNumber: 6,
    name: "Diamante",
    minAmount: 100,
    maxAmount: null,
    primaryHex: "#00A3FF",
    secondaryHex: "#A855F7",
    glowRgba: "rgba(0, 163, 255, 0.45)",
    badgeClasses:
      "border-sky-400/60 bg-gradient-to-r from-[#00A3FF]/25 to-purple-500/25 text-sky-200",
    borderClasses: "border-sky-400/55",
    tagline: "Prisma Supremo • Lenda Diamante",
  },
];

export function getTierForAmount(amount: number): SupportTier {
  const safe = Number.isFinite(amount) ? amount : 0;
  for (let i = SUPPORT_TIERS.length - 1; i >= 0; i--) {
    if (safe >= SUPPORT_TIERS[i].minAmount) {
      return SUPPORT_TIERS[i];
    }
  }
  return SUPPORT_TIERS[0];
}

export function formatTicketCode(ticketNumber: number, amount: number): string {
  const tier = getTierForAmount(amount);
  const seq = String(Math.max(1, Math.floor(ticketNumber))).padStart(3, "0");
  return `${tier.tierNumber}#${seq}`;
}

export function normalizeSupporterHandle(raw: string | undefined | null): string {
  const cleaned = (raw ?? "")
    .trim()
    .replace(/^@+/, "")
    .replace(/\s+/g, "")
    .toLowerCase();
  return cleaned ? `@${cleaned}` : "";
}

export function formatSupporterDisplay(raw: string | undefined | null): string {
  const trimmed = (raw ?? "").trim().replace(/^@+/, "").replace(/\s+/g, "");
  return trimmed ? `@${trimmed}` : "Apoiador da Tropa";
}

export function getCurrentPeriodMonth(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((p) => p.type === "year")?.value || "2026";
  const month = parts.find((p) => p.type === "month")?.value || "12";
  return `${year}-${month}`;
}

const MONTH_NAMES_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function formatPeriodMonthLabel(periodMonth: string): string {
  const [y, m] = periodMonth.split("-");
  const monthIdx = Number(m) - 1;
  if (!y || !Number.isFinite(monthIdx) || monthIdx < 0 || monthIdx > 11) {
    return periodMonth;
  }
  return `${MONTH_NAMES_PT[monthIdx]}/${y}`;
}
