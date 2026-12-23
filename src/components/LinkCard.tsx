"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import type { LinkItem } from "@/data/config";
import { BrandIcon } from "@/components/Icons";

interface LinkCardProps {
  item: LinkItem;
  index: number;
}

const MotionLink = motion.create(Link);

export function LinkCard({ item, index }: LinkCardProps) {
  const isYellow = item.accent === "yellow";
  const isInternal = item.url.startsWith("/");

  const cardClassName = `group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0D14]/75 px-4 py-3.5 backdrop-blur-xl transition-all duration-300 sm:gap-4 sm:px-5 sm:py-4 ${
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

  return (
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
      {isInternal ? (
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
  );
}
