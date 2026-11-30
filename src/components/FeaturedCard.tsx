"use client";

import { motion, type Variants } from "framer-motion";
import { ArrowUpRight, Flame } from "lucide-react";
import type { FeaturedLink } from "@/data/config";
import { BrandIcon } from "@/components/Icons";

interface FeaturedCardProps {
  featured: FeaturedLink;
  itemVariants: Variants;
}

export function FeaturedCard({ featured, itemVariants }: FeaturedCardProps) {
  if (!featured.enabled) return null;

  const isYellow = featured.accent === "yellow";

  return (
    <motion.section
      variants={itemVariants}
      aria-label="Destaque principal"
      className="mt-7"
    >
      <motion.a
        href={featured.url}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ y: -4, scale: 1.012 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 380, damping: 25 }}
        className={`group relative block overflow-hidden rounded-2xl p-[1.5px] transition-shadow duration-300 ${
          isYellow
            ? "shadow-[0_0_28px_rgba(255,214,0,0.14)] hover:shadow-[0_0_38px_rgba(255,214,0,0.3)]"
            : "shadow-[0_0_28px_rgba(0,163,255,0.14)] hover:shadow-[0_0_38px_rgba(0,163,255,0.3)]"
        }`}
      >
        {/* Borda degradê amarelo + azul */}
        <div
          className="absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: isYellow
              ? "linear-gradient(135deg, #FFD600 0%, rgba(0,163,255,0.75) 55%, rgba(255,214,0,0.9) 100%)"
              : "linear-gradient(135deg, #00A3FF 0%, rgba(255,214,0,0.75) 55%, rgba(0,163,255,0.9) 100%)",
          }}
        />

        {/* Conteúdo interno glassmorphism escuro */}
        <div className="relative overflow-hidden rounded-[14.5px] bg-[#090B11]/92 p-5 backdrop-blur-xl sm:p-6">
          {/* Brilho sutil interno no canto superior */}
          <div
            className={`pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-90 ${
              isYellow ? "bg-[#FFD600]/20 opacity-60" : "bg-[#00A3FF]/20 opacity-60"
            }`}
          />

          <div className="relative flex flex-col gap-4">
            {/* Linha superior: Badge de destaque + meta */}
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase ${
                  isYellow
                    ? "bg-[#FFD600] text-[#050507]"
                    : "bg-[#00A3FF] text-[#050507]"
                }`}
              >
                <Flame className="h-3.5 w-3.5 fill-current" />
                {featured.badge}
              </span>

              {featured.meta && (
                <span className="text-xs font-medium text-slate-400">
                  {featured.meta}
                </span>
              )}
            </div>

            {/* Corpo do Card: Ícone + Título + Subtítulo */}
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 sm:h-14 sm:w-14 ${
                  isYellow
                    ? "border-[#FFD600]/35 bg-[#FFD600]/15 text-[#FFD600]"
                    : "border-[#00A3FF]/35 bg-[#00A3FF]/15 text-[#00A3FF]"
                }`}
              >
                {featured.imageUrl ? (
                  <img
                    src={featured.imageUrl}
                    alt={featured.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <BrandIcon name={featured.icon} className="h-6 w-6 sm:h-7 sm:w-7" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-bold leading-snug text-white transition-colors duration-200 group-hover:text-[#FFD600] sm:text-xl">
                  {featured.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {featured.subtitle}
                </p>
              </div>
            </div>

            {/* Botão CTA inferior */}
            <div className="flex items-center justify-between border-t border-white/[0.07] pt-3.5">
              <span
                className={`inline-flex items-center gap-2 text-sm font-semibold ${
                  isYellow ? "text-[#FFD600]" : "text-[#00A3FF]"
                }`}
              >
                {featured.ctaLabel}
              </span>
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  isYellow
                    ? "bg-[#FFD600]/15 text-[#FFD600] group-hover:bg-[#FFD600] group-hover:text-[#050507]"
                    : "bg-[#00A3FF]/15 text-[#00A3FF] group-hover:bg-[#00A3FF] group-hover:text-[#050507]"
                }`}
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </motion.a>
    </motion.section>
  );
}
