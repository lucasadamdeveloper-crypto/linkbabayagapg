"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  ExternalLink,
  HeartHandshake,
  Sparkles,
  X,
} from "lucide-react";
import type { LinkItem } from "@/data/config";
import { BrandIcon } from "@/components/Icons";

interface LinkCardProps {
  item: LinkItem;
  index: number;
}

const MotionLink = motion.create(Link);

function hasJogosTag(item: LinkItem): boolean {
  if (item.section === "games") return true;
  const hay = `${item.badge ?? ""} ${item.title} ${item.subtitle ?? ""} ${item.url}`.toLowerCase();
  return hay.includes("#jogos");
}

export function LinkCard({ item, index }: LinkCardProps) {
  const [showSupportPopup, setShowSupportPopup] = useState(false);
  const isYellow = item.accent === "yellow";
  const isInternal = item.url.startsWith("/");
  const interceptWithPopup = hasJogosTag(item) && item.url !== "/apoie";

  const cardClassName = `group relative flex w-full items-center gap-3.5 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0D14]/75 px-4 py-3.5 text-left backdrop-blur-xl transition-all duration-300 sm:gap-4 sm:px-5 sm:py-4 ${
    isYellow
      ? "hover:border-[#FFD600]/65 hover:bg-[#10121C]/90 hover:shadow-[0_8px_28px_-6px_rgba(255,214,0,0.28)]"
      : "hover:border-[#00A3FF]/65 hover:bg-[#0E131F]/90 hover:shadow-[0_8px_28px_-6px_rgba(0,163,255,0.28)]"
  }`;

  const cardContent = (
    <>
      {/* Brilho lateral sutil no hover */}
      <span
        className={`pointer-events-none absolute inset-y-0 left-0 w-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${
          isYellow ? "bg-[#FFD600]" : "bg-[#00A3FF]"
        }`}
      />

      {/* Ícone ou imagem personalizada à esquerda */}
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 sm:h-12 sm:w-12 ${
          isYellow
            ? "border-[#FFD600]/25 bg-[#FFD600]/10 text-[#FFD600] group-hover:border-[#FFD600]/50 group-hover:bg-[#FFD600]/20"
            : "border-[#00A3FF]/25 bg-[#00A3FF]/10 text-[#00A3FF] group-hover:border-[#00A3FF]/50 group-hover:bg-[#00A3FF]/20"
        }`}
      >
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <BrandIcon name={item.icon} className="h-5 w-5 sm:h-5.5 sm:w-5.5" />
        )}
      </div>

      {/* Título + Badge + Subtítulo opcional */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-display truncate text-[15px] font-semibold text-white transition-colors duration-200 sm:text-base">
            {item.title}
          </h3>
          {item.badge && (
            <span
              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                isYellow
                  ? "bg-[#FFD600]/15 text-[#FFD600] ring-1 ring-[#FFD600]/30"
                  : "bg-[#00A3FF]/15 text-[#00A3FF] ring-1 ring-[#00A3FF]/30"
              }`}
            >
              {item.badge}
            </span>
          )}
        </div>
        {item.subtitle && (
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-400 transition-colors duration-200 group-hover:text-slate-300 sm:text-[13px]">
            {item.subtitle}
          </p>
        )}
      </div>

      {/* Seta à direita */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all duration-300 group-hover:translate-x-1 ${
          isYellow
            ? "group-hover:bg-[#FFD600]/15 group-hover:text-[#FFD600]"
            : "group-hover:bg-[#00A3FF]/15 group-hover:text-[#00A3FF]"
        }`}
      >
        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
      </div>
    </>
  );

  const handleContinueToLink = () => {
    setShowSupportPopup(false);
    if (isInternal) {
      window.location.href = item.url;
    } else {
      window.open(item.url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: 0.45,
          delay: Math.min(index * 0.06, 0.28),
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {interceptWithPopup ? (
          <motion.button
            type="button"
            onClick={() => setShowSupportPopup(true)}
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className={cardClassName}
          >
            {cardContent}
          </motion.button>
        ) : isInternal ? (
          <MotionLink
            href={item.url}
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className={cardClassName}
          >
            {cardContent}
          </MotionLink>
        ) : (
          <motion.a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className={cardClassName}
          >
            {cardContent}
          </motion.a>
        )}
      </motion.div>

      {/* Pop-up de Apoio antes de abrir links #jogos / Jogos da Vez */}
      <AnimatePresence>
        {showSupportPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSupportPopup(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`support-popup-${item.id}`}
              className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#FFD600]/35 bg-[#090B12] p-6 shadow-[0_0_50px_rgba(255,214,0,0.2)]"
            >
              <button
                type="button"
                onClick={() => setShowSupportPopup(false)}
                aria-label="Fechar janela"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/35 bg-[#FFD600]/10 px-3 py-1 text-[10px] font-bold tracking-wider text-[#FFD600] uppercase">
                <Sparkles className="h-3 w-3" />
                <span>Apoie o Babayaga</span>
              </span>

              <h2
                id={`support-popup-${item.id}`}
                className="font-display mt-3.5 text-lg font-bold leading-snug text-white"
              >
                Antes de ir para {item.title}...
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Que tal fortalecer a comunidade com{" "}
                <strong className="text-[#FFD600]">qualquer valor</strong>? Seu
                apoio ajuda em sorteios, rifas, jogadores que não têm condição e
                coloca seu <strong className="text-white">@</strong> no{" "}
                <strong className="text-[#FFD600]">Mural dos Apoiadores</strong>!
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/apoie"
                  onClick={() => setShowSupportPopup(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-4 py-3 text-sm font-bold text-[#050507] shadow-[0_0_20px_rgba(255,214,0,0.2)] transition-opacity hover:opacity-95"
                >
                  <HeartHandshake className="h-4 w-4" />
                  <span>Apoiar com Pix (Qualquer Valor)</span>
                </Link>

                <button
                  type="button"
                  onClick={handleContinueToLink}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#00A3FF]/50 hover:text-white"
                >
                  <span>Continuar para o Jogo</span>
                  {isInternal ? (
                    <ArrowRight className="h-3.5 w-3.5" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
