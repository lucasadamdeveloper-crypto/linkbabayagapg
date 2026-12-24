export type SupportTierId =
  | "bronze"
  | "prata"
  | "ouro"
  | "platina"
  | "esmeralda"
  | "diamante";

export interface SupportTier {
  id: SupportTierId;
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
    name: "Bronze",
    minAmount: 1,
    maxAmount: 4.99,
    primaryHex: "#CD7F32",
    secondaryHex: "#F0A868",
    glowRgba: "rgba(205, 127, 50, 0.35)",
    badgeClasses:
      "border-[#CD7F32]/50 bg-[#CD7F32]/15 text-[#F0A868]",
    borderClasses: "border-[#CD7F32]/40",
    tagline: "Apoiador Inicial da Tropa",
  },
  {
    id: "prata",
    name: "Prata",
    minAmount: 5,
    maxAmount: 9.99,
    primaryHex: "#94A3B8",
    secondaryHex: "#F1F5F9",
    glowRgba: "rgba(203, 213, 225, 0.35)",
    badgeClasses:
      "border-slate-300/50 bg-slate-300/15 text-slate-100",
    borderClasses: "border-slate-300/40",
    tagline: "Aliado Fiel da Comunidade",
  },
  {
    id: "ouro",
    name: "Ouro",
    minAmount: 10,
    maxAmount: 24.99,
    primaryHex: "#F59E0B",
    secondaryHex: "#FFD600",
    glowRgba: "rgba(255, 214, 0, 0.38)",
    badgeClasses:
      "border-[#FFD600]/55 bg-[#FFD600]/15 text-[#FFD600]",
    borderClasses: "border-[#FFD600]/45",
    tagline: "Veterano de Ouro da Tropa",
  },
  {
    id: "platina",
    name: "Platina",
    minAmount: 25,
    maxAmount: 49.99,
    primaryHex: "#06B6D4",
    secondaryHex: "#67E8F9",
    glowRgba: "rgba(34, 211, 238, 0.38)",
    badgeClasses:
      "border-cyan-400/55 bg-cyan-400/15 text-cyan-200",
    borderClasses: "border-cyan-400/45",
    tagline: "Guardião Platina do Canal",
  },
  {
    id: "esmeralda",
    name: "Esmeralda",
    minAmount: 50,
    maxAmount: 99.99,
    primaryHex: "#10B981",
    secondaryHex: "#6EE7B7",
    glowRgba: "rgba(16, 185, 129, 0.4)",
    badgeClasses:
      "border-emerald-400/55 bg-emerald-500/15 text-emerald-300",
    borderClasses: "border-emerald-400/45",
    tagline: "Mestre Esmeralda da Tropa",
  },
  {
    id: "diamante",
    name: "Diamante",
    minAmount: 100,
    maxAmount: null,
    primaryHex: "#00A3FF",
    secondaryHex: "#A855F7",
    glowRgba: "rgba(0, 163, 255, 0.45)",
    badgeClasses:
      "border-sky-400/60 bg-gradient-to-r from-[#00A3FF]/25 to-purple-500/25 text-sky-200",
    borderClasses: "border-sky-400/55",
    tagline: "Lenda Diamante Suprema",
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
