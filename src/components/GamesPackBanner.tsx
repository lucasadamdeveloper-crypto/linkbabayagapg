"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, Gamepad2, Sparkles } from "lucide-react";
import type { GamesPackConfig } from "@/data/config";

interface GamesPackBannerProps {
  gamesPack?: GamesPackConfig;
  itemVariants: Variants;
}

const MotionLink = motion.create(Link);

export function GamesPackBanner({
  gamesPack,
  itemVariants,
}: GamesPackBannerProps) {
  if (!gamesPack?.enabled) return null;

  const formattedPrice = Number(gamesPack.price || 4.99).toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL",
    }
  );

  return (
    <motion.section
      variants={itemVariants}
      aria-label="Jogos no Navegador"
      className="mt-6"
    >
      <MotionLink
        href="/jogos"
        whileHover={{ y: -3, scale: 1.01 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 380, damping: 25 }}
        className="group relative block overflow-hidden rounded-2xl p-[1.5px] shadow-[0_0_28px_rgba(0,163,255,0.14)] transition-shadow duration-300 hover:shadow-[0_0_38px_rgba(255,214,0,0.25)]"
      >
        {/* Borda degradê exclusiva azul + amarelo */}
        <div
          className="absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(125deg, #00A3FF 0%, rgba(255,214,0,0.85) 55%, #00A3FF 100%)",
          }}
        />

        {/* Fundo escuro estilizado diferente dos botões padrão */}
        <div className="relative overflow-hidden rounded-[14.5px] bg-gradient-to-br from-[#0A101D] via-[#080B13] to-[#121008] p-4 sm:p-5">
          {/* Brilho retrô de fundo */}
          <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#FFD600]/15 blur-2xl transition-opacity duration-300 group-hover:opacity-90" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-[#00A3FF]/18 blur-2xl" />

          {/* Linha superior: selo + tag de valor */}
          <div className="relative flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/35 bg-[#FFD600]/12 px-2.5 py-1 text-[10px] font-bold leading-snug tracking-wider text-[#FFD600] uppercase">
              <Sparkles className="h-3 w-3 shrink-0" />
              <span>{gamesPack.badge}</span>
            </span>

            <span className="font-display shrink-0 rounded-lg border border-[#00A3FF]/35 bg-[#00A3FF]/12 px-2.5 py-0.5 text-xs font-bold text-[#38BDF8]">
              {formattedPrice}
            </span>
          </div>

          {/* Conteúdo central */}
          <div className="relative mt-3 flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-[#00A3FF]/20 to-[#FFD600]/20 text-[#FFD600] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
              <Gamepad2 className="h-6 w-6" />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-bold leading-snug text-white transition-colors group-hover:text-[#FFD600] sm:text-[17px]">
                {gamesPack.title}
              </h2>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                {gamesPack.subtitle}
              </p>
            </div>
          </div>

          {/* Rodapé do banner com CTA destacado */}
          <div className="relative mt-4 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
            <span className="text-[11px] font-medium text-slate-400">
              PDF completo • Apoie o criador
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FFD600] to-[#00A3FF] px-3.5 py-1.5 text-xs font-bold text-[#050507] transition-transform duration-200 group-hover:translate-x-0.5">
              <span>Ver Jogos</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </MotionLink>
    </motion.section>
  );
}
