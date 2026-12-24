import type { SupportTierId } from "@/lib/tiers";

interface TierEmblemProps {
  tierId: SupportTierId;
  className?: string;
}

/**
 * Emblemas SVG únicos e distintos para cada nível de apoio:
 * Bronze (Escudo Forjado), Prata (Asas), Ouro (Coroa Solar),
 * Platina (Estrela Orbital), Esmeralda (Relíquia Cristalina), Diamante (Prisma Supremo).
 */
export function TierEmblem({ tierId, className = "h-7 w-7" }: TierEmblemProps) {
  switch (tierId) {
    case "bronze":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bronzeGrad" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F0A868" />
              <stop offset="100%" stopColor="#9A5418" />
            </linearGradient>
          </defs>
          <path
            d="M24 4L39 10V23C39 33 32.5 40.5 24 44C15.5 40.5 9 33 9 23V10L24 4Z"
            fill="#1A1109"
            stroke="url(#bronzeGrad)"
            strokeWidth="3"
          />
          <path d="M24 11V35" stroke="url(#bronzeGrad)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M15 20L24 14L33 20" stroke="#F0A868" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="14" cy="13" r="1.8" fill="#F0A868" />
          <circle cx="34" cy="13" r="1.8" fill="#F0A868" />
        </svg>
      );

    case "prata":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="silverGrad" x1="6" y1="8" x2="42" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <path
            d="M6 16L18 20L15 30L8 25L6 16Z"
            fill="#1E293B"
            stroke="url(#silverGrad)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M42 16L30 20L33 30L40 25L42 16Z"
            fill="#1E293B"
            stroke="url(#silverGrad)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M24 5L30 19L24 42L18 19L24 5Z"
            fill="#0F172A"
            stroke="url(#silverGrad)"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="20" r="3" fill="#F8FAFC" />
        </svg>
      );

    case "ouro":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="goldGrad" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF099" />
              <stop offset="50%" stopColor="#FFD600" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path
            d="M8 34L11 16L19 23L24 10L29 23L37 16L40 34H8Z"
            fill="#1F1705"
            stroke="url(#goldGrad)"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect x="9" y="34" width="30" height="5" rx="2.5" fill="url(#goldGrad)" />
          <circle cx="24" cy="8" r="2.5" fill="#FFF099" />
          <circle cx="11" cy="14" r="2" fill="#FFD600" />
          <circle cx="37" cy="14" r="2" fill="#FFD600" />
          <circle cx="24" cy="26" r="3" fill="#FFD600" />
        </svg>
      );

    case "platina":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="platGrad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ECFEFF" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <ellipse
            cx="24"
            cy="24"
            rx="19"
            ry="8"
            transform="rotate(-25 24 24)"
            stroke="#22D3EE"
            strokeWidth="2"
            strokeOpacity="0.7"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="19"
            ry="8"
            transform="rotate(25 24 24)"
            stroke="#67E8F9"
            strokeWidth="2"
            strokeOpacity="0.7"
          />
          <path
            d="M24 6L28.5 19.5L42 24L28.5 28.5L24 42L19.5 28.5L6 24L19.5 19.5L24 6Z"
            fill="#081C24"
            stroke="url(#platGrad)"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="3.2" fill="#ECFEFF" />
        </svg>
      );

    case "esmeralda":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="emGrad" x1="12" y1="6" x2="36" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <path
            d="M24 4L35 14V34L24 44L13 34V14L24 4Z"
            fill="#062118"
            stroke="url(#emGrad)"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M24 11L30 17V31L24 37L18 31V17L24 11Z"
            fill="url(#emGrad)"
            fillOpacity="0.85"
          />
          <path d="M7 18L10 24L7 30" stroke="#6EE7B7" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M41 18L38 24L41 30" stroke="#6EE7B7" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "diamante":
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="diaGrad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="45%" stopColor="#00A3FF" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="20" stroke="url(#diaGrad)" strokeWidth="1.6" strokeDasharray="4 4" />
          <path
            d="M14 11H34L42 21L24 41L6 21L14 11Z"
            fill="#070E1F"
            stroke="url(#diaGrad)"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M6 21H42" stroke="#38BDF8" strokeWidth="2" />
          <path d="M14 11L19 21L24 41L29 21L34 11" stroke="#A855F7" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M24 3V7" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}
