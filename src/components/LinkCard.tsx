"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Globe,
  HeartHandshake,
  ShieldAlert,
  Terminal,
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
            prefetch={false}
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

      {/* Pop-up de Aviso de Link de Terceiro + Segurança + Apoio antes de abrir links #jogos */}
      <AnimatePresence>
        {showSupportPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSupportPopup(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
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
              className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-amber-400/40 bg-[#090B12] p-5 shadow-[0_0_55px_rgba(255,214,0,0.18)] sm:p-6"
            >
              <button
                type="button"
                onClick={() => setShowSupportPopup(false)}
                aria-label="Fechar janela"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Aviso Importante • Link Externo</span>
              </span>

              <h2
                id={`support-popup-${item.id}`}
                className="font-display mt-3 pr-7 text-lg font-bold leading-snug text-white"
              >
                Antes de abrir {item.title}
              </h2>

              {/* Alertas de Link Externo, AdBlock e Golpe de CMD */}
              <div className="mt-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5 rounded-xl border border-[#00A3FF]/30 bg-[#00A3FF]/[0.07] p-3">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                  <p className="text-[11.5px] leading-relaxed text-slate-200">
                    <strong className="text-[#38BDF8]">
                      Site externo de terceiro:
                    </strong>{" "}
                    este link direciona para o{" "}
                    <strong className="text-white">
                      site oficial do criador / hospedagem do jogo
                    </strong>
                    . Como é apenas um diretório de links e{" "}
                    <strong className="text-white">
                      não temos controle sobre sites externos
                    </strong>
                    , não controlamos os anúncios exibidos lá e o jogo pode
                    sair do ar a qualquer momento.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/[0.08] p-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <p className="text-[11.5px] leading-relaxed text-amber-100/95">
                    <strong className="text-amber-300">
                      Use AdBlock (igual site de filme grátis):
                    </strong>{" "}
                    o jogo não tem vírus, mas o site externo pode abrir{" "}
                    <strong>pop-ups e novas abas de anúncios</strong>. Instale
                    um bloqueador de anúncios antes de jogar para evitar isso.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/35 p-3">
                  <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <p className="text-[11.5px] leading-relaxed text-red-100/95">
                    <strong className="text-red-300">
                      NUNCA cole códigos no CMD / Executar (Win+R):
                    </strong>{" "}
                    se algum anúncio pedir para copiar comando no Windows, rodar
                    código no CMD ou baixar instalador estranho,{" "}
                    <strong>feche na hora!</strong> Jogo de navegador não pede
                    isso.
                  </p>
                </div>
              </div>

              {/* Convite de Apoio ao Criador */}
              <div className="mt-3.5 rounded-xl border border-[#FFD600]/25 bg-[#FFD600]/[0.06] px-3.5 py-2.5">
                <p className="text-[11.5px] leading-relaxed text-slate-300">
                  Curte os jogos que o{" "}
                  <strong className="text-[#FFD600]">BABAYAGAPG</strong> garimpa
                  nos vídeos?{" "}
                  <strong className="text-white">
                    Apoie com qualquer valor
                  </strong>{" "}
                  para fortalecer sorteios, rifas e entrar no{" "}
                  <strong className="text-[#FFD600]">
                    Mural dos Apoiadores
                  </strong>
                  !
                </p>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleContinueToLink}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#38BDF8] px-4 py-3 text-sm font-bold text-[#050507] shadow-[0_0_22px_rgba(0,163,255,0.28)] transition-opacity hover:opacity-95"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Compreendo e quero jogar</span>
                  {isInternal ? (
                    <ArrowRight className="h-4 w-4" />
                  ) : (
                    <ExternalLink className="h-4 w-4" />
                  )}
                </button>

                <Link
                  href="/apoie"
                  prefetch={false}
                  onClick={() => setShowSupportPopup(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#FFD600]/45 bg-[#FFD600]/12 px-4 py-2.5 text-xs font-bold text-[#FFD600] transition-colors hover:bg-[#FFD600] hover:text-[#050507]"
                >
                  <HeartHandshake className="h-4 w-4" />
                  <span>Apoiar com Pix (Qualquer Valor)</span>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
