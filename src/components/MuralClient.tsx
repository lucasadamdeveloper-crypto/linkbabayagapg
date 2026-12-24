"use client";

import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowLeft, HeartHandshake, Sparkles, Ticket, Trophy } from "lucide-react";
import type { SiteConfig } from "@/data/config";
import type { PublicSupporterItem } from "@/lib/orders";
import { getTierForAmount } from "@/lib/tiers";
import { AmbientBackground } from "@/components/AmbientBackground";
import { TierEmblem } from "@/components/TierEmblem";

interface MuralClientProps {
  config: SiteConfig;
  supporters: PublicSupporterItem[];
}

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function MuralClient({ config, supporters }: MuralClientProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#050507] text-slate-50">
        <AmbientBackground />

        <main className="relative z-10 mx-auto w-full max-w-[560px] px-4 pt-8 pb-14 sm:px-6 sm:pt-12">
          {/* Topo */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition-colors hover:border-[#00A3FF]/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#00A3FF]" />
              <span>Voltar</span>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href="/sorteios"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00A3FF]/40 bg-[#00A3FF]/10 px-3 py-1.5 text-xs font-semibold text-[#38BDF8] transition-colors hover:bg-[#00A3FF]/20"
              >
                <Ticket className="h-3.5 w-3.5" />
                <span>Sorteios</span>
              </Link>

              <Link
                href="/apoie"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-3.5 py-1.5 text-xs font-bold text-[#050507] transition-opacity hover:opacity-95"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>Quero Apoiar</span>
              </Link>
            </div>
          </div>

          {/* Cabeçalho */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-6 text-center"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/40 bg-[#FFD600]/10 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#FFD600] uppercase">
              <Trophy className="h-3.5 w-3.5" />
              <span>Mural dos Apoiadores</span>
            </div>

            <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Quem Fortalece o {config.profile.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Cada apoiador recebe um código exclusivo (ex.:{" "}
              <strong className="text-[#FFD600]">1#001</strong>) e um selo único
              pelo seu apoio!
            </p>
          </motion.section>

          {/* Lista de Apoiadores */}
          <section className="mt-7 space-y-3">
            {supporters.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-7 text-center backdrop-blur-xl"
              >
                <Sparkles className="mx-auto h-8 w-8 text-[#FFD600]" />
                <h2 className="font-display mt-3 text-base font-bold text-white">
                  O Mural está esperando o código #001!
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Seja o primeiro da tropa a apoiar com qualquer valor, ganhe
                  seu selo exclusivo e entre para os sorteios.
                </p>
                <Link
                  href="/apoie"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-5 py-2.5 text-xs font-bold text-[#050507] transition-opacity hover:opacity-95"
                >
                  <HeartHandshake className="h-4 w-4" />
                  <span>Apoiar Agora</span>
                </Link>
              </motion.div>
            ) : (
              supporters.map((sup, idx) => {
                const isFirst = idx === 0;
                const tier = getTierForAmount(sup.amount);
                return (
                  <motion.div
                    key={sup.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(idx * 0.04, 0.25),
                    }}
                    className={`rounded-2xl border p-4 backdrop-blur-xl ${
                      isFirst
                        ? `${tier.borderClasses} bg-[#0F111A]/90 shadow-[0_0_24px_rgba(255,214,0,0.12)]`
                        : "border-white/10 bg-[#0B0D14]/80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display truncate text-sm font-bold text-white sm:text-base">
                            {sup.supporterName}
                          </p>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${tier.badgeClasses}`}
                          >
                            {sup.ticketCode}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            • {formatBRL(sup.amount)}
                          </span>
                        </div>

                        {sup.message && (
                          <p className="mt-2 rounded-xl border border-white/[0.06] bg-[#050507]/70 px-3 py-2 text-xs leading-relaxed text-slate-300">
                            &ldquo;{sup.message}&rdquo;
                          </p>
                        )}

                        <p className="mt-1.5 text-[11px] text-slate-500">
                          Selo {tier.name} • {formatDate(sup.paidAt)}
                        </p>
                      </div>

                      {/* Selo exclusivo do apoiador do lado direito */}
                      <div
                        title={`Selo ${tier.name} (${sup.ticketCode})`}
                        className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border bg-[#050507]/85 ${tier.borderClasses}`}
                      >
                        <TierEmblem tierId={tier.id} className="h-9 w-9" />
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}
