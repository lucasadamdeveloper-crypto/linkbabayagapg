"use client";

import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Gift,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
} from "lucide-react";
import type { SiteConfig } from "@/data/config";
import type { FederalLotteryResult } from "@/lib/lottery";
import type { RaffleDrawItem } from "@/lib/raffles";
import { SUPPORT_TIERS, formatPeriodMonthLabel } from "@/lib/tiers";
import { AmbientBackground } from "@/components/AmbientBackground";
import { TierEmblem } from "@/components/TierEmblem";

interface SorteiosClientProps {
  config: SiteConfig;
  monthLabel: string;
  lottery: FederalLotteryResult | null;
  draws: RaffleDrawItem[];
  participantsCount: number;
}

export function SorteiosClient({
  config,
  monthLabel,
  lottery,
  draws,
  participantsCount,
}: SorteiosClientProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#050507] text-slate-50">
        <AmbientBackground />

        <main className="relative z-10 mx-auto w-full max-w-[580px] px-4 pt-8 pb-14 sm:px-6 sm:pt-12">
          {/* Topo */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition-colors hover:border-[#00A3FF]/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#00A3FF]" />
              <span>Voltar</span>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href="/mural"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/35 bg-[#FFD600]/10 px-3 py-1.5 text-xs font-semibold text-[#FFD600] transition-colors hover:bg-[#FFD600] hover:text-[#050507]"
              >
                <Trophy className="h-3.5 w-3.5" />
                <span>Mural</span>
              </Link>

              <Link
                href="/apoie"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-3.5 py-1.5 text-xs font-bold text-[#050507] transition-opacity hover:opacity-95"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>Pegar Código</span>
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
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00A3FF]/40 bg-[#00A3FF]/10 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#38BDF8] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>100% Transparente • Loteria Federal</span>
            </div>

            <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Sorteios da Comunidade {config.profile.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              A cada apoio no mês você ganha um novo código sequencial (
              <strong className="text-[#FFD600]">#001, #002...</strong>) para
              concorrer no sorteio de{" "}
              <strong className="text-white">{monthLabel}</strong> pela{" "}
              <strong className="text-white">Loteria Federal</strong>. Apoiou 2x
              no mês = 2 códigos concorrendo!
            </p>
          </motion.section>

          {/* Card Ao Vivo: Último Resultado da Loteria Federal */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-6 overflow-hidden rounded-2xl p-[1.5px] shadow-[0_0_32px_rgba(0,163,255,0.16)]"
            style={{
              background:
                "linear-gradient(135deg, #00A3FF 0%, rgba(255,214,0,0.8) 100%)",
            }}
          >
            <div className="rounded-[14.5px] bg-[#090B11]/95 p-5 backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-[#38BDF8] uppercase">
                    Resultado Automático da Caixa
                  </span>
                  <h2 className="font-display text-lg font-bold text-white">
                    {lottery
                      ? `Loteria Federal • Concurso ${lottery.concurso}`
                      : "Loteria Federal"}
                  </h2>
                </div>

                {lottery?.data && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-[#FFD600]" />
                    <span>{lottery.data}</span>
                  </span>
                )}
              </div>

              {lottery ? (
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {lottery.premios.map((num, idx) => {
                    const isFirst = idx === 0;
                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-2.5 text-center ${
                          isFirst
                            ? "col-span-2 border-[#FFD600]/55 bg-[#FFD600]/12 sm:col-span-1"
                            : "border-white/10 bg-[#050507]/80"
                        }`}
                      >
                        <div
                          className={`text-[10px] font-bold uppercase ${
                            isFirst ? "text-[#FFD600]" : "text-slate-400"
                          }`}
                        >
                          {idx + 1}º Prêmio
                        </div>
                        <div
                          className={`font-display mt-1 text-base font-extrabold tracking-widest ${
                            isFirst ? "text-white" : "text-slate-200"
                          }`}
                        >
                          {num}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-4 text-xs text-slate-400">
                  Não foi possível consultar a Loteria Federal neste instante.
                  Tente atualizar em alguns segundos.
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050507]/75 px-3.5 py-2.5 text-xs">
                <span className="text-slate-300">
                  Códigos concorrendo em {monthLabel}:{" "}
                  <strong className="text-[#FFD600]">
                    {participantsCount}{" "}
                    {participantsCount === 1 ? "código" : "códigos"}
                  </strong>
                </span>
                <Link
                  href="/apoie"
                  prefetch={false}
                  className="font-bold text-[#00A3FF] hover:underline"
                >
                  Participar agora →
                </Link>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                <strong className="text-slate-300">Como funciona:</strong> cada
                mês inicia a contagem em <code>#001</code> (com o dígito do selo
                na frente, ex: <code>1#001</code>, <code>3#002</code>). No
                sorteio do mês, pegamos o <strong>1º Prêmio da Loteria Federal</strong>{" "}
                e aplicamos <code>((1º Prêmio - 1) % Total do Mês) + 1</code>{" "}
                para definir o código vencedor de forma 100% pública.
              </p>
            </div>
          </motion.section>

          {/* Ganhadores dos Últimos Sorteios */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="mt-8"
          >
            <div className="mb-3.5 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFD600]/15 text-[#FFD600] ring-1 ring-[#FFD600]/30">
                <Gift className="h-4 w-4" />
              </span>
              <h2 className="font-display text-lg font-bold text-white">
                Ganhadores dos Últimos Sorteios
              </h2>
            </div>

            {draws.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-6 text-center backdrop-blur-xl">
                <Sparkles className="mx-auto h-7 w-7 text-[#FFD600]" />
                <h3 className="font-display mt-2.5 text-sm font-bold text-white">
                  O primeiro sorteio oficial está chegando!
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Assim que o próximo sorteio for realizado com a Loteria
                  Federal, o código vencedor e o @ do ganhador ficam registrados
                  aqui.
                </p>
                <Link
                  href="/apoie"
                  prefetch={false}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-4 py-2 text-xs font-bold text-[#050507]"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  <span>Garantir Meu Código</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {draws.map((draw) => {
                  const tier =
                    SUPPORT_TIERS.find((t) => t.id === draw.winnerTierId) ||
                    SUPPORT_TIERS[0];
                  return (
                    <div
                      key={draw.id}
                      className={`rounded-2xl border bg-[#0B0D14]/85 p-4 backdrop-blur-xl ${tier.borderClasses}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#FFD600]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFD600] uppercase">
                              {draw.prize}
                            </span>
                            <span className="rounded-md bg-[#00A3FF]/15 px-2 py-0.5 text-[10px] font-bold text-[#38BDF8]">
                              {formatPeriodMonthLabel(draw.periodMonth)}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Concurso {draw.concurso}
                              {draw.concursoDate ? ` (${draw.concursoDate})` : ""}
                            </span>
                          </div>

                          <h3 className="font-display mt-1.5 text-sm font-bold text-white">
                            {draw.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="text-xs text-slate-400">
                              Ganhador:
                            </span>
                            <strong className="font-display text-sm text-white">
                              {draw.winnerName}
                            </strong>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${tier.badgeClasses}`}
                            >
                              {draw.winnerTicketCode}
                            </span>
                          </div>

                          {draw.federalNumbers[0] && (
                            <p className="mt-1.5 text-[11px] text-slate-500">
                              1º Prêmio Loteria Federal:{" "}
                              <strong className="text-slate-300">
                                {draw.federalNumbers[0]}
                              </strong>{" "}
                              • {draw.participantsCount} participantes
                            </p>
                          )}
                        </div>

                        <div
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border bg-[#050507]/85 ${tier.borderClasses}`}
                        >
                          <TierEmblem tierId={tier.id} className="h-9 w-9" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.section>
        </main>
      </div>
    </MotionConfig>
  );
}
